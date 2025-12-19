// models/prediction.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PredictionSchema = new Schema({
  features: { type: [Number], required: true },
  prediction: { type: Number, required: true },
  latencyMs: Number,
  timestamp: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prediction', PredictionSchema);
