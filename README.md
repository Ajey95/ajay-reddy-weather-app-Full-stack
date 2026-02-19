# Weather App - AI Engineer Intern Assessment

## Overview
This project is a full-stack Weather Application built for the PM Accelerator AI Engineer Intern technical assessment. It features a modern **Glassmorphism** UI, real-time weather data fetching, and a comprehensive admin dashboard for search history management.

**Assessment Config:**
- **Frontend (Assessment #1)**: Next.js (Glassmorphism Design)
- **Backend (Assessment #2)**: Node.js + Express + MongoDB (CRUD & API)

## Features
- **Dashboard**: Displays current weather, 5-day forecast, and dynamic weather videos.
- **Historical Search**: Search any past date.
  - **Date Ranges**: Supports "Single Date" range search logic.
  - **Smart Routing**: Uses Forecast API for "Today" and Archive API for past dates.
- **History Management (CRUD)**:
  - **Create**: Auto-saves diverse searches (City, Zip, Coordinates, Date).
  - **Read**: View full search history.
  - **Update**: Add personal notes to history items.
  - **Delete**: Remove history records.
- **Data Export**: JSON and CSV support.
- **Search**: Supports City Name, Coordinates (lat,lon), and Zip Codes.
- **Responsive Design**: Fully optimized for Desktop and Mobile devices.

## Tech Stack
- **Frontend**: Next.js 14, React, Lucide Icons, Vanilla CSS (Glassmorphism).
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (via Mongoose).
- **External APIs**: Open-Meteo (Weather/Geocoding).

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally on default port 27017)

### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
# Server will start on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
# App will start on http://localhost:3000
```

## How to Test
1. Open `http://localhost:3000`.
2. Enter a city name (e.g., "New York", "London") in the search bar.
3. View current weather, mocked video/map media, and the 5-day forecast.
4. Scroll down to the **Search History** section.
5. You can **Export** the data using the buttons or **Delete** individual records.

## Project Structure
```
weather-app-pma/
├── frontend/          # Next.js Application
│   ├── app/           # App Router & Pages
│   ├── components/    # Reusable UI Components
│   └── styles/        # Global Styles
└── backend/           # Express Server
    ├── models/        # Mongoose Models
    ├── routes/        # API Routes (Weather, History)
    └── index.js       # Entry Point
```

## Author
**Ajay Bhargava Jashwanth Reddy** - Candidate for AI Engineer Intern at PM Accelerator.
