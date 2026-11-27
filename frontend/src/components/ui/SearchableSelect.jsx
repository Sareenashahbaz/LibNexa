import { useEffect, useState } from "react";
import Input from "./Input";
import "./SearchableSelect.css";

function SearchableSelect({ label, value, onChange, search, getOptionLabel, placeholder = "Search...", required = false }) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await search(query.trim());
        if (!cancelled) setOptions(Array.isArray(results) ? results : []);
      } catch {
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, search]);

  return (
    <div className="searchable-select">
      <Input
        label={label}
        value={value ? getOptionLabel(value) : query}
        onChange={(event) => {
          setQuery(event.target.value);
          if (value) onChange(null);
        }}
        placeholder={value ? "Change selection" : placeholder}
        required={required && !value}
      />
      {value ? (
        <button
          className="searchable-select__change"
          type="button"
          onClick={() => {
            onChange(null);
            setQuery("");
          }}
        >
          Change selection
        </button>
      ) : query.trim() ? (
        <div className="searchable-select__results" role="listbox">
          {loading ? (
            <span className="searchable-select__status">Searching...</span>
          ) : options.length ? (
            options.map((option, index) => (
              <button
                className="searchable-select__option"
                type="button"
                key={option.member_id ?? option.book_id ?? option.id ?? index}
                onClick={() => {
                  onChange(option);
                  setQuery("");
                  setOptions([]);
                }}
                role="option"
              >
                {getOptionLabel(option)}
              </button>
            ))
          ) : (
            <span className="searchable-select__status">No matches found.</span>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default SearchableSelect;
