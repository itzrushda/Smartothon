const mongoose = require('mongoose');

const EVENTS = [
  'Tech Battle',
  'Blind Coding',
  'Founder Arena',
  'Palette of Pixels',
  'Trail Hunt',
];

const registrationSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true, trim: true },
    rollNo:      { type: String, required: true, trim: true },
    collegeName: {
      type: String,
      trim: true,
      required() { return !this.className; },
    },
    className:   { type: String, trim: true },
    event: {
      type: String,
      required: true,
      enum: EVENTS,
    },
    clId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CL',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: { type: String, default: '' },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);
