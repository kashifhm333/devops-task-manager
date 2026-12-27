import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { taskService } from '../services/taskService';
import { useToast } from '../hooks/useToast';
import { TASK_STATUSES } from '../utils/constants';
import { formatDate, formatDateTime, getApiErrorMessage, isOverdue } from '../utils/formatters';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { TaskFormModal } from '../components/tasks/TaskFormModal';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskService.getTaskById(id);
      setTask(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Task not found.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleStatusChange = async (newStatus) => {
    if (!task || task.status === newStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await taskService.updateTask(task._id, { status: newStatus });
      setTask(updated);
      toast.success(`Status updated to "${newStatus}".`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleUpdateTask = async (payload) => {
    setSaving(true);
    try {
      const updated = await taskService.updateTask(task._id, payload);
      setTask(updated);
      setEditOpen(false);
      toast.success('Task updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async () => {
    setDeleting(true);
    try {
      await taskService.deleteTask(task._id);
      toast.success('Task deleted successfully.');
      navigate('/tasks', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading task details..." />;
  }

  if (error || !task) {
    return (
      <div className="space-y-4">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tasks
        </Link>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center">
          <AlertCircle className="h-8 w-8 text-rose-500" />
          <h2 className="mt-3 text-base font-semibold text-rose-900">Unable to load task</h2>
          <p className="mt-1 text-sm text-rose-700">{error || 'This task may have been deleted.'}</p>
          <Button variant="secondary" size="sm" className="mt-5" onClick={() => navigate('/tasks')}>
            Return to tasks
          </Button>
        </div>
      </div>
    );
  }

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tasks
        </Link>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              {overdue && (
                <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                  Overdue
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{task.title}</h1>

            <div className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Description
              </h2>
              {task.description ? (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {task.description}
                </p>
              ) : (
                <p className="mt-3 text-sm italic text-slate-400">
                  No description added for this task. Click Edit to add more details.
                </p>
              )}
            </div>
          </div>

          {/* Quick status switcher */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">Quick status update</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Move this task through your workflow with one click.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {TASK_STATUSES.map((statusOption) => {
                const isActive = task.status === statusOption;
                return (
                  <button
                    key={statusOption}
                    type="button"
                    disabled={updatingStatus || isActive}
                    onClick={() => handleStatusChange(statusOption)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${
                      isActive
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60'
                    }`}
                  >
                    {statusOption}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Metadata sidebar */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">Task details</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-4 w-4" />
                  Due date
                </dt>
                <dd className={`font-medium ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>
                  {formatDate(task.dueDate)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <Clock className="h-4 w-4" />
                  Created
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {formatDateTime(task.createdAt)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <Clock className="h-4 w-4" />
                  Updated
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {formatDateTime(task.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <TaskFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdateTask}
        task={task}
        loading={saving}
      />

      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteTask}
        title="Delete task"
        message={`Are you sure you want to permanently delete "${task.title}"? This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
      />
    </div>
  );
}

