import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AppPreloaderProps {
  onComplete: () => void;
}

export function AppPreloader({ onComplete }: AppPreloaderProps) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const revealTimer = setTimeout(() => {
      setDone(true);
    }, 1400);
    const completeTimer = setTimeout(onComplete, 1900);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center safe-area-top safe-area-bottom"
          style={{ background: 'radial-gradient(circle at 30% 20%, #101830 0%, #0a0e1a 60%, #050810 100%)' }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          aria-label="Loading Maharavi Admin"
        >
          <motion.div
            className="relative"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <motion.span
              className="block font-display font-bold text-7xl"
              style={{
                background: 'linear-gradient(135deg, #67e8f9 0%, #3b82f6 35%, #6366f1 70%, #22d3ee 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: 'drop-shadow(0 0 28px rgba(59,130,246,0.45))',
              }}
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 1.4, ease: 'easeInOut', repeat: 1 }}
            >
              M
            </motion.span>
            <motion.div
              className="absolute -inset-8 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.18), transparent 70%)' }}
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
          </motion.div>
          <motion.p
            className="mt-6 text-[11px] uppercase tracking-[0.3em] text-muted-text"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 0.9, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Maharavi Admin
          </motion.p>
          <motion.div
            className="mt-6 h-[3px] w-28 rounded-full overflow-hidden bg-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <motion.div
              className="h-full w-1/2 rounded-full"
              style={{ background: 'linear-gradient(90deg, #22d3ee, #3b82f6)' }}
              animate={{ x: ['-100%', '220%'] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
