const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Admin = require('../models/Admin');
const CL    = require('../models/CL');

// A fixed ID makes first-admin creation single-winner even when two requests race.
const FIRST_ADMIN_ID = '000000000000000000000001';

router.get('/admin-signup-status', async (req, res) => {
  try {
    const admins = await Admin.find().limit(2);
    if (admins.length === 0) {
      return res.status(200).json({ canSignup: true, mode: 'create' });
    }

    const seededUsername = process.env.ADMIN_USERNAME;
    const seededPassword = process.env.ADMIN_PASSWORD;
    const canReplaceSeededAdmin = admins.length === 1 &&
      seededUsername &&
      seededPassword &&
      admins[0].username === seededUsername &&
      await bcrypt.compare(seededPassword, admins[0].password);

    return res.status(200).json({
      canSignup: Boolean(canReplaceSeededAdmin),
      mode: canReplaceSeededAdmin ? 'replace' : null,
    });
  } catch (err) {
    console.error('Admin signup status error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin-signup', async (req, res) => {
  try {
    const { username, password, currentUsername, currentPassword } = req.body || {};
    if (
      typeof username !== 'string' || !username.trim() ||
      typeof password !== 'string' || !password
    ) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const admins = await Admin.find().limit(2);
    let admin;
    if (admins.length === 0) {
      admin = await Admin.create({
        _id: FIRST_ADMIN_ID,
        username: username.trim(),
        password: await bcrypt.hash(password, 10),
      });
    } else {
      const existingAdmin = admins[0];
      const seededUsername = process.env.ADMIN_USERNAME;
      const seededPassword = process.env.ADMIN_PASSWORD;
      const canReplaceSeededAdmin = admins.length === 1 &&
        seededUsername &&
        seededPassword &&
        existingAdmin.username === seededUsername &&
        await bcrypt.compare(seededPassword, existingAdmin.password);

      if (!canReplaceSeededAdmin) {
        return res.status(409).json({ message: 'Admin setup is closed. Please sign in.' });
      }

      if (
        typeof currentUsername !== 'string' ||
        currentUsername.trim() !== existingAdmin.username ||
        typeof currentPassword !== 'string' ||
        !(await bcrypt.compare(currentPassword, existingAdmin.password))
      ) {
        return res.status(401).json({ message: 'Current Admin credentials are incorrect' });
      }

      existingAdmin.username = username.trim();
      existingAdmin.password = await bcrypt.hash(password, 10);
      admin = await existingAdmin.save();
    }

    const token = jwt.sign(
      { id: admin._id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(201).json({
      token,
      user: { role: 'admin', id: admin._id, username: admin.username, name: 'Admin' },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'An Admin account already exists or this username is taken.' });
    }
    console.error('Admin signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/auth/cl-signup ─────────────────────────────────────────────────
// Body: { username, password, name, collegeName }
router.post('/cl-signup', async (req, res) => {
  try {
    const { username, password, name, collegeName } = req.body || {};
    if (![username, password, name, collegeName].every(value => typeof value === 'string' && value.trim())) {
      return res.status(400).json({
        message: 'Username, password, name, and college name are required',
      });
    }

    const normalizedUsername = username.trim();
    const normalizedName = name.trim();
    const normalizedCollegeName = collegeName.trim();
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const existing = await CL.findOne({ username: normalizedUsername });
    if (existing) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const cl = await CL.create({
      username: normalizedUsername,
      password: hashed,
      name: normalizedName,
      collegeName: normalizedCollegeName,
    });
    const token = jwt.sign(
      { id: cl._id, role: 'cl' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(201).json({
      token,
      user: {
        role: 'cl',
        id: cl._id,
        name: cl.name,
        collegeName: cl.collegeName || cl.className,
        username: cl.username,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Username already exists' });
    }
    console.error('CL signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/auth/admin-login ───────────────────────────────────────────────
// Body: { username, password }
// Returns: { token, role: 'admin', username }
router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const admin = await Admin.findOne({ username: username.trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin._id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      token,
      user: { role: 'admin', username: admin.username, name: 'Admin' },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/auth/cl-login ──────────────────────────────────────────────────
// Body: { username, password }
// Returns: { token, role: 'cl', name, collegeName, id }
router.post('/cl-login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const cl = await CL.findOne({ username });
    if (!cl) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, cl.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: cl._id, role: 'cl' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      token,
      user: {
        role: 'cl',
        id: cl._id,
        name: cl.name,
        collegeName: cl.collegeName || cl.className,
        username: cl.username,
      },
    });
  } catch (err) {
    console.error('CL login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
