import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Copy, Home, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useSeo } from '@/lib/seo';

export default function ThankYou() {
  const [searchParams] = useSearchParams();
  const referenceId = searchParams.get('id');
  const [copied, setCopied] = useState(false);

  useSeo({
    title: 'Thank You | Maharavi Digi Solutions',
    description: 'Your project enquiry has been received. The Maharavi Digi Solutions team will get back to you shortly.',
    robots: 'noindex,nofollow',
    canonical: '/thank-you',
  });

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copyRef = async () => {
    if (!referenceId) return;
    try {
      await navigator.clipboard.writeText(referenceId);
      setCopied(true);
    } catch {
      // clipboard unavailable — the reference is still visible on screen
    }
  };

  return (
    <div className="public-page-surface min-h-screen flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30">
          <CheckCircle2 size={40} className="text-emerald-400" />
        </div>
        <h1 className="mt-7 font-display text-3xl md:text-4xl font-semibold text-coolwhite">
          Thank you — we&apos;ve received your enquiry.
        </h1>
        <p className="mt-4 text-muted-text leading-relaxed">
          Our team will review your project details and get back to you within one business day
          with next steps.
        </p>

        {referenceId && (
          <div className="public-cta-surface mt-7 card-surface p-5">
            <p className="text-xs uppercase tracking-wider text-muted-text">Your reference number</p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-display text-2xl font-semibold tracking-wider text-cyan-accent">{referenceId}</span>
              <button
                onClick={copyRef}
                aria-label="Copy reference number"
                className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/5 transition-colors"
              >
                <Copy size={16} />
              </button>
            </div>
            {copied && <p className="mt-2 text-xs text-emerald-300" role="status">Copied to clipboard</p>}
            <p className="mt-3 text-xs text-muted-text">Keep this reference handy — quoting it helps us find your enquiry quickly.</p>
          </div>
        )}

        <div className="mt-9 flex flex-col sm:flex-row justify-center gap-3">
          <Link to="/" className="btn-primary justify-center">
            <Home size={16} /> Back to Home
          </Link>
          <Link to="/services" className="btn-secondary justify-center">
            <Sparkles size={16} /> Explore Services <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
