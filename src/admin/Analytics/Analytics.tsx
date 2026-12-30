import { PageHeader } from '@/admin/components/ui';
import { useSeo } from '@/lib/seo';
import { BarChart3, ExternalLink } from 'lucide-react';
import { useSiteSettings } from '@/lib/useSiteSettings';

export default function Analytics() {
  const { settings } = useSiteSettings();
  useSeo({ title: 'Admin Analytics', description: 'Analytics.', robots: 'noindex,nofollow' });

  const gaId = settings.ga4_measurement_id;

  return (
    <>
      <PageHeader title="Analytics" subtitle="Real visitor traffic, connected through Google Analytics 4." />
      <div className="card-surface max-w-2xl p-8">
        {gaId ? (
          <>
            <p className="flex items-center gap-2 text-sm text-emerald-300">
              <BarChart3 size={16} /> GA4 is connected with measurement ID <code className="text-coolwhite">{gaId}</code>.
            </p>
            <p className="mt-4 text-sm text-muted-text leading-relaxed">
              Visitor traffic reporting lives in your Google Analytics account to keep this dashboard honest — the admin panel does not fabricate numbers. Open Google Analytics to see sessions, sources and conversions.
            </p>
            <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="btn-secondary mt-6 text-sm">
              Open Google Analytics <ExternalLink size={14} />
            </a>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-text leading-relaxed">
              No Google Analytics 4 property is connected yet. Add your Measurement ID (starts with <code className="text-cyan-accent">G-</code>) in{' '}
              <span className="text-coolwhite">Settings → Integrations</span>, and tracking will be enabled site-wide automatically.
            </p>
            <p className="mt-4 text-xs text-muted-text">
              This panel intentionally shows no traffic numbers until a real analytics connection exists.
            </p>
          </>
        )}
      </div>
    </>
  );
}
