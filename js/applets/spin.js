// Spin-½ & Bloch Sphere — full physics from session-1
(function() {
  let stab = 'bloch', precessAngle = 0, precessId = null;

  window.setSTab = function(v, btn) {
    stab = v;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (precessId) { cancelAnimationFrame(precessId); precessId = null; }
    document.getElementById('bctrl').style.display = v === 'precess' ? '' : 'none';
    if (v === 'precess') precessLoop();
    else drawS();
  };

  function getS() {
    const th = +document.getElementById('sth').value / 100;
    const ph = +document.getElementById('sph').value / 100;
    const bf = +document.getElementById('sbf').value / 100;
    document.getElementById('sthv').textContent = (th / Math.PI).toFixed(2) + 'π';
    document.getElementById('sphv').textContent = (ph / Math.PI).toFixed(2) + 'π';
    document.getElementById('sbfv').textContent = bf.toFixed(2);
    return { th, ph, bf };
  }

  function proj(x, y, z, cx, cy, r) {
    const ax = x * Math.cos(0.4) - z * Math.sin(0.4);
    const ay = y;
    const az = x * Math.sin(0.4) + z * Math.cos(0.4);
    const tilt = 0.3;
    const sx = ax;
    const sy = ay * Math.cos(tilt) - az * Math.sin(tilt);
    return { px: cx + sx * r, py: cy - sy * r };
  }

  function drawBloch(ctx, W, H, th, ph, extraPhi) {
    const cx = W / 2, cy = H / 2 - 10, r = Math.min(W, H) * 0.35;
    const gridCol = 'rgba(255,255,255,0.08)';
    const axCol = 'rgba(255,255,255,0.2)';
    const phi = ph + (extraPhi || 0);

    ctx.strokeStyle = gridCol; ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = i / 64 * 2 * Math.PI;
      const p = proj(Math.cos(a), 0, Math.sin(a), cx, cy, r);
      i === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();

    [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].forEach(psi => {
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = i / 32 * Math.PI - Math.PI / 2;
        const p = proj(Math.cos(psi) * Math.cos(a), Math.sin(a), Math.sin(psi) * Math.cos(a), cx, cy, r);
        i === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py);
      }
      ctx.stroke();
    });

    ctx.lineWidth = 1; ctx.strokeStyle = axCol;
    [['x', 1, 0, 0], ['y', 0, 0, 1], ['z', 0, 1, 0]].forEach(([lbl, x, y, z]) => {
      const p = proj(x * 1.2, y * 1.2, z * 1.2, cx, cy, r);
      const o = proj(-x * 1.1, -y * 1.1, -z * 1.1, cx, cy, r);
      ctx.beginPath(); ctx.moveTo(o.px, o.py); ctx.lineTo(p.px, p.py); ctx.stroke();
      ctx.fillStyle = 'rgba(150,150,150,0.7)'; ctx.font = '11px var(--mono, monospace)';
      ctx.fillText(lbl, p.px + 2, p.py - 2);
    });

    const pN = proj(0, 1.15, 0, cx, cy, r), pS = proj(0, -1.15, 0, cx, cy, r);
    ctx.fillStyle = 'rgba(127,119,221,0.9)'; ctx.font = '500 12px var(--mono, monospace)';
    ctx.fillText('|0⟩', pN.px - 8, pN.py - 4);
    ctx.fillText('|1⟩', pS.px - 8, pS.py + 14);

    const sx2 = Math.sin(th) * Math.cos(phi);
    const sy2 = Math.cos(th);
    const sz2 = Math.sin(th) * Math.sin(phi);
    const pTip = proj(sx2, sy2, sz2, cx, cy, r);
    const pO = proj(0, 0, 0, cx, cy, r);

    ctx.strokeStyle = '#7F77DD'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(pO.px, pO.py); ctx.lineTo(pTip.px, pTip.py); ctx.stroke();
    ctx.beginPath(); ctx.arc(pTip.px, pTip.py, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#7F77DD'; ctx.fill();

    ctx.strokeStyle = 'rgba(29,158,117,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const tv = i / 16 * th;
      const p = proj(0, Math.cos(tv), Math.sin(tv) * Math.sign(Math.sin(phi)), cx, cy, r * 0.35);
      i === 0 ? ctx.moveTo(p.px, p.py) : ctx.lineTo(p.px, p.py);
    }
    ctx.stroke(); ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(239,159,39,0.4)'; ctx.lineWidth = 0.8; ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(pTip.px, pTip.py);
    const pProj = proj(0, sy2, 0, cx, cy, r);
    ctx.lineTo(pProj.px, pProj.py); ctx.stroke(); ctx.setLineDash([]);
  }

  window.drawS = function() {
    const { th, ph } = getS();
    const cvs = document.getElementById('sc');
    const W = cvs.parentElement.offsetWidth || 280, H = 310;
    cvs.width = W * devicePixelRatio; cvs.height = H * devicePixelRatio;
    const ctx = cvs.getContext('2d'); ctx.scale(devicePixelRatio, devicePixelRatio);
    ctx.fillStyle = 'var(--bg2, #0f0f18)'; ctx.fillRect(0, 0, W, H);
    drawBloch(ctx, W, H, th, ph, 0);

    const aUp = Math.cos(th / 2), aDown = Math.sin(th / 2);
    const pUp = aUp * aUp, pDown = aDown * aDown;
    const sz = Math.cos(th), sx = Math.sin(th) * Math.cos(ph), sy = Math.sin(th) * Math.sin(ph);

    if (stab === 'pauli') {
      document.getElementById('sstats').innerHTML = `
        <div class="stat-card"><div class="stat-label">⟨Sₓ⟩</div><div class="stat-val">${(sx / 2).toFixed(3)} ℏ</div></div>
        <div class="stat-card"><div class="stat-label">⟨Sᵧ⟩</div><div class="stat-val">${(sy / 2).toFixed(3)} ℏ</div></div>
        <div class="stat-card"><div class="stat-label">⟨S_z⟩</div><div class="stat-val">${(sz / 2).toFixed(3)} ℏ</div></div>
        <div class="stat-card"><div class="stat-label">P(↑)</div><div class="stat-val">${pUp.toFixed(3)}</div></div>
        <div class="stat-card"><div class="stat-label">P(↓)</div><div class="stat-val">${pDown.toFixed(3)}</div></div>`;
      document.getElementById('seq').textContent =
        'σₓ=[[0,1],[1,0]]  σ_y=[[0,−i],[i,0]]  σᵤ=[[1,0],[0,−1]]\n' +
        'χ = cos(θ/2)|↑⟩ + e^(iφ)sin(θ/2)|↓⟩\n' +
        '⟨Sₙ⟩ = ℏ/2 · n̂  (n̂ = direction on Bloch sphere)';
    } else {
      document.getElementById('sstats').innerHTML = `
        <div class="stat-card"><div class="stat-label">|χ⟩</div><div class="stat-val">${aUp.toFixed(2)}|↑⟩ + ${aDown.toFixed(2)}|↓⟩</div></div>
        <div class="stat-card"><div class="stat-label">P(spin up)</div><div class="stat-val">${pUp.toFixed(3)}</div></div>
        <div class="stat-card"><div class="stat-label">⟨S_z⟩</div><div class="stat-val">${(sz / 2).toFixed(3)} ℏ</div></div>`;
      document.getElementById('seq').textContent =
        'General spinor: χ = α|↑⟩ + β|↓⟩,  |α|²+|β|²=1\n' +
        'α = cos(θ/2),  β = e^(iφ)sin(θ/2)\n' +
        'North pole = |↑⟩,  South pole = |↓⟩,  Equator = superpositions';
    }
  };

  function precessLoop() {
    const { th, ph, bf } = getS();
    const omega = bf * 2;
    const cvs = document.getElementById('sc');
    const W = cvs.parentElement.offsetWidth || 280, H = 310;
    cvs.width = W * devicePixelRatio; cvs.height = H * devicePixelRatio;
    function frame() {
      precessAngle += 0.03 * omega;
      const ctx = cvs.getContext('2d'); ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.fillStyle = 'var(--bg2, #0f0f18)'; ctx.fillRect(0, 0, W, H);
      drawBloch(ctx, W, H, th, ph, precessAngle);
      const cx = W / 2, cy = H / 2 - 10, r = Math.min(W, H) * 0.35;
      const { px: bx, py: by } = proj(0, 1.5, 0, cx, cy, r);
      const { px: ox, py: oy } = proj(0, 1.0, 0, cx, cy, r);
      ctx.strokeStyle = 'rgba(239,159,39,0.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = 'rgba(239,159,39,0.8)'; ctx.font = '10px var(--mono, monospace)';
      ctx.fillText('B', bx + 4, by);
      document.getElementById('sstats').innerHTML = `
        <div class="stat-card"><div class="stat-label">ω_L = γB</div><div class="stat-val">${omega.toFixed(2)} rad/s</div></div>
        <div class="stat-card"><div class="stat-label">θ (fixed)</div><div class="stat-val">${(th / Math.PI).toFixed(2)}π</div></div>
        <div class="stat-card"><div class="stat-label">⟨S_z⟩</div><div class="stat-val">${(Math.cos(th) / 2).toFixed(3)} ℏ</div></div>`;
      document.getElementById('seq').textContent =
        'Larmor precession: dS/dt = γ S × B\n' +
        'ω_L = γB  (Larmor frequency)\n' +
        '⟨S_z⟩ conserved, spin precesses on cone';
      precessId = requestAnimationFrame(frame);
    }
    precessId = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { if (stab !== 'precess') drawS(); });
  drawS();
})();
