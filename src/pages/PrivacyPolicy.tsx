import { Reveal } from '@/components/common/Reveal';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { useSeo } from '@/lib/seo';

export default function PrivacyPolicy() {
  const { settings } = useSiteSettings();
  useSeo({
    title: 'Privacy Policy | Maharavi Digi Solutions',
    description: 'How Maharavi Digi Solutions collects, uses and protects your information.',
    canonical: '/privacy-policy',
  });

  return (
    <div className="pt-16">
      <div className="container-pro max-w-3xl py-16">
        <Reveal>
          <h1 className="text-4xl font-semibold text-coolwhite">Privacy Policy</h1>
          <p className="mt-2 text-sm text-muted-text">Last updated: {new Date().getFullYear()}</p>
          <div className="mt-10 space-y-6 text-muted-text leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">1. Information We Collect</h2>
              <p className="mt-2">When you submit an enquiry or contact form, we collect the details you provide: your name, email address, phone number, company name and project information.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">2. How We Use Your Information</h2>
              <p className="mt-2">We use your information solely to respond to enquiries, prepare quotes, deliver services and communicate about your projects. We do not sell or share your personal data with third parties for marketing.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">3. Data Storage</h2>
              <p className="mt-2">Form submissions are stored securely in our managed database with access restricted to authorised team members.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">4. Analytics</h2>
              <p className="mt-2">We may use privacy-respecting analytics to understand site traffic. No personally identifiable information is shared with analytics providers without consent.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">5. Cookies and Preferences</h2>
              <p className="mt-2">We use a necessary browser preference to remember your cookie choice. Optional analytics cookies are loaded only after you give consent. You can change your choice from the Cookie Policy page or the footer.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">6. Retention and Your Rights</h2>
              <p className="mt-2">You may request access to, correction of, or deletion of your personal data at any time by contacting us at {settings.email}.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">7. Contact</h2>
              <p className="mt-2">For privacy questions, email {settings.email}.</p>
            </section>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
