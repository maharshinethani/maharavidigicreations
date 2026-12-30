import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Loader2, ExternalLink } from 'lucide-react';
import { PageHeader, AdminTable, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { Project, CaseStudy } from '@/types';

export default function CaseStudyList() {
  const [studies, setStudies] = useState<(CaseStudy & { projects: { slug: string; title: string } | null })[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      sb().from('case_studies').select('*, projects(slug, title)').order('updated_at', { ascending: false }),
      sb().from('projects').select('id, slug, title').eq('status', 'published').order('title'),
    ]).then(([cs, pr]) => {
      setStudies((cs.data as typeof studies) ?? []);
      setProjects((pr.data as Project[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const createFor = async (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;
    const { data, error } = await sb().from('case_studies')
      .insert({ project_id: projectId, title: `${project.title} Case Study`, blocks: [], status: 'draft' })
      .select('id')
      .single();
    if (!error && data) {
      window.location.assign(`/admin/case-studies/${data.id}`);
    }
  };

  const remove = async (cs: CaseStudy) => {
    if (!window.confirm(`Delete the case study "${cs.title}"?`)) return;
    await sb().from('case_studies').delete().eq('id', cs.id);
    load();
  };

  const withoutStudy = projects.filter((p) => !studies.some((cs) => cs.project_id === p.id));

  return (
    <>
      <PageHeader title="Case Studies" subtitle="Build custom drag-and-drop case studies for each project." />

      {withoutStudy.length > 0 && (
        <div className="card-surface mb-8 p-5">
          <h2 className="mb-3 text-sm font-semibold text-coolwhite">Create a case study for…</h2>
          <div className="flex flex-wrap gap-2">
            {withoutStudy.map((p) => (
              <button key={p.id} onClick={() => createFor(p.id)} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-coolwhite hover:border-cyan-accent/50 hover:text-cyan-accent">
                <Plus size={13} /> {p.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : studies.length === 0 ? (
        <p className="text-muted-text">No case studies yet. Create one from a project above.</p>
      ) : (
        <AdminTable headers={['Case Study', 'Project', 'Blocks', 'Status', 'Actions']}>
          {studies.map((cs) => (
            <tr key={cs.id} className="hover:bg-white/5">
              <td className="px-5 py-4 font-medium text-coolwhite">{cs.title}</td>
              <td className="px-5 py-4 text-muted-text">{cs.projects?.title ?? '—'}</td>
              <td className="px-5 py-4 text-muted-text">{(cs.blocks as unknown[]).length}</td>
              <td className="px-5 py-4"><StatusBadge status={cs.status} /></td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <Link to={`/admin/case-studies/${cs.id}`} aria-label="Edit in builder" className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Pencil size={15} /></Link>
                  {cs.projects && cs.status === 'published' && (
                    <Link to={`/portfolio/${cs.projects.slug}`} target="_blank" aria-label="View public page" className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><ExternalLink size={15} /></Link>
                  )}
                  <button onClick={() => remove(cs)} aria-label="Delete case study" className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </>
  );
}
