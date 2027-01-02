import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

export default function SearchableSelect({ options, value, onChange, label, id }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selected = useMemo(
    () => options.find((opt) => opt.code === value) || options[0],
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.searchText.includes(q));
  }, [options, query]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setQuery('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  return (
    <div className="select-wrapper" ref={wrapperRef}>
      {label && (
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        className={`select-trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="select-value">
          <span className="select-symbol">{selected?.symbol}</span>
          <span className="select-label-text">{selected?.label}</span>
        </span>
        <ChevronDown size={16} className="select-chevron" />
      </button>

      {open && (
        <div className="select-popover" role="listbox">
          <div className="select-search-box">
            <Search size={14} className="search-icon" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="select-search-input"
            />
          </div>
          <ul className="select-options">
            {filtered.length === 0 ? (
              <li className="select-empty">No matches found</li>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.code === value;
                return (
                  <li key={opt.code}>
                    <button
                      type="button"
                      className={`select-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        onChange(opt.code);
                        setOpen(false);
                        setQuery('');
                      }}
                    >
                      <span className="option-main">
                        <span className="option-symbol">{opt.symbol}</span>
                        <span>{opt.label}</span>
                      </span>
                      {isSelected && <Check size={14} className="option-check" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}