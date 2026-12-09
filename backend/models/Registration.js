const mongoose = require('mongoose');

const EVENTS = [
  'Tech Battle',
  'Blind Coding',
  'Founder Arena',
  'Palette of Pixels',
  'Trail Hunt',
  'IoT Workshop',
];

const registrationSchema = new mongoose.Schema(
  {
    studentName:       { type: String, required: true, trim: true },
    mobileNumber:      { type: String, required: true, trim: true },
    studentClass:      { type: String, required: true, trim: true },
    rollNo:            { type: String, trim: true },
    collegeName:       { type: String, trim: true },
    className:         { type: String, trim: true },
    eventFee:          { type: Number },
    paidAmount:        { type: Number },
    paymentScreenshot: { type: String, required: true },
    teamMembers: [
      {
        name:         { type: String, trim: true },
        mobileNumber: { type: String, trim: true },
        studentClass: { type: String, trim: true },
      },
    ],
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
