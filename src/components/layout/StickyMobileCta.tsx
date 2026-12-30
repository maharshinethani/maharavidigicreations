import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { trackEvent } from '@/lib/analytics';

export function StickyMobileCta() {
  const { pathname } = useLocation();
  const { settings } = useSiteSettings();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const isOpen = openForPath === pathname;

  // Hidden on admin + thank-you pages.
  const hidden = pathname.startsWith('/admin') || pathname === '/thank-you';
  if (hidden) return null;

  const cleanWa = (settings?.whatsapp_number ?? '').replace(/[^\d]/g, '');
  const waMessage =
    settings?.whatsapp_message || 'Hi! I would like to chat with your team.';
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`
    : '';

  const brandName = settings?.site_name || 'Maharavi digitals';
  const greetingText =
    (settings as { whatsapp_greeting?: string } | undefined)?.whatsapp_greeting ||
    "Hi! 👋 Have a project in mind? Let's bring your digital vision to life. Connect with our team today!";

  const logoSrc = '/image.png';

  const handleToggle = () => {
    const next = !isOpen;
    setOpenForPath(next ? pathname : null);
    trackEvent(next ? 'whatsapp_widget_open' : 'whatsapp_widget_close', {
      location: 'sticky_mobile_cta',
    });
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Floating Chat Popover */}
      <div
        aria-hidden={!isOpen}
        className={`w-[320px] max-w-[calc(100vw-2rem)] origin-bottom-right overflow-hidden rounded-2xl border border-black/5 bg-[#f5f3ee] shadow-2xl transition-all duration-300 ease-out ${
          isOpen
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-4 scale-90 opacity-0'
        }`}
      >
        {/* Dark Emerald Header */}
        <div className="flex items-center justify-between bg-[#0f5c43] px-4 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 rounded-full bg-white p-0.5 shadow-sm">
              {!avatarBroken ? (
                <img
                  src={logoSrc}
                  alt={brandName}
                  onError={() => setAvatarBroken(true)}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-[#0f5c43]">
                  {brandName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span
                className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#25D366]"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight">
                {brandName}
              </p>
              <p className="text-xs font-medium text-white/90">Online now</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpenForPath(null)}
            aria-label="Close WhatsApp chat"
            className="touch-manipulation rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3.5 p-4">
          <div className="rounded-2xl rounded-tl-sm bg-white p-3.5 text-[13px] leading-relaxed text-slate-700 shadow-sm">
            {greetingText}
          </div>

          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('whatsapp_click', { location: 'sticky_mobile_cta_popup' })
              }
              className="flex w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-[#22c55e] px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#16a34a] active:scale-[0.99]"
            >
              <MessageCircle size={18} className="fill-current" />
              <span>Start Chat</span>
            </a>
          ) : (
            <div className="rounded-xl bg-white/80 px-3 py-2 text-center text-xs text-slate-500">
              WhatsApp number not configured.
            </div>
          )}
        </div>
      </div>

      {/* Rotating Floating Action Button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close WhatsApp chat' : 'Open WhatsApp chat'}
        className="group relative flex h-[54px] w-[54px] touch-manipulation items-center justify-center rounded-full bg-[#1db954] text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-[#16a34a] active:scale-95"
      >
        <span
          className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out ${
            isOpen
              ? 'rotate-90 scale-0 opacity-0'
              : 'rotate-0 scale-100 opacity-100'
          }`}
        >
          <MessageCircle size={24} className="fill-current" />
        </span>

        <span
          className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out ${
            isOpen
              ? 'rotate-0 scale-100 opacity-100'
              : '-rotate-90 scale-0 opacity-0'
          }`}
        >
          <X size={24} strokeWidth={2.5} />
        </span>
      </button>
    </div>
  );
}