import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { ArrowRight, Globe2, Sparkles } from 'lucide-react';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { trackEvent } from '@/lib/analytics';

function useCountUp(target: number, active: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 1600, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target]);

  return value;
}

function Counter({ label, value, suffix = '' }: { label: string; value: number; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setActive(true), { threshold: 0.4 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = useCountUp(value, active);
  return (
    <div ref={ref} className="card-surface p-6 text-center sm:p-8">
      <p className="bg-gradient-to-r from-cyan-accent to-lavender-soft bg-clip-text font-display text-4xl font-bold text-transparent md:text-5xl">
        {count}{suffix}
      </p>
      <p className="mt-2 text-sm text-muted-text">{label}</p>
    </div>
  );
}

function useViewportSize() {
  const [size, setSize] = useState({ isMobile: false, isTablet: false });

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      setSize({ isMobile: width < 768, isTablet: width >= 768 && width < 1024 });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return size;
}

function HeroParticles() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { isMobile, isTablet } = useViewportSize();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, mount.clientWidth / Math.max(mount.clientHeight, 1), 0.1, 1000);
    camera.position.z = 120;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const sizes: number[] = [];
    const colors: number[] = [];
    const particleCount = isMobile ? 500 : isTablet ? 1000 : 1800;
    const white = new THREE.Color('#ffffff');

    for (let index = 0; index < particleCount; index += 1) {
      vertices.push((Math.random() - 0.5) * 2000, (Math.random() - 0.5) * 2000, (Math.random() - 0.5) * 2000);
      sizes.push(Math.random() * 22 + 4);
      colors.push(white.r, white.g, white.b);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.ShaderMaterial({
      uniforms: { pointTexture: { value: new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/circle.png') } },
      vertexShader: 'attribute float size; attribute vec3 color; varying vec3 vColor; void main(){vColor=color; vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*(300.0/-mvPosition.z); gl_Position=projectionMatrix*mvPosition;}',
      fragmentShader: 'varying vec3 vColor; uniform sampler2D pointTexture; void main(){gl_FragColor=vec4(vColor,texture2D(pointTexture,gl_PointCoord).a*0.85);}',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      particles.rotation.x += 0.0015;
      particles.rotation.y += 0.0025;
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      camera.aspect = mount.clientWidth / Math.max(mount.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [isMobile, isTablet]);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" aria-hidden="true" />;
}

function GradientBlobs() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <motion.div animate={{ x: [0, 35, -15, 0], y: [0, 25, -10, 0], scale: [1, 1.08, 0.96, 1] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-gradient-to-br from-blue-600/30 via-cyan-600/20 to-transparent blur-[110px] sm:h-[28rem] sm:w-[28rem] sm:blur-[130px]" />
      <motion.div animate={{ x: [0, -30, 20, 0], y: [0, 30, -20, 0], scale: [1, 0.95, 1.1, 1] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} className="absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-gradient-to-bl from-cyan-400/25 via-blue-500/20 to-indigo-700/15 blur-[110px] sm:h-[26rem] sm:w-[26rem] sm:blur-[135px]" />
      <motion.div animate={{ x: [0, 25, -20, 0], y: [0, -25, 15, 0], scale: [1, 1.06, 0.98, 1] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} className="absolute -bottom-28 left-1/4 h-80 w-80 rounded-full bg-gradient-to-tr from-teal-700/25 via-cyan-500/20 to-blue-600/15 blur-[120px] sm:h-[30rem] sm:w-[30rem] sm:blur-[140px]" />
    </div>
  );
}

function createFallbackEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.CanvasTexture(canvas);

  const ocean = context.createLinearGradient(0, 0, 0, canvas.height);
  ocean.addColorStop(0, '#0b1836');
  ocean.addColorStop(0.5, '#122a5c');
  ocean.addColorStop(1, '#081229');
  context.fillStyle = ocean;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = 'rgba(125, 211, 252, 0.12)';
  context.lineWidth = 1;
  for (let position = 0; position <= canvas.width; position += 64) {
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();
  }
  for (let position = 0; position <= canvas.height; position += 64) {
    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }
  context.fillStyle = '#2d4b8e';
  [[190, 175, 70, 45], [235, 250, 45, 75], [515, 150, 42, 30], [525, 235, 52, 68], [665, 175, 110, 58], [690, 235, 32, 35], [805, 320, 48, 28]].forEach(([x, y, radiusX, radiusY]) => {
    context.beginPath();
    context.ellipse(x, y, radiusX, radiusY, -0.2, 0, Math.PI * 2);
    context.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function HeroGlobe() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { isMobile } = useViewportSize();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const width = mount.clientWidth || 520;
    const height = mount.clientHeight || 520;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 3.2;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const globe = new THREE.Group();
    globe.rotation.z = THREE.MathUtils.degToRad(23.5);
    scene.add(globe);
    const fallbackTexture = createFallbackEarthTexture();
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const earthMaterial = new THREE.MeshPhongMaterial({ map: fallbackTexture, specular: new THREE.Color('#38bdf8'), shininess: 18 });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), earthMaterial);
    globe.add(earth);
    let loadedTexture: THREE.Texture | null = null;
    loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg', (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      loadedTexture = texture;
      earthMaterial.map = texture;
      earthMaterial.needsUpdate = true;
      fallbackTexture.dispose();
    });

    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 vNormal; void main(){vNormal=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'varying vec3 vNormal; void main(){float intensity=pow(0.68-dot(vNormal,vec3(0.0,0.0,1.0)),3.0); gl_FragColor=vec4(0.22,0.74,0.97,1.0)*intensity*0.85;}',
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.09, 48, 48), atmosphereMaterial));
    scene.add(new THREE.AmbientLight('#93c5fd', 0.55));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.8);
    keyLight.position.set(4, 2.5, 4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#38bdf8', 0.85);
    rimLight.position.set(-4, -1.5, -3);
    scene.add(rimLight);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      earth.rotation.y += isMobile ? 0.0025 : 0.0035;
      renderer.render(scene, camera);
    };
    animate();
    const resize = () => {
      const nextWidth = mount.clientWidth || 520;
      const nextHeight = mount.clientHeight || 520;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      earth.geometry.dispose();
      earthMaterial.dispose();
      atmosphereMaterial.dispose();
      fallbackTexture.dispose();
      loadedTexture?.dispose();
      renderer.dispose();
    };
  }, [isMobile]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden="true">
      <div className="pointer-events-none absolute inset-4 rounded-full blur-2xl" style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(79,70,229,0.14) 55%, transparent 75%)' }} />
      <div ref={mountRef} className="h-full w-full" />
      <motion.div className="pointer-events-none absolute inset-0 flex items-center justify-center" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }} transition={{ opacity: { duration: 0.8, delay: 0.25 }, scale: { duration: 0.8, delay: 0.25 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}>
        <span
          className="font-display text-[6.5rem] font-bold leading-none select-none md:text-[8.5rem]"
          style={{
            background:
              'linear-gradient(135deg, #f7e8b0 0%, #d4a94a 35%, #8a6a1f 60%, #f0d78a 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 8px 28px rgba(2,6,23,0.75))',
          }}
        >
          M
        </span>
      </motion.div>
    </div>
  );
}

