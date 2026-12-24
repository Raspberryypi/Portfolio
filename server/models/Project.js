const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true }, // used by "project 1"
  title: { type: String, required: true },
  description: { type: String, required: true },
  tag: { type: String, required: true },
  repo: String, // optional link to the code
  live: String, // optional link to the running site
});

module.exports = mongoose.model('Project', projectSchema);
