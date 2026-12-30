import { useEffect, useState } from 'react';
import { Loader2, Trash2, Mail } from 'lucide-react';
import { PageHeader, AdminTable } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { ContactMessage } from '@/types';

export default function Messages() {
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    sb().from('contact_messages').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setItems((data as ContactMessage[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const markRead = async (m: ContactMessage, read: boolean) => {
    await sb().from('contact_messages').update({ read }).eq('id', m.id);
    load();
  };

  const remove = async (m: ContactMessage) => {
    if (!window.confirm(`Delete message from "${m.name}"?`)) return;
    await sb().from('contact_messages').delete().eq('id', m.id);
    load();
  };

  return (
    <>
      <PageHeader title="Contact Messages" subtitle="Short messages sent through contact channels." />
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : items.length === 0 ? (
        <p className="text-muted-text">No messages yet.</p>
      ) : (
        <AdminTable headers={['From', 'Message', 'Received', 'Actions']}>
          {items.map((m) => (
            <tr key={m.id} className={`hover:bg-white/5 ${m.read ? '' : 'bg-cyan-500/[0.04]'}`}>
              <td className="px-5 py-4">
                <p className="font-medium text-coolwhite">{m.name}</p>
                <a href={`mailto:${m.email}`} className="flex items-center gap-1.5 text-xs text-muted-text hover:text-cyan-accent"><Mail size={12} /> {m.email}</a>
              </td>
              <td className="px-5 py-4 max-w-md">
                {m.subject && <p className="text-xs font-medium text-lavender-soft">{m.subject}</p>}
                <p className="text-sm text-muted-text line-clamp-3">{m.message}</p>
              </td>
              <td className="px-5 py-4 text-xs text-muted-text">{new Date(m.created_at).toLocaleString('en-IN')}</td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  {!m.read && (
                    <button onClick={() => markRead(m, true)} className="text-xs text-cyan-accent hover:underline">Mark read</button>
                  )}
                  <button onClick={() => remove(m)} aria-label="Delete message" className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </>
  );
}
