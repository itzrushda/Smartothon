const express = require('express');
const router = express.Router();

const { verifyCL } = require('../middleware/auth');
const CL           = require('../models/CL');
const Registration = require('../models/Registration');

// All routes in this file require CL JWT
router.use(verifyCL);

// ─── GET /api/cl/profile ──────────────────────────────────────────────────────
// Return the logged-in CL's profile (name, collegeName, username)
router.get('/profile', async (req, res) => {
  try {
    const cl = await CL.findById(req.user.id).select('-password');
    if (!cl) {
      return res.status(404).json({ message: 'CL not found' });
    }
    return res.status(200).json({
      ...cl.toObject(),
      collegeName: cl.collegeName || cl.className,
    });
  } catch (err) {
    console.error('CL profile error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/cl/registrations ───────────────────────────────────────────────
// Submit a new registration for a student
// Body: { studentName, rollNo, events }
// collegeName is taken from the CL's own record
router.post('/registrations', async (req, res) => {
  try {
    const { studentName, rollNo } = req.body || {};
    const events = Array.isArray(req.body?.events)
      ? req.body.events
      : typeof req.body?.event === 'string'
        ? [req.body.event]
        : [];

    if (
      typeof studentName !== 'string' || !studentName.trim() ||
      typeof rollNo !== 'string' || !rollNo.trim() ||
      events.length === 0
    ) {
      return res.status(400).json({ message: 'studentName, rollNo, and at least one event are required' });
    }

    const allowedEvents = [
      'Tech Battle',
      'Blind Coding',
      'Founder Arena',
      'Palette of Pixels',
      'Trail Hunt',
    ];
    if (
      events.some(event => !allowedEvents.includes(event)) ||
      new Set(events).size !== events.length
    ) {
      return res.status(400).json({
        message: `Events must be unique and selected from: ${allowedEvents.join(', ')}`,
      });
    }

    // Fetch the CL to get collegeName
    const cl = await CL.findById(req.user.id);
    if (!cl) {
      return res.status(404).json({ message: 'CL account not found' });
    }

    const collegeName = cl.collegeName || cl.className;
    if (!collegeName) {
      return res.status(400).json({ message: 'CL account is missing a college name' });
    }

    const registrations = await Registration.insertMany(
      events.map(event => ({
        studentName: studentName.trim(),
        rollNo: rollNo.trim(),
        collegeName,
        event,
        clId: cl._id,
        status: 'pending',
        submittedAt: new Date(),
      }))
    );

    return res.status(201).json({
      message: 'Registration submitted successfully',
      registrations,
    });
  } catch (err) {
    console.error('Submit registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/cl/registrations ───────────────────────────────────────────────
// Get all registrations submitted by the logged-in CL
router.get('/registrations', async (req, res) => {
  try {
    const registrations = await Registration.find({ clId: req.user.id }).sort({
      submittedAt: -1,
    });
    return res.status(200).json(registrations);
  } catch (err) {
    console.error('Get CL registrations error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
