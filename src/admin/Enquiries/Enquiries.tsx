import { useEffect, useState } from 'react';
import { Loader2, Trash2, Mail, Phone, Building2 } from 'lucide-react';
import { PageHeader, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { Enquiry } from '@/types';

const STATUSES: Enquiry['status'][] = ['new', 'in_progress', 'closed'];

export default function Enquiries() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | Enquiry['status']>('all');

  const load = () => {
    setLoading(true);
    sb().from('enquiries').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setItems((data as Enquiry[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const setStatus = async (e: Enquiry, status: Enquiry['status']) => {
    await sb().from('enquiries').update({ status }).eq('id', e.id);
    load();
  };

  const remove = async (e: Enquiry) => {
    if (!window.confirm(`Delete enquiry from "${e.name}"?`)) return;
    await sb().from('enquiries').delete().eq('id', e.id);
    load();
  };

  const filtered = filter === 'all' ? items : items.filter((e) => e.status === filter);

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Project enquiries submitted through the website contact form." />

      <div className="mb-6 flex flex-wrap gap-2">
        {(['all', ...STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${filter === s ? 'bg-cyan-accent text-midnight-deep' : 'border border-white/10 bg-white/5 text-muted-text hover:text-coolwhite'}`}
          >
            {s === 'all' ? 'All' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : filtered.length === 0 ? (
        <p className="text-muted-text">No enquiries yet.</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((e) => (
            <div key={e.id} className="card-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="font-semibold text-coolwhite">{e.name}</h2>
                    <StatusBadge status={e.status} />
                    {e.reference_id && <span className="rounded-full bg-cyan-accent/10 px-2.5 py-1 text-[11px] font-medium tracking-wide text-cyan-accent">{e.reference_id}</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-text">
                    <a href={`mailto:${e.email}`} className="flex items-center gap-1.5 hover:text-cyan-accent"><Mail size={13} /> {e.email}</a>
                    {e.phone && <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 hover:text-cyan-accent"><Phone size={13} /> {e.phone}</a>}
                    {e.company && <span className="flex items-center gap-1.5"><Building2 size={13} /> {e.company}</span>}
                    <span>{new Date(e.created_at).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={e.status}
                    onChange={(ev) => setStatus(e, ev.target.value as Enquiry['status'])}
                    className="input-field text-xs w-auto py-1.5"
                    aria-label="Change enquiry status"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                  <button onClick={() => remove(e)} aria-label="Delete enquiry" className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                {e.service && <span className="rounded-full bg-royal/50 px-3 py-1 text-lavender-soft">{e.service}</span>}
                {e.budget && <span className="rounded-full bg-royal/50 px-3 py-1 text-lavender-soft">{e.budget}</span>}
                {e.timeline && <span className="rounded-full bg-royal/50 px-3 py-1 text-lavender-soft">{e.timeline}</span>}
              </div>
              {e.message && <p className="mt-3 text-sm text-muted-text leading-relaxed whitespace-pre-line">{e.message}</p>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
