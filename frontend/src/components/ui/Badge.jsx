// Reusable badge component.
import "./Badge.css";

function Badge({
  text,
  variant = "primary",
  className = "",
}) {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {text}
    </span>
  );
}

export default Badge;