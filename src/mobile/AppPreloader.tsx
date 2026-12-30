import { useEffect, useMemo, useRef, useState } from 'react';

interface AppPreloaderProps {
  onComplete: () => void;
}

declare global {
  interface Window {
    THREE?: any;
    __MR_THREE_PROMISE__?: Promise<any>;
  }
}

function loadThreeOnce() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.THREE) return Promise.resolve(window.THREE);
  if (window.__MR_THREE_PROMISE__) return window.__MR_THREE_PROMISE__;

  window.__MR_THREE_PROMISE__ = new Promise((resolve) => {
    const existing = document.querySelector('script[data-mr-three="true"]');
    if (existing) {
      if (window.THREE) {
        resolve(window.THREE);
        return;
      }
      existing.addEventListener('load', () => resolve(window.THREE || null), { once: true });
      existing.addEventListener('error', () => resolve(null), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.async = true;
    script.dataset.mrThree = 'true';
    script.onload = () => resolve(window.THREE || null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });

  return window.__MR_THREE_PROMISE__;
}

function getStatusLabel(pct: number) {
  if (pct < 35) return 'INITIALIZING CORE';
  if (pct < 72) return 'CRAFTING DIMENSIONS';
  if (pct < 96) return 'WEAVING DIGITAL CRAFT';
  return 'WELCOME TO MR ADMIN';
}

export function AppPreloader({ onComplete }: AppPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);
  const globeWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      setFading(true);
      const t = setTimeout(() => {
        setHidden(true);
        onComplete?.();
      }, 250);
      return () => clearTimeout(t);
    }

    const duration = 3200;
    let rafId = 0;
    let fadeTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / duration, 1);

      const eased =
        raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

      setProgress(eased * 100);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        fadeTimer = setTimeout(() => setFading(true), 220);
        hideTimer = setTimeout(() => {
          setHidden(true);
          onComplete?.();
        }, 720);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [onComplete]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    let cancelled = false;

    const playWelcomeVoice = () => {
      if (cancelled || document.visibilityState === 'hidden') return;

      window.speechSynthesis.cancel();

      const welcome = new SpeechSynthesisUtterance(
        'Welcome to Maharavi Admin.'
      );
      welcome.lang = 'en-US';
      welcome.rate = 0.88;
      welcome.pitch = 1.0;
      welcome.volume = 1;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((voice) =>
          /female|samantha|zira|aria|jenny|google us english/i.test(voice.name)
        ) || voices.find((voice) => voice.lang?.toLowerCase().startsWith('en'));

      if (preferredVoice) welcome.voice = preferredVoice;
      window.speechSynthesis.speak(welcome);
    };

    const welcomeTimer = window.setTimeout(playWelcomeVoice, 500);

    return () => {
      cancelled = true;
      window.clearTimeout(welcomeTimer);
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    const container = globeWrapRef.current;
    if (!container || hidden) return;

    let animFrameId = 0;
    let renderer: any;
    let disposed = false;

    const textures: any[] = [];
    const geometries: any[] = [];
    const materials: any[] = [];

    loadThreeOnce().then((THREE) => {
      if (disposed || !THREE || !globeWrapRef.current) return;

      const size = 220;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0.05, 3.35);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(size, size);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0x163875, 1.0);
      scene.add(ambientLight);

      const sunLight = new THREE.DirectionalLight(0xfff2cf, 2.0);
      sunLight.position.set(3.2, 2.0, 2.8);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0x00e5ff, 1.5);
      rimLight.position.set(-2.8, -1.4, -1.8);
      scene.add(rimLight);

      const goldLight = new THREE.PointLight(0xffcf66, 1.2, 8);
      goldLight.position.set(0, 1.4, 2.4);
      scene.add(goldLight);

      const earthGroup = new THREE.Group();
      earthGroup.rotation.z = THREE.MathUtils.degToRad(16);
      earthGroup.rotation.x = THREE.MathUtils.degToRad(8);
      scene.add(earthGroup);

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');

      const earthMap = loader.load(
        'https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/textures/planets/earth_atmos_2048.jpg'
      );
      const earthSpec = loader.load(
        'https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/textures/planets/earth_specular_2048.jpg'
      );
      const cloudMap = loader.load(
        'https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/textures/planets/earth_clouds_1024.png'
      );
      textures.push(earthMap, earthSpec, cloudMap);

      const earthGeo = new THREE.SphereGeometry(1, 64, 64);
      const earthMat = new THREE.MeshPhongMaterial({
        map: earthMap,
        color: new THREE.Color(0x2a88ff),
        specularMap: earthSpec,
        specular: new THREE.Color(0x7be0ff),
        shininess: 28,
        emissive: new THREE.Color(0x061938),
        emissiveIntensity: 0.45,
      });
      geometries.push(earthGeo);
      materials.push(earthMat);

      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      earthMesh.rotation.y = THREE.MathUtils.degToRad(-75);
      earthGroup.add(earthMesh);

      const cloudGeo = new THREE.SphereGeometry(1.015, 64, 64);
      const cloudMat = new THREE.MeshLambertMaterial({
        map: cloudMap,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      });
      geometries.push(cloudGeo);
      materials.push(cloudMat);

      const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
      cloudMesh.rotation.y = THREE.MathUtils.degToRad(-75);
      earthGroup.add(cloudMesh);

      const atmosGeo = new THREE.SphereGeometry(1.042, 64, 64);
      const atmosMat = new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(0.14, 0.72, 1.0, 1.0) * intensity * 1.35;
          }
        `,
      });
      geometries.push(atmosGeo);
      materials.push(atmosMat);

      const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
      earthGroup.add(atmosMesh);

      const ringGeo = new THREE.TorusGeometry(1.22, 0.008, 16, 120);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf3c65f,
        transparent: true,
        opacity: 0.45,
      });
      geometries.push(ringGeo);
      materials.push(ringMat);

      const orbitRing = new THREE.Mesh(ringGeo, ringMat);
      orbitRing.rotation.x = THREE.MathUtils.degToRad(68);
      orbitRing.rotation.y = THREE.MathUtils.degToRad(18);
      scene.add(orbitRing);

      let lastTime = performance.now();
      const animate = (now: number) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) * 0.001, 0.05);
        lastTime = now;

        earthMesh.rotation.y += dt * 0.34;
        cloudMesh.rotation.y += dt * 0.42;
        orbitRing.rotation.z -= dt * 0.28;

        renderer.render(scene, camera);
        animFrameId = requestAnimationFrame(animate);
      };
      animFrameId = requestAnimationFrame(animate);
    });

    return () => {
      disposed = true;
      if (animFrameId) cancelAnimationFrame(animFrameId);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [hidden]);

  const universeParticles = useMemo(
    () =>
      Array.from({ length: 84 }, (_, i) => {
        const palette = ['#00f0ff', '#ffd97d', '#ff3b9a', '#b8dcff'];
        const color = palette[i % palette.length];
        const top = ((i * 37) % 96) + 2;
        const left = ((i * 53) % 96) + 2;
        const size = i % 6 === 0 ? 2.8 : i % 3 === 0 ? 2.1 : 1.4;
        const dur = 22 + (i % 15);
        const delay = -((i * 1.7) % 24);
        const dirX = i % 3 === 0 ? 1 : -1;
        const dirY = i % 2 === 0 ? 1 : -1;

        return {
          top: `${top}%`,
          left: `${left}%`,
          color,
          size,
          dur: `${dur}s`,
          delay: `${delay}s`,
          fx: `${dirX * (30 + (i % 36))}vw`,
          fy: `${dirY * (30 + (i % 36))}vh`,
        };
      }),
    []
  );

  if (hidden) return null;

  const pct = Math.min(100, Math.round(progress));
  const statusLabel = getStatusLabel(pct);

  return (
    <div
      aria-label="Loading Maharavi Admin"
      className={`safe-area-top safe-area-bottom fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#00022e] transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundImage: `
          radial-gradient(circle at 50% 40%, rgba(24, 88, 178, 0.28), transparent 56%),
          radial-gradient(circle at 16% 20%, rgba(0, 229, 255, 0.12), transparent 44%),
          radial-gradient(circle at 84% 80%, rgba(168, 42, 118, 0.14), transparent 46%),
          linear-gradient(155deg, #000109 0%, #010536 52%, #01020d 100%)
        `,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,217,125,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,217,125,0.35) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(circle at 50% 50%, black 25%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 25%, transparent 78%)',
        }}
      />

      <div className="pointer-events-none fixed inset-0 h-screen w-screen overflow-hidden">
        {universeParticles.map((p, idx) => (
          <span
            key={idx}
            style={
              {
                top: p.top,
                left: p.left,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                boxShadow: `0 0 ${p.size * 3.5}px ${p.color}`,
                '--fx': p.fx,
                '--fy': p.fy,
                animation: `universeDrift ${p.dur} linear ${p.delay} infinite`,
              } as React.CSSProperties
            }
            className="absolute rounded-full will-change-transform"
          />
        ))}
      </div>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center px-6 text-center">
        <div className="mr-stage relative flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56">
          <div className="mr-halo-ring pointer-events-none absolute h-[86%] w-[86%] rounded-full border border-[#f3c65f]/25" />

          <div
            className="mr-globe-zoom pointer-events-none absolute z-[1] h-[50%] w-[50%] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(0, 212, 255, 0.36) 0%, rgba(243, 198, 95, 0.14) 58%, transparent 82%)',
              boxShadow: '0 0 42px rgba(24, 148, 255, 0.42)',
            }}
          />

          <div
            ref={globeWrapRef}
            className="mr-globe-zoom pointer-events-none relative z-[2] flex h-[48%] w-[48%] items-center justify-center rounded-full ring-1 ring-[#f3c65f]/60 shadow-[0_0_24px_rgba(243,198,95,0.22)] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full [&>canvas]:rounded-full [&>canvas]:object-contain"
          />

          <svg
            className="mr-letter-m pointer-events-none absolute inset-0 z-[4] h-full w-full overflow-visible"
            viewBox="0 0 500 500"
          >
            <defs>
              <linearGradient id="mrGoldFace" x1="10%" y1="6%" x2="90%" y2="94%">
                <stop offset="0%" stopColor="#fff9d6" />
                <stop offset="22%" stopColor="#f6cb64" />
                <stop offset="48%" stopColor="#b57414" />
                <stop offset="75%" stopColor="#ffe694" />
                <stop offset="100%" stopColor="#7a4806" />
              </linearGradient>
              <linearGradient id="mrGoldBevel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#573103" />
                <stop offset="50%" stopColor="#9c6112" />
                <stop offset="100%" stopColor="#261301" />
              </linearGradient>
              <filter id="mrEmblemShadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow
                  dx="0"
                  dy="12"
                  stdDeviation="9"
                  floodColor="#00030b"
                  floodOpacity="0.95"
                />
              </filter>
            </defs>

            <text
              x="254"
              y="347"
              textAnchor="middle"
              fontFamily="'Cinzel', Georgia, serif"
              fontWeight="900"
              fontSize="278"
              fill="url(#mrGoldBevel)"
              stroke="#3a1f02"
              strokeWidth="6"
              strokeLinejoin="round"
              filter="url(#mrEmblemShadow)"
            >
              M
            </text>

            <text
              x="247"
              y="340"
              textAnchor="middle"
              fontFamily="'Cinzel', Georgia, serif"
              fontWeight="900"
              fontSize="278"
              fill="url(#mrGoldFace)"
              stroke="#fff4be"
              strokeWidth="2.2"
              strokeLinejoin="round"
            >
              M
            </text>
          </svg>

          <div className="mr-flare">
            <div className="mr-flare-core" />
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div className="relative">
            <h1
              className="mr-cinematic-title bg-gradient-to-b from-[#fff9d4] via-[#f4c762] to-[#985e12] bg-clip-text text-2xl font-black text-transparent uppercase sm:text-4xl"
              style={{ fontFamily: "'Cinzel', Sora, sans-serif" }}
            >
              MAHARAVI
            </h1>
            <span
              aria-hidden="true"
              className="mr-title-sheen pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent bg-clip-text text-2xl font-black text-transparent uppercase sm:text-4xl"
              style={{ fontFamily: "'Cinzel', Sora, sans-serif" }}
            >
              MAHARAVI
            </span>
          </div>

          <p className="mr-sub-tagline mt-1.5 text-[10px] font-semibold tracking-[0.42em] text-[#9be7ff]/80 uppercase sm:text-[11px]">
            ADMIN CONSOLE
          </p>

          <div className="mr-loader-reveal mt-5 w-64 sm:w-80">
            <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b87b1e] via-[#ffe08a] to-[#00f0ff] shadow-[0_0_12px_rgba(0,240,255,0.55)] transition-[width] duration-75 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] font-semibold tracking-[0.24em] uppercase">
              <span className="text-[#f8e2a6]/80">{statusLabel}</span>
              <span className="font-mono text-[#fff6c2]">{pct}%</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes universeDrift {
          0% { transform: translate3d(0, 0, 0) scale(0.85); opacity: 0; }
          12% { opacity: 0.9; }
          50% { opacity: 1; }
          88% { opacity: 0.85; }
          100% { transform: translate3d(var(--fx), var(--fy), 0) scale(0.85); opacity: 0; }
        }
        .mr-stage { animation: mrStageFloat 5.5s ease-in-out 2.5s infinite; }
        @keyframes mrStageFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .mr-halo-ring {
          opacity: 0;
          animation: mrHaloFadeIn 1s ease-out 0.6s forwards, mrHaloSpin 18s linear 0.6s infinite;
        }
        .mr-halo-ring::before {
          content: '';
          position: absolute;
          top: -3px;
          left: 50%;
          width: 6px;
          height: 6px;
          margin-left: -3px;
          border-radius: 9999px;
          background: #00f0ff;
          box-shadow: 0 0 10px #00f0ff;
        }
        @keyframes mrHaloFadeIn {
          from { opacity: 0; transform: scale(0.82); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes mrHaloSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .mr-globe-zoom {
          opacity: 0;
          transform: scale(0.22);
          animation: mrGlobeZoomIn 1.15s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
        }
        @keyframes mrGlobeZoomIn {
          0% { opacity: 0; transform: scale(0.22); filter: blur(8px) brightness(1.25); }
          100% { opacity: 1; transform: scale(1); filter: blur(0px) brightness(1); }
        }
        .mr-letter-m {
          transform-origin: 50% 52%;
          opacity: 0;
          transform: scale(1.45) translateY(-12px);
          animation: mrRevealM 0.95s cubic-bezier(0.16, 1, 0.3, 1) 1.2s forwards;
        }
        @keyframes mrRevealM {
          0% { opacity: 0; transform: scale(1.45) translateY(-12px); filter: blur(8px) brightness(1.6); }
          65% { opacity: 1; transform: scale(0.98) translateY(2px); filter: blur(0px) brightness(1.15); }
          100% { opacity: 1; transform: scale(1) translateY(0px); filter: blur(0px) brightness(1); }
        }
        .mr-flare {
          position: absolute;
          top: 72%;
          left: 78%;
          width: 52px;
          height: 52px;
          pointer-events: none;
          z-index: 7;
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.2);
          animation: mrIgniteFlare 0.5s cubic-bezier(0.16, 1, 0.3, 1) 2.05s forwards, mrPulseFlare 3.2s ease-in-out 2.6s infinite;
        }
        .mr-flare::before, .mr-flare::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, #ffffff 0%, #ffe699 30%, transparent 72%);
        }
        .mr-flare::before { width: 100%; height: 2px; }
        .mr-flare::after { width: 2px; height: 100%; }
        .mr-flare-core {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 12px;
          height: 12px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 0%, #ffd56b 45%, transparent 75%);
        }
        @keyframes mrIgniteFlare {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.2) rotate(-35deg); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(0deg); }
        }
        @keyframes mrPulseFlare {
          0%, 100% { opacity: 0.72; transform: translate(-50%, -50%) scale(0.9); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.14); }
        }
        .mr-cinematic-title {
          letter-spacing: 0.32em;
          opacity: 0;
          transform: translateY(12px) scale(0.95);
          animation: mrCinematicReveal 0.9s cubic-bezier(0.16, 1, 0.3, 1) 1.85s forwards;
        }
        @keyframes mrCinematicReveal {
          0% { opacity: 0; letter-spacing: 0.52em; transform: translateY(12px) scale(0.95); filter: blur(6px); }
          100% { opacity: 1; letter-spacing: 0.28em; transform: translateY(0px) scale(1); filter: blur(0px); }
        }
        .mr-title-sheen {
          letter-spacing: 0.28em;
          opacity: 0;
          clip-path: inset(0 100% 0 0);
          animation: mrSheenSweep 2s ease-in-out 2.55s infinite;
        }
        @keyframes mrSheenSweep {
          0% { opacity: 0; clip-path: inset(0 100% 0 0); }
          25% { opacity: 0.9; }
          65% { opacity: 0.9; clip-path: inset(0 0% 0 0); }
          100% { opacity: 0; clip-path: inset(0 0% 0 100%); }
        }
        .mr-sub-tagline {
          opacity: 0;
          transform: translateY(6px);
          animation: mrFadeSlideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) 2.0s forwards;
        }
        .mr-loader-reveal {
          opacity: 0;
          transform: translateY(8px);
          animation: mrFadeSlideUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) 2.25s forwards;
        }
        @keyframes mrFadeSlideUp {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0px); }
        }
      `}</style>
    </div>
  );
}