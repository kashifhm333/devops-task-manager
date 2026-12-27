import { Link } from 'react-router-dom';
import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDate, isOverdue } from '../../utils/formatters';

export function TaskCard({ task, onEdit, onDelete }) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        <Link
          to={`/tasks/${task._id}`}
          className="mt-3 block text-base font-semibold text-slate-900 transition-colors hover:text-indigo-600"
        >
          {task.title}
        </Link>

        {task.description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
            {task.description}
          </p>
        ) : (
          <p className="mt-1.5 text-sm italic text-slate-400">No description provided.</p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            overdue ? 'text-rose-600' : 'text-slate-500'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          {overdue ? 'Overdue · ' : ''}
          {formatDate(task.dueDate)}
        </span>

        <div className="flex items-center gap-1">
          <Link
            to={`/tasks/${task._id}`}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            title="View details"
            aria-label={`View ${task.title}`}
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
            title="Edit task"
            aria-label={`Edit ${task.title}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            title="Delete task"
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

