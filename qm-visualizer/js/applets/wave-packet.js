// Wave Packets & TDSE — full physics from session-1
(function() {
  const N = 512, dx = 0.05, dt = 0.004;
  let re = new Float64Array(N), im = new Float64Array(N);
  let t = 0, playing = false, animId = null, tab = 'psi';
  let history = [];

  window.setTab = function(v, btn) {
    tab = v;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    drawFrame();
  };

  function getP() {
    const k0 = +document.getElementById('k0').value;
    const sig = +document.getElementById('sig').value;
    const v0 = +document.getElementById('v0').value;
    document.getElementById('k0v').textContent = k0;
    document.getElementById('sigv').textContent = sig.toFixed(1);
    document.getElementById('v0v').textContent = v0;
    return { k0, sig, v0 };
  }

  window.reset = function() {
    const { k0, sig } = getP();
    t = 0; history = [];
    for (let i = 0; i < N; i++) {
      const x = i * dx - N / 2 * dx;
      const gauss = Math.exp(-x * x / (4 * sig * sig));
      const norm = Math.pow(2 * Math.PI * sig * sig, -0.25);
      re[i] = norm * gauss * Math.cos(k0 * x);
      im[i] = norm * gauss * Math.sin(k0 * x);
    }
    if (playing) { cancelAnimationFrame(animId); playing = false; document.getElementById('playbtn').textContent = '▶ Play'; }
    drawFrame();
  };

  function V(i) {
    const { v0 } = getP();
    const cx = N / 2;
    if (v0 > 0 && i >= cx + 20 && i <= cx + 28) return v0;
    return 0;
  }

  function step() {
    const re2 = new Float64Array(N), im2 = new Float64Array(N);
    for (let i = 1; i < N - 1; i++) {
      const lap_re = (re[i + 1] - 2 * re[i] + re[i - 1]) / (dx * dx);
      const lap_im = (im[i + 1] - 2 * im[i] + im[i - 1]) / (dx * dx);
      const Vi = V(i);
      re2[i] = re[i] + dt * (0.5 * lap_im - Vi * im[i]);
      im2[i] = im[i] + dt * (-0.5 * lap_re + Vi * re[i]);
    }
    for (let i = 1; i < N - 1; i++) { re[i] = re2[i]; im[i] = im2[i]; }
    re[0] = re[N - 1] = im[0] = im[N - 1] = 0;
    t += dt;
  }

  function prob(i) { return re[i] * re[i] + im[i] * im[i]; }

  function expectX() {
    let s = 0, norm = 0;
    for (let i = 0; i < N; i++) { const p = prob(i); s += i * dx * p * dx; norm += p * dx; }
    return s / norm;
  }
  function expectX2() {
    let s = 0, norm = 0;
    for (let i = 0; i < N; i++) { const x = i * dx; const p = prob(i); s += x * x * p * dx; norm += p * dx; }
    return s / norm;
  }
  function expectP2() {
    let s = 0;
    for (let i = 1; i < N - 1; i++) {
      const lap_re = (re[i + 1] - 2 * re[i] + re[i - 1]) / (dx * dx);
      const lap_im = (im[i + 1] - 2 * im[i] + im[i - 1]) / (dx * dx);
      s += (re[i] * (-lap_re) + im[i] * (-lap_im)) * dx;
    }
    return Math.abs(s);
  }

  function drawFrame() {
    const cvs = document.getElementById('c1');
    const W = cvs.offsetWidth || 860; cvs.width = W * devicePixelRatio; cvs.height = 260 * devicePixelRatio;
    const ctx = cvs.getContext('2d'); ctx.scale(devicePixelRatio, devicePixelRatio);
    const H = 260, pL = 30, pR = 20, pT = 20, pB = 30;
    const pW = W - pL - pR, pH = H - pT - pB;
    ctx.fillStyle = 'var(--bg2, #0f0f18)'; ctx.fillRect(0, 0, W, H);

    const { v0 } = getP();
    if (v0 > 0) {
      const bx1 = pL + (N / 2 + 20) / N * pW, bx2 = pL + (N / 2 + 28) / N * pW;
      ctx.fillStyle = 'rgba(127,119,221,0.14)'; ctx.fillRect(bx1, pT, bx2 - bx1, pH);
      ctx.fillStyle = 'rgba(127,119,221,0.6)';
      ctx.font = '10px var(--mono, monospace)'; ctx.fillText('V₀', bx1 + 2, pT + 14);
    }

    const midY = pT + pH / 2;
    ctx.strokeStyle = 'rgba(150,150,150,0.2)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(pL, midY); ctx.lineTo(pL + pW, midY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pL, pT); ctx.lineTo(pL, pT + pH); ctx.stroke();

    if (tab === 'psi') {
      let maxP = 0;
      for (let i = 0; i < N; i++) maxP = Math.max(maxP, prob(i));
      maxP = Math.max(maxP, 0.001);

      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const px = pL + (i / N) * pW, py = pT + pH - (prob(i) / maxP) * pH * 0.85;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.lineTo(pL + pW, pT + pH); ctx.lineTo(pL, pT + pH); ctx.closePath();
      ctx.fillStyle = 'rgba(127,119,221,0.12)'; ctx.fill();

      ctx.beginPath(); ctx.strokeStyle = 'rgba(127,119,221,0.8)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < N; i++) {
        const px = pL + (i / N) * pW, py = pT + pH - (prob(i) / maxP) * pH * 0.85;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      const maxRe = Math.sqrt(maxP);
      ctx.beginPath(); ctx.strokeStyle = 'rgba(29,158,117,0.8)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < N; i++) {
        const px = pL + (i / N) * pW, py = midY - (re[i] / maxRe) * pH * 0.42;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = '11px var(--mono, monospace)';
      ctx.fillStyle = 'rgba(29,158,117,0.9)'; ctx.fillText('Re[ψ]', pL + 4, pT + 14);
      ctx.fillStyle = 'rgba(127,119,221,0.9)'; ctx.fillText('|ψ|²', pL + 4, pT + 27);

    } else if (tab === 'prob') {
      let maxJ = 0.0001;
      const J = new Float64Array(N);
      for (let i = 1; i < N - 1; i++) {
        const dpsi_re = (re[i + 1] - re[i - 1]) / (2 * dx);
        const dpsi_im = (im[i + 1] - im[i - 1]) / (2 * dx);
        J[i] = re[i] * dpsi_im - im[i] * dpsi_re;
        maxJ = Math.max(maxJ, Math.abs(J[i]));
      }
      ctx.beginPath(); ctx.strokeStyle = 'rgba(239,159,39,0.85)'; ctx.lineWidth = 1.8;
      for (let i = 0; i < N; i++) {
        const px = pL + (i / N) * pW, py = midY - (J[i] / maxJ) * pH * 0.42;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.font = '11px var(--mono, monospace)';
      ctx.fillStyle = 'rgba(239,159,39,0.9)';
      ctx.fillText('J(x,t) = Im[ψ* ∂ψ/∂x]', pL + 4, pT + 14);

    } else {
      const xbar = expectX(), x2bar = expectX2(), p2bar = expectP2();
      const dxv = Math.sqrt(Math.max(0, x2bar - xbar * xbar));
      const dpv = Math.sqrt(Math.max(0, p2bar));
      history.push({ t, dx: dxv, dp: dpv });
      if (history.length > 400) history.shift();

      const maxDx = Math.max(...history.map(h => h.dx), 0.1);
      const maxDp = Math.max(...history.map(h => h.dp), 0.1);

      ctx.beginPath(); ctx.strokeStyle = 'rgba(127,119,221,0.8)'; ctx.lineWidth = 1.5;
      history.forEach((h, i) => {
        const px = pL + (i / 400) * pW, py = pT + pH - (h.dx / maxDx) * pH * 0.85;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      });
      ctx.stroke();

      ctx.beginPath(); ctx.strokeStyle = 'rgba(239,159,39,0.8)'; ctx.lineWidth = 1.5;
      history.forEach((h, i) => {
        const px = pL + (i / 400) * pW, py = pT + pH - (h.dp / maxDp) * pH * 0.85;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      });
      ctx.stroke();

      ctx.strokeStyle = 'rgba(216,90,48,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(pL, pT + pH * 0.1); ctx.lineTo(pL + pW, pT + pH * 0.1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '11px var(--mono, monospace)';
      ctx.fillStyle = 'rgba(127,119,221,0.9)'; ctx.fillText('Δx (spreads)', pL + 4, pT + 14);
      ctx.fillStyle = 'rgba(239,159,39,0.9)'; ctx.fillText('Δp', pL + 4, pT + 27);
      ctx.fillStyle = 'rgba(216,90,48,0.7)'; ctx.fillText('Δx·Δp ≥ ℏ/2', pL + 4, pT + 40);
      ctx.fillStyle = 'rgba(150,150,150,0.8)';
      ctx.fillText('Δx·Δp = ' + (dxv * dpv).toFixed(3), pL + pW - 120, pT + 14);
    }

    document.getElementById('tval').textContent = t.toFixed(2);
  }

  window.togglePlay = function() {
    playing = !playing;
    document.getElementById('playbtn').textContent = playing ? '⏸ Pause' : '▶ Play';
    if (playing) loop();
  };

  function loop() {
    if (!playing) return;
    for (let i = 0; i < 4; i++) step();
    drawFrame();
    animId = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', drawFrame);
  reset();
})();
