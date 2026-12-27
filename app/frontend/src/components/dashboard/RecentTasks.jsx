import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Plus } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { Button } from '../common/Button';
import { formatDate, isOverdue } from '../../utils/formatters';

export function RecentTasks({ tasks = [], onCreateTask }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent tasks</h3>
          <p className="mt-0.5 text-sm text-slate-500">Your latest activity and upcoming work</p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No tasks yet"
            description="Create your first task to start tracking progress from your dashboard."
            action={
              <Button onClick={onCreateTask} size="sm">
                <Plus className="h-4 w-4" />
                Create Task
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <li key={task._id}>
                <Link
                  to={`/tasks/${task._id}`}
                  className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{task.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          overdue ? 'font-medium text-rose-600' : ''
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {overdue ? 'Overdue · ' : ''}
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

