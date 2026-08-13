// Reusable search bar component.
import { FaSearch, FaTimes } from "react-icons/fa";
import Input from "./Input.jsx";
import "./SearchBar.css";

function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
}) {
  const clearSearch = () => {
    onChange({ target: { value: "" } });
  };

  return (
    <div className="searchbar-container">
      <Input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        icon={<FaSearch />}
      />

      {value && (
        <button
          className="clear-btn"
          onClick={clearSearch}
          type="button"
        >
          <FaTimes />
        </button>
      )}
    </div>
  );
}

export default SearchBar;