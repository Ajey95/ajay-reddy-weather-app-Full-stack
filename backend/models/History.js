const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  temperature: {
    type: Number,
    required: false, // Optional, can be fetched again if needed, or stored for effective caching/history
  },
  condition: {
    type: String, // e.g., 'Sunny', 'Rainy'
    required: false,
  },
  searchType: {
    type: String, // 'City', 'Zip', 'Coordinates'
    default: 'City'
  }
});

module.exports = mongoose.model('History', HistorySchema);
