export function StatsCard({ title, value, subtitle, icon: Icon, accent = 'indigo' }) {
  const accentStyles = {
    indigo: 'bg-indigo-50 text-indigo-600',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
  }[accent] || 'bg-indigo-50 text-indigo-600';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentStyles}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle && <p className="mt-3 text-xs font-medium text-slate-500">{subtitle}</p>}
    </div>
  );
}

