function SearchBar({ value, onChange, onSearch, loading }) {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      onSearch();
    }
  };

  return (
    <div className="card-cartoon bg-white">
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="eggs, milk, bread OR I'm cooking pancakes OR need breakfast items..."
          className="flex-1 input-cartoon"
          disabled={loading}
        />
        <button
          onClick={onSearch}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '⏳ Searching...' : '🔍 Search'}
        </button>
      </div>
      <p className="text-gray-500 text-sm mt-3">
        💡 Tip: Type naturally! "eggs, milk" or "I'm making breakfast" both work!
      </p>
    </div>
  );
}

export default SearchBar;
