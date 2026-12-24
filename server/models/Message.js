const mongoose = require('mongoose');

// A schema describes what every saved message must look like
const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, maxlength: 120, match: /^\S+@\S+\.\S+$/ },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

module.exports = mongoose.model('Message', messageSchema);
