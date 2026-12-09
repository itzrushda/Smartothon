const express = require('express');
const router = express.Router();

const { verifyCL } = require('../middleware/auth');
const {
  db,
  publicAccount,
  serializeDocument,
} = require('../firestoreStore');

const EVENT_FEES = {
  'Tech Battle': 50,
  'Blind Coding': 50,
  'Founder Arena': 100,
  'Palette of Pixels': 50,
  'Trail Hunt': 50,
  'IoT Workshop': 99,
};

const allowedEvents = Object.keys(EVENT_FEES);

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
    const { studentName, mobileNumber, studentClass, paymentScreenshot, teamMembers } = req.body || {};
    const selectedEvent = typeof req.body?.event === 'string'
      ? req.body.event.trim()
      : Array.isArray(req.body?.events) && req.body.events.length === 1
        ? String(req.body.events[0]).trim()
        : '';

    if (!selectedEvent || !allowedEvents.includes(selectedEvent)) {
      return res.status(400).json({
        message: `Event must be selected from: ${allowedEvents.join(', ')}`,
      });
    }

    let normalizedMembers = [];
    let primaryName = typeof studentName === 'string' ? studentName.trim() : '';
    let primaryMobile = typeof mobileNumber === 'string' ? mobileNumber.trim() : '';
    let primaryClass = typeof studentClass === 'string' ? studentClass.trim() : '';

    if (selectedEvent === 'Founder Arena') {
      if (!Array.isArray(teamMembers) || teamMembers.length < 2 || teamMembers.length > 3) {
        return res.status(400).json({
          message: 'Founder Arena requires 2 to 3 team members (name, mobile number, and class for each).',
        });
      }
      for (let i = 0; i < teamMembers.length; i += 1) {
        const m = teamMembers[i] || {};
        const mName = typeof m.name === 'string' ? m.name.trim() : '';
        const mMobile = typeof m.mobileNumber === 'string' ? m.mobileNumber.trim() : '';
        const mClass = typeof m.studentClass === 'string' ? m.studentClass.trim() : '';
        if (!mName || !mMobile || !mClass) {
          return res.status(400).json({
            message: `Member ${i + 1}: name, mobile number, and class are required.`,
          });
        }
        if (!/^\d{10}$/.test(mMobile)) {
          return res.status(400).json({
            message: `Member ${i + 1}: please enter a valid 10-digit mobile number.`,
          });
        }
        normalizedMembers.push({ name: mName, mobileNumber: mMobile, studentClass: mClass });
      }
      primaryName = normalizedMembers[0].name;
      primaryMobile = normalizedMembers[0].mobileNumber;
      primaryClass = normalizedMembers[0].studentClass;
    } else {
      if (!primaryName || !primaryMobile || !primaryClass) {
        return res.status(400).json({
          message: 'Student name, mobile number, class, and event are required',
        });
      }
      if (!/^\d{10}$/.test(primaryMobile)) {
        return res.status(400).json({
          message: 'Please enter a valid 10-digit mobile number',
        });
      }
    }

    const expectedFee = EVENT_FEES[selectedEvent];
    const parsedPaidAmount = Number(req.body?.paidAmount);
    if (!Number.isFinite(parsedPaidAmount) || parsedPaidAmount !== expectedFee) {
      return res.status(400).json({
        message: `Exact payment of ₹${expectedFee} is required for ${selectedEvent}. Less or more payment is not allowed.`,
      });
    }

    if (typeof paymentScreenshot !== 'string' || !paymentScreenshot.startsWith('data:image/')) {
      return res.status(400).json({
        message: 'Payment screenshot image is required',
      });
    }

    if (paymentScreenshot.length > 900000) {
      return res.status(400).json({
        message: 'Payment screenshot is too large. Please upload a smaller image.',
      });
    }

    const clRef = db.collection('cls').doc(req.user.id);
    const clSnapshot = await clRef.get();
    if (!clSnapshot.exists) {
      return res.status(404).json({ message: 'CL account not found' });
    }

    const cl = clSnapshot.data();
    const collegeName = cl.collegeName || cl.className || '';
    const now = new Date();
    const registrationRef = db.collection('registrations').doc();

    const record = {
      studentName: primaryName,
      mobileNumber: primaryMobile,
      studentClass: primaryClass,
      ...(normalizedMembers.length > 0 ? { teamMembers: normalizedMembers } : {}),
      collegeName,
      event: selectedEvent,
      eventFee: expectedFee,
      paidAmount: parsedPaidAmount,
      paymentScreenshot,
      clId: clRef.id,
      clName: cl.name || '',
      clUsername: cl.username || '',
      status: 'pending',
      rejectionReason: '',
      submittedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    await registrationRef.create(record);

    const registration = {
      _id: registrationRef.id,
      ...record,
      submittedAt: now.toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    return res.status(201).json({
      message: 'Registration submitted successfully',
      registration,
      registrations: [registration],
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
