import React, { useEffect, useState } from 'react';
import { useWeatherStore } from '../store/useWeatherStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

const WeatherView: React.FC = () => {
    const { weather, history, temperatureUnit, deleteHistoryItem, updateHistoryItem, searchWeather, error, clearError } = useWeatherStore();
    const { speak, stopSpeaking, isSpeaking } = useVoiceAssistant({});
    const [showFullInsights, setShowFullInsights] = useState(false);

    // Edit Note State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [noteInput, setNoteInput] = useState('');

    const handleEditClick = (item: any) => {
        setEditingId(item._id);
        setNoteInput(item.note || '');
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setNoteInput('');
    };

    const handleSaveNote = async (id: string) => {
        if (noteInput.trim()) {
            await updateHistoryItem(id, noteInput);
        }
        setEditingId(null);
        setNoteInput('');
    };

    const [media, setMedia] = useState<any>(null);

    // 1. Fetch Summary (Context) & 2. Fetch Media (Visuals)
    useEffect(() => {
        if (!weather?.location) return;

        const fetchData = async () => {
            let llmKeywords = '';

            // Step 1: Get LLM Context (Time/Vibe)
            try {
                // We use the same summary endpoint but now it returns JSON with keywords
                const summaryRes = await fetch('http://localhost:5000/api/summary', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(weather)
                });
                const summaryData = await summaryRes.json();
                if (summaryData.keywords) {
                    llmKeywords = summaryData.keywords;
                    console.log("LLM Context:", llmKeywords);
                }
                // Store summary for later use if needed (e.g. auto-read) or just keep logic simple
            } catch (e) {
                console.warn("LLM Context fetch failed, falling back to basic logic");
            }

            // Step 2: Fetch Media using LLM Context OR Time Period
            if (weather.coordinates && weather.localTime) {
                // Calculate Time Period based on user's request
                // Mrng 6-12, Afternoon 1-4 (13-16), Evening 5-7 (17-19), Night 8-12 (20-24) + 0-5
                const hour = new Date(weather.localTime).getHours();
                let timePeriod = 'night';

                if (hour >= 6 && hour < 12) timePeriod = 'morning';
                else if (hour >= 12 && hour < 17) timePeriod = 'afternoon'; // 12pm to 4:59pm
                else if (hour >= 17 && hour < 20) timePeriod = 'evening';   // 5pm to 7:59pm
                else timePeriod = 'night'; // 8pm to 5:59am

                const params = new URLSearchParams({
                    condition: weather.condition,
                    isDay: String(weather.isDay),
                    lat: String(weather.coordinates.lat),
                    lon: String(weather.coordinates.lon),
                    q: llmKeywords,
                    period: timePeriod // Pass the specific period
                });

                fetch(`http://localhost:5000/api/media/${encodeURIComponent(weather.location)}?${params}`)
                    .then(res => res.json())
                    .then(data => setMedia(data))
                    .catch(err => console.error('Media fetch error:', err));
            }
        };

        fetchData();

    }, [weather?.location, weather?.localTime]); // Context depends on location/weather/time

    const handleReadWeather = () => {
        if (!weather) return;
        if (isSpeaking) {
            stopSpeaking();
            return;
        }

        const text = `Currently in ${weather.location}, it is ${getTemp(weather.temperature)} degrees and ${weather.condition}. 
        Humidity is ${weather.humidity} percent, and wind speed is ${weather.windSpeed} kilometers per hour. 
        ${weather.forecast ? `Tomorrow it will be ${getTemp(weather.forecast[0].high)} degrees and ${weather.forecast[0].condition}.` : ''}`;

        speak(text);
    };

    const handleSummarize = async () => {
        if (!weather) return;
        // Re-use the endpoint, arguably we could cache the previous result but let's keep it fresh or simple
        // Since we likely already fetched it effectively in the background, we might want to store state.
        // For now, let's just re-fetch to ensure the button always works visibly.
        try {
            const response = await fetch('http://localhost:5000/api/summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(weather)
            });
            const data = await response.json();
            if (data.summary) {
                speak(data.summary);
                alert(`AI Summary: ${data.summary}`);
            }
        } catch (error) {
            console.error("Failed to get summary", error);
        }
    };

    // Helper to convert temp
    const getTemp = (temp: number) => {
        if (temperatureUnit === 'F') return Math.round((temp * 9 / 5) + 32);
        return Math.round(temp);
    };

    // Helper to map WMO code to Material Symbol name
    const getIconName = (condition: string) => {
        const cond = (condition || '').toLowerCase();
        if (cond.includes('clear') || cond.includes('sun')) return 'wb_sunny';
        if (cond.includes('partly') || cond.includes('cloud')) return 'cloud';
        if (cond.includes('overcast')) return 'cloud_queue';
        if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('shower')) return 'water_drop';
        if (cond.includes('storm') || cond.includes('thunder')) return 'thunderstorm';
        if (cond.includes('snow')) return 'ac_unit';
        if (cond.includes('fog') || cond.includes('mist')) return 'foggy';
        return 'cloud';
    };

    // Helper to map WMO code to Tailwind text color
    const getIconColor = (condition: string) => {
        const cond = (condition || '').toLowerCase();
        if (cond.includes('clear') || cond.includes('sun')) return 'text-yellow-300';
        if (cond.includes('cloud')) return 'text-slate-300';
        if (cond.includes('rain') || cond.includes('drizzle')) return 'text-blue-300';
        if (cond.includes('storm') || cond.includes('thunder')) return 'text-purple-300';
        if (cond.includes('snow')) return 'text-white';
        return 'text-slate-300';
    };

    // Helper to map condition to OpenWeatherMap icon code
    const getWeatherIconCode = (condition: string, isDay: number) => {
        const cond = (condition || '').toLowerCase();
        const suffix = isDay ? 'd' : 'n';

        if (cond.includes('clear') || cond.includes('sun')) return `01${suffix}`;
        if (cond.includes('partly')) return `02${suffix}`;
        if (cond.includes('cloud')) return `03${suffix}`; // or 04
        if (cond.includes('shower')) return `09${suffix}`;
        if (cond.includes('rain')) return `10${suffix}`;
        if (cond.includes('storm') || cond.includes('thunder')) return `11${suffix}`;
        if (cond.includes('snow')) return `13${suffix}`;
        if (cond.includes('fog') || cond.includes('mist')) return `50${suffix}`;

        return `02${suffix}`; // Default to partly cloudy
    };

    // Dynamic Asset Logic
    const getDynamicAssets = (condition: string, isDay: number) => {
        // ... (existing logic)
        const iconCode = getWeatherIconCode(condition, isDay);
        const defaults = {
            icon: `https://openweathermap.org/img/wn/${iconCode}@4x.png`,
            bg: "https://images.unsplash.com/photo-1516912481808-3406841bd33c?q=80&w=2544&auto=format&fit=crop"
        };
        const assets = { ...defaults };
        return assets;
    };

    const assets = weather ? getDynamicAssets(weather.condition, weather.isDay) : { icon: '', bg: '' };

    if (!weather) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-white/50 space-y-4">
                {error ? (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-2xl flex flex-col items-center gap-3 animate-fade-in-up">
                        <span className="material-symbols-outlined text-4xl">error_outline</span>
                        <p className="text-center font-medium">{error}</p>
                        <button onClick={clearError} className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-sm transition-colors uppercase font-bold tracking-wider">Try Again</button>
                    </div>
                ) : (
                    <>
                        <span className="material-symbols-outlined text-6xl animate-pulse text-primary/50">cloud_queue</span>
                        <p>Search for a city to see the weather...</p>
                    </>
                )}
            </div>
        );
    }

    return (
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 max-w-7xl mx-auto w-full">
            {/* Left Column (Desktop) */}
            <div className="lg:col-span-6 space-y-6">
                {/* Hero Section: Current Weather */}
                <section className="relative animate-fade-in-up">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-[80px] pointer-events-none"></div>

                    <div className="glass-card rounded-3xl p-6 relative overflow-hidden">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-white tracking-tight">{weather.location}</h2>
                                <div className="text-primary/80 text-sm font-medium mt-1 flex items-center gap-1">
                                    <span className="material-symbols-outlined text-sm">near_me</span> Current Location
                                    <div className="flex items-center gap-1 ml-3">
                                        <button
                                            onClick={handleReadWeather}
                                            className={`rounded-full p-1.5 transition-colors ${isSpeaking ? 'bg-primary text-black animate-pulse' : 'bg-white/10 text-slate-300 hover:text-white'}`}
                                            title="Read Weather Report"
                                        >
                                            <span className="material-symbols-outlined text-sm block">volume_up</span>
                                        </button>
                                        <button
                                            onClick={handleSummarize}
                                            className="rounded-full p-1.5 bg-purple-500/20 text-purple-300 hover:bg-purple-500/40 transition-colors"
                                            title="AI Summary"
                                        >
                                            <span className="material-symbols-outlined text-sm block">psychology</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-primary/10 border border-primary/20 px-3 py-1 rounded-full text-xs text-primary font-bold">
                                NOW
                            </div>
                        </div>

                        {/* Main Temp & Icon */}
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex flex-col">
                                <span className="text-6xl font-light text-white tracking-tighter">
                                    {getTemp(weather.temperature)}<span className="text-primary text-4xl align-top">°{temperatureUnit}</span>
                                </span>
                                <span className="text-slate-300 text-lg font-medium mt-1 uppercase tracking-wide">{weather.condition}</span>
                            </div>
                            <div className="relative w-28 h-28 flex items-center justify-center">
                                <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/20 to-primary/20 rounded-full blur-xl"></div>
                                <img src={assets.icon} alt="Weather Icon" className="w-full h-full object-contain drop-shadow-2xl relative z-10 opacity-90 invert-0 brightness-110" />
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 rounded-xl p-3 flex items-center gap-3 border border-white/5">
                                <div className="p-2 bg-blue-500/20 rounded-lg text-blue-300">
                                    <span className="material-symbols-outlined text-lg">water_drop</span>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Humidity</p>
                                    <p className="text-white font-bold">{weather.humidity}%</p>
                                </div>
                            </div>
                            <div className="bg-white/5 rounded-xl p-3 flex items-center gap-3 border border-white/5">
                                <div className="p-2 bg-teal-500/20 rounded-lg text-teal-300">
                                    <span className="material-symbols-outlined text-lg">air</span>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Wind</p>
                                    <p className="text-white font-bold">{weather.windSpeed} km/h</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Search History (Moved to Left Col for better balance) */}
                <section className="animate-fade-in-up hidden lg:block" style={{ animationDelay: '0.3s' }}>
                    <div className="flex justify-between items-center mb-3 px-1">
                        <h3 className="text-lg font-bold text-white">Recent Searches</h3>
                    </div>
                    <div className="glass-card rounded-2xl overflow-hidden max-h-[300px] overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                            <tbody className="text-sm divide-y divide-white/5">
                                {(history || []).map((item) => (
                                    <tr key={item._id} className="hover:bg-white/5 transition-colors group">
                                        <td className="p-3">
                                            <div className="cursor-pointer font-medium text-white" onClick={() => searchWeather(item.location)}>{item.location}</div>
                                            {editingId === item._id ? (
                                                <div className="mt-1 flex gap-2 items-center">
                                                    <input
                                                        type="text"
                                                        value={noteInput}
                                                        onChange={(e) => setNoteInput(e.target.value)}
                                                        className="bg-black/30 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary w-full"
                                                        placeholder="Note..."
                                                        autoFocus
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') handleSaveNote(item._id);
                                                            if (e.key === 'Escape') handleCancelEdit();
                                                        }}
                                                    />
                                                    <button onClick={() => handleSaveNote(item._id)} className="text-primary hover:text-white"><span className="material-symbols-outlined text-sm">check</span></button>
                                                    <button onClick={handleCancelEdit} className="text-red-400 hover:text-white"><span className="material-symbols-outlined text-sm">close</span></button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 mt-0.5 group/note min-h-[20px]">
                                                    {item.note && <span className="text-[10px] text-primary italic max-w-[150px] truncate" title={item.note}>"{item.note}"</span>}
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleEditClick(item); }}
                                                        className={`text-[10px] text-slate-600 hover:text-primary ${!item.note ? 'opacity-0 group-hover:opacity-100' : ''} transition-opacity flex items-center gap-1`}
                                                    >
                                                        <span className="material-symbols-outlined text-[10px]">edit</span> {item.note ? '' : 'Add Note'}
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3 text-primary text-right align-top pt-3">{getTemp(item.temperature)}°</td>
                                        <td className="p-3 text-right align-top pt-3">
                                            <button onClick={(e) => { e.stopPropagation(); deleteHistoryItem(item._id); }} className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110">
                                                <span className="material-symbols-outlined text-sm">delete</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Right Column (Desktop) */}
            <div className="lg:col-span-6 space-y-6">
                {/* Location Insights */}
                <section className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <div className="flex justify-between items-end mb-3 px-1">
                        <h3 className="text-lg font-bold text-white">Location Insights</h3>
                        <button onClick={() => setShowFullInsights(true)} className="text-primary text-xs font-medium uppercase tracking-wider">View Full</button>
                    </div>
                    <div className="glass-card rounded-2xl p-1.5 neon-glow">
                        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-800">
                            {/* Preview Video or Image */}
                            {media?.videoUrl ? (
                                <video
                                    src={media.videoUrl}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover opacity-80 hover:scale-105 transition-transform duration-700"
                                />
                            ) : (
                                <img src={assets.bg} alt="City View" className="w-full h-full object-cover opacity-80 hover:scale-105 transition-transform duration-700" />
                            )}

                            <div className="absolute bottom-3 left-3 flex gap-2">
                                <button
                                    onClick={() => setShowFullInsights(true)}
                                    className="bg-black/60 backdrop-blur-md p-2 rounded-lg text-white hover:bg-primary hover:text-black transition-colors"
                                    title="Watch Live Feed"
                                >
                                    <span className="material-symbols-outlined text-sm">play_arrow</span>
                                </button>
                                <button
                                    onClick={() => setShowFullInsights(true)}
                                    className="bg-black/60 backdrop-blur-md p-2 rounded-lg text-white hover:bg-primary hover:text-black transition-colors"
                                    title="View Satellite Map"
                                >
                                    <span className="material-symbols-outlined text-sm">map</span>
                                </button>
                            </div>
                            <div className="absolute top-3 right-3 bg-red-500/80 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-white uppercase flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span> Live
                            </div>
                        </div>
                    </div>
                </section>

                {/* Full Insights Modal */}
                {showFullInsights && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setShowFullInsights(false)}></div>
                        <div className="relative w-full max-w-4xl glass-card rounded-3xl p-1 overflow-hidden animate-fade-in-up">
                            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black">
                                <video
                                    src={media?.videoUrl || "https://assets.mixkit.co/videos/preview/mixkit-clouds-and-blue-sky-2408-large.mp4"}
                                    autoPlay
                                    loop
                                    muted
                                    className="w-full h-full object-cover opacity-80"
                                />
                                <div className="absolute top-4 left-4">
                                    <h2 className="text-2xl font-bold text-white drop-shadow-md">{weather.location}</h2>
                                    <div className="bg-red-500 px-2 py-0.5 rounded text-xs font-bold text-white inline-block mt-2">LIVE FEED</div>
                                </div>
                                <button
                                    onClick={() => setShowFullInsights(false)}
                                    className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-colors"
                                >
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            <div className="p-4 flex gap-4">
                                <div className="flex-1 bg-white/5 rounded-xl p-3 relative group overflow-hidden">
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        className="absolute inset-0 opacity-60 group-hover:opacity-100 transition-opacity"
                                        frameBorder="0"
                                        scrolling="no"
                                        marginHeight={0}
                                        marginWidth={0}
                                        src={media?.mapEmbedUrl || `https://maps.google.com/maps?q=${encodeURIComponent(weather.location)}&t=k&z=13&ie=UTF8&iwloc=&output=embed`}
                                    ></iframe>
                                    <div className="absolute bottom-2 left-2 bg-black/50 px-2 rounded text-xs text-white font-bold pointer-events-none">Satellite Map</div>
                                </div>
                                <div className="flex-1 bg-white/5 rounded-xl p-3 flex items-center justify-center">
                                    <h4 className="text-primary text-xs uppercase font-bold mb-2">Traffic Cam (Unavailable)</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* 5-Day Forecast (Vertical Stack on Mobile, Grid on Desktop) */}
                {weather.forecast && (
                    <section className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        <h3 className="text-lg font-bold text-white mb-3 px-1">5-Day Forecast</h3>
                        {/* Desktop Grid */}
                        <div className="hidden lg:grid grid-cols-5 gap-2">
                            {weather.forecast.map((day, idx) => (
                                <div key={idx} className={`glass-card p-3 rounded-2xl flex flex-col items-center justify-between gap-2 aspect-[3/4] ${idx === 0 ? 'border-primary/30 bg-primary/5' : ''}`}>
                                    <span className={`text-xs font-bold uppercase ${idx === 0 ? 'text-primary' : 'text-slate-400'}`}>{day.day}</span>
                                    <span className={`material-symbols-outlined text-2xl ${getIconColor(day.condition)}`}>{getIconName(day.condition)}</span>
                                    <span className="text-base font-bold text-white">{getTemp(day.high)}°</span>
                                </div>
                            ))}
                        </div>
                        {/* Mobile Scroll */}
                        <div className="lg:hidden flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
                            {weather.forecast.map((day, idx) => (
                                <div key={idx} className={`min-w-[85px] glass-card p-4 rounded-2xl flex flex-col items-center justify-between gap-3 ${idx === 0 ? 'border-primary/30 bg-primary/5' : ''}`}>
                                    <span className={`text-sm font-medium ${idx === 0 ? 'text-primary' : 'text-slate-400'}`}>{day.day}</span>
                                    <span className={`material-symbols-outlined text-2xl ${getIconColor(day.condition)}`}>{getIconName(day.condition)}</span>
                                    <span className="text-lg font-bold text-white">{getTemp(day.high)}°</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Mobile Only History (Desktop has it in left col) */}
                <section className="mb-8 animate-fade-in-up lg:hidden" style={{ animationDelay: '0.3s' }}>
                    <div className="flex justify-between items-center mb-3 px-1">
                        <h3 className="text-lg font-bold text-white">Search History</h3>
                    </div>
                    <div className="glass-card rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-xs uppercase text-slate-400 border-b border-white/5 bg-white/5">
                                        <th className="p-3 font-semibold whitespace-nowrap">Loc</th>
                                        <th className="p-3 font-semibold whitespace-nowrap">Temp</th>
                                        <th className="p-3 font-semibold text-right whitespace-nowrap">Act</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-white/5">
                                    {(history || []).map((item) => (
                                        <tr key={item._id} className="hover:bg-white/5 transition-colors group">
                                            <td className="p-3">
                                                <div className="font-medium text-white">{item.location}</div>
                                                <div className="text-[10px] text-slate-500">{new Date(item.date).toLocaleDateString()}</div>
                                                {editingId === item._id ? (
                                                    <div className="mt-1 flex gap-2">
                                                        <input
                                                            type="text"
                                                            value={noteInput}
                                                            onChange={(e) => setNoteInput(e.target.value)}
                                                            className="bg-black/30 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-primary w-full"
                                                            placeholder="Add a note..."
                                                            autoFocus
                                                        />
                                                        <button
                                                            onClick={() => handleSaveNote(item._id)}
                                                            className="text-primary hover:text-white"
                                                        >
                                                            <span className="material-symbols-outlined text-sm">check</span>
                                                        </button>
                                                        <button
                                                            onClick={handleCancelEdit}
                                                            className="text-red-400 hover:text-white"
                                                        >
                                                            <span className="material-symbols-outlined text-sm">close</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2 mt-0.5 group/note">
                                                        {item.note && <span className="text-[10px] text-primary italic">"{item.note}"</span>}
                                                        <button
                                                            onClick={() => handleEditClick(item)}
                                                            className={`text-[10px] text-slate-600 hover:text-primary ${!item.note ? 'opacity-0 group-hover:opacity-100' : ''} transition-opacity`}
                                                        >
                                                            {item.note ? 'Edit' : '+ Note'}
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-3 text-primary">{getTemp(item.temperature)}°</td>
                                            <td className="p-3 text-right">
                                                <button onClick={() => deleteHistoryItem(item._id)} className="text-slate-400 hover:text-red-400">
                                                    <span className="material-symbols-outlined text-base">delete</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default WeatherView;
