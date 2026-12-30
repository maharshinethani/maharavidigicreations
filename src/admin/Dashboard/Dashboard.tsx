import { useEffect, useState } from 'react';
import { Loader2, FolderKanban, Inbox, Globe, Newspaper, Activity, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import { useAuth } from '@/lib/authContext';
import type { Enquiry } from '@/types';

interface Stat { label: string; value: number; icon: typeof FolderKanban }

const GA4_MEASUREMENT_ID = 'G-H2S7JMF1HY';

export default function Dashboard() {
  const [stats, setStats] = useState<Stat[]>([
    { label: 'Published Projects', value: 0, icon: FolderKanban },
    { label: 'Total Enquiries', value: 0, icon: Inbox },
    { label: 'Published Services', value: 0, icon: Globe },
    { label: 'Blog Articles', value: 0, icon: Newspaper },
  ]);
  const [recent, setRecent] = useState<Enquiry[]>([]);
  const [activity, setActivity] = useState<{ id: string; action: string; entity: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    (async () => {
      const [proj, enq, svc, posts, recentEnq, logs] = await Promise.all([
        sb().from('projects').select('id', { count: 'exact', head: true }).eq('status', 'published'),
        sb().from('enquiries').select('id', { count: 'exact', head: true }),
        sb().from('services').select('id', { count: 'exact', head: true }).eq('status', 'published'),
        sb().from('blog_posts').select('id', { count: 'exact', head: true }),
        sb().from('enquiries').select('*').order('created_at', { ascending: false }).limit(5),
        sb().from('admin_activity_logs').select('id, action, entity, created_at').order('created_at', { ascending: false }).limit(8),
      ]);
      setStats([
        { label: 'Published Projects', value: proj.count ?? 0, icon: FolderKanban },
        { label: 'Total Enquiries', value: enq.count ?? 0, icon: Inbox },
        { label: 'Published Services', value: svc.count ?? 0, icon: Globe },
        { label: 'Blog Articles', value: posts.count ?? 0, icon: Newspaper },
      ]);
      setRecent((recentEnq.data as Enquiry[]) ?? []);
      setActivity((logs.data as typeof activity) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome back${user ? ', ' + (user.email ?? 'admin') : ''}. Here's an overview of your site.`} />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="card-surface p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal text-cyan-accent"><Icon size={18} /></span>
                <p className="mt-4 font-display text-3xl font-bold text-coolwhite">{value}</p>
                <p className="mt-1 text-xs text-muted-text">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-surface p-6">
              <h2 className="mb-4 font-semibold text-coolwhite">Recent Enquiries</h2>
              {recent.length === 0 ? (
                <p className="text-sm text-muted-text">No enquiries yet.</p>
              ) : (
                <ul className="space-y-3.5">
                  {recent.map((e) => (
                    <li key={e.id} className="flex items-start justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium text-coolwhite">{e.name}</p>
                        <p className="text-xs text-muted-text">{e.service ?? 'General enquiry'} · {new Date(e.created_at).toLocaleDateString('en-IN')}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${e.status === 'new' ? 'bg-cyan-500/10 text-cyan-300' : 'bg-white/5 text-muted-text'}`}>{e.status.replace('_', ' ')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card-surface p-6">
              <h2 className="mb-4 flex items-center gap-2 font-semibold text-coolwhite"><Activity size={16} className="text-cyan-accent" /> Recent Activity</h2>
              {activity.length === 0 ? (
                <p className="text-sm text-muted-text">No recorded activity yet.</p>
              ) : (
                <ul className="space-y-3">
                  {activity.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-muted-text">{a.action} {a.entity ? <span className="text-coolwhite">{a.entity}</span> : null}</span>
                      <span className="text-[11px] text-muted-text">{new Date(a.created_at).toLocaleString('en-IN')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card-surface mt-6 flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-semibold text-coolwhite">Traffic Analytics</h2>
                <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                  {GA4_MEASUREMENT_ID} · Active
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-text">
                GA4 tracking is live. Open Google Analytics Realtime for active visitors, and use the cards above for real Supabase counts.
              </p>
            </div>
            <a
              href="https://analytics.google.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/25"
            >
              Open Google Analytics <ExternalLink size={15} />
            </a>
          </div>
        </>
      )}
    </>
  );
}
