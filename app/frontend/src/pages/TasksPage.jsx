import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { taskService } from '../services/taskService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../utils/formatters';
import { Button } from '../components/common/Button';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskTable } from '../components/tasks/TaskTable';

export function TasksPage() {
  const { toast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskService.getTasks({
        search: debouncedSearch,
        status,
        priority,
        sortBy,
        order,
        page,
        limit: 9,
      });
      setTasks(data.tasks || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority, sortBy, order, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setFormModalOpen(true);
  };

  const handleSubmitTask = async (payload) => {
    setSaving(true);
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask._id, payload);
        toast.success('Task updated successfully.');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created successfully.');
      }
      setFormModalOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to save task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(deletingTask._id);
      toast.success('Task deleted successfully.');
      setDeletingTask(null);
      if (tasks.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(debouncedSearch || status || priority);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">
            {pagination.totalItems} {pagination.totalItems === 1 ? 'task' : 'tasks'}{' '}
            {hasActiveFilters ? 'matching your filters' : 'in your workspace'}
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" />
          New task
        </Button>
      </div>

      {/* Filters bar */}
      <TaskFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        priority={priority}
        onPriorityChange={(val) => {
          setPriority(val);
          setPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        order={order}
        onOrderChange={(val) => {
          setOrder(val);
          setPage(1);
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onClearFilters={handleClearFilters}
      />

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
          <AlertCircle className="h-8 w-8 text-rose-500" />
          <p className="mt-3 text-sm font-medium text-rose-800">{error}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={fetchTasks}>
            Retry
          </Button>
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching tasks found' : 'No tasks created yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search query or clearing the active filters.'
              : 'Create your first task to organize your upcoming work.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button size="sm" onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" />
                Create Task
              </Button>
            )
          }
        />
      ) : viewMode === 'table' ? (
        <TaskTable tasks={tasks} onEdit={handleOpenEdit} onDelete={setDeletingTask} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={handleOpenEdit}
              onDelete={setDeletingTask}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs sm:flex-row">
          <p className="text-sm text-slate-500">
            Page <span className="font-semibold text-slate-900">{pagination.page}</span> of{' '}
            <span className="font-semibold text-slate-900">{pagination.totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create / Edit modal */}
      <TaskFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTask}
        task={editingTask}
        loading={saving}
      />

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
        title="Delete task"
        message={`Are you sure you want to permanently delete "${deletingTask?.title}"? This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
      />
    </div>
  );
}

