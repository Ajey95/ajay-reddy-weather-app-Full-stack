'use client';

import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import WeatherView from '../components/WeatherView';
import AdminView from '../components/AdminView';
import Footer from '../components/Layout/Footer';
import { useWeatherStore } from '../store/useWeatherStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

export default function Home() {
    const [isAdminOpen, setIsAdminOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const { fetchHistory, searchWeather } = useWeatherStore();

    // Voice assistant updates the search term as you speak
    const { startListening, isListening } = useVoiceAssistant({
        onSearch: (term) => {
            if (!isAdminOpen) {
                setSearchTerm(term);
                searchWeather(term);
            }
        },
        onTranscript: (text) => {
            if (!isAdminOpen) setSearchTerm(text);
        }
    });

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        searchWeather(term);
    };

    return (
        <div className="relative min-h-screen pb-20 font-sans">
            <Header
                isAdminOpen={isAdminOpen}
                onToggleAdmin={() => setIsAdminOpen(!isAdminOpen)}
                onSearch={handleSearch}
                onVoiceSearch={startListening}
                isListening={isListening}
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
            />

            <main
                className={`px-4 space-y-6 pt-2 transition-all duration-300 ${isAdminOpen ? 'opacity-30 pointer-events-none filter blur-sm' : 'opacity-100'
                    }`}
                aria-hidden={isAdminOpen}
            >
                <WeatherView />
            </main>

            {isAdminOpen && (
                <AdminView onClose={() => setIsAdminOpen(false)} />
            )}

            <Footer />
        </div>
    );
}
