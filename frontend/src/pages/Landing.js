import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const EVENTS = [
  { icon: '💻', name: 'Tech Battle', desc: 'Compete in cutting-edge technology challenges', color: '#00d4ff' },
  { icon: '🕶️', name: 'Blind Coding', desc: 'Code without seeing — test your muscle memory', color: '#7c3aed' },
  { icon: '🚀', name: 'Founder Arena', desc: 'Pitch your startup idea to expert judges', color: '#ffd700' },
  { icon: '🎨', name: 'Palette of Pixels', desc: 'Digital art and creative design competition', color: '#ff9500' },
  { icon: '🗺️', name: 'Trail Hunt', desc: 'Navigate clues and solve the mystery trail', color: '#10b981' },
  { icon: '🔌', name: 'IoT Workshop', desc: 'Hands-on Internet of Things workshop', color: '#06b6d4' },
];

const AnimatedCircuit = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 18 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2.5 + 1,
      pulse: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy; n.pulse += 0.03;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220) {
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(0,212,255,${(1 - dist / 220) * 0.3})`; ctx.lineWidth = 1; ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        const glow = Math.sin(n.pulse) * 0.5 + 0.5;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + glow, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${0.5 + glow * 0.5})`;
        ctx.shadowBlur = 8 + glow * 10; ctx.shadowColor = '#00d4ff'; ctx.fill(); ctx.shadowBlur = 0;
      });
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, opacity: 0.6, pointerEvents: 'none' }} />;
};

const Landing = () => (
  <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflowX: 'hidden' }}>
    {/* Hero */}
    <section className="landing-hero" style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <AnimatedCircuit />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(0,102,255,0.12) 0%, transparent 65%), radial-gradient(ellipse 40% 40% at 80% 20%, rgba(124,58,237,0.08) 0%, transparent 50%)' }} />
      </div>

      <div className="landing-hero-content" style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 820 }}>
        <div className="landing-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 20, padding: '6px 18px', marginBottom: 32, fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--neon-blue)', animation: 'fadeInUp 0.5s ease' }}>
          <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#00d4ff', boxShadow: '0 0 6px #00d4ff' }} />
          Innovation Gateway 2024
        </div>

        <div style={{ marginBottom: 12, animation: 'fadeInUp 0.6s ease 0.1s both' }}>
          <h1 className="landing-title" style={{ fontSize: 'clamp(3rem, 10vw, 6.5rem)', fontFamily: 'Orbitron, sans-serif', fontWeight: 900, lineHeight: 1.05, letterSpacing: '0.08em', background: 'linear-gradient(135deg, #fff 0%, var(--neon-blue) 50%, #0066ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', filter: 'drop-shadow(0 0 30px rgba(0,212,255,0.4))' }}>
            SMART<span style={{ background: 'linear-gradient(135deg, var(--gold), var(--amber))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>O</span>THON
          </h1>
        </div>

        <div style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1.3rem)', color: 'var(--text-secondary)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: 20, animation: 'fadeInUp 0.6s ease 0.2s both' }}>
          Innovation Gateway
        </div>

        <div style={{ fontSize: 'clamp(1.1rem, 3vw, 1.6rem)', fontWeight: 300, fontStyle: 'italic', color: 'var(--neon-blue)', textShadow: '0 0 20px rgba(0,212,255,0.4)', marginBottom: 48, animation: 'fadeInUp 0.6s ease 0.3s both' }}>
          "Innovate. Build. Solve."
        </div>

        <div className="landing-actions" style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeInUp 0.6s ease 0.4s both' }}>
          <Link to="/admin/login">
            <button style={{ padding: '16px 42px', fontSize: '1rem', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.08em', background: 'linear-gradient(135deg, #0066ff, #00d4ff)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#fff', cursor: 'pointer', boxShadow: '0 0 25px rgba(0,212,255,0.5)', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 0 40px rgba(0,212,255,0.7), 0 8px 30px rgba(0,0,0,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = '0 0 25px rgba(0,212,255,0.5)'; }}>
              🔐 Admin Login
            </button>
          </Link>
          <Link to="/cl/login">
            <button style={{ padding: '16px 42px', fontSize: '1rem', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.08em', background: 'linear-gradient(135deg, #b8860b, #ffd700)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#0a0e1a', cursor: 'pointer', boxShadow: '0 0 25px rgba(255,215,0,0.5)', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 0 40px rgba(255,215,0,0.7)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = '0 0 25px rgba(255,215,0,0.5)'; }}>
              👤 CL Login
            </button>
          </Link>
        </div>
      </div>

      <div className="landing-scroll" style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '0.1em', animation: 'fadeIn 1s ease 1s both' }}>
        <span>SCROLL</span>
        <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, var(--neon-blue), transparent)' }} />
      </div>
    </section>

    {/* Events */}
    <section className="landing-events" style={{ padding: '80px 40px', position: 'relative', background: 'var(--bg-secondary)' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, var(--neon-blue), transparent)' }} />
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--neon-blue)', marginBottom: 12 }}>— Event Categories —</div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontFamily: 'Orbitron, sans-serif', color: '#fff' }}>
            Choose Your <span style={{ color: 'var(--gold)', textShadow: '0 0 20px rgba(255,215,0,0.4)' }}>Arena</span>
          </h2>
        </div>
        <div className="landing-event-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          {EVENTS.map((ev, i) => (
            <div key={ev.name}
              style={{ background: 'var(--bg-card)', border: `1px solid ${ev.color}30`, borderRadius: 'var(--radius-md)', padding: '28px 20px', textAlign: 'center', transition: 'all 0.35s', animation: `fadeInUp 0.6s ease ${i * 0.1}s both`, position: 'relative', overflow: 'hidden' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.borderColor = ev.color + '70'; e.currentTarget.style.boxShadow = `0 12px 40px rgba(0,0,0,0.4), 0 0 25px ${ev.color}25`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = ev.color + '30'; e.currentTarget.style.boxShadow = 'none'; }}>
              <div style={{ fontSize: '2.8rem', marginBottom: 14 }}>{ev.icon}</div>
              <h3 style={{ fontSize: '0.95rem', fontFamily: 'Orbitron, sans-serif', color: ev.color, marginBottom: 10, letterSpacing: '0.05em' }}>{ev.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{ev.desc}</p>
              <div style={{ position: 'absolute', bottom: 0, right: 0, width: 50, height: 50, background: `linear-gradient(135deg, transparent 50%, ${ev.color}18 50%)` }} />
            </div>
          ))}
        </div>
      </div>
    </section>

    <footer style={{ textAlign: 'center', padding: '32px 20px', borderTop: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', letterSpacing: '0.08em' }}>
      <span style={{ color: 'var(--neon-blue)' }}>⚡</span> SMARTOTHON {new Date().getFullYear()} — Innovation Gateway
    </footer>
  </div>
);

export default Landing;
