import { useMemo } from 'react';

interface BookViewerProps {
  images: string[];
  alt?: string;
}

/*
 * Image-only five-image 3D book viewer rendered inside a sandboxed iframe.
 * Page sequence: cover = image 1; turn 1 = images 2|3; turn 2 = images 4|5.
 */
export default function BookViewer({ images, alt }: BookViewerProps) {
  const srcDoc = useMemo(() => buildDoc(images, alt), [images, alt]);
  if (images.length < 5) return null;

  return (
    <iframe
      title="3D book viewer"
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      className="w-full border-0"
      style={{ height: 520 }}
    />
  );
}

function buildDoc(images: string[], alt?: string): string {
  const label = (n: number) => (alt ? `${alt} — page ${n}`.replace(/&/g, '&amp;').replace(/"/g, '&quot;') : `Book page ${n}`);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 24px;
    gap: 20px;
  }
  .book-scene {
    width: min(620px, 92vw);
    aspect-ratio: 1.5;
    perspective: 1800px;
  }
  .book {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
  }
  .page {
    position: absolute;
    top: 0;
    width: 50%;
    height: 100%;
    transform-style: preserve-3d;
    transform-origin: left center;
    transition: transform 1.1s cubic-bezier(0.4, 0.05, 0.2, 1);
  }
  .page .side {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    overflow: hidden;
    background: #171a45;
    box-shadow: 0 18px 48px rgba(0,0,0,0.5);
  }
  .page .side img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    filter: brightness(1.04);
  }
  .page .side.front { border-radius: 6px 12px 12px 6px; }
  .page .side.back { transform: rotateY(180deg); border-radius: 12px 6px 6px 12px; }
  .left-static {
    position: absolute;
    left: 0;
    top: 0;
    width: 50%;
    height: 100%;
    border-radius: 12px 6px 6px 12px;
    overflow: hidden;
    background: #171a45;
    box-shadow: inset -14px 0 24px rgba(0,0,0,0.35), 0 18px 48px rgba(0,0,0,0.5);
  }
  .left-static img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .right-static {
    position: absolute;
    right: 0;
    top: 0;
    width: 50%;
    height: 100%;
    border-radius: 6px 12px 12px 6px;
    overflow: hidden;
    background: #171a45;
    box-shadow: inset 14px 0 24px rgba(0,0,0,0.35), 0 18px 48px rgba(0,0,0,0.5);
  }
  .right-static img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .right-static:empty { background: #0d0f24; }
  .spine {
    position: absolute;
    left: 50%;
    top: 0;
    width: 10px;
    height: 100%;
    transform: translateX(-50%);
    background: linear-gradient(to right, rgba(0,0,0,0.35), rgba(0,0,0,0.12), rgba(0,0,0,0.35));
    z-index: 5;
    pointer-events: none;
  }
  .controls { display: flex; gap: 10px; }
  .controls button {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid rgba(168,166,245,0.25);
    background: rgba(23,26,69,0.7);
    color: #a8a6f5;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.25s, color 0.25s;
  }
  .controls button:hover { background: rgba(56,189,248,0.2); color: #38bdf8; }
  .controls svg { width: 20px; height: 20px; }
  @media (prefers-reduced-motion: reduce) {
    .page { transition: none; }
  }
</style>
</head>
<body>
  <div class="book-scene">
    <div class="book" id="book">
      <div class="left-static" id="leftStatic"></div>
      <div class="right-static" id="rightStatic"></div>
      <div class="spine"></div>
      <div class="page" id="page1" style="left: 50%; z-index: 4;">
        <div class="side front"><img src="${images[0]}" alt="${label(1)}" /></div>
        <div class="side back"><img src="${images[1]}" alt="${label(2)}" /></div>
      </div>
      <div class="page" id="page2" style="left: 50%; z-index: 3;">
        <div class="side front"><img src="${images[2]}" alt="${label(3)}" /></div>
        <div class="side back"><img src="${images[3]}" alt="${label(4)}" /></div>
      </div>
    </div>
  </div>
  <div class="controls">
    <button id="prevBtn" aria-label="Previous page">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
    </button>
    <button id="nextBtn" aria-label="Next page">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  </div>
<script>
(function () {
  var state = 0; // 0 = cover, 1 = first turn, 2 = second turn
  var book = document.getElementById('book');
  var leftStatic = document.getElementById('leftStatic');
  var rightStatic = document.getElementById('rightStatic');
  var p1 = document.getElementById('page1');
  var p2 = document.getElementById('page2');

  function render() {
    // Explicit z-index reset every render so round-trips (next/next/prev/prev)
    // always repaint the correct spread.
    p1.style.zIndex = '4';
    p2.style.zIndex = '3';
    if (state >= 1) p2.style.zIndex = '4';
    if (state === 0) {
      // Closed cover: page1 front (image 1) on the right; left half closed/dark.
      p1.style.transform = 'rotateY(0deg)';
      p2.style.transform = 'rotateY(0deg)';
    } else if (state === 1) {
      // Turn 1: page1 flipped, left = image 2 (its back), right = image 3 (page2 front).
      p1.style.transform = 'rotateY(-180deg)';
      p2.style.transform = 'rotateY(0deg)';
      p2.style.zIndex = '4';
    } else {
      // Turn 2: both flipped, left = image 4 (page2 back), right = image 5 (static).
      p1.style.transform = 'rotateY(-180deg)';
      p2.style.transform = 'rotateY(-180deg)';
      rightStatic.innerHTML = '<img src="${images[4]}" alt="${label(5)}" />';
    }
    if (state !== 2) rightStatic.innerHTML = '';
    if (state === 0) leftStatic.innerHTML = '';
    else leftStatic.innerHTML = '';
  }

  document.getElementById('nextBtn').addEventListener('click', function () {
    if (state < 2) { state++; render(); }
  });
  document.getElementById('prevBtn').addEventListener('click', function () {
    if (state > 0) { state--; render(); }
  });
  book.addEventListener('click', function () {
    if (state < 2) { state++; render(); }
  });

  render();
})();
</script>
</body>
</html>`;
}
