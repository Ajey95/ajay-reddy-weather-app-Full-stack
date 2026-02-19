import { create } from 'zustand';
import axios from 'axios';

interface WeatherData {
    location: string;
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    isDay: number; // 1 = Day, 0 = Night
    description?: string;
    coordinates?: {
        lat: number;
        lon: number;
    };
    localTime?: string;
    forecast?: {
        day: string;
        high: number;
        low: number;
        condition: string;
    }[];
}

interface HistoryItem {
    _id: string;
    location: string;
    date: string;
    temperature: number;
    condition?: string;
    note?: string;
}

interface WeatherState {
    // State
    weather: WeatherData | null;
    history: HistoryItem[];
    loading: boolean;
    error: string | null;
    temperatureUnit: 'C' | 'F'; // User Preference

    // Actions
    setTemperatureUnit: (unit: 'C' | 'F') => void;
    fetchHistory: () => Promise<void>;
    searchWeather: (term: string, date?: string) => Promise<void>;
    deleteHistoryItem: (id: string) => Promise<void>;
    updateHistoryItem: (id: string, note: string) => Promise<void>;
    clearError: () => void;
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
    weather: null,
    history: [],
    loading: false,
    error: null,
    temperatureUnit: 'C', // Default to Celsius

    setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),

    clearError: () => set({ error: null }),

    fetchHistory: async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/history');
            set({ history: res.data });
        } catch (err) {
            console.error('Failed to fetch history', err);
        }
    },

    searchWeather: async (term: string, date?: string) => {
        set({ loading: true, error: null });
        try {
            // 1. Get Weather Data
            let url = `http://localhost:5000/api/weather/${term}`;
            if (date) url += `?date=${date}`;

            const weatherRes = await axios.get(url);
            const data = weatherRes.data;

            set({ weather: data });

            // 2. Save to History
            await axios.post('http://localhost:5000/api/history', {
                location: data.location,
                temperature: data.temperature,
                condition: data.condition,
                searchType: date ? 'Historical' : 'City',
                date: date // Pass the specific date if provided
            });

            // Refresh history
            get().fetchHistory();

        } catch (err) {
            set({ error: 'Failed to fetch weather data. Please try again.' });
            console.error(err);
        } finally {
            set({ loading: false });
        }
    },

    deleteHistoryItem: async (id: string) => {
        try {
            await axios.delete(`http://localhost:5000/api/history/${id}`);
            // Optimistic update
            set((state) => ({
                history: state.history.filter((item) => item._id !== id)
            }));
        } catch (err) {
            console.error('Failed to delete record', err);
        }
    },

    updateHistoryItem: async (id: string, note: string) => {
        try {
            const res = await axios.put(`http://localhost:5000/api/history/${id}`, { note });
            // Optimistic update
            set((state) => ({
                history: state.history.map((item) =>
                    item._id === id ? { ...item, note: res.data.note } : item
                )
            }));
        } catch (err) {
            console.error('Failed to update record', err);
        }
    }
}));
