// Reusable loading indicator component.
import "./Loader.css";

function Loader({
  size = "medium",
  text = "Loading...",
  fullScreen = false,
}) {
  return (
    <div
      className={`loader-container ${
        fullScreen ? "fullscreen" : ""
      }`}
    >
      <div className={`spinner spinner-${size}`}></div>

      {text && <p className="loader-text">{text}</p>}
    </div>
  );
}

export default Loader;