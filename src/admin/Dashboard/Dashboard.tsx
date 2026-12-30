import { useEffect, useState } from 'react';
import { Loader2, FolderKanban, Inbox, Globe, Newspaper, Activity, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import { useAuth } from '@/lib/authContext';
import type { Enquiry } from '@/types';

interface Stat { label: string; value: number; icon: typeof FolderKanban }

interface GaPoint {
  date: string;
  activeUsers: number;
  pageViews: number;
  sessions: number;
}

interface GaPayload {
  days: number;
  totals: { activeUsers: number; pageViews: number; sessions: number };
  series: GaPoint[];
}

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

  const [gaDays, setGaDays] = useState<7 | 14 | 30>(7);
  const [gaData, setGaData] = useState<GaPayload | null>(null);
  const [gaLoading, setGaLoading] = useState(true);
  const [gaError, setGaError] = useState<string | null>(null);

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

  useEffect(() => {
    let active = true;
    setGaLoading(true);
    setGaError(null);

    sb()
      .functions.invoke<GaPayload>('ga4-analytics', { body: { days: gaDays } })
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data?.series?.length) {
          setGaError(error?.message ?? 'GA4 API access pending');
          setGaData(null);
        } else {
          setGaData(data);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setGaError(err instanceof Error ? err.message : 'GA4 API access pending');
        setGaData(null);
      })
      .finally(() => {
        if (active) setGaLoading(false);
      });

    return () => {
      active = false;
    };
  }, [gaDays]);

  const maxViews = Math.max(1, ...(gaData?.series.map((s) => s.pageViews) ?? [1]));
  const maxStat = Math.max(1, ...stats.map((s) => s.value));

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

          <div className="card-surface mt-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-semibold text-coolwhite">Traffic Analytics</h2>
                <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                  {GA4_MEASUREMENT_ID} · Active
                </span>
              </div>

              <div className="flex items-center gap-2">
                {gaData && ([7, 14, 30] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setGaDays(d)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      gaDays === d
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40'
                        : 'bg-white/5 text-muted-text hover:text-coolwhite'
                    }`}
                  >
                    {d}d
                  </button>
                ))}
                <a
                  href="https://analytics.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/25"
                >
                  Open Google Analytics <ExternalLink size={15} />
                </a>
              </div>
            </div>

            {gaLoading ? (
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-text">
                <Loader2 className="animate-spin text-cyan-accent" size={16} /> Checking GA4 Data API...
              </div>
            ) : gaData ? (
              <>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-2xl font-bold text-coolwhite">{gaData.totals.activeUsers}</p>
                    <p className="text-xs text-muted-text">Active Users</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-2xl font-bold text-cyan-300">{gaData.totals.pageViews}</p>
                    <p className="text-xs text-muted-text">Page Views</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-2xl font-bold text-indigo-300">{gaData.totals.sessions}</p>
                    <p className="text-xs text-muted-text">Sessions</p>
                  </div>
                </div>

                <div className="mt-4 flex h-32 items-end gap-1.5 rounded-xl border border-white/10 bg-black/25 p-3">
                  {gaData.series.map((pt) => {
                    const heightPct = Math.max(8, Math.round((pt.pageViews / maxViews) * 100));
                    return (
                      <div
                        key={pt.date}
                        title={`${pt.date}: ${pt.pageViews} views, ${pt.activeUsers} users`}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-indigo-500/70 to-cyan-400/90 transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-muted-text">
                  Real GA4 charts need Viewer access on the GA4 property for the Edge Function. Meanwhile, below is a real bar chart of your Supabase counts ({gaError ?? 'no fabricated traffic data'}).
                </p>
                <div className="grid grid-cols-4 gap-3 rounded-xl border border-white/10 bg-black/25 p-4 items-end h-36">
                  {stats.map((s) => {
                    const pct = Math.max(10, Math.round((s.value / maxStat) * 100));
                    return (
                      <div key={s.label} className="flex flex-col items-center justify-end h-full gap-2">
                        <span className="text-xs font-semibold text-coolwhite">{s.value}</span>
                        <div
                          className="w-full max-w-14 rounded-t-md bg-gradient-to-t from-indigo-500/70 to-cyan-400/90"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[11px] text-muted-text text-center line-clamp-1">{s.label.replace('Published ', '')}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
