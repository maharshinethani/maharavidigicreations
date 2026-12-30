import { Link } from 'react-router-dom';
import { Mail, MessageCircle, MapPin, Instagram, Linkedin, Twitter, Youtube, Facebook } from 'lucide-react';
import { Logo } from './Navbar';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { openCookiePreferences } from '@/lib/consent';

const SERVICE_LINKS = [
  { to: '/services/website-development', label: 'Website Development' },
  { to: '/services/logo-designing', label: 'Logo Designing' },
  { to: '/services/brand-identity', label: 'Brand Identity' },
  { to: '/services/cards-menu-invitations', label: 'Cards, Menu & Invitations' },
  { to: '/services/seo-optimization', label: 'SEO Optimization' },
  { to: '/services/ai-video-generation', label: 'AI Video Generation' },
  { to: '/services/ai-calling-agents', label: 'AI Calling Agents' },
  { to: '/services/ai-working-agents', label: 'AI Working Agents' },
];

export function Footer() {
  const { settings } = useSiteSettings();

  return (
    <footer className="border-t border-white/10 bg-midnight-deep">
      <div className="container-pro py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted-text leading-relaxed">
            Creative digital solutions and intelligent AI experiences. We build premium websites, brands and AI-powered systems for ambitious businesses.
          </p>
          <div className="mt-5 flex gap-3">
            {[
              { icon: Instagram, key: 'instagram', label: 'Instagram' },
              { icon: Linkedin, key: 'linkedin', label: 'LinkedIn' },
              { icon: Twitter, key: 'twitter', label: 'Twitter' },
              { icon: Youtube, key: 'youtube', label: 'YouTube' },
              { icon: Facebook, key: 'facebook', label: 'Facebook' },
            ].map(({ icon: Icon, key, label }) => {
              const url = settings.social_links?.[key];
              if (!url) return null;
              return (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-muted-text hover:text-cyan-accent hover:border-cyan-accent/50 transition-colors"
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-coolwhite">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About' },
              { to: '/services', label: 'Services' },
              { to: '/portfolio', label: 'Portfolio' },
              
              { to: '/contact', label: 'Contact' },
        
              { to: '/terms-and-conditions', label: 'Terms and Conditions' },
            ].map((l) => (
              <li key={l.to + l.label}>
                <Link to={l.to} className="text-muted-text hover:text-cyan-accent transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-coolwhite">Services</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {SERVICE_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-muted-text hover:text-cyan-accent transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-coolwhite">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-text">
            <li className="flex items-start gap-2.5">
              <Mail size={16} className="mt-0.5 shrink-0 text-cyan-accent" />
              <a href={`mailto:${settings.email}`} className="hover:text-cyan-accent transition-colors break-all">{settings.email}</a>
            </li>
            {settings.whatsapp_number ? (
           <li className="flex items-start gap-2.5">
  <MessageCircle size={16} className="mt-0.5 shrink-0 text-cyan-accent" />
  <a
    href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(settings.whatsapp_message)}`}
    target="_blank"
    rel="noopener noreferrer"
    className="hover:text-cyan-accent transition-colors"
  >
    +{settings.whatsapp_number}
  </a>
</li>
            ) : null}
            {settings.address ? (
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-cyan-accent" />
                <span>{settings.address}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-pro py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-text">
          <p>© {new Date().getFullYear()} {settings.site_name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button onClick={openCookiePreferences} className="hover:text-cyan-accent transition-colors">Cookie preferences</button>
            <p className="tracking-wide">{settings.tagline}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
