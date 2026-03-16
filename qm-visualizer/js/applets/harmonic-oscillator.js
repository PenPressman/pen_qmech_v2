// Quantum Harmonic Oscillator — full physics from session-1
(function() {
  let qtab = 'states';
  const nColors = ['#7F77DD','#1D9E75','#EF9F27','#D85A30','#D4537E','#378ADD','#63991a','#0F6E56','#533AB7'];

  window.setTab = function(v, btn) {
    qtab = v;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('n-ctrl').style.display = (v === 'states' || v === 'ladder') ? '' : 'none';
    document.getElementById('alpha-ctrl').style.display = v === 'coherent' ? '' : 'none';
    document.getElementById('phase-ctrl').style.display = v === 'coherent' ? '' : 'none';
    const eqs = {
      states: 'ψₙ(x) = (mω/πℏ)^(1/4) · 1/√(2ⁿ n!) · Hₙ(ξ) · e^(−ξ²/2),  ξ = √(mω/ℏ) x\nEₙ = (n + 1/2)ℏω        â⁺|n⟩ = √(n+1)|n+1⟩        â|n⟩ = √n|n−1⟩',
      coherent: '|α⟩ = e^(−|α|²/2) Σ (αⁿ/√n!) |n⟩\nMinimum uncertainty state:  Δx·Δp = ℏ/2 for all t',
      ladder: 'â = √(mω/2ℏ)(x̂ + ip̂/mω)     â⁺ = √(mω/2ℏ)(x̂ − ip̂/mω)\nShowing |n⟩, â|n⟩ = √n|n−1⟩, â⁺|n⟩ = √(n+1)|n+1⟩'
    };
    document.getElementById('qeq').textContent = eqs[v];
    draw();
  };

  function hermite(n, x) {
    if (n === 0) return 1; if (n === 1) return 2 * x;
    let h0 = 1, h1 = 2 * x;
    for (let i = 2; i <= n; i++) { const h = 2 * x * h1 - 2 * (i - 1) * h0; h0 = h1; h1 = h; }
    return h1;
  }
  function factorial(n) { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }
  function psiN(n, x) {
    const norm = Math.pow(1 / Math.PI, 0.25) / Math.sqrt(Math.pow(2, n) * factorial(n));
    return norm * hermite(n, x) * Math.exp(-x * x / 2);
  }

  window.draw = function() {
    const n = +document.getElementById('nq').value;
    const alpha = +document.getElementById('aq').value;
    const phase = +document.getElementById('phq').value / 100;
    document.getElementById('nqv').textContent = n;
    document.getElementById('aqv').textContent = alpha.toFixed(1);
    document.getElementById('phqv').textContent = (phase / Math.PI).toFixed(2) + 'π';

    const cvs = document.getElementById('qc');
    const W = cvs.offsetWidth || 860; cvs.width = W * devicePixelRatio; cvs.height = 320 * devicePixelRatio;
    const ctx = cvs.getContext('2d'); ctx.scale(devicePixelRatio, devicePixelRatio);
    const H = 320, pL = 44, pR = 20, pT = 16, pB = 28;
    const pW = W - pL - pR, pH = H - pT - pB;
    ctx.fillStyle = 'var(--bg2, #0f0f18)'; ctx.fillRect(0, 0, W, H);
    const xMin = -5, xMax = 5, steps = 500;
    const toX = x => pL + (x - xMin) / (xMax - xMin) * pW;

    // Potential V(x)=x²/2
    ctx.beginPath(); ctx.strokeStyle = 'rgba(150,150,150,0.3)'; ctx.lineWidth = 1;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const v = x * x / 2;
      const px = toX(x), py = pT + pH - Math.min(v / 15, 1) * pH;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(150,150,150,0.4)'; ctx.font = '10px var(--mono, monospace)';
    ctx.fillText('V(x)=½x²', toX(3.2), pT + pH - 30);

    const levels = qtab === 'ladder' ? [Math.max(0, n - 1), n, Math.min(8, n + 1)]
      : qtab === 'states' ? [n]
      : [...Array(Math.min(6, Math.round(alpha * alpha) + 3)).keys()];
    const scale = qtab === 'coherent' ? 0.28 : 0.38;

    levels.forEach((ni) => {
      const En = ni + 0.5;
      const levelY = pT + pH - (En / 10) * pH;
      ctx.strokeStyle = nColors[ni % 9];
      ctx.lineWidth = (qtab === 'ladder' && ni === n) ? 2 : 0.8;
      ctx.globalAlpha = (qtab === 'ladder' && ni === n) ? 1 : 0.55;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(toX(-4.5), levelY); ctx.lineTo(toX(4.5), levelY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.fillStyle = nColors[ni % 9]; ctx.font = '10px var(--mono, monospace)';
      ctx.fillText('n=' + ni, pL - 38, levelY + 4);
      ctx.fillText('E=' + En.toFixed(1) + 'ℏω', pL - 38, levelY + 14);

      let coeff = 1;
      if (qtab === 'coherent') {
        coeff = Math.exp(-alpha * alpha / 2) * Math.pow(alpha, ni) / Math.sqrt(factorial(ni));
      }
      ctx.beginPath();
      ctx.strokeStyle = nColors[ni % 9];
      ctx.lineWidth = (qtab === 'ladder' && ni === n) ? 2.5 : 1.5;
      ctx.globalAlpha = (qtab === 'ladder' && ni === n) ? 1 : 0.7;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (xMax - xMin);
        const psi = psiN(ni, x) * coeff;
        const px = toX(x), py = levelY - psi * pH * scale;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    });

    // Ladder arrows
    if (qtab === 'ladder') {
      if (n > 0) {
        const y1 = pT + pH - (n + 0.5) / 10 * pH, y0 = pT + pH - (n - 0.5) / 10 * pH;
        ctx.strokeStyle = 'rgba(29,158,117,0.8)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(toX(4), y1); ctx.lineTo(toX(4), y0); ctx.stroke();
        ctx.fillStyle = 'rgba(29,158,117,0.8)'; ctx.font = '11px var(--mono, monospace)';
        ctx.fillText('â|n⟩=√n|n−1⟩', toX(4) + 4, y1 + (y0 - y1) / 2);
      }
      const y1 = pT + pH - (n + 0.5) / 10 * pH, y2 = pT + pH - (n + 1.5) / 10 * pH;
      ctx.strokeStyle = 'rgba(239,159,39,0.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(toX(4), y1); ctx.lineTo(toX(4), y2); ctx.stroke();
      ctx.fillStyle = 'rgba(239,159,39,0.8)'; ctx.font = '11px var(--mono, monospace)';
      ctx.fillText('â⁺|n⟩=√(n+1)|n+1⟩', toX(4) + 4, y2 + (y1 - y2) / 2);
    }

    // Classical turning points
    const xtp = Math.sqrt(2 * (n + 0.5));
    if (xtp <= 5) {
      [xtp, -xtp].forEach(xt => {
        ctx.strokeStyle = 'rgba(216,90,48,0.4)'; ctx.lineWidth = 0.8; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(toX(xt), pT); ctx.lineTo(toX(xt), pT + pH); ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.fillStyle = 'rgba(216,90,48,0.6)'; ctx.font = '10px var(--mono, monospace)';
      ctx.fillText('±√(2Eₙ)', toX(xtp) + 2, pT + 10);
    }

    // Axes
    ctx.strokeStyle = 'rgba(150,150,150,0.3)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(pL, pT + pH); ctx.lineTo(pL + pW, pT + pH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(toX(0), pT); ctx.lineTo(toX(0), pT + pH); ctx.stroke();
    ctx.fillStyle = 'rgba(150,150,150,0.6)'; ctx.font = '11px var(--mono, monospace)';
    ctx.fillText('x (in units of √(ℏ/mω))', pL + pW / 2 - 80, pT + pH + 18);

    const statsEl = document.getElementById('qstats');
    if (qtab === 'states' || qtab === 'ladder') {
      statsEl.innerHTML = `
        <div class="stat-card"><div class="stat-label">Energy Eₙ</div><div class="stat-val" style="color:${nColors[n % 9]}">${(n + 0.5).toFixed(1)} ℏω</div></div>
        <div class="stat-card"><div class="stat-label">⟨x⟩</div><div class="stat-val">0</div></div>
        <div class="stat-card"><div class="stat-label">⟨x²⟩</div><div class="stat-val">${(n + 0.5).toFixed(1)} ℏ/mω</div></div>
        <div class="stat-card"><div class="stat-label">⟨T⟩ = ⟨V⟩</div><div class="stat-val">${((n + 0.5) / 2).toFixed(2)} ℏω</div></div>
        <div class="stat-card"><div class="stat-label">Hermite degree</div><div class="stat-val">H${n}</div></div>`;
    } else {
      statsEl.innerHTML = `
        <div class="stat-card"><div class="stat-label">⟨n⟩ = |α|²</div><div class="stat-val">${(alpha * alpha).toFixed(1)}</div></div>
        <div class="stat-card"><div class="stat-label">⟨E⟩</div><div class="stat-val">${(alpha * alpha + 0.5).toFixed(2)} ℏω</div></div>
        <div class="stat-card"><div class="stat-label">Δx·Δp</div><div class="stat-val">ℏ/2 (min.)</div></div>`;
    }
  };

  window.addEventListener('resize', draw);
  draw();
})();
