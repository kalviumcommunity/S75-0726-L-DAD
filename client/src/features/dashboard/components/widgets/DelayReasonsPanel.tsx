import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

type DelayReasonItem = {
  label: string;
  count: number;
  percent: number;
};

type DelayReasonsPanelProps = {
  reasons: DelayReasonItem[];
};

const DelayReasonsPanel = ({ reasons }: DelayReasonsPanelProps) => {
  if (!reasons.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No delay reasons available yet.</p>;
  }

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const barColor = isDark ? '#3b82f6' : '#0f172a';
  const tooltipBg = isDark ? '#1e293b' : '#ffffff';
  const tooltipBorder = isDark ? '#334155' : '#e2e8f0';
  const tooltipCursor = isDark ? '#334155' : '#f8fafc';

  return (
    <div className="space-y-4">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={reasons} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: tooltipCursor }}
              contentStyle={{ 
                borderRadius: '16px', 
                backgroundColor: tooltipBg,
                borderColor: tooltipBorder, 
                fontSize: '12px',
                color: isDark ? '#f1f5f9' : '#0f172a'
              }}
            />
            <Bar dataKey="count" fill={barColor} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2">
        {reasons.map((reason) => (
          <div key={reason.label} className="flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-slate-800/40 px-3 py-2.5 transition-colors duration-250">
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{reason.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{reason.count} incidents</p>
            </div>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{reason.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DelayReasonsPanel;
export type { DelayReasonItem };
