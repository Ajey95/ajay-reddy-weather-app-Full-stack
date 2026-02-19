const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Mock Data Storage (In a real app, use DB)
const CONFIG_FILE = path.join(__dirname, '../config.json');

// Helper to read config
const readConfig = () => {
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
        }
    } catch (e) { }
    return {
        OPENWEATHER_API_KEY: '',
        MAPBOX_API_KEY: '',
        PEXELS_API_KEY: ''
    };
};

// Helper to save config
const saveConfig = (config) => {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
};

// 1. Get Users
router.get('/users', (req, res) => {
    // Mock Users
    const users = [
        { id: '1', name: 'John Doe', role: 'Admin', status: 'Active', initials: 'JD', colors: 'from-purple-500 to-blue-500' },
        { id: '2', name: 'Alice Smith', role: 'Editor', status: 'Active', initials: 'AS', colors: 'from-orange-500 to-red-500' },
        { id: '3', name: 'Mike K.', role: 'Viewer', status: 'Inactive', initials: 'MK', colors: 'bg-slate-700 text-slate-400' },
    ];
    res.json(users);
});

// 2. Get Logs
router.get('/logs', (req, res) => {
    // Mock Logs (Dynamic timestamp)
    const now = new Date();
    const time = (offsetSecs = 0) => new Date(now.getTime() - offsetSecs * 1000).toLocaleTimeString();

    const logs = [
        { id: 1, text: `[${time(60)}] System initialized...`, color: 'text-green-400/90' },
        { id: 2, text: `[${time(45)}] API connection established (latency: 42ms)`, color: 'text-blue-400/90' },
        { id: 3, text: `[${time(30)}] Warning: Cache refresh pending`, color: 'text-yellow-400/90' },
        { id: 4, text: `[${time(10)}] User 'admin' accessed settings`, color: 'text-slate-300/90' },
        { id: 5, text: `[${time(5)}] Data sync complete.`, color: 'text-green-400/90' }
    ];
    res.json(logs);
});

// 3. Get Config
router.get('/config', (req, res) => {
    const config = readConfig();
    res.json(config);
});

// 4. Save Config
router.post('/config', (req, res) => {
    const newConfig = req.body;
    saveConfig(newConfig);
    // Also update process.env for runtime if needed (optional)
    process.env.OPENWEATHER_API_KEY = newConfig.OPENWEATHER_API_KEY;

    res.json({ success: true, message: 'Configuration saved.' });
});

module.exports = router;
