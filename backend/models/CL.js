const mongoose = require('mongoose');

const clSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    name:      { type: String, required: true, trim: true },
    collegeName: {
      type: String,
      trim: true,
      required() { return !this.className; },
    },
    className: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CL', clSchema);
