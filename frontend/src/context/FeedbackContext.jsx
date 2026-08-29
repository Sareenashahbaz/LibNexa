import { createContext, useCallback, useContext, useMemo, useState } from "react";
import "./FeedbackContext.css";

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const [items, setItems] = useState([]);
  const notify = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current.slice(-3), { id, message, type }]);
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 4500);
  }, []);
  const value = useMemo(() => ({ notify }), [notify]);
  return <FeedbackContext.Provider value={value}>{children}<div className="feedback-stack" aria-live="polite">{items.map((item) => <div className={`feedback feedback--${item.type}`} key={item.id}>{item.message}</div>)}</div></FeedbackContext.Provider>;
}

export const useFeedback = () => {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error("useFeedback must be used inside FeedbackProvider");
  return context;
};
