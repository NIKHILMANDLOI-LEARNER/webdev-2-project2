import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend,
} from 'recharts';

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#14b8a6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="font-medium">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

export const CompletionPieChart = ({ completed, pending, revision }) => {
  const data = [
    { name: 'Completed', value: completed || 0 },
    { name: 'Pending', value: pending || 0 },
    { name: 'Revision', value: revision || 0 },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    data.push({ name: 'No Data', value: 1 });
  }

  const colors = ['#10b981', '#f59e0b', '#8b5cf6', '#4a4a7a'];

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span className="text-xs text-white/60 ml-1">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export const SubjectBarChart = ({ data }) => {
  if (!data?.length) return <p className="text-white/30 text-sm text-center py-10">No subjects added yet</p>;
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} barSize={28}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="percentage" name="Progress %" radius={[6, 6, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export const WeeklyLineChart = ({ data }) => {
  if (!data?.length) return <p className="text-white/30 text-sm text-center py-10">No data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="week" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="completed"
          name="Tasks Completed"
          stroke="#6366f1"
          strokeWidth={3}
          dot={{ fill: '#6366f1', r: 5, strokeWidth: 2, stroke: '#0a0a1f' }}
          activeDot={{ r: 7, stroke: '#6366f1', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
