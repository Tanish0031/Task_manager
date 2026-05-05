import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectAPI, taskAPI, userAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Alert, Modal, StatusBadge, PriorityBadge, EmptyState, ConfirmDialog } from '../components/common';
import { Plus, CheckSquare, Trash2, Edit2, AlertTriangle, ChevronLeft, Filter } from 'lucide-react';
import { format, isValid } from 'date-fns';

const STATUSES = ['todo', 'in_progress', 'done'];
const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const STATUS_COLORS = { todo: 'bg-gray-200', in_progress: 'bg-blue-500', done: 'bg-green-500' };

const TaskForm = ({ initial, projectId, members, onSubmit, loading }) => {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    status: initial?.status || 'todo',
    priority: initial?.priority || 'medium',
    assignedTo: initial?.assignedTo?._id || initial?.assignedTo || '',
    dueDate: initial?.dueDate ? initial.dueDate.slice(0, 10) : '',
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Title *</label>
        <input className="input" value={form.title} onChange={set('title')} placeholder="Task title" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input resize-none h-20" value={form.description} onChange={set('description')} placeholder="Optional details..." />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Status</label>
          <select className="input" value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="input" value={form.priority} onChange={set('priority')}>
            {['low', 'medium', 'high'].map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Assign To</label>
          <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
            <option value="">Unassigned</option>
            {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Due Date</label>
          <input type="date" className="input" value={form.dueDate} onChange={set('dueDate')} />
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <button onClick={() => onSubmit({ ...form, projectId, assignedTo: form.assignedTo || null })}
          disabled={!form.title.trim() || loading} className="btn-primary">
          {loading ? <Spinner size="sm" /> : (initial ? 'Save changes' : 'Create task')}
        </button>
      </div>
    </div>
  );
};

const TaskRow = ({ task, onEdit, onDelete, onStatusChange, isAdmin, userId }) => {
  // Only admins can fully edit or delete tasks
  // Members assigned to the task can only update its status via the dropdown
  const isAssignee = task.assignedTo?._id === userId || task.assignedTo === userId;

  return (
    <div className="flex items-center gap-3 px-5 py-4 hover:bg-surface-1 transition-colors group">
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_COLORS[task.status]}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">{task.title}</p>
        {task.description && <p className="text-xs text-ink-faint truncate">{task.description}</p>}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
        {/* Members assigned to task can update status; admins see full edit controls */}
        {isAdmin ? (
          <StatusBadge status={task.status} />
        ) : isAssignee ? (
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            className="text-xs border border-surface-3 rounded-md px-2 py-1 bg-white text-ink focus:outline-none focus:ring-1 focus:ring-brand-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        ) : (
          <StatusBadge status={task.status} />
        )}
        <PriorityBadge priority={task.priority} />
        {task.assignedTo && (
          <div className="flex items-center gap-1 text-xs text-ink-muted hidden sm:flex">
            <div className="w-5 h-5 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs">
              {task.assignedTo.name?.charAt(0)}
            </div>
            <span>{task.assignedTo.name}</span>
          </div>
        )}
        {task.dueDate && isValid(new Date(task.dueDate)) && (
          <span className={`text-xs hidden md:block ${task.isOverdue ? 'text-red-500 font-medium' : 'text-ink-faint'}`}>
            {task.isOverdue && <AlertTriangle className="w-3 h-3 inline mr-0.5" />}
            {format(new Date(task.dueDate), 'MMM d')}
          </span>
        )}
        {/* Edit / Delete only for admins */}
        {isAdmin && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onEdit(task)} className="btn-ghost p-1.5 rounded-md" title="Edit task"><Edit2 className="w-3.5 h-3.5" /></button>
            <button onClick={() => onDelete(task)} className="btn-ghost p-1.5 rounded-md hover:text-red-500 hover:bg-red-50" title="Delete task"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        )}
      </div>
    </div>
  );
};

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState({ status: '', assignedTo: '', overdue: '' });

  const allMembers = project ? [project.owner, ...(project.members || [])] : [];
  // Bug fix #3: only members (role !== 'admin') can be assigned tasks
  const assignableMembers = allMembers.filter((m) => m && m.role !== 'admin');

  const load = async () => {
    try {
      const [pRes, tRes] = await Promise.all([
        projectAPI.getById(id),
        taskAPI.getAll({ projectId: id }),
      ]);
      setProject(pRes.data.project);
      setTasks(tRes.data.tasks);
    } catch (e) { setError(e.response?.data?.message || 'Failed to load project.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const loadTasks = async () => {
    const params = { projectId: id };
    if (filter.status) params.status = filter.status;
    if (filter.assignedTo) params.assignedTo = filter.assignedTo;
    if (filter.overdue) params.overdue = 'true';
    try {
      const { data } = await taskAPI.getAll(params);
      setTasks(data.tasks);
    } catch { }
  };

  useEffect(() => { if (project) loadTasks(); }, [filter]);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await taskAPI.create(form);
      setModal(null);
      loadTasks();
    } catch (e) { setError(e.response?.data?.message || 'Failed to create task.'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      await taskAPI.update(modal.edit._id, form);
      setModal(null);
      loadTasks();
    } catch (e) { setError(e.response?.data?.message || 'Failed to update.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await taskAPI.delete(modal.delete._id);
      setModal(null);
      loadTasks();
    } catch (e) { setError(e.response?.data?.message || 'Failed to delete.'); }
    finally { setSaving(false); }
  };

  // Members can only update their assigned task's status
  const handleStatusChange = async (task, newStatus) => {
    try {
      await taskAPI.update(task._id, { status: newStatus });
      loadTasks();
    } catch (e) { setError(e.response?.data?.message || 'Failed to update status.'); }
  };

  if (loading) return <div className="flex items-center justify-center py-32"><Spinner size="lg" /></div>;
  if (!project) return <Alert message={error || 'Project not found.'} />;

  // Group tasks by status
  const tasksByStatus = STATUSES.reduce((acc, s) => {
    acc[s] = tasks.filter((t) => t.status === s);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div>
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mb-4">
          <ChevronLeft className="w-4 h-4" /> Projects
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: (project.color || '#6366f1') + '20' }}>
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: project.color || '#6366f1' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink">{project.name}</h1>
            {project.description && <p className="text-sm text-ink-muted">{project.description}</p>}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex -space-x-1">
              {members.slice(0, 5).map((m, i) => m && (
                <div key={m._id || i} title={m.name}
                  className="w-7 h-7 rounded-full bg-brand-600 border-2 border-white flex items-center justify-center text-white text-xs font-medium">
                  {m.name?.charAt(0)}
                </div>
              ))}
            </div>
            <button onClick={() => setModal('create')} className="btn-primary">
              <Plus className="w-4 h-4" /> Add Task
            </button>
          </div>
        </div>
      </div>

      {error && <Alert message={error} onDismiss={() => setError('')} />}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Filter className="w-4 h-4 text-ink-faint" />
        <select className="input w-auto text-sm py-1.5" value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select className="input w-auto text-sm py-1.5" value={filter.assignedTo} onChange={(e) => setFilter((f) => ({ ...f, assignedTo: e.target.value }))}>
          <option value="">All members</option>
          {assignableMembers.map((m) => m && <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <label className="flex items-center gap-1.5 text-sm text-ink-muted cursor-pointer">
          <input type="checkbox" className="accent-red-500" checked={filter.overdue === 'true'}
            onChange={(e) => setFilter((f) => ({ ...f, overdue: e.target.checked ? 'true' : '' }))} />
          Overdue only
        </label>
        {(filter.status || filter.assignedTo || filter.overdue) && (
          <button onClick={() => setFilter({ status: '', assignedTo: '', overdue: '' })} className="text-xs text-brand-600 hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {/* Kanban columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STATUSES.map((status) => (
          <div key={status} className="card">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-surface-2">
              <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[status]}`} />
              <span className="text-sm font-semibold text-ink">{STATUS_LABELS[status]}</span>
              <span className="ml-auto text-xs font-medium text-ink-faint bg-surface-2 rounded-full px-2 py-0.5">
                {tasksByStatus[status]?.length || 0}
              </span>
            </div>
            {tasksByStatus[status]?.length === 0 ? (
              <div className="py-8 text-center text-xs text-ink-faint">No tasks</div>
            ) : (
              <div className="divide-y divide-surface-2">
                {tasksByStatus[status].map((task) => (
                  <TaskRow key={task._id} task={task} isAdmin={isAdmin} userId={user?._id}
                    onEdit={(t) => setModal({ edit: t })}
                    onDelete={(t) => setModal({ delete: t })}
                    onStatusChange={handleStatusChange} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create Modal */}
      <Modal open={modal === 'create'} onClose={() => setModal(null)} title="New Task" maxWidth="max-w-xl">
        <TaskForm projectId={id} members={assignableMembers} onSubmit={handleCreate} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!modal?.edit} onClose={() => setModal(null)} title="Edit Task" maxWidth="max-w-xl">
        {modal?.edit && <TaskForm initial={modal.edit} projectId={id} members={assignableMembers} onSubmit={handleEdit} loading={saving} />}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!modal?.delete} onClose={() => setModal(null)} onConfirm={handleDelete} loading={saving}
        title="Delete Task" message={`Delete "${modal?.delete?.title}"? This cannot be undone.`}
      />
    </div>
  );
}
