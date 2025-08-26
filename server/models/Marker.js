const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MarkerSchema = new Schema({
  name: { type: String, required: true, unique: true },
  videoUrl: { type: String, required: true },
  descriptorPath: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Marker', MarkerSchema);
