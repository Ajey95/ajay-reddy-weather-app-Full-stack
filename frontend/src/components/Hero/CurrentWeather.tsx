'use client';

import React from 'react';
import { CloudSun, Wind, Droplets } from 'lucide-react';
import { useWeatherStore } from '../../store/useWeatherStore';

interface CurrentWeatherProps {
    data: any;
}

const CurrentWeather: React.FC<CurrentWeatherProps> = ({ data }) => {
    const { temperatureUnit, setTemperatureUnit } = useWeatherStore();

    if (!data) return null;

    // Convert temp based on unit preference
    const displayTemp = temperatureUnit === 'F'
        ? Math.round((data.temperature * 9 / 5) + 32)
        : data.temperature;

    return (
        <div className="text-center text-white mb-8 relative group">
            {/* Unit Toggle */}
            <div className="absolute top-0 right-0 flex gap-2 text-sm bg-white/10 rounded-lg p-1">
                <button
                    onClick={() => setTemperatureUnit('C')}
                    className={`px-2 py-1 rounded ${temperatureUnit === 'C' ? 'bg-white text-black' : 'text-white/60 hover:text-white'}`}
                >
                    °C
                </button>
                <button
                    onClick={() => setTemperatureUnit('F')}
                    className={`px-2 py-1 rounded ${temperatureUnit === 'F' ? 'bg-white text-black' : 'text-white/60 hover:text-white'}`}
                >
                    °F
                </button>
            </div>

            <div className="flex justify-center mb-4 mt-6">
                <CloudSun size={84} className="text-yellow-300 drop-shadow-lg animate-pulse" />
            </div>

            <h1 className="text-6xl font-bold mb-2 tracking-tighter drop-shadow-md transition-all duration-300">
                {displayTemp}°{temperatureUnit}
            </h1>

            <p className="text-2xl font-light text-white/80 mb-6 capitalize">
                {data.condition}
            </p>

            <div className="flex justify-center gap-6 text-sm text-white/70">
                <div className="flex items-center gap-2 glass-panel px-4 py-2 bg-white/5 border-none">
                    <Wind size={16} />
                    <span>{data.windSpeed || 10} km/h</span>
                </div>
                <div className="flex items-center gap-2 glass-panel px-4 py-2 bg-white/5 border-none">
                    <Droplets size={16} />
                    <span>{data.humidity || 60}%</span>
                </div>
            </div>
        </div>
    );
};

export default CurrentWeather;
