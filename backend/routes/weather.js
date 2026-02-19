const express = require('express');
const router = express.Router();
// Use native fetch in Node 18+ or install node-fetch/axios
// Assuming Node 18+

const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 600 }); // Cache for 10 minutes

const fs = require('fs');
const path = require('path');

// Map WMO codes to conditions
const wmoCodeToCondition = (code) => {
    if (code === 0) return 'Clear';
    if (code > 0 && code < 4) return 'Cloudy';
    if (code >= 45 && code < 50) return 'Fog';
    if (code >= 51 && code < 60) return 'Drizzle';
    if (code >= 61 && code < 70) return 'Rain';
    if (code >= 71 && code < 77) return 'Snow';
    if (code >= 80 && code < 83) return 'Showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Unknown';
};

router.get('/:location', async (req, res) => {
    const { location } = req.params;
    const cacheKey = `weather_${location.toLowerCase().trim()}`;

    // Check Cache
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
        console.log(`[CACHE HIT] Serving weather for: ${location}`);
        return res.json(cachedData);
    }

    console.log(`[API REQUEST] Fetching weather for: ${location}`);
    console.time('TotalDuration');

    try {
        let latitude, longitude, name, country;

        // 1. Check if input is Coordinates (lat,lon)
        const coordMatch = location.match(/^(-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)$/);

        if (coordMatch) {
            console.log(`[API] Detected Coordinates: ${location}`);
            latitude = parseFloat(coordMatch[1]);
            longitude = parseFloat(coordMatch[3]);
            name = `Coordinates (${latitude}, ${longitude})`;
            country = 'Unknown Location';
        } else {
            // 2. Geocoding (City or Zip)
            console.time('Geocoding');
            // Open-Meteo search handles names and some postal codes. 
            // For better Zip support with Open-Meteo, we just pass it as name.
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`);
            const geoData = await geoRes.json();
            console.timeEnd('Geocoding');

            if (!geoData.results || geoData.results.length === 0) {
                return res.status(404).json({ message: 'Location not found' });
            }

            latitude = geoData.results[0].latitude;
            longitude = geoData.results[0].longitude;
            name = geoData.results[0].name;
            country = geoData.results[0].country;
        }

        // 3. Weather Data
        console.time('WeatherFetch');

        let weatherData;
        const { date } = req.query; // YYYY-MM-DD

        // Check if date is today (UTC)
        const isToday = date === new Date().toISOString().split('T')[0];

        if (date && !isToday) {
            const weatherRes = await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${date}&end_date=${date}&daily=temperature_2m_max,temperature_2m_mean,weathercode&timezone=auto`);
            weatherData = await weatherRes.json();
        } else {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
            const weatherRes = await fetch(url);
            weatherData = await weatherRes.json();

            if (weatherData.error) {
                console.error('[API] Open-Meteo Error:', weatherData);
                throw new Error(`Open-Meteo API Error: ${weatherData.reason || 'Unknown error'}`);
            }
        }

        console.timeEnd('WeatherFetch');

        let current, forecast;

        if (date && !isToday) {
            // Historical Data Structure
            if (!weatherData.daily || !weatherData.daily.time || weatherData.daily.time.length === 0) {
                return res.status(404).json({ message: 'No historical data found for this date.' });
            }
            const daily = weatherData.daily;
            // Structure it like "current" for frontend compatibility
            current = {
                temperature: daily.temperature_2m_mean[0], // Use mean temp
                weathercode: daily.weathercode[0],
                is_day: 1, // Retroactively assume day for visuals (or 0)
                windspeed: 0, // Archive doesn't always have hourly wind easily accessible in this simple query, default to 0
                time: `${date}T12:00`
            };
            forecast = []; // No forecast for history
        } else {
            // Forecast Data Structure (or Today)
            if (!weatherData.current_weather) {
                console.error('[API] Missing current_weather in response:', weatherData);
                throw new Error('Invalid API Response: Missing current_weather');
            }
            current = weatherData.current_weather;
            const daily = weatherData.daily;
            forecast = daily.time.slice(0, 5).map((time, index) => ({
                date: time,
                day: new Date(time).toLocaleDateString('en-US', { weekday: 'short' }),
                high: daily.temperature_2m_max[index],
                low: daily.temperature_2m_min[index],
                code: daily.weathercode[index],
                condition: wmoCodeToCondition(daily.weathercode[index])
            }));
        }

        const responseData = {
            location: `${name}, ${country}${date ? ` (${date})` : ''}`,
            temperature: current.temperature,
            condition: wmoCodeToCondition(current.weathercode),
            isDay: current.is_day,
            windSpeed: current.windspeed,
            humidity: date ? 50 : 60, // Dummy humidity for history
            description: date ? `Historical data for ${date}` : "Real data from Open-Meteo",
            coordinates: { lat: latitude, lon: longitude },
            localTime: current.time,
            forecast: forecast
        };

        // Cache (different key for history)
        if (!date) cache.set(cacheKey, responseData); // Don't cache history for now to save space or complex keys

        console.timeEnd('TotalDuration');

        res.json(responseData);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching weather data' });
    }
});

module.exports = router;
