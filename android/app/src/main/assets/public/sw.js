/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "20a432e123190f8f1f9270e7d91ad34a"
  }, {
    "url": "pwa-512x512.png",
    "revision": "76e24b944e40689a48df08af3a0b0c22"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e7f18ea0c6ba721365502ba8a4d8beef"
  }, {
    "url": "index.html",
    "revision": "14738daa998d7a789661cfeaaee948da"
  }, {
    "url": "icon.svg",
    "revision": "27d1ec89f512b35a5d61cef2e84a7b0c"
  }, {
    "url": "favicon.png",
    "revision": "ce45cbb968ada1142954125d82f90ca4"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "9ed0bdde9c01527db7460529b6c7a6bd"
  }, {
    "url": "src/assets/images/royal_emerald_mosque_hero_1798068534058.jpg",
    "revision": "c712859c777a0dc17e6511c9648d043f"
  }, {
    "url": "src/assets/images/ramzan_ui_clean_1798057059944.jpg",
    "revision": "b892474330beef6ac29341cf74b80f31"
  }, {
    "url": "src/assets/images/quran_app_icon_1797735001225.jpg",
    "revision": "2b2bba242c4cd4ae46a83f5213c8ed43"
  }, {
    "url": "src/assets/images/islamic_emerald_hero_1797734999181.jpg",
    "revision": "2a8200215bb6b1750e3620cfc9cbb9cb"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-CEn_CKFJ.js",
    "revision": null
  }, {
    "url": "assets/index-BVTVFsEX.css",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261222-175412_71af5a61.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "9ed0bdde9c01527db7460529b6c7a6bd"
  }, {
    "url": "favicon.png",
    "revision": "ce45cbb968ada1142954125d82f90ca4"
  }, {
    "url": "icon.svg",
    "revision": "27d1ec89f512b35a5d61cef2e84a7b0c"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e7f18ea0c6ba721365502ba8a4d8beef"
  }, {
    "url": "pwa-512x512.png",
    "revision": "76e24b944e40689a48df08af3a0b0c22"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "20a432e123190f8f1f9270e7d91ad34a"
  }, {
    "url": "manifest.webmanifest",
    "revision": "9b425a2f9f3f9440f3ad333056d3dadf"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/\/data\/.*\.json$/i, new workbox.CacheFirst({
    "cacheName": "quran-text-data-v2",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 300,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/(www\.)?(islamcan\.com|praytimes\.org)\/.*\.mp3$/i, new workbox.CacheFirst({
    "cacheName": "azan-audio-v2",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 20,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 12,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 24,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/cdn\.islamic\.network\/quran\/audio\/.*/i, new workbox.CacheFirst({
    "cacheName": "quran-audio-v1",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 600,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/audio\.qurancdn\.com\/wbw\/.*/i, new workbox.CacheFirst({
    "cacheName": "quran-wbw-audio-v1",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 800,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
