const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');

const { verifyAdmin } = require('../middleware/auth');
const {
  db,
  publicAccount,
  serializeDocument,
  usernameIndexRef,
} = require('../firestoreStore');

router.use(verifyAdmin);

function usernameTakenError() {
  const error = new Error('Username already exists');
  error.code = 'USERNAME_TAKEN';
  return error;
}

router.get('/cls', async (req, res) => {
  try {
    const cls = await db.collection('cls').orderBy('createdAt', 'desc').get();
    return res.status(200).json(cls.docs.map(publicAccount));
  } catch (err) {
    console.error('Get CLs error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/cls', async (req, res) => {
  try {
    const { username, password, name, collegeName } = req.body || {};
    if (![username, password, name, collegeName].every(value => typeof value === 'string' && value.trim())) {
      return res.status(400).json({
        message: 'username, password, name, and collegeName are required',
      });
    }

    const normalizedUsername = username.trim();
    const existing = await db
      .collection('cls')
      .where('username', '==', normalizedUsername)
      .limit(1)
      .get();
    if (!existing.empty) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const clRef = db.collection('cls').doc();
    const indexRef = usernameIndexRef('cl', normalizedUsername);
    const now = new Date();
    const passwordHash = await bcrypt.hash(password, 10);

    await db.runTransaction(async (transaction) => {
      const indexSnapshot = await transaction.get(indexRef);
      if (indexSnapshot.exists) {
        throw usernameTakenError();
      }

      transaction.create(clRef, {
        username: normalizedUsername,
        password: passwordHash,
        name: name.trim(),
        collegeName: collegeName.trim(),
        createdAt: now,
        updatedAt: now,
      });
      transaction.create(indexRef, {
        accountId: clRef.id,
        createdAt: now,
      });
    });

    return res.status(201).json({
      message: 'CL account created',
      cl: {
        _id: clRef.id,
        username: normalizedUsername,
        name: name.trim(),
        collegeName: collegeName.trim(),
      },
    });
  } catch (err) {
    if (err.code === 'USERNAME_TAKEN') {
      return res.status(409).json({ message: 'Username already exists' });
    }
    console.error('Create CL error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/cls/:id', async (req, res) => {
  try {
    const clRef = db.collection('cls').doc(req.params.id);
    const clSnapshot = await clRef.get();
    if (!clSnapshot.exists) {
      return res.status(404).json({ message: 'CL not found' });
    }

    const indexRef = usernameIndexRef('cl', clSnapshot.data().username);
    await db.runTransaction(async (transaction) => {
      const currentCl = await transaction.get(clRef);
      if (!currentCl.exists) {
        return;
      }
      const indexSnapshot = await transaction.get(indexRef);
      transaction.delete(clRef);
      if (indexSnapshot.exists && indexSnapshot.data().accountId === clRef.id) {
        transaction.delete(indexRef);
      }
    });

    const registrations = await db
      .collection('registrations')
      .where('clId', '==', req.params.id)
      .get();
    for (let offset = 0; offset < registrations.docs.length; offset += 450) {
      const batch = db.batch();
      registrations.docs.slice(offset, offset + 450).forEach((registration) => {
        batch.delete(registration.ref);
      });
      await batch.commit();
    }

    return res.status(200).json({ message: 'CL account deleted' });
  } catch (err) {
    console.error('Delete CL error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/registrations', async (req, res) => {
  try {
    const allowed = ['pending', 'approved', 'rejected'];
    if (req.query.status && !allowed.includes(req.query.status)) {
      return res.status(400).json({ message: 'Invalid status filter' });
    }

    let query = db.collection('registrations');
    if (req.query.status) {
      query = query.where('status', '==', req.query.status);
    }
    const snapshot = await query.get();
    const registrations = snapshot.docs.map(serializeDocument);
    registrations.sort((first, second) =>
      new Date(second.submittedAt || second.createdAt || 0) -
      new Date(first.submittedAt || first.createdAt || 0)
    );
    const clIds = [...new Set(registrations.map(registration => registration.clId).filter(Boolean))];
    const clEntries = await Promise.all(clIds.map(async (id) => {
      const clSnapshot = await db.collection('cls').doc(id).get();
      return [id, publicAccount(clSnapshot)];
    }));
    const clsById = new Map(clEntries);

    return res.status(200).json(registrations.map((registration) => {
      const clAccount = clsById.get(registration.clId) || null;
      return {
        ...registration,
        clName: registration.clName || clAccount?.name || '',
        clUsername: registration.clUsername || clAccount?.username || '',
        clId: clAccount,
      };
    }));
  } catch (err) {
    console.error('Get registrations error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

async function updateRegistrationStatus(id, status, rejectionReason) {
  const registrationRef = db.collection('registrations').doc(id);
  const registration = await registrationRef.get();
  if (!registration.exists) {
    return { error: { status: 404, message: 'Registration not found' } };
  }
  if (registration.data().status === status) {
    return {
      error: {
        status: 400,
        message: `Registration is already ${status}`,
      },
    };
  }

  await registrationRef.update({
    status,
    rejectionReason,
    updatedAt: new Date(),
  });
  return { registration: serializeDocument(await registrationRef.get()) };
}

router.put('/registrations/:id/approve', async (req, res) => {
  try {
    const result = await updateRegistrationStatus(req.params.id, 'approved', '');
    if (result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json({
      message: 'Registration approved',
      registration: result.registration,
    });
  } catch (err) {
    console.error('Approve registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/registrations/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body || {};
    if (typeof reason !== 'string' || reason.trim() === '') {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const result = await updateRegistrationStatus(req.params.id, 'rejected', reason.trim());
    if (result.error) {
      return res.status(result.error.status).json({ message: result.error.message });
    }
    return res.status(200).json({
      message: 'Registration rejected',
      registration: result.registration,
    });
  } catch (err) {
    console.error('Reject registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/registrations/:id', async (req, res) => {
  try {
    const registrationRef = db.collection('registrations').doc(req.params.id);
    const registration = await registrationRef.get();
    if (!registration.exists) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    await registrationRef.delete();
    return res.status(200).json({ message: 'Student registration deleted' });
  } catch (err) {
    console.error('Delete registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/credentials', async (req, res) => {
  try {
    const { currentPassword, username, password } = req.body || {};
    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ message: 'Current password is required' });
    }
    if (
      !(username && typeof username === 'string' && username.trim()) &&
      !(password && typeof password === 'string' && password.trim())
    ) {
      return res.status(400).json({ message: 'Provide a new username or password' });
    }
    if (username !== undefined && (typeof username !== 'string' || !username.trim())) {
      return res.status(400).json({ message: 'New username cannot be empty' });
    }
    if (password !== undefined && (typeof password !== 'string' || password.length < 8)) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }

    const adminRef = db.collection('admins').doc(req.user.id);
    const newUsername = username === undefined ? undefined : username.trim();
    const newIndexRef = newUsername === undefined
      ? null
      : usernameIndexRef('admin', newUsername);
    const adminSnapshot = await adminRef.get();
    if (!adminSnapshot.exists) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    const passwordHash = password === undefined ? undefined : await bcrypt.hash(password, 10);
    await db.runTransaction(async (transaction) => {
      const currentAdmin = await transaction.get(adminRef);
      if (!currentAdmin.exists) {
        throw new Error('Admin not found');
      }
      if (!(await bcrypt.compare(currentPassword, currentAdmin.data().password))) {
        const error = new Error('Current password is incorrect');
        error.code = 'CURRENT_PASSWORD_INVALID';
        throw error;
      }

      let newIndexSnapshot = null;
      let oldIndexRef = null;
      let oldIndexSnapshot = null;
      const oldUsername = currentAdmin.data().username;
      if (newUsername !== undefined && newUsername !== oldUsername) {
        newIndexSnapshot = await transaction.get(newIndexRef);
        oldIndexRef = usernameIndexRef('admin', oldUsername);
        oldIndexSnapshot = await transaction.get(oldIndexRef);
        if (
          newIndexSnapshot.exists &&
          newIndexSnapshot.data().accountId !== adminRef.id
        ) {
          throw usernameTakenError();
        }
      }

      const updates = { updatedAt: new Date() };
      if (newUsername !== undefined) {
        updates.username = newUsername;
      }
      if (passwordHash !== undefined) {
        updates.password = passwordHash;
      }
      transaction.update(adminRef, updates);

      if (newUsername !== undefined && newUsername !== oldUsername) {
        transaction.set(newIndexRef, { accountId: adminRef.id, createdAt: new Date() });
        if (oldIndexSnapshot.exists && oldIndexSnapshot.data().accountId === adminRef.id) {
          transaction.delete(oldIndexRef);
        }
      }
    });

    return res.status(200).json({
      message: 'Admin credentials updated',
      username: newUsername || adminSnapshot.data().username,
    });
  } catch (err) {
    if (err.code === 'USERNAME_TAKEN') {
      return res.status(409).json({ message: 'Username already taken' });
    }
    if (err.code === 'CURRENT_PASSWORD_INVALID') {
      return res.status(401).json({ message: err.message });
    }
    if (err.message === 'Admin not found') {
      return res.status(404).json({ message: err.message });
    }
    console.error('Change credentials error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const registrations = db.collection('registrations');
    const [total, pending, approved, rejected, totalCLs] = await Promise.all([
      registrations.count().get(),
      registrations.where('status', '==', 'pending').count().get(),
      registrations.where('status', '==', 'approved').count().get(),
      registrations.where('status', '==', 'rejected').count().get(),
      db.collection('cls').count().get(),
    ]);

    return res.status(200).json({
      total: total.data().count,
      pending: pending.data().count,
      approved: approved.data().count,
      rejected: rejected.data().count,
      totalCLs: totalCLs.data().count,
    });
  } catch (err) {
    console.error('Stats error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
