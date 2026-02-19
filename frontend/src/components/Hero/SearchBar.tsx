'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
    onSearch: (term: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
    const [term, setTerm] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (term.trim()) {
            onSearch(term);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="relative w-full max-w-md mx-auto mb-8">
            <div className="relative flex items-center">
                <Search className="absolute left-4 text-white/50 w-5 h-5" />
                <input
                    type="text"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    placeholder="Search City, Zip, or Coordinates..."
                    className="w-full glass-input pl-12 pr-4 text-lg placeholder-white/40 focus:placeholder-white/60"
                />
                <button
                    type="submit"
                    className="absolute right-2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-all mr-1"
                >
                    <span className="sr-only">Search</span>
                    →
                </button>
            </div>
        </form>
    );
};

export default SearchBar;
