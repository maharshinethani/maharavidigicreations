import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Contact', to: '/contact' },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 shrink-0"
      aria-label="Maharavi Digi Creations home"
    >
      <img
        src="/image.png"
        alt="Maharavi Digi Creations logo"
        className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl object-contain shrink-0"
      />
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display font-bold text-coolwhite text-[18px] sm:text-[20px] tracking-[0.04em] whitespace-nowrap">
            Maharavi
          </span>
          <span className="block font-semibold text-[9px] tracking-[0.22em] uppercase text-muted-text">
            Digi Creations
          </span>
        </span>
      )}
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#070b18]/80 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(2,6,23,0.5)]'
          : 'bg-transparent'
      }`}
    >
      <nav
        className="container-pro flex h-16 items-center justify-between"
        aria-label="Main navigation"
      >
        <Logo />

        <ul className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative text-sm font-medium transition-colors duration-200 ${
                    isActive ? 'text-cyan-accent' : 'text-muted-text hover:text-coolwhite'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute -bottom-2 left-0 right-0 h-0.5 rounded-full bg-cyan-accent"
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <Link
            to="/contact"
            className="btn-primary text-sm text-white whitespace-nowrap"
          >
            Let&apos;s Talk
            <ArrowRight size={16} className="text-white" />
          </Link>
        </div>

        <button
          type="button"
          className={`md:hidden p-2 rounded-md border transition-colors ${
            open
              ? 'text-cyan-accent border-cyan-400/40 bg-cyan-400/10'
              : 'text-coolwhite border-white/15 bg-white/[0.03] hover:bg-white/[0.08]'
          }`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            {/* Transparent click-outside backdrop */}
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setOpen(false)}
              className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-transparent z-30"
            />

            {/* Flush under navbar, no gap, transparent glass */}
        
<motion.div
  id="mobile-nav-menu"
  initial={{ opacity: 0, y: -6 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -6 }}
  transition={{ duration: 0.16, ease: 'easeOut' }}
  className="md:hidden relative z-40 w-full border-t border-b border-white/10 bg-[#070b18]/75 backdrop-blur-xl shadow-[0_14px_32px_rgba(0,0,0,0.45)] rounded-b-[25px] overflow-hidden"
>
  <ul className="flex flex-col divide-y divide-white/[0.06]">
    {NAV_ITEMS.map((item) => (
      <li key={item.to}>
        <NavLink
          to={item.to}
          end={item.to === '/'}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `block px-4 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-cyan-400/15 text-cyan-300'
                : 'text-coolwhite/95 hover:bg-white/[0.05]'
            }`
          }
        >
          {item.label}
        </NavLink>
      </li>
    ))}
  </ul>

  <div className="px-4 py-2 border-t border-white/10 bg-transparent">
    <Link
      to="/contact"
      onClick={() => setOpen(false)}
      className="btn-primary w-full justify-center py-2 rounded-md text-sm !text-white"
    >
      <span className="text-white">Let&apos;s Talk</span>
      <ArrowRight size={15} className="text-white" />
    </Link>
  </div>
</motion.div>

          </>
        )}
      </AnimatePresence>
    </header>
  );
}