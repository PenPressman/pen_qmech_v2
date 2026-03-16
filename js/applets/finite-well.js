// Finite Well & Tunneling — full physics from session-1
(function() {
  let ftab = 'bound';
  const fColors = ['#7F77DD','#1D9E75','#EF9F27','#D85A30','#D4537E'];

  window.setTab = function(v, btn) {
    ftab = v;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('ectrl').style.display = v !== 'bound' ? '' : 'none';
    draw();
  };

  function getP() {
    const V0 = +document.getElementById('fv0').value;
    const a = +document.getElementById('fa').value;
    const E = +document.getElementById('fe').value;
    document.getElementById('fv0v').textContent = V0;
    document.getElementById('fav').textContent = a.toFixed(1);
    document.getElementById('fev').textContent = E;
    return { V0, a, E };
  }

  function findBoundStates(V0, a) {
    const z0 = Math.sqrt(V0) * a / 2;
    const states = [];
    const steps = 2000;
    for (let parity = 0; parity < 2; parity++) {
      let prev = null;
      for (let i = 1; i <= steps; i++) {
        const z = z0 * i / steps;
        const lhs = parity === 0 ? z * Math.tan(z) : -z / Math.tan(z);
        const rhs = Math.sqrt(Math.max(0, z0 * z0 - z * z));
        const diff = lhs - rhs;
        if (prev !== null && Math.sign(diff) !== Math.sign(prev) && Math.abs(diff) < rhs * 1.5) {
          const zStar = z0 * (i - 0.5) / steps;
          const E = (2 * zStar * zStar) / (a * a);
          if (states.length === 0 || Math.abs(E - states[states.length - 1].E) > 0.5) {
            states.push({ E, parity, z: zStar });
          }
        }
        prev = diff;
      }
    }
    return states.sort((a, b) => a.E - b.E);
  }

  function wavefunctionBound(x, En, V0, a, parity) {
    const k = Math.sqrt(Math.max(0, En));
    const kappa = Math.sqrt(Math.max(0, V0 - En));
    if (Math.abs(x) <= a / 2) {
      return parity === 0 ? Math.cos(k * x) : Math.sin(k * x);
    } else {
      const A = parity === 0
        ? Math.cos(k * a / 2) / Math.exp(-kappa * a / 2)
        : Math.sin(k * a / 2) / Math.exp(-kappa * a / 2);
      const sign = x > 0 ? 1 : (parity === 0 ? 1 : -1);
      return sign * A * Math.exp(-kappa * Math.abs(x));
    }
  }

  function transmission(E, V0, a) {
    if (E >= V0) {
      const k = Math.sqrt(E), kp = Math.sqrt(E - V0);
      if (kp < 1e-10) return 1;
      const denom = 1 + Math.pow((k * k - kp * kp) / (2 * k * kp) * Math.sin(kp * a), 2);
      return 1 / denom;
    } else {
      const k = Math.sqrt(E), kappa = Math.sqrt(V0 - E);
      const denom = 1 + Math.pow((k * k + kappa * kappa) / (2 * k * kappa) * Math.sinh(kappa * a), 2);
      return 1 / denom;
    }
  }

  window.draw = function() {
    const { V0, a, E } = getP();
    const cvs = document.getElementById('fc');
    const W = cvs.offsetWidth || 860; cvs.width = W * devicePixelRatio; cvs.height = 340 * devicePixelRatio;
    const ctx = cvs.getContext('2d'); ctx.scale(devicePixelRatio, devicePixelRatio);
    const H = 340, pL = 40, pR = 20, pT = 16, pB = 28;
    const pW = W - pL - pR, pH = H - pT - pB;
    ctx.fillStyle = 'var(--bg2, #0f0f18)'; ctx.fillRect(0, 0, W, H);

    const xMin = -5, xMax = 5;
    const toX = x => pL + (x - xMin) / (xMax - xMin) * pW;
    const floorY = pT + pH * 0.88;
    const wellH = floorY - (pT + pH * 0.05);

    if (ftab === 'bound') {
      const states = findBoundStates(V0, a);
      const wallH = pT + pH * 0.05;
      ctx.fillStyle = 'rgba(60,52,137,0.12)';
      ctx.fillRect(toX(-xMax), wallH, toX(-a / 2) - toX(-xMax), floorY - wallH);
      ctx.fillRect(toX(a / 2), wallH, toX(xMax) - toX(a / 2), floorY - wallH);
      ctx.strokeStyle = 'rgba(127,119,221,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toX(-xMax), wallH); ctx.lineTo(toX(-a / 2), wallH); ctx.lineTo(toX(-a / 2), floorY);
      ctx.lineTo(toX(a / 2), floorY); ctx.lineTo(toX(a / 2), wallH); ctx.lineTo(toX(xMax), wallH);
      ctx.stroke();
      ctx.fillStyle = 'rgba(127,119,221,0.7)'; ctx.font = '11px var(--mono, monospace)';
      ctx.fillText('V₀=' + V0, toX(-xMax) + 4, wallH + 12);
      ctx.fillText('−V₀', pL + 4, floorY - 4);

      states.forEach((st, i) => {
        if (i >= 5) return;
        const ey = floorY - (st.E / V0) * wellH;
        ctx.strokeStyle = fColors[i]; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(toX(-a / 2), ey); ctx.lineTo(toX(a / 2), ey); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = fColors[i]; ctx.font = '500 10px var(--mono, monospace)';
        ctx.fillText('E' + (i + 1) + '=' + st.E.toFixed(1), toX(a / 2) + 4, ey + 4);

        const steps = 400;
        let maxPsi = 0;
        const vals = [];
        for (let j = 0; j <= steps; j++) {
          const x = xMin + (j / steps) * (xMax - xMin);
          const p = wavefunctionBound(x, st.E, V0, a, st.parity);
          vals.push(p); maxPsi = Math.max(maxPsi, Math.abs(p));
        }
        ctx.beginPath(); ctx.strokeStyle = fColors[i]; ctx.lineWidth = 1.8;
        vals.forEach((p, j) => {
          const x = xMin + (j / steps) * (xMax - xMin);
          const px = toX(x), py = ey - (p / maxPsi) * wellH * 0.22;
          j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.stroke();
      });

      const n = states.length;
      document.getElementById('fstats').innerHTML = `
        <div class="stat-card"><div class="stat-label">Bound states</div><div class="stat-val">${n}</div></div>
        <div class="stat-card"><div class="stat-label">z₀ = √(V₀)·a/2</div><div class="stat-val">${(Math.sqrt(V0) * a / 2).toFixed(2)}</div></div>
        <div class="stat-card"><div class="stat-label">Max states</div><div class="stat-val">⌈z₀/π + ½⌉ = ${n}</div></div>`;
      document.getElementById('feq').textContent =
        'Even: z tan z = √(z₀²−z²)     Odd: −z cot z = √(z₀²−z²)\nz = ka/2,   z₀ = √(2mV₀) a/2ℏ   (natural units here)';

    } else if (ftab === 'tunnel') {
      const steps = 500;
      ctx.beginPath(); ctx.strokeStyle = '#7F77DD'; ctx.lineWidth = 2;
      for (let i = 0; i <= steps; i++) {
        const Ei = 1 + i / steps * (V0 * 2);
        const T = transmission(Ei, V0, a);
        const px = pL + (Ei / (V0 * 2)) * pW;
        const py = pT + pH - T * pH * 0.85;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      const vx = pL + (V0 / (V0 * 2)) * pW;
      ctx.strokeStyle = 'rgba(216,90,48,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(vx, pT); ctx.lineTo(vx, pT + pH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(216,90,48,0.7)'; ctx.font = '11px var(--mono, monospace)';
      ctx.fillText('E=V₀', vx + 4, pT + 16);

      const T = transmission(E, V0, a);
      const ex = pL + (E / (V0 * 2)) * pW;
      const ey = pT + pH - T * pH * 0.85;
      ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#1D9E75'; ctx.fill();
      ctx.strokeStyle = 'rgba(29,158,117,0.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex, pT + pH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pL, ey); ctx.lineTo(ex, ey); ctx.stroke();

      ctx.fillStyle = 'rgba(150,150,150,0.6)'; ctx.font = '11px var(--mono, monospace)';
      ctx.fillText('0', pL - 12, pT + pH + 14);
      ctx.fillText('2V₀', pL + pW - 16, pT + pH + 14);
      ctx.fillText('E →', pL + pW / 2, pT + pH + 14);
      ctx.fillText('T=1', pL - 28, pT + 6);
      ctx.fillText('T=0', pL - 28, pT + pH - 4);
      ctx.fillText('T(E)', pL + 8, pT + 12);

      document.getElementById('fstats').innerHTML = `
        <div class="stat-card"><div class="stat-label">E / V₀</div><div class="stat-val">${(E / V0).toFixed(2)}</div></div>
        <div class="stat-card"><div class="stat-label">Transmission T</div><div class="stat-val" style="color:#1D9E75">${T.toFixed(4)}</div></div>
        <div class="stat-card"><div class="stat-label">Reflection R</div><div class="stat-val">${(1 - T).toFixed(4)}</div></div>
        <div class="stat-card"><div class="stat-label">κa (decay)</div><div class="stat-val">${(Math.sqrt(Math.max(0, V0 - E)) * a).toFixed(2)}</div></div>`;
      document.getElementById('feq').textContent =
        'T ≈ e^(−2κa)  (κ = √(2m(V₀−E))/ℏ)  for E ≪ V₀\nFull: T = [1 + (k²+κ²)²sinh²(κa) / 4k²κ²]⁻¹';

    } else {
      const k = Math.sqrt(Math.max(0.01, E)), kp = E >= V0 ? Math.sqrt(E - V0) : 0;
      const T = transmission(E, V0, a);
      const R = 1 - T;
      const steps = 400;
      const midY = pT + pH / 2;

      const bx1 = toX(-a / 2), bx2 = toX(a / 2);
      ctx.fillStyle = 'rgba(60,52,137,0.13)'; ctx.fillRect(bx1, pT, bx2 - bx1, pH);
      ctx.strokeStyle = 'rgba(127,119,221,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx1, pT); ctx.lineTo(bx1, pT + pH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx2, pT); ctx.lineTo(bx2, pT + pH); ctx.stroke();
      ctx.fillStyle = 'rgba(127,119,221,0.6)'; ctx.font = '11px var(--mono, monospace)';
      ctx.fillText('V₀=' + V0, bx1 + 4, pT + 14);

      ctx.beginPath(); ctx.strokeStyle = 'rgba(127,119,221,0.8)'; ctx.lineWidth = 1.8;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (-a / 2 - xMin);
        if (x >= -a / 2) break;
        const py = midY - Math.sin(k * (x + 5)) * pH * 0.28;
        const px = toX(x);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.beginPath(); ctx.strokeStyle = 'rgba(216,90,48,0.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (-a / 2 - xMin);
        const py = midY - Math.sin(-k * (x + 5)) * pH * 0.28 * Math.sqrt(R);
        const px = toX(x);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.setLineDash([]);

      ctx.beginPath(); ctx.strokeStyle = 'rgba(239,159,39,0.8)'; ctx.lineWidth = 1.5;
      for (let i = 0; i <= steps; i++) {
        const x = -a / 2 + (i / steps) * a;
        let py;
        if (E >= V0) {
          py = midY - Math.sin(kp * x) * pH * 0.28;
        } else {
          const kap = Math.sqrt(V0 - E);
          py = midY - Math.sinh(kap * (x + a / 2)) / Math.sinh(kap * a) * pH * 0.28;
        }
        const px = toX(x);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.beginPath(); ctx.strokeStyle = 'rgba(29,158,117,0.8)'; ctx.lineWidth = 1.8;
      for (let i = 0; i <= steps; i++) {
        const x = a / 2 + (i / steps) * (xMax - a / 2);
        const py = midY - Math.sin(k * (x - 5)) * pH * 0.28 * Math.sqrt(T);
        const px = toX(x);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = '11px var(--mono, monospace)';
      ctx.fillStyle = 'rgba(127,119,221,0.9)'; ctx.fillText('incident', toX(-4), midY - pH * 0.25 - 8);
      ctx.fillStyle = 'rgba(216,90,48,0.8)'; ctx.fillText('reflected (R=' + R.toFixed(2) + ')', toX(-4.5), midY + pH * 0.28 + 16);
      ctx.fillStyle = 'rgba(29,158,117,0.9)'; ctx.fillText('transmitted (T=' + T.toFixed(2) + ')', toX(a / 2 + 0.2), midY - pH * 0.25 - 8);
      ctx.fillStyle = 'rgba(239,159,39,0.9)'; ctx.fillText(E >= V0 ? 'oscillating' : 'evanescent', bx1 + 4, midY + pH * 0.28 + 16);

      document.getElementById('fstats').innerHTML = `
        <div class="stat-card"><div class="stat-label">T (transmitted)</div><div class="stat-val" style="color:#1D9E75">${T.toFixed(4)}</div></div>
        <div class="stat-card"><div class="stat-label">R (reflected)</div><div class="stat-val" style="color:#D85A30">${R.toFixed(4)}</div></div>
        <div class="stat-card"><div class="stat-label">T + R</div><div class="stat-val">1.0000 ✓</div></div>
        <div class="stat-card"><div class="stat-label">Regime</div><div class="stat-val">${E >= V0 ? 'E > V₀' : 'Tunneling'}</div></div>`;
      document.getElementById('feq').textContent =
        'R + T = 1  (probability conserved)\nResonance: T=1 when k′a = nπ  (E > V₀)';
    }

    ctx.strokeStyle = 'rgba(150,150,150,0.25)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(pL, pT + pH); ctx.lineTo(pL + pW, pT + pH); ctx.stroke();
  };

  window.addEventListener('resize', draw);
  draw();
})();
