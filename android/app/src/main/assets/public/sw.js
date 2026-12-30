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
    "url": "splash-quran-frame.png",
    "revision": "47ac81b47627554858cfa5abc864df02"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "a4382dd9e073ea265cb9d5f070195e17"
  }, {
    "url": "pwa-512x512.png",
    "revision": "ff214f3005dfc94cfe28ab56874482b8"
  }, {
    "url": "pwa-192x192.png",
    "revision": "c855722c33a9d0be0784a5c6ff97fb89"
  }, {
    "url": "index.html",
    "revision": "b68320ee41ec5c9287e4a04762008b8b"
  }, {
    "url": "icon.svg",
    "revision": "27d1ec89f512b35a5d61cef2e84a7b0c"
  }, {
    "url": "favicon.png",
    "revision": "a0149803b6c76cfb29085825a0c8c321"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "371360093aa996012743b71668deb03b"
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
    "url": "src/assets/images/loc_sindh_sea_1798579652560.jpg",
    "revision": "72b0139453cfbf12afd45c0fddecc45b"
  }, {
    "url": "src/assets/images/loc_punjab_badshahi_1798579652503.jpg",
    "revision": "b4de688f9c2cfc1e9dbff4072b471ed8"
  }, {
    "url": "src/assets/images/loc_kp_mountains_1798579653711.jpg",
    "revision": "9b3901a1e1a903ed7be8c1473bd3ff66"
  }, {
    "url": "src/assets/images/loc_islamabad_faisal_1798579654236.jpg",
    "revision": "a1b766fb256defe416ed1507add34e47"
  }, {
    "url": "src/assets/images/loc_gb_snow_peaks_1798579653720.jpg",
    "revision": "8b7b2771c42b869761d7103e41cbdb6d"
  }, {
    "url": "src/assets/images/loc_balochistan_hills_1798579653802.jpg",
    "revision": "264a24d9c5aa3c12d17562050274c81b"
  }, {
    "url": "src/assets/images/loc_ajk_valley_river_1798579654295.jpg",
    "revision": "2daa2c9fd9a08650a7f128f3688abd92"
  }, {
    "url": "src/assets/images/islamic_emerald_hero_1797734999181.jpg",
    "revision": "2a8200215bb6b1750e3620cfc9cbb9cb"
  }, {
    "url": "quran-ui/hero-rehal.jpg",
    "revision": "197ee39a06a220b77dda2e65cd0d28ab"
  }, {
    "url": "quran-ui/hero-mosque.jpg",
    "revision": "dd82d4bdc693aaa1caae46e692d866ed"
  }, {
    "url": "quran-ui/continue-mehrab.jpg",
    "revision": "dd26cfc5c49cef332d642cb9ba6d158e"
  }, {
    "url": "quran-ui/continue-badge.jpg",
    "revision": "5f9eb355b11b666ac6b2d45470d63365"
  }, {
    "url": "fonts/uthmanic-hafs.woff2",
    "revision": "c06c3d61f5d71c80c5e0d6faa1fd6c3b"
  }, {
    "url": "fonts/scheherazade-700.woff2",
    "revision": "5c97b3daee83ffa7c222c1a8e504c44f"
  }, {
    "url": "fonts/scheherazade-400.woff2",
    "revision": "eeca66f7f89b4a718b04ce28dad07c3b"
  }, {
    "url": "fonts/noto-nastaliq.woff2",
    "revision": "85b507458d4b2505d224aecec21b1a6b"
  }, {
    "url": "fonts/noto-naskh.woff2",
    "revision": "b5523c994f90acee3249c69eb57f27b7"
  }, {
    "url": "fonts/indopak-nastaleeq.woff2",
    "revision": "bf1f32cb2604f7241e3f31578412de9e"
  }, {
    "url": "fonts/amiri-quran.woff2",
    "revision": "cff83e6ef038aa6e208e3f9c01f2e1df"
  }, {
    "url": "duas-cards/ziyarat.jpg",
    "revision": "071d20b4893624cd9a06129f87953362"
  }, {
    "url": "duas-cards/tawassul.jpg",
    "revision": "e06d91f96f9663f5e60ab67dde1c264c"
  }, {
    "url": "duas-cards/roz.jpg",
    "revision": "c9812d8914ac38d98e16dcd606655b67"
  }, {
    "url": "duas-cards/ramzan.jpg",
    "revision": "42c769bea554cc7e17881123af52c0dc"
  }, {
    "url": "duas-cards/qadr.jpg",
    "revision": "af64d18eb306a46c3ca2d5e8f185f178"
  }, {
    "url": "duas-cards/kumayl.jpg",
    "revision": "41e124c0535ee0dcaa5abf799effe0cb"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/player-quran-thumb.jpg",
    "revision": null
  }, {
    "url": "assets/loc_sindh_sea_1798579652560-BCi4AuJJ.jpg",
    "revision": null
  }, {
    "url": "assets/loc_punjab_badshahi_1798579652503-CyLvaLZn.jpg",
    "revision": null
  }, {
    "url": "assets/loc_kp_mountains_1798579653711-Vui00Oon.jpg",
    "revision": null
  }, {
    "url": "assets/loc_islamabad_faisal_1798579654236-Bcs-SxfS.jpg",
    "revision": null
  }, {
    "url": "assets/loc_gb_snow_peaks_1798579653720-CvNwnlLz.jpg",
    "revision": null
  }, {
    "url": "assets/loc_balochistan_hills_1798579653802-B_g_pqTU.jpg",
    "revision": null
  }, {
    "url": "assets/loc_ajk_valley_river_1798579654295-To0jVVAZ.jpg",
    "revision": null
  }, {
    "url": "assets/index-BrZ-cUtA.js",
    "revision": null
  }, {
    "url": "assets/index-B7OxCUXD.css",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-015638_5e6fd8f2.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261222-175412_71af5a61.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG-20261229-WA0348_9a1bc1eb.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG-20261229-WA0028_93b51d36.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG-20261229-WA0023_0ee683c1.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/IMG-20261228-WA0006_e0487722.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "371360093aa996012743b71668deb03b"
  }, {
    "url": "favicon.png",
    "revision": "a0149803b6c76cfb29085825a0c8c321"
  }, {
    "url": "icon.svg",
    "revision": "27d1ec89f512b35a5d61cef2e84a7b0c"
  }, {
    "url": "pwa-192x192.png",
    "revision": "c855722c33a9d0be0784a5c6ff97fb89"
  }, {
    "url": "pwa-512x512.png",
    "revision": "ff214f3005dfc94cfe28ab56874482b8"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "a4382dd9e073ea265cb9d5f070195e17"
  }, {
    "url": "manifest.webmanifest",
    "revision": "9b425a2f9f3f9440f3ad333056d3dadf"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/\/fonts\/.*\.woff2$/i, new workbox.CacheFirst({
    "cacheName": "quran-fonts-offline-v1",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 20,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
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
