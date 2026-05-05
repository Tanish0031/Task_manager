import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectAPI, userAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Alert, Modal, EmptyState, ConfirmDialog } from '../components/common';
import { Plus, FolderKanban, Trash2, Edit2, Users, ArrowRight } from 'lucide-react';

const PROJECT_COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ef4444','#14b8a6'];

const ProjectForm = ({ initial, onSubmit, users, loading }) => {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    color: initial?.color || PROJECT_COLORS[0],
    memberIds: initial?.members?.map((m) => m._id || m) || [],
  });

  const toggle = (id) => setForm((f) => ({
    ...f,
    memberIds: f.memberIds.includes(id) ? f.memberIds.filter((x) => x !== id) : [...f.memberIds, id],
  }));

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Project Name *</label>
        <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="My awesome project" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input resize-none h-20" value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="What is this project about?" />
      </div>
      <div>
        <label className="label">Color</label>
        <div className="flex gap-2 flex-wrap">
          {PROJECT_COLORS.map((c) => (
            <button key={c} type="button" onClick={() => setForm((f) => ({ ...f, color: c }))}
              className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-offset-2 ring-ink/20' : 'hover:scale-110'}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <div>
        <label className="label">Members</label>
        <div className="max-h-36 overflow-y-auto space-y-1 border border-surface-3 rounded-lg p-2">
          {users.map((u) => (
            <label key={u._id} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-surface-1 cursor-pointer">
              <input type="checkbox" checked={form.memberIds.includes(u._id)} onChange={() => toggle(u._id)}
                className="rounded accent-brand-600" />
              <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                {u.name.charAt(0)}
              </div>
              <span className="text-sm text-ink">{u.name}</span>
              <span className="text-xs text-ink-faint ml-auto capitalize">{u.role}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={() => onSubmit(form)} disabled={!form.name.trim() || loading} className="btn-primary">
          {loading ? <Spinner size="sm" /> : (initial ? 'Save changes' : 'Create project')}
        </button>
      </div>
    </div>
  );
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // 'create' | {edit: project} | {delete: project}
  const [saving, setSaving] = useState(false);
  const { isAdmin } = useAuth();

  const load = async () => {
    try {
      const [pRes, uRes] = await Promise.all([projectAPI.getAll(), isAdmin ? userAPI.getAll() : Promise.resolve({ data: { users: [] } })]);
      setProjects(pRes.data.projects);
      setUsers(uRes.data.users);
    } catch { setError('Failed to load projects.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await projectAPI.create(form);
      setModal(null);
      load();
    } catch (e) { setError(e.response?.data?.message || 'Failed to create.'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      await projectAPI.update(modal.edit._id, form);
      setModal(null);
      load();
    } catch (e) { setError(e.response?.data?.message || 'Failed to update.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await projectAPI.delete(modal.delete._id);
      setModal(null);
      load();
    } catch (e) { setError(e.response?.data?.message || 'Failed to delete.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center py-32"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Projects</h1>
          <p className="text-sm text-ink-muted mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal('create')} className="btn-primary">
            <Plus className="w-4 h-4" /> New Project
          </button>
        )}
      </div>

      {error && <Alert message={error} onDismiss={() => setError('')} />}

      {projects.length === 0 ? (
        <div className="card">
          <EmptyState icon={FolderKanban} title="No projects yet"
            description={isAdmin ? 'Create your first project to get started.' : 'You have not been added to any project yet.'}
            action={isAdmin && <button onClick={() => setModal('create')} className="btn-primary"><Plus className="w-4 h-4" />Create project</button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div key={project._id} className="card group hover:shadow-card-hover transition-shadow duration-200">
              <div className="h-1.5" style={{ backgroundColor: project.color }} />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: project.color + '20' }}>
                      <FolderKanban className="w-4 h-4" style={{ color: project.color }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink text-sm leading-tight">{project.name}</h3>
                      <p className="text-xs text-ink-faint">{project.taskCount ?? 0} tasks</p>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setModal({ edit: project })} className="btn-ghost p-1.5 rounded-md">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setModal({ delete: project })} className="btn-ghost p-1.5 rounded-md hover:text-red-500 hover:bg-red-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                {project.description && (
                  <p className="text-xs text-ink-muted mb-3 line-clamp-2">{project.description}</p>
                )}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex -space-x-2">
                    {[project.owner, ...(project.members || [])].slice(0, 5).map((m, i) => m && (
                      <div key={m._id || i} title={m.name}
                        className="w-7 h-7 rounded-full bg-brand-600 border-2 border-white flex items-center justify-center text-white text-xs font-medium">
                        {m.name?.charAt(0)}
                      </div>
                    ))}
                    {(project.members?.length || 0) > 4 && (
                      <div className="w-7 h-7 rounded-full bg-surface-2 border-2 border-white flex items-center justify-center text-xs text-ink-muted">
                        +{project.members.length - 4}
                      </div>
                    )}
                  </div>
                  <Link to={`/projects/${project._id}`} className="flex items-center gap-1 text-xs text-brand-600 font-medium hover:underline">
                    Open <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={modal === 'create'} onClose={() => setModal(null)} title="New Project" maxWidth="max-w-xl">
        <ProjectForm users={users} onSubmit={handleCreate} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!modal?.edit} onClose={() => setModal(null)} title="Edit Project" maxWidth="max-w-xl">
        {modal?.edit && <ProjectForm initial={modal.edit} users={users} onSubmit={handleEdit} loading={saving} />}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!modal?.delete}
        onClose={() => setModal(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Project"
        message={`Are you sure you want to delete "${modal?.delete?.name}"? This will also delete all its tasks.`}
      />
    </div>
  );
}
