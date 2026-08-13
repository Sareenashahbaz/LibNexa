// Reusable empty-state component.
import "./EmptyState.css";
import { FaInbox } from "react-icons/fa";
import Button from "./Button";

function EmptyState({
  title = "No Data Found",
  message = "There is nothing to display.",
  icon = <FaInbox />,
  buttonText,
  onButtonClick,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        {icon}
      </div>

      <h2 className="empty-title">
        {title}
      </h2>

      <p className="empty-message">
        {message}
      </p>

      {buttonText && (
        <Button onClick={onButtonClick}>
          {buttonText}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;