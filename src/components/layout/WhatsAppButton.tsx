import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { trackEvent } from '@/lib/analytics';

export function WhatsAppButton() {
  const { settings } = useSiteSettings();
  const { pathname } = useLocation();

  // Keep the floating action available on desktop only.
  const hidden = pathname.startsWith('/admin');

  if (hidden || !settings.whatsapp_number) return null;

  const href = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(settings.whatsapp_message)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent('whatsapp_click', { location: 'floating_button' })}
      aria-label="Chat with us on WhatsApp"
      className="group fixed right-5 z-40 hidden md:flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-[0_10px_30px_rgba(37,211,102,0.4)] transition-transform duration-300 hover:scale-110 bottom-5"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping group-hover:opacity-0" aria-hidden="true" />
      <MessageCircle size={26} className="relative text-white" fill="currentColor" />
    </a>
  );
}
