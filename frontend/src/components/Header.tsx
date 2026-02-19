import { useState } from 'react';
import { useWeatherStore } from '../store/useWeatherStore';

interface HeaderProps {
    isAdminOpen: boolean;
    onToggleAdmin: () => void;
    // Optional props for backward compatibility or future use
    onSearch?: (term: string) => void;
    onVoiceSearch?: () => void;
    isListening?: boolean;
    searchValue?: string;
    onSearchChange?: (val: string) => void;
}

const Header: React.FC<HeaderProps> = ({ isAdminOpen, onToggleAdmin, onVoiceSearch, isListening }) => {
    const { searchWeather, loading } = useWeatherStore();
    const [location, setLocation] = useState('');
    const [date, setDate] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (location.trim()) {
            await searchWeather(location, date || undefined);
            if (!date) setLocation('');
        }
    };

    return (
        <header className={`sticky top-0 z-40 px-4 py-4 w-full transition-opacity duration-300 ${isAdminOpen ? 'opacity-30 pointer-events-none filter blur-sm' : ''}`}>
            <div className="glass-panel rounded-2xl p-3 flex flex-col gap-3">
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        <span className="material-icons-outlined text-primary text-xl">cloud_queue</span>
                        <h1 className="text-sm font-bold tracking-widest uppercase text-white/80 font-display">
                            Weather<span className="text-primary">.io</span>
                        </h1>
                    </div>
                    {/* Admin Mode Toggle */}
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-primary/80 font-semibold">Admin</span>
                        <div
                            className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in cursor-pointer"
                            onClick={onToggleAdmin}
                        >
                            <input
                                type="checkbox"
                                name="toggle"
                                id="toggle"
                                className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-background-dark appearance-none cursor-pointer transition-transform duration-200 ease-in-out transform z-10"
                                checked={isAdminOpen}
                                readOnly
                                style={{
                                    transform: isAdminOpen ? 'translateX(100%)' : 'translateX(0)'
                                }}
                            />
                            <label
                                htmlFor="toggle"
                                className={`toggle-label block overflow-hidden h-5 rounded-full cursor-pointer border border-white/10 transition-colors duration-200 ${isAdminOpen ? 'bg-primary' : 'bg-slate-700'}`}
                            ></label>
                        </div>
                    </div>
                </div>

                {/* Search Form (Now handled independently) */}

                <div className="flex gap-2 w-full max-w-2xl mx-auto">
                    <form onSubmit={handleSearch} className="flex gap-2 w-full relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                            <span className="material-symbols-outlined text-slate-400 group-focus-within:text-primary transition-colors">search</span>
                        </div>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Search city..."
                            className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary/50 focus:bg-white/10 transition-all placeholder:text-slate-500"
                        />

                        {/* Date Picker (Optional) */}
                        <div className="relative group w-auto">
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                max={new Date().toISOString().split('T')[0]}
                                className="bg-white/5 border border-white/10 text-white text-sm rounded-xl px-3 py-2.5 outline-none focus:border-primary/50 focus:bg-white/10 transition-all cursor-pointer w-[40px] focus:w-[130px] hover:w-[130px] transition-[width] duration-300 overflow-hidden h-full"
                                title="Search Historical Weather"
                            />
                            {!date && (
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 group-hover:hidden group-focus-within:hidden bg-[#0a0a0a] rounded-xl border border-white/10">
                                    <span className="material-symbols-outlined text-sm">calendar_month</span>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-primary hover:bg-primary/90 text-black font-medium rounded-xl px-4 py-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                            ) : (
                                <span className="hidden sm:inline">Search</span>
                            )}
                            <span className="material-symbols-outlined text-sm sm:hidden">arrow_forward</span>
                        </button>
                    </form>

                    {!isAdminOpen && (
                        <div className="flex items-center">
                            <button
                                onClick={onVoiceSearch}
                                className={`h-11 w-11 rounded-xl transition-colors flex items-center justify-center border border-white/10 ${isListening ? 'bg-red-500/20 text-red-500 animate-pulse border-red-500/30' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
                                title="Voice Search"
                            >
                                <span className="material-symbols-outlined">{isListening ? 'mic' : 'mic_none'}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
