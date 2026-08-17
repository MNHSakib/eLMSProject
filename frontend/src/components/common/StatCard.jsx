const StatCard = ({ icon, label, value, trend, color = 'primary' }) => {
  const colors = {
    primary: 'from-primary-600/20 to-primary-500/5 border-primary-500/20',
    accent: 'from-accent-600/20 to-accent-500/5 border-accent-500/20',
    success: 'from-success-600/20 to-success-500/5 border-success-500/20',
    warning: 'from-warning-600/20 to-warning-500/5 border-warning-500/20',
    danger: 'from-danger-600/20 to-danger-500/5 border-danger-500/20',
  };

  return (
    <div className={`relative rounded-2xl border bg-gradient-to-br ${colors[color]} p-6 transition-all hover:scale-[1.02]`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-surface-200/60 text-sm font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-surface-100">{value}</p>
          {trend && (
            <p className={`text-sm mt-2 ${trend > 0 ? 'text-success-400' : 'text-danger-400'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last month
            </p>
          )}
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );
};

export default StatCard;
