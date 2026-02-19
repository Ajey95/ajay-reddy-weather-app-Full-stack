export interface WeatherData {
    temp: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    location: string;
}

export interface SearchHistoryItem {
    id: string;
    date: string;
    location: string;
    temp: string;
}

export interface User {
    id: string;
    name: string;
    role: 'Admin' | 'Editor' | 'Viewer';
    status: 'Active' | 'Inactive';
    initials: string;
    colors: string; // Tailwind class string for gradient
}

export interface LogEntry {
    id: number;
    timestamp: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
}
