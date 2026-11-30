const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const {
  accountCollections,
  db,
  publicAccount,
  usernameIndexRef,
} = require('../firestoreStore');

const FIRST_ADMIN_ID = '000000000000000000000001';

function usernameTakenError() {
  const error = new Error('Username already exists');
  error.code = 'USERNAME_TAKEN';
  return error;
}

async function findAccount(role, username) {
  const accounts = await db
    .collection(accountCollections[role])
    .where('username', '==', username)
    .limit(1)
    .get();
  return accounts.empty ? null : accounts.docs[0];
}

router.get('/admin-signup-status', async (req, res) => {
  try {
    const admins = await db.collection('admins').limit(1).get();
    return res.status(200).json({
      canSignup: admins.empty,
      mode: admins.empty ? 'create' : null,
    });
  } catch (err) {
    console.error('Admin signup status error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin-signup', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const normalizedUsername = username.trim();
    const adminRef = db.collection('admins').doc(FIRST_ADMIN_ID);
    const indexRef = usernameIndexRef('admin', normalizedUsername);
    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date();

    await db.runTransaction(async (transaction) => {
      const existingAdmins = await transaction.get(db.collection('admins').limit(1));
      const [adminSnapshot, indexSnapshot] = await Promise.all([
        transaction.get(adminRef),
        transaction.get(indexRef),
      ]);
      if (!existingAdmins.empty || adminSnapshot.exists || indexSnapshot.exists) {
        throw usernameTakenError();
      }

      transaction.create(adminRef, {
        username: normalizedUsername,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      });
      transaction.create(indexRef, {
        accountId: adminRef.id,
        createdAt: now,
      });
    });

    const token = jwt.sign(
      { id: adminRef.id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(201).json({
      token,
      user: { role: 'admin', id: adminRef.id, username: normalizedUsername, name: 'Admin' },
    });
  } catch (err) {
    if (err.code === 'USERNAME_TAKEN') {
      return res.status(409).json({ message: 'An Admin account already exists or this username is taken.' });
    }
    console.error('Admin signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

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

    const legacyAccount = await findAccount('cl', normalizedUsername);
    if (legacyAccount) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const clRef = db.collection('cls').doc();
    const indexRef = usernameIndexRef('cl', normalizedUsername);
    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date();

    await db.runTransaction(async (transaction) => {
      const indexSnapshot = await transaction.get(indexRef);
      if (indexSnapshot.exists) {
        throw usernameTakenError();
      }

      transaction.create(clRef, {
        username: normalizedUsername,
        password: passwordHash,
        name: normalizedName,
        collegeName: normalizedCollegeName,
        createdAt: now,
        updatedAt: now,
      });
      transaction.create(indexRef, {
        accountId: clRef.id,
        createdAt: now,
      });
    });

    const token = jwt.sign(
      { id: clRef.id, role: 'cl' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(201).json({
      token,
      user: {
        role: 'cl',
        id: clRef.id,
        name: normalizedName,
        collegeName: normalizedCollegeName,
        username: normalizedUsername,
      },
    });
  } catch (err) {
    if (err.code === 'USERNAME_TAKEN') {
      return res.status(409).json({ message: 'Username already exists' });
    }
    console.error('CL signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const admin = await findAccount('admin', username.trim());
    if (!admin || !(await bcrypt.compare(password, admin.data().password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      token,
      user: { role: 'admin', username: admin.data().username, name: 'Admin' },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/cl-login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const cl = await findAccount('cl', username.trim());
    if (!cl || !(await bcrypt.compare(password, cl.data().password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: cl.id, role: 'cl' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      token,
      user: {
        role: 'cl',
        id: cl.id,
        name: cl.data().name,
        collegeName: cl.data().collegeName || cl.data().className,
        username: cl.data().username,
      },
    });
  } catch (err) {
    console.error('CL login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
