import { type ReactNode } from 'react';
import { X } from 'lucide-react';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-coolwhite">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-text">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={onClose}>
      <div
        className={`glass rounded-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[90vh] overflow-y-auto p-7`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-coolwhite">{title}</h2>
          <button onClick={onClose} aria-label="Close dialog" className="rounded-lg p-1.5 text-muted-text hover:text-coolwhite hover:bg-white/10">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-coolwhite">{label}</label>
      {children}
    </div>
  );
}

export function AdminTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="card-surface overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 text-left">
            {headers.map((h) => (
              <th key={h} className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-text">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">{children}</tbody>
      </table>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    draft: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    new: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    in_progress: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    closed: 'bg-white/5 text-muted-text border-white/10',
  };
  return (
    <span className={`inline-block rounded-full border px-3 py-1 text-[11px] font-medium ${styles[status] ?? styles.draft}`}>
      {status.replace('_', ' ')}
    </span>
  );
}
