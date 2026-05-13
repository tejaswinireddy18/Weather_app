// components/SearchBar.jsx
// Search input with keyboard support and submit button.

import { useState } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim() && !loading) {
      onSearch(value.trim());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit(e);
  };

  return (
    <section className="search-section">
      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          placeholder="Search any city… London, Tokyo, NYC"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          aria-label="City search"
          autoFocus
        />
        <button
          className="search-btn"
          onClick={handleSubmit}
          disabled={loading || !value.trim()}
          aria-label="Search weather"
        >
          {loading ? '…' : 'Search'}
        </button>
      </div>
    </section>
  );
}
