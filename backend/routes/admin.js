const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');

const { verifyAdmin } = require('../middleware/auth');
const CL           = require('../models/CL');
const Registration = require('../models/Registration');
const Admin        = require('../models/Admin');

// All routes in this file require admin JWT
router.use(verifyAdmin);

// ─── GET /api/admin/cls ───────────────────────────────────────────────────────
// List all CL accounts (password excluded)
router.get('/cls', async (req, res) => {
  try {
    const cls = await CL.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json(cls);
  } catch (err) {
    console.error('Get CLs error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/admin/cls ──────────────────────────────────────────────────────
// Create a new CL account
// Body: { username, password, name, collegeName }
router.post('/cls', async (req, res) => {
  try {
    const { username, password, name, collegeName } = req.body;

    if (!username || !password || !name || !collegeName) {
      return res.status(400).json({
        message: 'username, password, name, and collegeName are required',
      });
    }

    const existing = await CL.findOne({ username });
    if (existing) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const cl = await CL.create({ username, password: hashed, name, collegeName });

    return res.status(201).json({
      message: 'CL account created',
      cl: { _id: cl._id, username: cl.username, name: cl.name, collegeName: cl.collegeName },
    });
  } catch (err) {
    console.error('Create CL error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── DELETE /api/admin/cls/:id ────────────────────────────────────────────────
// Delete a CL account (and optionally cascade-remove their registrations)
router.delete('/cls/:id', async (req, res) => {
  try {
    const cl = await CL.findByIdAndDelete(req.params.id);
    if (!cl) {
      return res.status(404).json({ message: 'CL not found' });
    }
    // Remove registrations submitted by this CL
    await Registration.deleteMany({ clId: req.params.id });

    return res.status(200).json({ message: 'CL account deleted' });
  } catch (err) {
    console.error('Delete CL error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/admin/registrations ────────────────────────────────────────────
// All registrations. Optional query: ?status=pending|approved|rejected
// Populates CL name and collegeName
router.get('/registrations', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      const allowed = ['pending', 'approved', 'rejected'];
      if (!allowed.includes(req.query.status)) {
        return res.status(400).json({ message: 'Invalid status filter' });
      }
      filter.status = req.query.status;
    }

    const registrations = await Registration.find(filter)
      .populate('clId', 'name username collegeName className')
      .sort({ submittedAt: -1 });

    return res.status(200).json(registrations);
  } catch (err) {
    console.error('Get registrations error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── PUT /api/admin/registrations/:id/approve ────────────────────────────────
// Approve a registration
router.put('/registrations/:id/approve', async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id);
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    if (reg.status === 'approved') {
      return res.status(400).json({ message: 'Registration is already approved' });
    }

    reg.status = 'approved';
    reg.rejectionReason = '';
    await reg.save();

    return res.status(200).json({ message: 'Registration approved', registration: reg });
  } catch (err) {
    console.error('Approve registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── PUT /api/admin/registrations/:id/reject ─────────────────────────────────
// Reject a registration
// Body: { reason }
router.put('/registrations/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const reg = await Registration.findById(req.params.id);
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    if (reg.status === 'rejected') {
      return res.status(400).json({ message: 'Registration is already rejected' });
    }

    reg.status = 'rejected';
    reg.rejectionReason = reason.trim();
    await reg.save();

    return res.status(200).json({ message: 'Registration rejected', registration: reg });
  } catch (err) {
    console.error('Reject registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── PUT /api/admin/credentials ───────────────────────────────────────────────
// Change admin username and/or password after confirming the current password
// Body: { currentPassword, username?, password? }
router.put('/credentials', async (req, res) => {
  try {
    const { currentPassword, username, password } = req.body || {};

    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ message: 'Current password is required' });
    }

    const admin = await Admin.findById(req.user.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    if (!(username && username.trim()) && !(password && password.trim())) {
      return res.status(400).json({ message: 'Provide a new username or password' });
    }

    const currentPasswordMatches = await bcrypt.compare(currentPassword, admin.password);
    if (!currentPasswordMatches) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    if (username !== undefined) {
      if (typeof username !== 'string' || !username.trim()) {
        return res.status(400).json({ message: 'New username cannot be empty' });
      }
      const normalizedUsername = username.trim();
      const taken = await Admin.findOne({ username: normalizedUsername });
      if (taken && taken._id.toString() !== admin._id.toString()) {
        return res.status(409).json({ message: 'Username already taken' });
      }
      admin.username = normalizedUsername;
    }

    if (password !== undefined) {
      if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ message: 'New password must be at least 8 characters' });
      }
      admin.password = await bcrypt.hash(password, 10);
    }

    await admin.save();
    return res.status(200).json({
      message: 'Admin credentials updated',
      username: admin.username,
    });
  } catch (err) {
    console.error('Change credentials error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/admin/stats ─────────────────────────────────────────────────────
// Summary counts
router.get('/stats', async (req, res) => {
  try {
    const [total, pending, approved, rejected, totalCLs] = await Promise.all([
      Registration.countDocuments(),
      Registration.countDocuments({ status: 'pending' }),
      Registration.countDocuments({ status: 'approved' }),
      Registration.countDocuments({ status: 'rejected' }),
      CL.countDocuments(),
    ]);

    return res.status(200).json({ total, pending, approved, rejected, totalCLs });
  } catch (err) {
    console.error('Stats error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
