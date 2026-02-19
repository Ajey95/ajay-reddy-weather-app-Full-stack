'use client';

import React from 'react';
import WeatherCard from './WeatherCard';

const ForecastList = () => {
    // Mock Data
    const forecast = [
        { day: 'Today', high: 24, low: 18, condition: 'Sunny' },
        { day: 'Mon', high: 22, low: 17, condition: 'Cloudy' },
        { day: 'Tue', high: 19, low: 15, condition: 'Rain' },
        { day: 'Wed', high: 21, low: 16, condition: 'Cloudy' },
        { day: 'Thu', high: 25, low: 18, condition: 'Sunny' },
    ];

    return (
        <div className="mb-8">
            <h3 className="text-xl font-semibold text-white/90 mb-4 pl-2 border-l-4 border-white/30">
                5-Day Forecast
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {forecast.map((day, index) => (
                    <WeatherCard key={index} {...day} />
                ))}
            </div>
        </div>
    );
};

export default ForecastList;
