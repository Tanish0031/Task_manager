import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { taskAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { Spinner, StatusBadge, PriorityBadge, Alert } from '../components/common';
import { CheckSquare, Clock, AlertTriangle, TrendingUp, FolderOpen, ArrowRight } from 'lucide-react';
import { format, isValid } from 'date-fns';

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className="card p-6 flex items-center gap-4 hover:shadow-card-hover transition-shadow duration-200">
    <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
      <Icon className={`w-5 h-5 ${color}`} />
    </div>
    <div>
      <p className="text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    taskAPI.getDashboard()
      .then(({ data }) => setData(data))
      .catch(() => setError('Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-32"><Spinner size="lg" /></div>;
  if (error) return <Alert message={error} />;

  const { stats, recentTasks, projectCount } = data || {};

  return (
    <div className="space-y-8 animate-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
          {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-ink-muted mt-1">Here's what's happening across your projects.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={CheckSquare} label="Total Tasks" value={stats?.total ?? 0} color="text-brand-600" bg="bg-brand-50" />
        <StatCard icon={Clock} label="To Do" value={stats?.todo ?? 0} color="text-gray-600" bg="bg-gray-100" />
        <StatCard icon={TrendingUp} label="In Progress" value={stats?.inProgress ?? 0} color="text-blue-600" bg="bg-blue-50" />
        <StatCard icon={CheckSquare} label="Done" value={stats?.done ?? 0} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={AlertTriangle} label="Overdue" value={stats?.overdue ?? 0} color="text-red-500" bg="bg-red-50" />
      </div>

      {/* Project count */}
      <div className="card p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
            <FolderOpen className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="font-semibold text-ink">{projectCount ?? 0} Active Projects</p>
            <p className="text-xs text-ink-muted">Projects you have access to</p>
          </div>
        </div>
        <Link to="/projects" className="btn-secondary text-xs gap-1.5">
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Recent Tasks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-ink">Recent Activity</h2>
          <Link to="/projects" className="text-xs text-brand-600 hover:underline font-medium">
            View all tasks →
          </Link>
        </div>

        {recentTasks?.length === 0 ? (
          <div className="card p-10 text-center text-ink-muted text-sm">
            No tasks yet. Start by creating a project!
          </div>
        ) : (
          <div className="card divide-y divide-surface-2">
            {recentTasks?.map((task) => (
              <div key={task._id} className="flex items-center gap-4 px-5 py-4 hover:bg-surface-1 transition-colors">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: task.project?.color || '#6366f1' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{task.title}</p>
                  <p className="text-xs text-ink-faint truncate">
                    {task.project?.name}
                    {task.assignedTo && ` · ${task.assignedTo.name}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StatusBadge status={task.status} />
                  {task.isOverdue && (
                    <span className="badge bg-red-50 text-red-600">
                      <AlertTriangle className="w-3 h-3" /> Overdue
                    </span>
                  )}
                  {task.dueDate && isValid(new Date(task.dueDate)) && (
                    <span className="text-xs text-ink-faint hidden sm:block">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
