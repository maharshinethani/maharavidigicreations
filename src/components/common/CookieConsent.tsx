import { useEffect, useState } from 'react';
import { Cookie, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { readConsent, writeConsent } from '@/lib/consent';
type Panel = 'closed' | 'banner' | 'customize';

const OPTIONAL_TOGGLES: { key: 'analytics'; label: string; description: string }[] = [
  {
    key: 'analytics',
    label: 'Analytics cookies',
    description:
      'Help us understand how visitors use the site (which pages are popular, how long people stay) so we can improve it. Data is anonymised.',
  },
];

export function CookieConsent() {
  const [panel, setPanel] = useState<Panel>('closed');
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    if (!readConsent()) setPanel('banner');
    const reopen = () => setPanel('customize');
    window.addEventListener('mds:open-cookie-preferences', reopen);
    return () => window.removeEventListener('mds:open-cookie-preferences', reopen);
  }, []);

  const acceptAll = () => {
    writeConsent({ necessary: true, analytics: true });
    setPanel('closed');
  };

  const rejectOptional = () => {
    writeConsent({ necessary: true, analytics: false });
    setPanel('closed');
  };

  const saveCustomize = () => {
    writeConsent({ necessary: true, analytics });
    setPanel('closed');
  };

  return (
    <AnimatePresence>
      {panel !== 'closed' && (
        <>
          {panel === 'customize' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-midnight-deep/70 backdrop-blur-sm"
              onClick={() => setPanel('closed')}
              aria-hidden="true"
            />
          )}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            role="dialog"
            aria-modal="false"
            aria-label="Cookie consent"
            className={`fixed z-[70] inset-x-4 bottom-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-md ${
              panel === 'customize' ? 'sm:bottom-6' : ''
            }`}
            style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="card-surface p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal text-cyan-accent">
                    <Cookie size={17} />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-coolwhite">
                    {panel === 'banner' ? 'We value your privacy' : 'Cookie preferences'}
                  </h2>
                </div>
                {panel === 'customize' && (
                  <button
                    onClick={() => setPanel('closed')}
                    aria-label="Close cookie preferences"
                    className="rounded-lg p-1.5 text-muted-text hover:text-coolwhite hover:bg-white/5"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              {panel === 'banner' ? (
                <>
                  <p className="mt-3 text-sm text-muted-text leading-relaxed">
                    We use essential cookies to make our site work. With your consent, we&apos;d also
                    like to use analytics cookies to understand how the site is used. Read our{' '}
                    <Link to="/privacy-policy" className="text-cyan-accent hover:underline" onClick={() => setPanel('closed')}>
                      Privacy Policy
                    </Link>
                    .
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                    <button onClick={acceptAll} className="btn-primary flex-1 justify-center text-sm">
                      Accept All
                    </button>
                    <button onClick={rejectOptional} className="btn-secondary flex-1 justify-center text-sm">
                      Reject Optional
                    </button>
                    <button
                      onClick={() => {
                        setAnalytics(readConsent()?.analytics ?? false);
                        setPanel('customize');
                      }}
                      className="btn-secondary flex-1 justify-center text-sm"
                    >
                      Customize
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-4 space-y-3">
                    <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                      <input type="checkbox" checked disabled className="mt-1 accent-cyan-accent" />
                      <span>
                        <span className="block text-sm font-medium text-coolwhite">Strictly necessary</span>
                        <span className="mt-0.5 block text-xs text-muted-text">
                          Required for the site to function (security, session, consent storage). Always on.
                        </span>
                      </span>
                    </label>
                    {OPTIONAL_TOGGLES.map((t) => (
                      <label key={t.key} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 cursor-pointer hover:border-cyan-accent/40 transition-colors">
                        <input
                          type="checkbox"
                          checked={analytics}
                          onChange={(e) => setAnalytics(e.target.checked)}
                          className="mt-1 accent-cyan-accent"
                        />
                        <span>
                          <span className="block text-sm font-medium text-coolwhite">{t.label}</span>
                          <span className="mt-0.5 block text-xs text-muted-text">{t.description}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-5 flex gap-2.5">
                    <button onClick={saveCustomize} className="btn-primary flex-1 justify-center text-sm">
                      Save Preferences
                    </button>
                    <button onClick={acceptAll} className="btn-secondary flex-1 justify-center text-sm">
                      Accept All
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
