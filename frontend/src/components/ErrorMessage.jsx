// components/ErrorMessage.jsx

export default function ErrorMessage({ message }) {
  return (
    <div className="error-container" role="alert">
      <div className="error-icon">🌧️</div>
      <h3 className="error-title">Couldn't load weather</h3>
      <p className="error-msg">{message}</p>
    </div>
  );
}
