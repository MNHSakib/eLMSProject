const EmptyState = ({ icon = '📭', title = 'No data found', message = '', action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in">
      <div className="text-6xl mb-4 animate-float">{icon}</div>
      <h3 className="text-xl font-semibold text-surface-200 mb-2">{title}</h3>
      {message && <p className="text-surface-200/50 text-center max-w-md">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export default EmptyState;
