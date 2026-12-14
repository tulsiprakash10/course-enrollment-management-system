const Loading = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-container">
      <div className="spinner" aria-hidden="true"></div>
      <p>{message}</p>
    </div>
  );
};

export default Loading;
