const express = require('express');
const router = express.Router();

const { verifyCL } = require('../middleware/auth');
const {
  db,
  publicAccount,
  serializeDocument,
} = require('../firestoreStore');

const allowedEvents = [
  'Tech Battle',
  'Blind Coding',
  'Founder Arena',
  'Palette of Pixels',
  'Trail Hunt',
];

router.use(verifyCL);

router.get('/profile', async (req, res) => {
  try {
    const cl = await db.collection('cls').doc(req.user.id).get();
    if (!cl.exists) {
      return res.status(404).json({ message: 'CL not found' });
    }

    const profile = publicAccount(cl);
    return res.status(200).json({
      ...profile,
      collegeName: profile.collegeName || profile.className,
    });
  } catch (err) {
    console.error('CL profile error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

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
    if (
      events.some(event => !allowedEvents.includes(event)) ||
      new Set(events).size !== events.length
    ) {
      return res.status(400).json({
        message: `Events must be unique and selected from: ${allowedEvents.join(', ')}`,
      });
    }

    const clRef = db.collection('cls').doc(req.user.id);
    const clSnapshot = await clRef.get();
    if (!clSnapshot.exists) {
      return res.status(404).json({ message: 'CL account not found' });
    }

    const cl = clSnapshot.data();
    const collegeName = cl.collegeName || cl.className;
    if (!collegeName) {
      return res.status(400).json({ message: 'CL account is missing a college name' });
    }

    const now = new Date();
    const batch = db.batch();
    const registrationRefs = events.map(() => db.collection('registrations').doc());
    registrationRefs.forEach((registrationRef, index) => {
      batch.create(registrationRef, {
        studentName: studentName.trim(),
        rollNo: rollNo.trim(),
        collegeName,
        event: events[index],
        clId: clRef.id,
        clName: cl.name || '',
        clUsername: cl.username || '',
        status: 'pending',
        rejectionReason: '',
        submittedAt: now,
        createdAt: now,
        updatedAt: now,
      });
    });
    await batch.commit();

    const registrations = registrationRefs.map((registrationRef, index) => ({
      _id: registrationRef.id,
      studentName: studentName.trim(),
      rollNo: rollNo.trim(),
      collegeName,
      event: events[index],
      clId: clRef.id,
      clName: cl.name || '',
      clUsername: cl.username || '',
      status: 'pending',
      rejectionReason: '',
      submittedAt: now.toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }));

    return res.status(201).json({
      message: 'Registration submitted successfully',
      registrations,
    });
  } catch (err) {
    console.error('Submit registration error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/registrations', async (req, res) => {
  try {
    const [snapshot, clSnapshot] = await Promise.all([
      db.collection('registrations').where('clId', '==', req.user.id).get(),
      db.collection('cls').doc(req.user.id).get(),
    ]);
    const clData = clSnapshot.exists ? clSnapshot.data() : null;
    const registrations = snapshot.docs.map((doc) => {
      const reg = serializeDocument(doc);
      return {
        ...reg,
        clName: reg.clName || clData?.name || '',
        clUsername: reg.clUsername || clData?.username || '',
      };
    });
    registrations.sort((first, second) =>
      new Date(second.submittedAt || second.createdAt || 0) -
      new Date(first.submittedAt || first.createdAt || 0)
    );
    return res.status(200).json(registrations);
  } catch (err) {
    console.error('Get CL registrations error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
