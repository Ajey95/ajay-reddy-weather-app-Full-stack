'use client';

import React from 'react';
import { CloudRain, Sun, Cloud } from 'lucide-react';

interface WeatherCardProps {
    day: string;
    high: number;
    low: number;
    condition: string;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ day, high, low, condition }) => {
    const getIcon = () => {
        switch (condition.toLowerCase()) {
            case 'rain': return <CloudRain className="w-8 h-8 text-blue-300" />;
            case 'sunny': return <Sun className="w-8 h-8 text-yellow-300" />;
            default: return <Cloud className="w-8 h-8 text-gray-300" />;
        }
    };

    return (
        <div className="glass-panel p-4 flex flex-col items-center justify-center min-w-[120px] shrink-0 bg-white/5 hover:bg-white/10 transition-all">
            <p className="text-sm font-medium text-white/80 mb-2">{day}</p>
            <div className="mb-2 drop-shadow-md">
                {getIcon()}
            </div>
            <div className="flex gap-2 text-sm">
                <span className="font-bold text-white">{high}°</span>
                <span className="text-white/50">{low}°</span>
            </div>
        </div>
    );
};

export default WeatherCard;
