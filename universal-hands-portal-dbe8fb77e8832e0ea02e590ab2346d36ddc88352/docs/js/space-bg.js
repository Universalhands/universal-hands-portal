/**
 * Universal Hands, LLC — Ambient Deep Space & Shooting Stars Backdrop
 * Renders only the 3D moving starfield, distant spiral galaxies, and shooting stars.
 */
(function () {
  if (document.getElementById('uh-space-bg')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'uh-space-bg';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    zIndex: '-1',
    pointerEvents: 'none',
    background: 'radial-gradient(circle at 50% 48%, rgba(88, 92, 230, 0.11) 0%, rgba(28, 22, 68, 0.04) 36%, #000000 72%), #000000'
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const stars = Array.from({ length: 240 }, () => ({
    x: (Math.random() - 0.5) * 2.4,
    y: (Math.random() - 0.5) * 2.4,
    z: Math.random() * 1.0 + 0.05,
    size: Math.random() * 1.6 + 0.4,
    tint: Math.random() > 0.75 ? '#a5b4fc' : Math.random() > 0.85 ? '#f9a8d4' : '#ffffff'
  }));

  const galaxies = [
    { bx: -0.78, by: -0.48, z: 0.35, rot: 0.45, scale: 1.0, coreColor: 'rgba(196, 181, 253, 0.50)', armColor: 'rgba(99, 102, 241, 0.20)' },
    { bx: 0.82, by: -0.42, z: 0.72, rot: -0.62, scale: 0.85, coreColor: 'rgba(244, 114, 182, 0.44)', armColor: 'rgba(139, 92, 246, 0.18)' },
    { bx: 0.68, by: 0.58, z: 0.52, rot: 0.28, scale: 0.95, coreColor: 'rgba(147, 197, 253, 0.46)', armColor: 'rgba(79, 70, 229, 0.18)' }
  ];

  const shootingStars = [];
  let time = 0;
  let nextShootingStarTime = 1.2;
  let lastTimestamp = performance.now();

  function render(now) {
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;
    time += dt;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const focal = Math.min(width, height) * 0.75;

    // 1. Distant Spiral Galaxies
    for (let i = 0; i < galaxies.length; i++) {
      const g = galaxies[i];
      g.z -= dt * 0.022;
      if (g.z <= 0.08) g.z = 1.0;
      const perspective = 1 / g.z;
      const sx = cx + g.bx * focal * 0.55 * perspective;
      const sy = cy + g.by * focal * 0.55 * perspective;
      const r = 22 * g.scale * perspective;
      const fade = Math.min(1, (1 - g.z) * 2.5) * Math.min(1, g.z * 4);

      if (r > 2 && fade > 0.02) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(g.rot + time * 0.04 * (i % 2 === 0 ? 1 : -1));
        ctx.globalAlpha = fade * 0.7;
        ctx.scale(1, 0.42);

        const discGrad = ctx.createRadialGradient(0, 0, r * 0.05, 0, 0, r * 1.6);
        discGrad.addColorStop(0, g.coreColor);
        discGrad.addColorStop(0.45, g.armColor);
        discGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = discGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = g.coreColor;
        ctx.lineWidth = Math.max(0.8, r * 0.06);
        for (let arm = 0; arm < 2; arm++) {
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 2.2; a += 0.25) {
            const armR = (a / (Math.PI * 2.2)) * r * 1.35;
            const theta = a + arm * Math.PI;
            const ax = Math.cos(theta) * armR;
            const ay = Math.sin(theta) * armR;
            if (a === 0) ctx.moveTo(ax, ay);
            else ctx.lineTo(ax, ay);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 2. Forward-Moving 3D Starfield
    const warpSpeed = 0.13;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const prevZ = s.z;
      s.z -= dt * warpSpeed;
      if (s.z <= 0.03) {
        s.x = (Math.random() - 0.5) * 2.4;
        s.y = (Math.random() - 0.5) * 2.4;
        s.z = 1.0;
        continue;
      }

      const sx = cx + (s.x / s.z) * focal;
      const sy = cy + (s.y / s.z) * focal;

      if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) {
        s.x = (Math.random() - 0.5) * 2.4;
        s.y = (Math.random() - 0.5) * 2.4;
        s.z = 1.0;
        continue;
      }

      const px = cx + (s.x / prevZ) * focal;
      const py = cy + (s.y / prevZ) * focal;
      const depthFactor = 1 - s.z;
      const alpha = Math.min(0.9, depthFactor * 1.1);
      const radius = Math.max(0.4, s.size * (0.35 + depthFactor * 1.3));

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.tint;
      ctx.fillStyle = s.tint;

      if (depthFactor > 0.45 && dt > 0) {
        ctx.lineWidth = radius * 0.85;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, radius * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Sporadic Shooting Stars
    if (dt > 0 && time >= nextShootingStarTime) {
      nextShootingStarTime = time + 2.6 + Math.random() * 4.4;
      const fromLeft = Math.random() > 0.5;
      const startX = fromLeft ? Math.random() * width * 0.45 : width * (0.55 + Math.random() * 0.45);
      const startY = Math.random() * height * 0.45;
      const angle = fromLeft ? (0.35 + Math.random() * 0.45) : (Math.PI - 0.35 - Math.random() * 0.45);
      const speed = 620 + Math.random() * 420;
      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        length: 85 + Math.random() * 75
      });
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.life += dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;

      if (st.life >= st.maxLife) {
        shootingStars.splice(i, 1);
        continue;
      }

      const progress = st.life / st.maxLife;
      const fade = Math.sin(progress * Math.PI);
      const mag = Math.hypot(st.vx, st.vy);
      const tailX = st.x - (st.vx / mag) * st.length;
      const tailY = st.y - (st.vy / mag) * st.length;

      const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(165, 180, 252, ${(0.55 * fade).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(99, 102, 241, 0)');

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${fade.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();