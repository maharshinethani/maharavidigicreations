import { useMemo } from 'react';

interface CoinViewerProps {
  images: string[];
}

/*
 * Image-only 3D coin viewer rendered inside a sandboxed iframe.
 * All markup/JS lives in the generated document; no text nodes are rendered.
 */
export default function CoinViewer({ images }: CoinViewerProps) {
  const srcDoc = useMemo(() => buildDoc(images.slice(0, 2)), [images]);

  if (images.length < 2) return null;

  return (
    <iframe
      title="3D image viewer"
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      className="w-full border-0"
      style={{ height: 480 }}
    />
  );
}

function buildDoc(images: string[]): string {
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
    height: 480px;
    padding: 12px;
    gap: 14px;
    font-family: sans-serif;
  }
  .scene {
    width: min(320px, 80vw);
    aspect-ratio: 1;
    perspective: 1200px;
    cursor: pointer;
  }
  .coin {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    transition: transform 1s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 24px;
  }
  .coin .face {
    position: absolute;
    inset: 0;
    border-radius: 24px;
    overflow: hidden;
    backface-visibility: hidden;
    box-shadow: 0 24px 60px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.08);
  }
  .coin .face img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    filter: brightness(1.05) contrast(1.03);
  }
  .coin .face::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(115deg, rgba(255,255,255,0.14) 0%, transparent 35%, transparent 65%, rgba(0,0,0,0.12) 100%);
    pointer-events: none;
  }
  .coin .back { transform: rotateY(180deg); }
  .controls {
    display: flex;
    gap: 10px;
  }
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
    .coin { transition: none; }
  }
</style>
</head>
<body>
  <div class="scene" id="scene">
    <div class="coin" id="coin">
      <div class="face front"><img src="${images[0]}" alt="" /></div>
      <div class="face back"><img src="${images[1]}" alt="" /></div>
    </div>
  </div>
  <div class="controls">
    <button id="autoBtn" aria-label="Toggle auto rotation">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>
    </button>
    <button id="prevBtn" aria-label="Previous">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
    </button>
    <button id="nextBtn" aria-label="Next">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  </div>
<script>
(function () {
  var IMAGES = ${JSON.stringify(images)};
  var coin = document.getElementById('coin');
  var scene = document.getElementById('scene');
  var rotation = 0;
  var auto = true;
  var raf = null;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tick() {
    rotation += 0.35;
    coin.style.transform = 'rotateY(' + rotation + 'deg)';
    raf = requestAnimationFrame(tick);
  }
  function startAuto() { if (!raf && !reduceMotion) raf = requestAnimationFrame(tick); }
  function stopAuto() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  scene.addEventListener('click', function () {
    stopAuto();
    auto = false;
    rotation = Math.round(rotation / 180) * 180 + 180;
    coin.style.transform = 'rotateY(' + rotation + 'deg)';
  });

  document.getElementById('autoBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    auto = !auto;
    if (auto) startAuto(); else stopAuto();
  });

  document.getElementById('prevBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    stopAuto(); auto = false;
    rotation -= 180;
    coin.style.transform = 'rotateY(' + rotation + 'deg)';
  });

  document.getElementById('nextBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    stopAuto(); auto = false;
    rotation += 180;
    coin.style.transform = 'rotateY(' + rotation + 'deg)';
  });

  startAuto();
})();
</script>
</body>
</html>`;
}
