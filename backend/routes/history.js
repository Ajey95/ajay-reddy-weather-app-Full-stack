const express = require('express');
const router = express.Router();
const History = require('../models/History');

// @route   GET /api/history
// @desc    Get all search history
router.get('/', async (req, res) => {
    try {
        const history = await History.find().sort({ date: -1 });
        res.json(history);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/history
// @desc    Add a new search record
router.post('/', async (req, res) => {
    const { location, temperature, condition, searchType, date } = req.body;

    const newHistory = new History({
        location,
        temperature,
        condition,
        searchType,
        date: date ? new Date(date) : Date.now()
    });

    try {
        const savedHistory = await newHistory.save();
        res.status(201).json(savedHistory);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/history/:id
// @desc    Update a search record (e.g. add a note)
router.put('/:id', async (req, res) => {
    try {
        const { note } = req.body;
        const history = await History.findById(req.params.id);
        if (!history) return res.status(404).json({ message: 'Record not found' });

        history.note = note;
        const updatedHistory = await history.save();
        res.json(updatedHistory);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/history/export
// @desc    Export history as CSV or JSON
router.get('/export', async (req, res) => {
    try {
        const format = req.query.format || 'json';
        const history = await History.find().sort({ date: -1 });

        if (format === 'csv') {
            const fields = ['location', 'temperature', 'condition', 'note', 'date'];
            const csv = [
                fields.join(','),
                ...history.map(row => fields.map(field => JSON.stringify(row[field] || '')).join(','))
            ].join('\n');

            res.header('Content-Type', 'text/csv');
            res.attachment('weather_history.csv');
            return res.send(csv);
        }

        // Default JSON
        res.header('Content-Type', 'application/json');
        res.attachment('weather_history.json');
        res.send(JSON.stringify(history, null, 2));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   DELETE /api/history/:id
// @desc    Delete a search record
router.delete('/:id', async (req, res) => {
    try {
        const history = await History.findById(req.params.id);
        if (!history) return res.status(404).json({ message: 'Record not found' });

        await history.deleteOne();
        res.json({ message: 'Record deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
