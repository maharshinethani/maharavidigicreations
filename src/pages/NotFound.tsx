import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Compass, Home, Sparkles } from 'lucide-react';
import { useSeo } from '@/lib/seo';

export default function NotFound() {
  const reduceMotion = useReducedMotion() ?? false;

  useSeo({
    title: 'Page Not Found | Maharavi Digi Solutions',
    description: 'The page you are looking for does not exist. Explore our services or head back to the Maharavi Digi Solutions home page.',
    robots: 'noindex,nofollow',
    canonical: '/404',
  });

  return (
    <div className="public-page-surface min-h-screen flex items-center justify-center p-6 pt-24 overflow-x-clip">
      <div className="public-hero-surface absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="relative text-center max-w-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative"
        >
          <motion.p
            className="font-display text-[7rem] md:text-[10rem] font-bold leading-none text-transparent bg-clip-text bg-gradient-to-r from-cyan-accent via-violet to-lavender-soft"
            {...(reduceMotion
              ? {}
              : {
                  animate: { y: [0, -8, 0] },
                  transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' as const },
                })}
          >
            404
          </motion.p>
          <motion.span
            className="absolute -right-6 top-2 text-cyan-accent/60"
            {...(reduceMotion
              ? {}
              : {
                  animate: { rotate: 360 },
                  transition: { duration: 14, repeat: Infinity, ease: 'linear' as const },
                })}
            aria-hidden="true"
          >
            <Compass size={40} />
          </motion.span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="mt-2 font-display text-2xl md:text-3xl font-semibold text-coolwhite"
        >
          This page drifted off the map.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mt-3 text-muted-text leading-relaxed"
        >
          The page you&apos;re looking for doesn&apos;t exist, was renamed, or has moved.
          Let&apos;s get you back on track.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="mt-9 flex flex-col sm:flex-row justify-center gap-3"
        >
          <Link to="/" className="btn-primary justify-center">
            <Home size={16} /> Back to Home
          </Link>
          <Link to="/services" className="btn-secondary justify-center">
            <Sparkles size={16} /> Explore Services <ArrowRight size={15} />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
