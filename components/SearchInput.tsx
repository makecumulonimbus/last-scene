'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  defaultValue: string;
}

export default function SearchInput({ defaultValue }: SearchInputProps) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync state if defaultValue changes (e.g., navigating back)
  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  const handleClear = () => {
    setValue('');
    if (inputRef.current) {
      inputRef.current.value = '';
      // Submit the form immediately to clear results
      inputRef.current.form?.requestSubmit();
    }
  };

  return (
    <div className="relative">
      <Search
        className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
        size={15}
      />
      <input
        ref={inputRef}
        type="text"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search by title..."
        className="w-full pl-9 sm:pl-10 pr-8 sm:pr-10 py-2 sm:py-2.5 rounded-xl border border-white/10 bg-white/5 text-white text-xs sm:text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 rounded-md bg-white/0 hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
