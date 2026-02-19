require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/weather-app';

const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('./swagger.yaml');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        console.log('Retrying in 5 seconds...');
        setTimeout(connectDB, 5000);
    }
};

connectDB();

// Routes (Placeholder)
app.get('/', (req, res) => {
    res.send('Weather App Backend API is running');
});

// Import Routes
const historyRoutes = require('./routes/history');
app.use('/api/history', historyRoutes);

const weatherRoutes = require('./routes/weather');
const { getWeatherSummary } = require('./services/groqService');
app.use('/api/weather', weatherRoutes);

app.post('/api/summary', async (req, res) => {
    try {
        const result = await getWeatherSummary(req.body);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: 'Failed to generate summary' });
    }
});

const mediaRoutes = require('./routes/media');
app.use('/api/media', mediaRoutes);

const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
