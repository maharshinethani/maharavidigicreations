import { Reveal } from '@/components/common/Reveal';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { useSeo } from '@/lib/seo';

export default function Terms() {
  const { settings } = useSiteSettings();
  useSeo({
    title: 'Terms and Conditions | Maharavi Digi Solutions',
    description: 'Terms and conditions for using the Maharavi Digi Solutions website and services.',
    canonical: '/terms-and-conditions',
  });

  return (
    <div className="pt-16">
      <div className="container-pro max-w-3xl py-16">
        <Reveal>
          <h1 className="text-4xl font-semibold text-coolwhite">Terms and Conditions</h1>
          <p className="mt-2 text-sm text-muted-text">Last updated: {new Date().getFullYear()}</p>
          <div className="mt-10 space-y-6 text-muted-text leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">1. Services</h2>
              <p className="mt-2">{settings.site_name} provides website development, design, SEO and AI solutions. The specific scope, timeline and price for every project are defined in a written proposal agreed before work begins.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">2. Payments</h2>
              <p className="mt-2">Projects typically begin with an advance payment. Payment schedules are stated in each project proposal. Delivered work remains our property until invoices are settled in full.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">3. Revisions</h2>
              <p className="mt-2">Each project includes the revision rounds stated in the proposal. Additional revisions or scope changes are quoted separately.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">4. Intellectual Property</h2>
              <p className="mt-2">Upon full payment, final deliverables created for your project become your property. We may showcase completed work in our portfolio unless agreed otherwise.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">5. Website Content</h2>
              <p className="mt-2">Content on this website is for general information. Descriptions of services do not constitute a binding offer; all engagements are confirmed by individual agreement.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">6. Liability</h2>
              <p className="mt-2">We work carefully and professionally, but our total liability for any claim related to our services is limited to the amount paid for the specific engagement.</p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-coolwhite">7. Contact</h2>
              <p className="mt-2">Questions about these terms can be sent to {settings.email}.</p>
            </section>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
