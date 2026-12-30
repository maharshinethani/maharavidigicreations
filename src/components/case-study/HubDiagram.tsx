import { useMemo } from 'react';
import { DEFAULT_HUB_NODES } from './hubNodes';

/*
 * Animated Project Hub Diagram rendered inside a sandboxed iframe.
 * Light background with lavender/pink/cyan radial gradients and a subtle grid.
 * Dark theme swaps the palette for a cinematic navy look. Labels are
 * customizable via block data (centerLabel + nodes); defaults keep the
 * original six-node diagram.
 */

export interface HubDiagramProps {
  centerLabel?: string;
  nodes?: string[];
  theme?: 'light' | 'dark';
}

const ICONS: Record<string, string> = {
  pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
  life: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/>',
};

export default function HubDiagram({ centerLabel = 'Your project', nodes, theme = 'light' }: HubDiagramProps) {
  const srcDoc = useMemo(() => buildDoc(centerLabel, nodes, theme), [centerLabel, nodes, theme]);
  return (
    <iframe
      title="Project hub diagram"
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      className="w-full rounded-2xl border border-white/10"
      style={{ height: 700 }}
    />
  );
}

function buildDoc(centerLabel: string, nodes: string[] | undefined, theme: string): string {
  const dark = theme === 'dark';
  const labels = DEFAULT_HUB_NODES.map((def, i) => (nodes?.[i] || def).slice(0, 40));

  const NODES = [
    { label: labels[0], angle: -90, icon: 'pen' },
    { label: labels[1], angle: -30, icon: 'code' },
    { label: labels[2], angle: 30, icon: 'check' },
    { label: labels[3], angle: 90, icon: 'search' },
    { label: labels[4], angle: 150, icon: 'server' },
    { label: labels[5], angle: 210, icon: 'life' },
  ];

  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const nodesSvg = NODES.map((n, i) => {
    const rad = (n.angle * Math.PI) / 180;
    const cx = 310 + 215 * Math.cos(rad);
    const cy = 310 + 215 * Math.sin(rad);
    return { ...n, cx, cy, i };
  });

  const c = dark
    ? { bodyBg: '#0a0e1a', cardBg: '#111830', cardBorder: '#26304d', label: '#f1f0ff', iconBg: '#16203a', icon: '#7dd3fc', wire: '#38bdf8', glow: 'rgba(56,189,248,0.25)', ring: '#334166' }
    : { bodyBg: '#f8f9ff', cardBg: '#ffffff', cardBorder: '#eef2ff', label: '#1e1b4b', iconBg: '#ede9fe', icon: '#6d4aff', wire: '#3b82f6', glow: 'rgba(124,92,255,0.28)', ring: '#c4b5fd' };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: ${c.bodyBg};
    font-family: 'Inter', system-ui, sans-serif;
    overflow-x: hidden;
  }
  ${dark ? `body::before {
    content: '';
    position: fixed;
    inset: 0;
    background:
      radial-gradient(circle at top left, rgba(56,189,248,0.12), transparent 40%),
      radial-gradient(circle at bottom right, rgba(99,102,241,0.14), transparent 45%);
    pointer-events: none;
  }` : `body::before {
    content: '';
    position: fixed;
    inset: 0;
    background:
      radial-gradient(circle at top left, rgba(196,181,253,0.25), transparent 40%),
      radial-gradient(circle at top right, rgba(251,207,232,0.22), transparent 40%),
      radial-gradient(circle at bottom center, rgba(103,232,249,0.18), transparent 45%);
    pointer-events: none;
  }`}
  ${dark ? `body::after {
    content: '';
    position: fixed;
    inset: 0;
    background-image: linear-gradient(rgba(56,189,248,0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(56,189,248,0.05) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }` : `body::after {
    content: '';
    position: fixed;
    inset: 0;
    background-image: linear-gradient(rgba(99,102,241,0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,102,241,0.045) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }`}
  .wrapper { width: 620px; max-width: 100%; aspect-ratio: 1; position: relative; z-index: 1; }
  svg.wires { position: absolute; inset: 0; width: 100%; height: 100%; }
  .orbit-ring { transform-origin: 310px 310px; animation: spin 42s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .center-node {
    position: absolute;
    left: 50%; top: 50%;
    width: 146px; height: 146px;
    margin: -73px 0 0 -73px;
    border-radius: 50%;
    background: linear-gradient(135deg, #7c5cff, #6344f5);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 6px;
    color: #fff;
    box-shadow: 0 20px 44px ${c.glow}, 0 0 0 14px ${dark ? 'rgba(56,189,248,0.08)' : 'rgba(196,181,253,0.18)'};
    animation: pop 0.65s cubic-bezier(0.34,1.56,0.64,1) both, float 2.4s ease-in-out 0.65s infinite;
  }
  .center-node svg { width: 34px; height: 34px; animation: rocketmove 2.4s ease-in-out infinite; }
  .center-node span { font-size: 14px; font-weight: 600; }
  @keyframes pop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes rocketmove { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-5px) rotate(6deg); } }
  .node-card {
    position: absolute;
    width: 156px;
    background: ${c.cardBg};
    border-radius: 18px;
    border: 1px solid ${c.cardBorder};
    box-shadow: 0 10px 30px ${c.glow};
    padding: 14px;
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    transform: translate(-50%, -50%);
    opacity: 0;
    animation: appear 0.65s cubic-bezier(0.22,1,0.36,1) forwards;
    transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s;
    cursor: default;
    text-align: center;
  }
  .node-card:hover {
    transform: translate(-50%, -58%) scale(1.04);
    box-shadow: 0 18px 40px ${c.glow};
  }
  .node-card:hover .icon-box { background: ${c.icon}; color: ${dark ? '#0a0e1a' : '#fff'}; transform: rotate(-6deg) scale(1.08); }
  .node-card .icon-box {
    width: 44px; height: 44px;
    border-radius: 12px;
    background: ${c.iconBg};
    color: ${c.icon};
    display: flex; align-items: center; justify-content: center;
    transition: background 0.25s, color 0.25s, transform 0.25s;
  }
  .node-card .icon-box svg { width: 20px; height: 20px; }
  .node-card .label { font-size: 13px; font-weight: 600; color: ${c.label}; }
  @keyframes appear { from { opacity: 0; transform: translate(-50%,-50%) scale(0.85); } to { opacity: 1; transform: translate(-50%,-50%) scale(1); } }
  .wire { stroke-dasharray: 600; stroke-dashoffset: 600; animation: draw 0.7s ease forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  .pulse { animation: travel 2.8s linear infinite; }
  @keyframes travel {
    0% { offset-distance: 0%; opacity: 0; }
    12% { opacity: 1; }
    88% { opacity: 1; }
    100% { offset-distance: 100%; opacity: 0; }
  }
  @media (max-width: 600px) {
    .wrapper { width: 96vw; }
    .center-node { width: 112px; height: 112px; margin: -56px 0 0 -56px; }
    .center-node svg { width: 24px; height: 24px; }
    .center-node span { font-size: 12px; }
    .node-card { width: 108px; padding: 11px 8px; }
    .node-card .icon-box { width: 36px; height: 36px; }
    .node-card .icon-box svg { width: 16px; height: 16px; }
    .node-card .label { font-size: 11px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .orbit-ring, .center-node, .pulse { animation: none; }
    .node-card { animation-duration: 0.01s; }
  }
</style>
</head>
<body>
  <div class="wrapper">
    <svg class="wires" viewBox="0 0 620 620" fill="none">
      <g class="orbit-ring">
        <circle cx="310" cy="310" r="215" stroke="${c.ring}" stroke-width="1.5" stroke-dasharray="7 10"/>
      </g>
      ${nodesSvg.map((n) => {
        const rad = (n.angle * Math.PI) / 180;
        const sx = 310 + 73 * Math.cos(rad);
        const sy = 310 + 73 * Math.sin(rad);
        const ex = n.cx, ey = n.cy;
        const mx = (sx + ex) / 2, my = (sy + ey) / 2;
        return `<line class="wire" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${c.wire}" stroke-width="2.5" stroke-linecap="round" style="animation-delay:${n.i * 0.15}s"/>
        <circle class="pulse" r="3" fill="${c.icon}" style="offset-path: path('M ${sx} ${sy} L ${mx} ${my} L ${ex} ${ey}'); offset-rotate: 0deg; animation-delay: ${n.i * 0.45}s"/>`;
      }).join('')}
    </svg>
    <div class="center-node">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>
      <span>${esc(centerLabel).slice(0, 40)}</span>
    </div>
    ${nodesSvg.map((n, i) => `
    <div class="node-card" style="left: ${(n.cx / 620) * 100}%; top: ${(n.cy / 620) * 100}%; animation-delay: ${0.3 + i * 0.12}s;">
      <div class="icon-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon]}</svg>
      </div>
      <span class="label">${esc(n.label)}</span>
    </div>`).join('')}
  </div>
</body>
</html>`;
}
