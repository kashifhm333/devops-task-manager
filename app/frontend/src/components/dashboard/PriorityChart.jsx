import { PRIORITY_STYLES, TASK_PRIORITIES } from '../../utils/constants';

export function PriorityChart({ stats }) {
  const total = stats?.total || 0;
  const byPriority = stats?.byPriority || { Low: 0, Medium: 0, High: 0 };
  const completionRate = stats?.completionRate || 0;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <h3 className="text-base font-semibold text-slate-900">Workload breakdown</h3>
        <p className="mt-1 text-sm text-slate-500">Task distribution across priority levels</p>

        <div className="mt-6 space-y-5">
          {TASK_PRIORITIES.map((priority) => {
            const count = byPriority[priority] || 0;
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            const barClass = PRIORITY_STYLES[priority]?.bar || 'bg-slate-400';

            return (
              <div key={priority}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{priority} Priority</span>
                  <span className="tabular-nums text-slate-500">
                    {count} <span className="text-xs text-slate-400">({percent}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barClass}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-slate-100 bg-slate-50 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Completion Rate</span>
          <span className="text-sm font-bold tabular-nums text-indigo-600">{completionRate}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {stats?.completed || 0} of {total} tasks completed
        </p>
      </div>
    </div>
  );
}

