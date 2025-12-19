// services/predictionService.js
const Prediction = require('../models/prediction');

async function savePrediction(data) {
  const p = new Prediction(data);
  return await p.save();
}

async function getAll() {
  return await Prediction.find().sort({ createdAt: -1 });
}

module.exports = { savePrediction, getAll };
