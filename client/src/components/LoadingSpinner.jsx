const LoadingSpinner = ({ text = 'Loading data...' }) => {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <div className="spinner" />
      <span style={{ fontSize: '0.94rem', fontWeight: 500 }}>{text}</span>
    </div>
  );
};

export default LoadingSpinner;
