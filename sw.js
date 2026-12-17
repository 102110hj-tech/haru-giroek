// ===== 오프라인용 서비스 워커 (PRD 12장) =====
// 앱 파일을 태블릿에 저장해 두고, 인터넷이 없어도 열리게 합니다.
// 학생 데이터는 여기서 다루지 않습니다 (일기는 IndexedDB에만 있어요). 외부로 아무것도 보내지 않습니다.
//
// ★ 앱 파일을 고쳐서 다시 올릴 때는 아래 VERSION 숫자를 1 올려 주세요.
//   그래야 태블릿이 새 파일을 받아 갑니다. (파일을 새로 만들면 FILES 목록에도 넣어 주세요.)
const VERSION = 11;
const CACHE = `haru-app-v${VERSION}`;
const FILES = [
  "./",
  "assets/animals/bear.webp",
  "assets/animals/cat.webp",
  "assets/animals/deer.webp",
  "assets/animals/elephant.webp",
  "assets/animals/fox.webp",
  "assets/animals/hedgehog.webp",
  "assets/animals/koala.webp",
  "assets/animals/lion.webp",
  "assets/animals/monkey.webp",
  "assets/animals/otter.webp",
  "assets/animals/panda.webp",
  "assets/animals/penguin.webp",
  "assets/animals/pig.webp",
  "assets/animals/puppy.webp",
  "assets/animals/rabbit.webp",
  "assets/animals/redpanda.webp",
  "assets/animals/sheep.webp",
  "assets/animals/sloth.webp",
  "assets/animals/small/bear.webp",
  "assets/animals/small/cat.webp",
  "assets/animals/small/deer.webp",
  "assets/animals/small/elephant.webp",
  "assets/animals/small/fox.webp",
  "assets/animals/small/hedgehog.webp",
  "assets/animals/small/koala.webp",
  "assets/animals/small/lion.webp",
  "assets/animals/small/monkey.webp",
  "assets/animals/small/otter.webp",
  "assets/animals/small/panda.webp",
  "assets/animals/small/penguin.webp",
  "assets/animals/small/pig.webp",
  "assets/animals/small/puppy.webp",
  "assets/animals/small/rabbit.webp",
  "assets/animals/small/redpanda.webp",
  "assets/animals/small/sheep.webp",
  "assets/animals/small/sloth.webp",
  "assets/animals/small/squirrel.webp",
  "assets/animals/small/tiger.webp",
  "assets/animals/squirrel.webp",
  "assets/animals/tiger.webp",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/video/home-poster.webp",
  "assets/bg/meadow.webp",
  "assets/video/home.mp4",
  "css/base.css",
  "css/font.css",
  "assets/fonts/gowun-dodum/0.woff2",
  "assets/fonts/gowun-dodum/2.woff2",
  "assets/fonts/gowun-dodum/3.woff2",
  "assets/fonts/gowun-dodum/4.woff2",
  "assets/fonts/gowun-dodum/5.woff2",
  "assets/fonts/gowun-dodum/6.woff2",
  "assets/fonts/gowun-dodum/7.woff2",
  "assets/fonts/gowun-dodum/8.woff2",
  "assets/fonts/gowun-dodum/9.woff2",
  "assets/fonts/gowun-dodum/10.woff2",
  "assets/fonts/gowun-dodum/11.woff2",
  "assets/fonts/gowun-dodum/12.woff2",
  "assets/fonts/gowun-dodum/13.woff2",
  "assets/fonts/gowun-dodum/14.woff2",
  "assets/fonts/gowun-dodum/15.woff2",
  "assets/fonts/gowun-dodum/16.woff2",
  "assets/fonts/gowun-dodum/17.woff2",
  "assets/fonts/gowun-dodum/18.woff2",
  "assets/fonts/gowun-dodum/19.woff2",
  "assets/fonts/gowun-dodum/20.woff2",
  "assets/fonts/gowun-dodum/21.woff2",
  "assets/fonts/gowun-dodum/22.woff2",
  "assets/fonts/gowun-dodum/23.woff2",
  "assets/fonts/gowun-dodum/24.woff2",
  "assets/fonts/gowun-dodum/25.woff2",
  "assets/fonts/gowun-dodum/26.woff2",
  "assets/fonts/gowun-dodum/27.woff2",
  "assets/fonts/gowun-dodum/28.woff2",
  "assets/fonts/gowun-dodum/29.woff2",
  "assets/fonts/gowun-dodum/30.woff2",
  "assets/fonts/gowun-dodum/31.woff2",
  "assets/fonts/gowun-dodum/32.woff2",
  "assets/fonts/gowun-dodum/33.woff2",
  "assets/fonts/gowun-dodum/34.woff2",
  "assets/fonts/gowun-dodum/35.woff2",
  "assets/fonts/gowun-dodum/36.woff2",
  "assets/fonts/gowun-dodum/37.woff2",
  "assets/fonts/gowun-dodum/38.woff2",
  "assets/fonts/gowun-dodum/39.woff2",
  "assets/fonts/gowun-dodum/40.woff2",
  "assets/fonts/gowun-dodum/41.woff2",
  "assets/fonts/gowun-dodum/42.woff2",
  "assets/fonts/gowun-dodum/43.woff2",
  "assets/fonts/gowun-dodum/44.woff2",
  "assets/fonts/gowun-dodum/45.woff2",
  "assets/fonts/gowun-dodum/46.woff2",
  "assets/fonts/gowun-dodum/47.woff2",
  "assets/fonts/gowun-dodum/48.woff2",
  "assets/fonts/gowun-dodum/49.woff2",
  "assets/fonts/gowun-dodum/50.woff2",
  "assets/fonts/gowun-dodum/51.woff2",
  "assets/fonts/gowun-dodum/52.woff2",
  "assets/fonts/gowun-dodum/53.woff2",
  "assets/fonts/gowun-dodum/54.woff2",
  "assets/fonts/gowun-dodum/55.woff2",
  "assets/fonts/gowun-dodum/56.woff2",
  "assets/fonts/gowun-dodum/57.woff2",
  "assets/fonts/gowun-dodum/58.woff2",
  "assets/fonts/gowun-dodum/59.woff2",
  "assets/fonts/gowun-dodum/60.woff2",
  "assets/fonts/gowun-dodum/61.woff2",
  "assets/fonts/gowun-dodum/62.woff2",
  "assets/fonts/gowun-dodum/63.woff2",
  "assets/fonts/gowun-dodum/64.woff2",
  "assets/fonts/gowun-dodum/65.woff2",
  "assets/fonts/gowun-dodum/93.woff2",
  "assets/fonts/gowun-dodum/94.woff2",
  "assets/fonts/gowun-dodum/95.woff2",
  "assets/fonts/gowun-dodum/96.woff2",
  "assets/fonts/gowun-dodum/97.woff2",
  "assets/fonts/gowun-dodum/98.woff2",
  "assets/fonts/gowun-dodum/99.woff2",
  "assets/fonts/gowun-dodum/100.woff2",
  "assets/fonts/gowun-dodum/101.woff2",
  "assets/fonts/gowun-dodum/102.woff2",
  "assets/fonts/gowun-dodum/103.woff2",
  "assets/fonts/gowun-dodum/104.woff2",
  "assets/fonts/gowun-dodum/105.woff2",
  "assets/fonts/gowun-dodum/106.woff2",
  "assets/fonts/gowun-dodum/107.woff2",
  "assets/fonts/gowun-dodum/108.woff2",
  "assets/fonts/gowun-dodum/109.woff2",
  "assets/fonts/gowun-dodum/110.woff2",
  "assets/fonts/gowun-dodum/111.woff2",
  "assets/fonts/gowun-dodum/112.woff2",
  "assets/fonts/gowun-dodum/113.woff2",
  "assets/fonts/gowun-dodum/114.woff2",
  "assets/fonts/gowun-dodum/115.woff2",
  "assets/fonts/gowun-dodum/116.woff2",
  "assets/fonts/gowun-dodum/117.woff2",
  "assets/fonts/gowun-dodum/118.woff2",
  "assets/fonts/gowun-dodum/119.woff2",
  "assets/fonts/gowun-dodum/latin-1.woff2",
  "assets/fonts/gowun-dodum/latin-2.woff2",
  "assets/fonts/gowun-dodum/latin-3.woff2",
  "css/tokens.css",
  "index.html",
  "js/core/date.js",
  "js/core/idle.js",
  "js/core/password.js",
  "js/core/router.js",
  "js/core/store.js",
  "js/data/animals.js",
  "js/data/emotions.js",
  "js/data/prompts.js",
  "js/diary.js",
  "js/main.js",
  "js/moods.js",
  "js/screens/calendar.js",
  "js/screens/draw.js",
  "js/screens/finish.js",
  "js/screens/guess.js",
  "js/screens/home.js",
  "js/screens/pick.js",
  "js/screens/review.js",
  "js/screens/setup.js",
  "js/screens/teacher.js",
  "js/screens/write.js",
  "js/ui.js",
  "js/wrapup-file.js",
  "manifest.webmanifest",
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('haru-app-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 저장해 둔 파일을 먼저 쓰고, 없으면 인터넷에서 받아옵니다. (같은 주소의 GET만)
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 영상은 조각(Range)으로 달라고 하므로, 저장해 둔 영상에서 그 조각만 잘라 줍니다
  if (req.headers.has('range')) { event.respondWith(rangeFromCache(req)); return; }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)),
  );
});

async function rangeFromCache(req) {
  const hit = await caches.match(req.url, { ignoreSearch: true });
  if (!hit) return fetch(req);
  const buf = await hit.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const size = buf.byteLength;
  let start = m && m[1] !== '' ? Number(m[1]) : 0;
  let end = m && m[2] !== '' ? Number(m[2]) : size - 1;
  if (m && m[1] === '' && m[2] !== '') { start = size - Number(m[2]); end = size - 1; }   // bytes=-500
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}
