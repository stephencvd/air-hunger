'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"air_hunger_web.js": "7a9b925bd6bac7e314e42aa14342171b",
"apple-touch-icon.png": "49e4b83ac1a7cb47eb641b093ded48be",
"assets/AssetManifest.bin": "b2fe0e62d88ca6550d89367f2cde4da8",
"assets/AssetManifest.bin.json": "fc693850b980e277d6306a555066329f",
"assets/AssetManifest.json": "2df0da95664b810964006bec8f19b47b",
"assets/assets/google_fonts/Inter-Black.ttf": "204bbeee1a749b68280b36d4a9eca43b",
"assets/assets/google_fonts/Inter-Bold.ttf": "84e0ce3a955766bcc7f1cc9b444ae5b6",
"assets/assets/google_fonts/Inter-ExtraBold.ttf": "4b40a6a776dd00d9c407882345810437",
"assets/assets/google_fonts/Inter-Light.ttf": "768819402129b8314c43a56c06b54768",
"assets/assets/google_fonts/Inter-Medium.ttf": "9dd3fb69421cb6cc3d866e291e44107b",
"assets/assets/google_fonts/Inter-Regular.ttf": "a1c48d34ae1d9cf297b1e522e4ece60b",
"assets/assets/google_fonts/Inter-SemiBold.ttf": "0c2d3043036758c31c0ac7e071eee1a2",
"assets/assets/google_fonts/licenses/inter-OFL.txt": "5e95cb23ed621124015c5d23224ba2d3",
"assets/assets/google_fonts/licenses/plusjakartasans-OFL.txt": "028e355944f58645eb2a8d190e6b24f6",
"assets/assets/google_fonts/PlusJakartaSans-Bold.ttf": "dcc6150fc5cb1524ec348e956c114dfe",
"assets/assets/google_fonts/PlusJakartaSans-ExtraBold.ttf": "7ee9790135daab86d05af4c023deb5f4",
"assets/assets/google_fonts/PlusJakartaSans-Light.ttf": "48a3e7bcd3c3d3d9098f7a4a3801ce50",
"assets/assets/google_fonts/PlusJakartaSans-Medium.ttf": "a9007ec3db701d5e126ac0adc867f862",
"assets/assets/google_fonts/PlusJakartaSans-Regular.ttf": "7b763a40106297da5e9555ef32f7826e",
"assets/assets/google_fonts/PlusJakartaSans-SemiBold.ttf": "49c5f66ddf7284f99bc8e3b806b08ba0",
"assets/FontManifest.json": "034238d73686b848d03ee41f05332344",
"assets/fonts/MaterialIcons-Regular.otf": "36383c8de134479a526cee0d2b9f2092",
"assets/NOTICES": "8d32296fb9b3e5cf9ef7f4d54a65abb3",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "33b7d9392238c04c131b6ce224e13711",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"canvaskit/canvaskit.js": "728b2d477d9b8c14593d4f9b82b484f3",
"canvaskit/canvaskit.js.symbols": "bdcd3835edf8586b6d6edfce8749fb77",
"canvaskit/canvaskit.wasm": "7a3f4ae7d65fc1de6a6e7ddd3224bc93",
"canvaskit/chromium/canvaskit.js": "8191e843020c832c9cf8852a4b909d4c",
"canvaskit/chromium/canvaskit.js.symbols": "b61b5f4673c9698029fa0a746a9ad581",
"canvaskit/chromium/canvaskit.wasm": "f504de372e31c8031018a9ec0a9ef5f0",
"canvaskit/skwasm.js": "ea559890a088fe28b4ddf70e17e60052",
"canvaskit/skwasm.js.symbols": "e72c79950c8a8483d826a7f0560573a1",
"canvaskit/skwasm.wasm": "39dd80367a4e71582d234948adc521c0",
"favicon.png": "6bc1d33a465c3f7f48b3b81adb6a93d1",
"flutter.js": "83d881c1dbb6d6bcd6b42e274605b69c",
"flutter_bootstrap.js": "577351a81db925092be69687bf5291b3",
"icons/Icon-192.png": "0c2c3127df98ed5419c571c908bd6ecf",
"icons/Icon-512.png": "dd258812ad7178d82d33b056ad5447b1",
"icons/Icon-maskable-192.png": "4235ede3ba6e7b14f9d88f48dc69af9b",
"icons/Icon-maskable-512.png": "a5b2b0846e29c8fb3a48626872443c5d",
"index.html": "61974b089a59b3a06171b4db62c24c01",
"/": "61974b089a59b3a06171b4db62c24c01",
"main.dart.js": "342384e47bac6441e242b77bd333d807",
"manifest.json": "bc203ad70dd7270d2f8da105ad2de311",
"version.json": "30c694d5e6f2c90b2e245b68b8897549",
"_redirects": "5f52dbefcf63c9f677ace09fcf8bc7d8"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