const HERO_HIGHLIGHTS = [
  { icon: Globe2, label: 'Web, Apps & Brand Systems' },
  { icon: Sparkles, label: 'Intelligent AI Solutions' },
];

export default function HeroSection() {
  const { settings } = useSiteSettings();
  const counters = settings.counters;

  return (
    <section className="public-hero-surface relative overflow-hidden pt-24 pb-16 text-coolwhite sm:pt-28 sm:pb-20 md:pt-32 md:pb-24">
      <GradientBlobs />
      <HeroParticles />
      <div className="container-pro relative z-10 grid min-w-0 items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <div className="min-w-0">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="section-eyebrow">Innovate. Design. Deliver.</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }} className="max-w-full break-words text-[clamp(2rem,8vw,2.75rem)] font-semibold leading-[1.12] text-coolwhite md:text-4xl lg:text-5xl xl:text-6xl">
            We Build Digital Experiences That <span className="bg-gradient-to-r from-cyan-accent to-lavender-soft bg-clip-text text-transparent">Matter.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="mt-5 max-w-xl text-sm leading-relaxed text-muted-text sm:text-base md:mt-6">
            From powerful websites to unforgettable brand identities and intelligent AI solutions, we turn ambitious ideas into exceptional digital experiences.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7 }} className="mt-6 flex min-w-0 flex-col items-start gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-3">
            {HERO_HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex w-fit max-w-full items-center justify-start gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-lavender-soft md:px-4 md:py-2">
                <Icon size={14} className="shrink-0 text-cyan-accent" />
                <span className="truncate">{label}</span>
              </span>
            ))}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }} className="mt-7 flex min-w-0 flex-col items-start gap-3 md:mt-9 md:flex-row md:flex-wrap md:items-center md:gap-4">
            <Link to="/contact" onClick={() => trackEvent('cta_click', { location: 'home_hero', label: 'start_project' })} className="btn-primary w-fit justify-center px-5 py-2.5 text-sm md:w-auto md:px-6 md:py-3 md:text-base">
              Start a Project <ArrowRight size={16} />
            </Link>
            <Link to="/portfolio" onClick={() => trackEvent('cta_click', { location: 'home_hero', label: 'explore_work' })} className="btn-secondary w-fit justify-center px-5 py-2.5 text-sm md:w-auto md:px-6 md:py-3 md:text-base">
              Explore Our Work
            </Link>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}><HeroGlobe /></motion.div>
      </div>
      <div className="relative z-10 pt-12 pb-4 sm:pt-16 md:pt-20" aria-label="Agency statistics">
        <div className="container-pro grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          <Counter label="Projects Completed" value={counters.projects_completed} />
          <Counter label="Services Offered" value={counters.services_offered} />
          <Counter label="Industries Served" value={counters.industries_served} />
          <Counter label="Client Satisfaction" value={counters.client_satisfaction} suffix="%" />
        </div>
      </div>
    </section>
  );
}