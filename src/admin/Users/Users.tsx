import { useEffect, useState } from 'react';
import { Loader2, ShieldCheck, KeyRound } from 'lucide-react';
import { PageHeader, AdminTable, Field } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import { useAuth } from '@/lib/authContext';

interface Row {
  id: string;
  username: string;
  role: string;
  email: string | null;
  created_at: string;
}

export default function Users() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [newPw, setNewPw] = useState('');
  const { changePassword } = useAuth();
  const [msg, setMsg] = useState('');

  useEffect(() => {
    // The profiles table is row-locked to the signed-in admin; email comes from auth.
    sb().from('profiles').select('id, username, role, created_at').order('created_at').then(({ data, error }) => {
      if (error) setLoadError('Could not load user accounts: ' + error.message);
      setRows((data as Row[]) ?? []);
      setLoading(false);
    });
  }, []);

  const resetOwnPassword = async () => {
    if (newPw.length < 8) { setMsg('Password must be at least 8 characters.'); return; }
    const { error } = await changePassword(newPw);
    setMsg(error ? `Failed: ${error}` : 'Your password has been updated.');
    if (!error) setNewPw('');
  };

  return (
    <>
      <PageHeader title="Admin Users" subtitle="Accounts with access to this admin panel. Registration is disabled; accounts are provisioned by the super admin." />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : loadError ? (
        <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300" role="alert">{loadError}</p>
      ) : (
        <AdminTable headers={['Username', 'Role', 'Created', 'Status']}>
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-white/5">
              <td className="px-5 py-4 font-medium text-coolwhite">{r.username}</td>
              <td className="px-5 py-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-cyan-accent"><ShieldCheck size={13} /> {r.role}</span>
              </td>
              <td className="px-5 py-4 text-xs text-muted-text">{new Date(r.created_at).toLocaleDateString('en-IN')}</td>
              <td className="px-5 py-4 text-xs text-emerald-300">Active</td>
            </tr>
          ))}
        </AdminTable>
      )}

      <div className="card-surface mt-8 max-w-lg p-6 space-y-4">
        <h2 className="flex items-center gap-2 font-semibold text-coolwhite"><KeyRound size={16} className="text-cyan-accent" /> Change My Password</h2>
        <p className="text-xs text-muted-text">Handled entirely by Supabase Authentication.</p>
        <Field label="New password">
          <input type="password" className="input-field" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="At least 8 characters" />
        </Field>
        <button onClick={resetOwnPassword} className="btn-secondary text-sm">Update Password</button>
        {msg && <p className="text-xs text-muted-text">{msg}</p>}
      </div>
    </>
  );
}
