import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Layers, Plus } from 'lucide-react';
import { taskService } from '../services/taskService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../utils/formatters';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatsCard } from '../components/dashboard/StatsCard';
import { PriorityChart } from '../components/dashboard/PriorityChart';
import { RecentTasks } from '../components/dashboard/RecentTasks';
import { TaskFormModal } from '../components/tasks/TaskFormModal';

export function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    completionRate: 0,
    byPriority: { Low: 0, Medium: 0, High: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskService.getTasks({ limit: 5, sortBy: 'createdAt', order: 'desc' });
      setTasks(data.tasks || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateTask = async (payload) => {
    setSaving(true);
    try {
      await taskService.createTask(payload);
      toast.success('Task created successfully.');
      setIsModalOpen(false);
      await loadDashboard();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to create task.'));
    } finally {
      setSaving(false);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s an overview of your tasks and progress today.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New task
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading dashboard metrics..." />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
          <AlertCircle className="h-8 w-8 text-rose-500" />
          <p className="mt-3 text-sm font-medium text-rose-800">{error}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={loadDashboard}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          {/* KPI stats cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title="Total Tasks"
              value={stats.total}
              subtitle={`${stats.todo} waiting in Todo`}
              icon={Layers}
              accent="indigo"
            />
            <StatsCard
              title="In Progress"
              value={stats.inProgress}
              subtitle="Currently active work"
              icon={Clock}
              accent="blue"
            />
            <StatsCard
              title="Completed"
              value={stats.completed}
              subtitle={`${stats.completionRate}% overall completion`}
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatsCard
              title="Overdue"
              value={stats.overdue}
              subtitle={stats.overdue > 0 ? 'Needs your attention' : 'All tasks on schedule'}
              icon={AlertCircle}
              accent={stats.overdue > 0 ? 'rose' : 'amber'}
            />
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RecentTasks tasks={tasks} onCreateTask={() => setIsModalOpen(true)} />
            </div>
            <div>
              <PriorityChart stats={stats} />
            </div>
          </div>
        </>
      )}

      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
        loading={saving}
      />
    </div>
  );
}

