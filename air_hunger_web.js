(function () {
  let audioCtx = null;
  let keepAliveSource = null;
  let wakeLockSentinel = null;
  let sessionRunning = false;

  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  // Unlock iOS Safari AudioContext on first touch/click anywhere
  function unlockOnGesture() {
    const ctx = ensureAudioContext();
    if (ctx) {
      try {
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
      } catch (_) {}
    }
  }
  window.addEventListener('touchstart', unlockOnGesture, { passive: true, once: true });
  window.addEventListener('touchend', unlockOnGesture, { passive: true, once: true });
  window.addEventListener('click', unlockOnGesture, { passive: true, once: true });

  async function acquireWakeLock() {
    if (!sessionRunning) return;
    if ('wakeLock' in navigator && navigator.wakeLock) {
      try {
        if (!wakeLockSentinel) {
          wakeLockSentinel = await navigator.wakeLock.request('screen');
          wakeLockSentinel.addEventListener('release', function () {
            wakeLockSentinel = null;
          });
        }
      } catch (_) {}
    }
  }

  function releaseWakeLock() {
    if (wakeLockSentinel) {
      try {
        wakeLockSentinel.release();
      } catch (_) {}
      wakeLockSentinel = null;
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && sessionRunning) {
      ensureAudioContext();
      acquireWakeLock();
    }
  });

  function startKeepAlive() {
    sessionRunning = true;
    const ctx = ensureAudioContext();
    if (ctx && !keepAliveSource) {
      try {
        // 1-second silent buffer loop keeps iOS Safari JS + audio alive in background/AirPods
        const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = (i % 2 === 0 ? 1 : -1) * 0.000005;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(ctx.destination);
        src.start(0);
        keepAliveSource = src;
      } catch (_) {}
    }
    acquireWakeLock();
  }

  function stopKeepAlive() {
    sessionRunning = false;
    if (keepAliveSource) {
      try {
        keepAliveSource.stop();
        keepAliveSource.disconnect();
      } catch (_) {}
      keepAliveSource = null;
    }
    releaseWakeLock();
    document.title = 'Air Hunger';
  }

  function playTone(type, volume) {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate || 44100;
    const clampedVol = Math.max(0.05, Math.min(1.0, Number(volume) || 0.35));
    const peak = 0.65 * clampedVol;

    let durationSec = 0.46;
    if (type === 'whisper_tick') durationSec = 0.14;
    else if (type === 'breath_drop') durationSec = 0.42;

    const totalSamples = Math.floor(durationSec * sampleRate);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const channel = buffer.getChannelData(0);

    if (type === 'whisper_tick') {
      for (let i = 0; i < totalSamples; i++) {
        const t = i / sampleRate;
        const hann = 0.5 * (1.0 - Math.cos((2.0 * Math.PI * i) / (totalSamples - 1)));
        channel[i] = Math.sin(2.0 * Math.PI * 392.0 * t) * hann * peak;
      }
    } else if (type === 'breath_drop') {
      for (let i = 0; i < totalSamples; i++) {
        const t = i / sampleRate;
        let v = 0.0;
        if (t < 0.17) {
          const a1 = t < 0.015 ? 0.5 * (1.0 - Math.cos((Math.PI * t) / 0.015)) : 1.0;
          const tail1 = t > 0.14 ? 0.5 * (1.0 + Math.cos((Math.PI * (t - 0.14)) / 0.03)) : 1.0;
          v += Math.sin(2.0 * Math.PI * 440.0 * t) * Math.exp(-t * 9.5) * a1 * tail1;
        }
        if (t >= 0.14) {
          const dt = t - 0.14;
          const a2 = dt < 0.018 ? 0.5 * (1.0 - Math.cos((Math.PI * dt) / 0.018)) : 1.0;
          const tail2 = t > 0.38 ? 0.5 * (1.0 + Math.cos((Math.PI * (t - 0.38)) / 0.04)) : 1.0;
          v += Math.sin(2.0 * Math.PI * 587.33 * dt) * Math.exp(-dt * 7.5) * a2 * tail2;
        }
        channel[i] = v * 0.85 * peak;
      }
    } else {
      // soft_bell: 528 Hz + 1056 Hz gentle harmonic bowl
      for (let i = 0; i < totalSamples; i++) {
        const t = i / sampleRate;
        const attack = t < 0.02 ? 0.5 * (1.0 - Math.cos((Math.PI * t) / 0.02)) : 1.0;
        const tail = t > 0.41 ? 0.5 * (1.0 + Math.cos((Math.PI * (t - 0.41)) / 0.05)) : 1.0;
        const env = Math.exp(-t * 6.2) * attack * tail;
        const wave =
          0.88 * Math.sin(2.0 * Math.PI * 528.0 * t) +
          0.12 * Math.sin(2.0 * Math.PI * 1056.0 * t);
        channel[i] = wave * env * peak;
      }
    }

    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch (_) {}
  }

  function vibrate(pattern) {
    if (typeof navigator.vibrate !== 'function') return false;
    let seq = [360, 170, 520];
    if (pattern === 'long') seq = [1100];
    else if (pattern === 'triple') seq = [280, 140, 280, 140, 480];
    else if (pattern === 'gentle') seq = [200, 130, 260];
    try {
      return navigator.vibrate(seq);
    } catch (_) {
      return false;
    }
  }

  function isAppleMobile() {
    const ua = navigator.userAgent || '';
    const iOS = /iPhone|iPad|iPod/i.test(ua);
    const iPadOS = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
    return iOS || iPadOS;
  }

  function isStandalonePwa() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function setTabTitle(text) {
    document.title = text || 'Air Hunger';
  }

  window.AirHungerWeb = {
    startKeepAlive: startKeepAlive,
    stopKeepAlive: stopKeepAlive,
    playTone: playTone,
    vibrate: vibrate,
    isAppleMobile: isAppleMobile,
    isStandalonePwa: isStandalonePwa,
    supportsVibration: function () {
      return typeof navigator.vibrate === 'function';
    },
    setTabTitle: setTabTitle,
  };
})();
