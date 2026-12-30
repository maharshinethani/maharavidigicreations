import { Reveal } from '@/components/common/Reveal';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { useSeo } from '@/lib/seo';
import { openCookiePreferences } from '@/lib/consent';

export default function CookiePolicy() {
  const { settings } = useSiteSettings();

  useSeo({
    title: 'Cookie Policy | Maharavi Digi Solutions',
    description: 'Learn which cookies Maharavi Digi Solutions uses and how to manage your preferences.',
    canonical: '/cookie-policy',
  });

  return (
    <div className="pt-16">
      <div className="container-pro max-w-3xl py-16">
        <Reveal>
          <h1 className="text-4xl font-semibold text-coolwhite">Cookie Policy</h1>
          <p className="mt-2 text-sm text-muted-text">Last updated: {new Date().getFullYear()}</p>
          <div className="mt-10 space-y-6 text-muted-text leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">What cookies are used?</h2>
              <p className="mt-2">This website uses a small, necessary preference record to remember your cookie choice. Optional analytics cookies are only enabled when you choose to allow them.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">Analytics cookies</h2>
              <p className="mt-2">If enabled, Google Analytics helps us understand which pages are useful and how visitors navigate the website. We do not enable this until you give permission, and the measurement configuration anonymises IP addresses.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">Managing your choice</h2>
              <p className="mt-2">You can change your optional analytics choice at any time. Your preference is stored in your browser and does not contain your name, email address, or enquiry details.</p>
              <button onClick={openCookiePreferences} className="btn-secondary mt-4 text-sm">Manage Cookie Preferences</button>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">Questions</h2>
              <p className="mt-2">For questions about cookies or privacy, email {settings.email}.</p>
            </section>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
