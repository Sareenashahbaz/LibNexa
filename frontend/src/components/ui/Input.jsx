// Reusable input component.
import "./Input.css";

function Input({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  icon,
  className = "",
}) {
  return (
    <div className={`input-group ${className}`}>
      {/* Label */}
      {label && <label className="input-label">{label}</label>}

      <div className="input-wrapper">
        {/* Icon */}
        {icon && <span className="input-icon">{icon}</span>}

        <input
          className={`input-field ${error ? "input-error" : ""}`}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
        />
      </div>

      {/* Error Message */}
      {error && <small className="error-text">{error}</small>}
    </div>
  );
}

export default Input;