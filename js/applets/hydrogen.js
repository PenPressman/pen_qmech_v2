// Hydrogen Atom — full physics from session-1 (Laguerre, Legendre, ImageData)
(function() {
  function laguerre(n, a, x) {
    if (n === 0) return 1;
    if (n === 1) return 1 + a - x;
    let l0 = 1, l1 = 1 + a - x;
    for (let k = 2; k <= n; k++) { const l = ((2 * k - 1 + a - x) * l1 - (k - 1 + a) * l0) / k; l0 = l1; l1 = l; }
    return l1;
  }
  function factorial(n) { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }
  function R_nl(n, l, r) {
    const rho = 2 * r / n;
    const norm = Math.sqrt(Math.pow(2 / n, 3) * factorial(n - l - 1) / (2 * n * Math.pow(factorial(n + l), 3)));
    return norm * Math.exp(-rho / 2) * Math.pow(rho, l) * laguerre(n - l - 1, 2 * l + 1, rho);
  }
  function assocLegendre(l, m, x) {
    const am = Math.abs(m);
    let pmm = 1;
    if (am > 0) { let s = Math.sqrt(1 - x * x); for (let i = 1; i <= am; i++) pmm *= -(2 * i - 1) * s; }
    if (l === am) return pmm;
    let pm1 = x * (2 * am + 1) * pmm, p;
    for (let ll = am + 2; ll <= l; ll++) { p = ((2 * ll - 1) * x * pm1 - (ll + am - 1) * pmm) / (ll - am); pmm = pm1; pm1 = p; }
    return pm1;
  }
  function Y_lm_real(l, m, theta, phi) {
    const x = Math.cos(theta);
    const plm = assocLegendre(l, Math.abs(m), x);
    const norm = Math.sqrt((2 * l + 1) / (4 * Math.PI) * factorial(l - Math.abs(m)) / factorial(l + Math.abs(m)));
    if (m === 0) return norm * plm;
    if (m > 0) return Math.SQRT2 * norm * plm * Math.cos(m * phi);
    return Math.SQRT2 * norm * plm * Math.sin(-m * phi);
  }

  window.clampL = function() {
    const n = +document.getElementById('hn').value;
    const l = +document.getElementById('hl').value;
    document.getElementById('hl').value = Math.min(l, n - 1);
    clampM();
  };
  window.clampM = function() {
    const l = +document.getElementById('hl').value;
    const m = +document.getElementById('hm').value;
    document.getElementById('hm').value = Math.max(-l, Math.min(l, m));
    drawH();
  };

  window.drawH = function() {
    const n = +document.getElementById('hn').value;
    const l = Math.min(+document.getElementById('hl').value, n - 1);
    const m = Math.max(-l, Math.min(l, +document.getElementById('hm').value));
    document.getElementById('hnv').textContent = n;
    document.getElementById('hlv').textContent = l;
    document.getElementById('hmv').textContent = m;

    // ---- Radial plot ----
    const rc = document.getElementById('hrc');
    const rW = rc.parentElement.offsetWidth || 400, rH = 220;
    rc.width = rW * devicePixelRatio; rc.height = rH * devicePixelRatio;
    const rctx = rc.getContext('2d'); rctx.scale(devicePixelRatio, devicePixelRatio);
    const pL = 30, pR = 16, pT = 14, pB = 24, rpW = rW - pL - pR, rpH = rH - pT - pB;
    rctx.fillStyle = 'var(--bg2, #0f0f18)'; rctx.fillRect(0, 0, rW, rH);

    const rMax = Math.max(5 * n * n, 10);
    const steps = 600;
    let maxP = 0;
    const probs = [];
    for (let i = 0; i <= steps; i++) {
      const r = i / steps * rMax;
      const R = R_nl(n, l, r);
      const p = r * r * R * R;
      probs.push(p); maxP = Math.max(maxP, p);
    }
    const rExpected = n * n * (1.5 - l * (l + 1) / (2 * n * n));

    // Gray reference curves for lower states
    for (let ni = 1; ni <= n; ni++) {
      for (let li = 0; li < ni; li++) {
        if (ni === n && li === l) continue;
        let mp = 0; const pp = [];
        for (let i = 0; i <= steps; i++) { const r = i / steps * rMax; const R = R_nl(ni, li, r); const p = r * r * R * R; pp.push(p); mp = Math.max(mp, p); }
        if (mp < 0.00001) continue;
        rctx.beginPath(); rctx.strokeStyle = 'rgba(150,150,150,0.2)'; rctx.lineWidth = 1;
        pp.forEach((p, i) => { const px = pL + (i / steps) * rpW, py = pT + rpH - (p / maxP) * rpH * 0.9; i === 0 ? rctx.moveTo(px, py) : rctx.lineTo(px, py); });
        rctx.stroke();
      }
    }

    rctx.beginPath();
    probs.forEach((p, i) => { const px = pL + (i / steps) * rpW, py = pT + rpH - (p / maxP) * rpH * 0.9; i === 0 ? rctx.moveTo(px, py) : rctx.lineTo(px, py); });
    rctx.lineTo(pL + rpW, pT + rpH); rctx.lineTo(pL, pT + rpH); rctx.closePath();
    rctx.fillStyle = 'rgba(127,119,221,0.15)'; rctx.fill();
    rctx.beginPath(); rctx.strokeStyle = '#7F77DD'; rctx.lineWidth = 2;
    probs.forEach((p, i) => { const px = pL + (i / steps) * rpW, py = pT + rpH - (p / maxP) * rpH * 0.9; i === 0 ? rctx.moveTo(px, py) : rctx.lineTo(px, py); });
    rctx.stroke();

    const rx = pL + (rExpected / rMax) * rpW;
    rctx.strokeStyle = 'rgba(29,158,117,0.6)'; rctx.lineWidth = 1; rctx.setLineDash([3, 3]);
    rctx.beginPath(); rctx.moveTo(rx, pT); rctx.lineTo(rx, pT + rpH); rctx.stroke();
    rctx.setLineDash([]);
    rctx.fillStyle = 'rgba(29,158,117,0.8)'; rctx.font = '10px var(--mono, monospace)';
    rctx.fillText('⟨r⟩', rx + 2, pT + 10);
    rctx.fillStyle = 'rgba(150,150,150,0.6)'; rctx.font = '10px var(--mono, monospace)';
    rctx.fillText('0', pL - 10, pT + rpH + 14);
    rctx.fillText(rMax.toFixed(0) + 'a₀', pL + rpW - 22, pT + rpH + 14);
    rctx.fillStyle = '#7F77DD'; rctx.font = '500 11px var(--mono, monospace)';
    rctx.fillText('(n,ℓ)=(' + n + ',' + l + ')', pL + 4, pT + 12);

    // ---- Orbital density cross-section ----
    const oc = document.getElementById('hoc');
    const oW = oc.parentElement.offsetWidth || 220, oH = 220;
    oc.width = oW * devicePixelRatio; oc.height = oH * devicePixelRatio;
    const octx = oc.getContext('2d'); octx.scale(devicePixelRatio, devicePixelRatio);
    octx.fillStyle = 'var(--bg2, #0f0f18)'; octx.fillRect(0, 0, oW, oH);
    const imgD = octx.createImageData(oW, oH);
    const rPlot = rMax * 0.6;
    let maxDen = 0;
    const samp = 60;
    for (let i = 0; i < samp; i++) {
      for (let j = 0; j < samp; j++) {
        const x = (i / samp * 2 - 1) * rPlot, z = (j / samp * 2 - 1) * rPlot;
        const r = Math.sqrt(x * x + z * z);
        const theta = Math.atan2(Math.sqrt(x * x), z);
        const Rv = R_nl(n, l, r); const Y = Y_lm_real(l, m, theta, 0);
        maxDen = Math.max(maxDen, Rv * Rv * Y * Y);
      }
    }
    if (maxDen < 1e-20) maxDen = 1e-10;
    for (let j = 0; j < oH; j++) {
      for (let i = 0; i < oW; i++) {
        const x = (i / oW * 2 - 1) * rPlot, z = (j / oH * 2 - 1) * rPlot;
        const r = Math.sqrt(x * x + z * z);
        const theta = Math.atan2(Math.abs(x), z);
        const Rv = R_nl(n, l, r); const Y = Y_lm_real(l, m, theta, m > 0 ? Math.PI / 4 : 0);
        const den = Rv * Rv * Y * Y;
        const tv = Math.pow(Math.min(den / maxDen, 1), 0.35);
        const idx = (j * oW + i) * 4;
        imgD.data[idx] = Math.round(127 * tv + 60);
        imgD.data[idx + 1] = Math.round(119 * tv + 40);
        imgD.data[idx + 2] = Math.round(221 * tv + 20);
        imgD.data[idx + 3] = 255;
      }
    }
    octx.putImageData(imgD, 0, 0);
    octx.strokeStyle = 'rgba(150,150,150,0.2)'; octx.lineWidth = 0.5;
    octx.beginPath(); octx.moveTo(oW / 2, 0); octx.lineTo(oW / 2, oH); octx.stroke();
    octx.beginPath(); octx.moveTo(0, oH / 2); octx.lineTo(oW, oH / 2); octx.stroke();
    octx.fillStyle = 'rgba(150,150,150,0.7)'; octx.font = '10px var(--mono, monospace)';
    octx.fillText('z', oW / 2 + 3, 8); octx.fillText('x', oW - 10, oH / 2 - 3);

    const names = { 0: 's', 1: 'p', 2: 'd', 3: 'f' };
    document.getElementById('hstats').innerHTML = `
      <div class="stat-card"><div class="stat-label">Orbital</div><div class="stat-val">${n}${names[l]} (m=${m})</div></div>
      <div class="stat-card"><div class="stat-label">Energy Eₙ</div><div class="stat-val">${(-13.6 / n / n).toFixed(3)} eV</div></div>
      <div class="stat-card"><div class="stat-label">⟨r⟩</div><div class="stat-val">${rExpected.toFixed(2)} a₀</div></div>
      <div class="stat-card"><div class="stat-label">Degeneracy</div><div class="stat-val">n² = ${n * n}</div></div>
      <div class="stat-card"><div class="stat-label">Radial nodes</div><div class="stat-val">${n - l - 1}</div></div>
      <div class="stat-card"><div class="stat-label">Angular nodes</div><div class="stat-val">${l}</div></div>`;
    document.getElementById('heq').textContent =
      'ψ_{nℓm} = R_{nℓ}(r) · Yᵐ_ℓ(θ,φ)      Eₙ = −13.6/n² eV\n' +
      'R_{nℓ} ∝ e^(−r/na₀) · (2r/na₀)^ℓ · L^(2ℓ+1)_{n−ℓ−1}(2r/na₀)\n' +
      'Degeneracy = n²   Radial nodes = n−ℓ−1   Angular nodes = ℓ';
  };

  window.addEventListener('resize', drawH);
  drawH();
})();
