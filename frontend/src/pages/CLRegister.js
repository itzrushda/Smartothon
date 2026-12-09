import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import API from '../api/axios';

const EVENTS = [
  { value: 'Tech Battle', icon: '💻', color: '#00d4ff', fee: 50 },
  { value: 'Blind Coding', icon: '🕶️', color: '#7c3aed', fee: 50 },
  { value: 'Founder Arena', icon: '🚀', color: '#ffd700', fee: 100 },
  { value: 'Palette of Pixels', icon: '🎨', color: '#ff9500', fee: 50 },
  { value: 'Trail Hunt', icon: '🗺️', color: '#10b981', fee: 50 },
  { value: 'IoT Workshop', icon: '🔌', color: '#06b6d4', fee: 99 },
];

const UPI_ID = 'chanu1512-3@okicici';
const UPI_PAYEE_NAME = 'Chandni Pujara';

const emptyMember = () => ({ name: '', mobileNumber: '', studentClass: '' });

function compressImageToDataUrl(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file. Please select a PNG or JPG screenshot.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const MemberFields = ({ title, member, onChange }) => (
  <div
    style={{
      padding: '16px',
      borderRadius: 'var(--radius-sm)',
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid var(--border-color)',
      marginBottom: 14,
    }}
  >
    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
      {title}
    </div>
    <div className="form-group" style={{ marginBottom: 12 }}>
      <label>Student Name <span style={{ color: 'var(--danger)' }}>*</span></label>
      <input
        type="text"
        className="form-control"
        placeholder="e.g. Ayesha Khan"
        value={member.name}
        onChange={(e) => onChange({ ...member, name: e.target.value })}
        required
      />
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label>Mobile Number <span style={{ color: 'var(--danger)' }}>*</span></label>
        <input
          type="tel"
          className="form-control"
          placeholder="10-digit mobile number"
          value={member.mobileNumber}
          maxLength={10}
          onChange={(e) => onChange({ ...member, mobileNumber: e.target.value.replace(/\D/g, '') })}
          required
        />
      </div>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label>Class <span style={{ color: 'var(--danger)' }}>*</span></label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. FY-CS, SY-IT"
          value={member.studentClass}
          onChange={(e) => onChange({ ...member, studentClass: e.target.value })}
          required
        />
      </div>
    </div>
  </div>
);

const CLRegister = () => {
  const [form, setForm] = useState({
    studentName: '',
    mobileNumber: '',
    studentClass: '',
    event: '',
    paidAmount: '',
    paymentScreenshot: '',
  });
  const [member2, setMember2] = useState(emptyMember());
  const [hasMember3, setHasMember3] = useState(false);
  const [member3, setMember3] = useState(emptyMember());
  const [screenshotName, setScreenshotName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const isFounderArena = form.event === 'Founder Arena';
  const selectedEventObj = EVENTS.find((ev) => ev.value === form.event);
  const expectedFee = selectedEventObj ? selectedEventObj.fee : 0;
  const parsedAmount = Number(form.paidAmount);
  const isExactAmount = Boolean(
    selectedEventObj &&
    form.paidAmount !== '' &&
    Number.isFinite(parsedAmount) &&
    parsedAmount === expectedFee
  );

  const upiDeepLink = selectedEventObj
    ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_PAYEE_NAME)}&am=${expectedFee}&cu=INR&tn=${encodeURIComponent(`Smartothon ${selectedEventObj.value}`)}`
    : '';

  const handleEventChange = (eventValue) => {
    setError('');
    setForm((prev) => ({
      ...prev,
      event: eventValue,
      paidAmount: '',
    }));
  };

  const handleScreenshotChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, JPEG, or WEBP).');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      if (compressed.length > 850000) {
        setError('Screenshot is still too large after compression. Please choose a smaller image.');
        return;
      }
      setForm((prev) => ({ ...prev, paymentScreenshot: compressed }));
      setScreenshotName(file.name);
    } catch (err) {
      setError(err.message || 'Could not process screenshot.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedEventObj) {
      setError('Please select one event.');
      return;
    }

    let payloadMembers = [];
    if (isFounderArena) {
      payloadMembers = [
        {
          name: form.studentName.trim(),
          mobileNumber: form.mobileNumber.trim(),
          studentClass: form.studentClass.trim(),
        },
        {
          name: member2.name.trim(),
          mobileNumber: member2.mobileNumber.trim(),
          studentClass: member2.studentClass.trim(),
        },
        ...(hasMember3
          ? [{
              name: member3.name.trim(),
              mobileNumber: member3.mobileNumber.trim(),
              studentClass: member3.studentClass.trim(),
            }]
          : []),
      ];

      for (let i = 0; i < payloadMembers.length; i += 1) {
        const m = payloadMembers[i];
        if (!m.name || !m.mobileNumber || !m.studentClass) {
          setError(`Member ${i + 1}: name, mobile number, and class are required.`);
          return;
        }
        if (!/^\d{10}$/.test(m.mobileNumber)) {
          setError(`Member ${i + 1}: please enter a valid 10-digit mobile number.`);
          return;
        }
      }
    } else {
      if (!/^\d{10}$/.test(form.mobileNumber.trim())) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
    }

    if (!isExactAmount) {
      setError(`Exact fee for ${selectedEventObj.value} is ₹${expectedFee}.`);
      return;
    }
    if (!form.paymentScreenshot) {
      setError('Please scan the QR code and upload the payment screenshot to complete registration.');
      return;
    }

    setLoading(true);
    try {
      await API.post('/cl/registrations', {
        studentName: form.studentName.trim(),
        mobileNumber: form.mobileNumber.trim(),
        studentClass: form.studentClass.trim(),
        ...(isFounderArena ? { teamMembers: payloadMembers } : {}),
        event: form.event,
        paidAmount: expectedFee,
        paymentScreenshot: form.paymentScreenshot,
      });
      setSubmitted({
        ...form,
        eventFee: expectedFee,
        teamMembers: payloadMembers,
      });
      setSuccess(true);
      setForm({
        studentName: '',
        mobileNumber: '',
        studentClass: '',
        event: '',
        paidAmount: '',
        paymentScreenshot: '',
      });
      setMember2(emptyMember());
      setHasMember3(false);
      setMember3(emptyMember());
      setScreenshotName('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="dashboard-layout">
        <Sidebar role="cl" />
        <main className="main-content">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 48px)' }}>
            <div style={{ textAlign: 'center', maxWidth: 520, padding: '20px', animation: 'fadeInUp 0.5s ease' }}>
              <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.1))', border: '2px solid rgba(16,185,129,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 28px', boxShadow: '0 0 30px rgba(16,185,129,0.3)', animation: 'glowPulse 2s ease-in-out infinite' }}>
                ✅
              </div>
              <h2 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.6rem', color: '#10b981', marginBottom: 12, textShadow: '0 0 20px rgba(16,185,129,0.4)' }}>
                Registration Complete!
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.7 }}>
                {submitted?.teamMembers?.length > 1 ? (
                  <>
                    Team ({submitted.teamMembers.map((m) => m.name).join(', ')}) has been registered for{' '}
                    <strong style={{ color: 'var(--neon-blue)' }}>{submitted?.event}</strong> (Paid: <strong style={{ color: 'var(--gold)' }}>₹{submitted?.eventFee}</strong>).
                  </>
                ) : (
                  <>
                    <strong style={{ color: '#fff' }}>{submitted?.studentName}</strong> ({submitted?.studentClass} · {submitted?.mobileNumber}) has been registered for{' '}
                    <strong style={{ color: 'var(--neon-blue)' }}>{submitted?.event}</strong> (Paid: <strong style={{ color: 'var(--gold)' }}>₹{submitted?.eventFee}</strong>).
                  </>
                )}
              </p>
              <div className="alert alert-warning" style={{ textAlign: 'left', marginBottom: 24 }}>
                ⏳ <strong>Note:</strong> After payment verification, the Admin will approve your registration after 24 hours.
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => setSuccess(false)}>➕ Register Another</button>
                <Link to="/cl/dashboard"><button className="btn btn-outline">📋 View All</button></Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar role="cl" />
      <main className="main-content">
        <div style={{ marginBottom: 20, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Link to="/cl/dashboard" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>
              ← Dashboard
            </Link>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span style={{ fontSize: '0.85rem', color: '#ffd700' }}>Register Student</span>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Register Student</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Select one event, enter participant details, pay the exact fee via QR, and upload payment screenshot
          </p>
        </div>

        <div style={{ width: '100%', maxWidth: 680, background: 'var(--bg-card)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 'var(--radius-md)', padding: '24px', animation: 'fadeInUp 0.4s ease 0.1s both' }}>
          <h3 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.95rem', color: '#ffd700', marginBottom: 16, letterSpacing: '0.08em' }}>
            📝 {isFounderArena ? 'Founder Arena Team (2–3 Members)' : 'Student Information'}
          </h3>

          {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 18 }}>
              <label>Select Event <span style={{ color: 'var(--danger)' }}>*</span></label>
              <select
                className="form-control"
                value={form.event}
                onChange={(e) => handleEventChange(e.target.value)}
                required
              >
                <option value="">— Choose one event —</option>
                {EVENTS.map((ev) => (
                  <option key={ev.value} value={ev.value}>
                    {ev.icon} {ev.value} — ₹{ev.fee}{ev.value === 'Founder Arena' ? ' (Team 2–3 Members)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {isFounderArena ? (
              <>
                <MemberFields
                  title="👤 Member 1 (Team Lead)"
                  member={{ name: form.studentName, mobileNumber: form.mobileNumber, studentClass: form.studentClass }}
                  onChange={(m) => setForm({ ...form, studentName: m.name, mobileNumber: m.mobileNumber, studentClass: m.studentClass })}
                />
                <MemberFields
                  title="👤 Member 2 (Required)"
                  member={member2}
                  onChange={setMember2}
                />
                {hasMember3 ? (
                  <div>
                    <MemberFields
                      title="👤 Member 3 (Optional)"
                      member={member3}
                      onChange={setMember3}
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginBottom: 18, borderColor: 'rgba(239,68,68,0.5)', color: 'var(--danger)' }}
                      onClick={() => {
                        setHasMember3(false);
                        setMember3(emptyMember());
                      }}
                    >
                      ✕ Remove Member 3
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ marginBottom: 18 }}
                    onClick={() => setHasMember3(true)}
                  >
                    ➕ Add Member 3 (Optional)
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Student Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Ayesha Khan"
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Mobile Number <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="10-digit mobile number"
                    value={form.mobileNumber}
                    maxLength={10}
                    onChange={(e) => setForm({ ...form, mobileNumber: e.target.value.replace(/\D/g, '') })}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 18 }}>
                  <label>Class <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. FY-CS, SY-IT, TY-BCA"
                    value={form.studentClass}
                    onChange={(e) => setForm({ ...form, studentClass: e.target.value })}
                    required
                  />
                </div>
              </>
            )}

            {selectedEventObj && (
              <div
                style={{
                  marginBottom: 20,
                  padding: '20px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(0,212,255,0.05)',
                  border: `1px solid ${selectedEventObj.color}50`,
                  animation: 'fadeInUp 0.3s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.92rem', color: 'var(--neon-blue)' }}>
                    💳 Payment QR — {selectedEventObj.icon} {selectedEventObj.value}
                  </div>
                  <span
                    style={{
                      background: 'rgba(255,215,0,0.15)',
                      border: '1px solid rgba(255,215,0,0.45)',
                      color: 'var(--gold)',
                      padding: '4px 14px',
                      borderRadius: 20,
                      fontSize: '0.82rem',
                      fontWeight: 700,
                    }}
                  >
                    Pay Exact: ₹{expectedFee}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'center' }}>
                    <img
                      src="/payment-qr.jpg"
                      alt="Chandni Pujara UPI QR Code"
                      style={{
                        width: 190,
                        height: 'auto',
                        background: '#fff',
                        padding: 6,
                        borderRadius: 10,
                        border: '2px solid rgba(0,212,255,0.4)',
                        display: 'block',
                      }}
                    />
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 8, fontWeight: 600 }}>
                      {UPI_PAYEE_NAME}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--neon-blue)' }}>
                      UPI: {UPI_ID}
                    </div>
                    <a
                      href={upiDeepLink}
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: 10, display: 'inline-flex' }}
                    >
                      📲 Pay ₹{expectedFee} via UPI App
                    </a>
                  </div>

                  <div style={{ flex: 1, minWidth: 230 }}>
                    <div className="form-group" style={{ marginBottom: 14 }}>
                      <label>
                        Paid Amount (₹) <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder={`Enter exact amount: ${expectedFee}`}
                        value={form.paidAmount}
                        min={expectedFee}
                        max={expectedFee}
                        onChange={(e) => setForm({ ...form, paidAmount: e.target.value })}
                        required
                      />
                      {form.paidAmount !== '' && !isExactAmount && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--danger)', marginTop: 5 }}>
                          ❌ Amount must be exactly ₹{expectedFee}.
                        </div>
                      )}
                      {isExactAmount && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--success)', marginTop: 5 }}>
                          ✅ Exact amount ₹{expectedFee} verified.
                        </div>
                      )}
                    </div>

                    <div className="form-group" style={{ marginBottom: 12 }}>
                      <label>Upload Payment Screenshot <span style={{ color: 'var(--danger)' }}>*</span></label>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control"
                        onChange={handleScreenshotChange}
                        style={{ padding: '10px' }}
                      />
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 5 }}>
                        {screenshotName
                          ? `Uploaded: ${screenshotName}`
                          : `PNG, JPG, or WEBP screenshot showing ₹${expectedFee} paid`}
                      </div>
                    </div>

                    {form.paymentScreenshot && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
                        <img
                          src={form.paymentScreenshot}
                          alt="Payment screenshot preview"
                          style={{
                            width: 72,
                            height: 72,
                            objectFit: 'cover',
                            borderRadius: 8,
                            border: '1px solid rgba(16,185,129,0.5)',
                          }}
                        />
                        <div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--success)', fontWeight: 600 }}>
                            ✅ Screenshot ready
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ marginTop: 6 }}
                            onClick={() => {
                              setForm((prev) => ({ ...prev, paymentScreenshot: '' }));
                              setScreenshotName('');
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !selectedEventObj || !isExactAmount || !form.paymentScreenshot}
              style={{
                width: '100%',
                padding: '14px',
                marginTop: 4,
                background:
                  loading || !selectedEventObj || !isExactAmount || !form.paymentScreenshot
                    ? 'rgba(255,255,255,0.08)'
                    : 'linear-gradient(135deg, #b8860b, #ffd700)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                color:
                  loading || !selectedEventObj || !isExactAmount || !form.paymentScreenshot
                    ? 'var(--text-muted)'
                    : '#0a0e1a',
                fontSize: '1rem',
                fontWeight: 700,
                fontFamily: 'Orbitron, sans-serif',
                letterSpacing: '0.08em',
                cursor:
                  loading || !selectedEventObj || !isExactAmount || !form.paymentScreenshot
                    ? 'not-allowed'
                    : 'pointer',
                transition: 'all 0.3s',
                boxShadow:
                  loading || !selectedEventObj || !isExactAmount || !form.paymentScreenshot
                    ? 'none'
                    : '0 0 20px rgba(255,215,0,0.4)',
              }}
            >
              {loading ? 'Submitting...' : '🚀 Complete Registration'}
            </button>

            <div className="alert alert-warning" style={{ marginTop: 16, marginBottom: 0 }}>
              ⏳ <strong>Note:</strong> After payment verification, the Admin will approve your registration after 24 hours.
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CLRegister;
