const LoadingSpinner = ({ fullScreen = false, size = 'md' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  
  const spinner = (
    <div className={`${sizes[size]} border-3 border-surface-700 border-t-primary-500 rounded-full animate-spin`} />
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-surface-900/80 z-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-3 border-surface-700 border-t-primary-500 rounded-full animate-spin" />
          <span className="text-surface-200 text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      {spinner}
    </div>
  );
};

export default LoadingSpinner;
