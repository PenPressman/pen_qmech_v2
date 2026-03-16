// Infinite Square Well — Griffiths Ch. 2.2 — Full Physics
(function () {
  const PI = Math.PI;
  let mode = 'single';
  let animId = null;
  let playing = false;

  const C = { accent: '#7f77dd', teal: '#1d9e75', gold: '#ef9f27', coral: '#d85a30', bg: '#0a0a0f', grid: 'rgba(255,255,255,0.07)' };

  function psi(n, x) { return Math.sqrt(2) * Math.sin(n * PI * x); }
  function En(n)     { return n * n * PI * PI / 2; }

  function getP() {
    const n1 = +document.getElementById('iw-n1').value;
    const n2 = +document.getElementById('iw-n2').value;
    const t  = +document.getElementById('iw-t').value * 0.01;
    document.getElementById('iw-n1v').textContent = n1;
    document.getElementById('iw-n2v').textContent = n2;
    document.getElementById('iw-tv').textContent  = (t / PI).toFixed(2) + 'π';
    return { n1, n2, t };
  }

  window.draw = function () { render(getP()); };

  function render(p) {
    const cvs = document.getElementById('iwc');
    const W   = cvs.offsetWidth || 800;
    cvs.width  = Math.round(W * devicePixelRatio);
    cvs.height = 340 * devicePixelRatio;
    const ctx  = cvs.getContext('2d');
    ctx.scale(devicePixelRatio, devicePixelRatio);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, 340);
    if      (mode === 'single') drawSingle(ctx, W, 340, p);
    else if (mode === 'super')  drawSuper(ctx, W, 340, p);
    else                        drawEnergy(ctx, W, 340, p);
    updateStats(p);
  }

  function drawSingle(ctx, W, H, { n1 }) {
    const padL=60, padR=30, padT=30, padB=50;
    const plotW=W-padL-padR, plotH=(H-padT-padB)/2-8;
    const baseT=padT+plotH/2, baseB=padT+plotH+16+plotH/2;

    // ψ panel label
    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.font='11px JetBrains Mono,monospace';
    ctx.fillText('ψₙ(x)', padL, padT-8);
    ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=0.8;
    ctx.beginPath(); ctx.moveTo(padL,baseT); ctx.lineTo(padL+plotW,baseT); ctx.stroke();

    ctx.beginPath(); ctx.strokeStyle=C.accent; ctx.lineWidth=2.5;
    for (let i=0;i<=400;i++) {
      const x=i/400, y=psi(n1,x);
      const px=padL+x*plotW, py=baseT-y*plotH*0.42;
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.stroke();

    for (let k=1;k<n1;k++) {
      const nx=padL+(k/n1)*plotW;
      ctx.beginPath(); ctx.arc(nx,baseT,3.5,0,2*PI);
      ctx.fillStyle=C.coral; ctx.fill();
    }
    if (n1>1) {
      ctx.fillStyle=C.coral; ctx.font='10px JetBrains Mono,monospace';
      ctx.fillText(`${n1-1} node${n1>2?'s':''}`, padL+4, baseT-plotH*0.38);
    }

    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.font='11px JetBrains Mono,monospace';
    ctx.fillText('|ψₙ|²', padL, padT+plotH+8);
    ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=0.8;
    ctx.beginPath(); ctx.moveTo(padL,baseB); ctx.lineTo(padL+plotW,baseB); ctx.stroke();

    ctx.beginPath();
    for (let i=0;i<=400;i++) {
      const x=i/400, y=psi(n1,x)**2;
      const px=padL+x*plotW, py=baseB-y*plotH*0.82;
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.lineTo(padL+plotW,baseB); ctx.lineTo(padL,baseB); ctx.closePath();
    ctx.fillStyle='rgba(29,158,117,0.18)'; ctx.fill();

    ctx.beginPath(); ctx.strokeStyle=C.teal; ctx.lineWidth=2.5;
    for (let i=0;i<=400;i++) {
      const x=i/400, y=psi(n1,x)**2;
      const px=padL+x*plotW, py=baseB-y*plotH*0.82;
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padL, baseB-plotH*0.82); ctx.lineTo(padL+plotW, baseB-plotH*0.82);
    ctx.strokeStyle='rgba(239,159,39,0.4)'; ctx.lineWidth=1.2; ctx.setLineDash([4,3]);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='rgba(239,159,39,0.6)'; ctx.font='10px JetBrains Mono,monospace';
    ctx.fillText('classical', padL+plotW+2, baseB-plotH*0.82+4);

    ctx.strokeStyle='rgba(127,119,221,0.5)'; ctx.lineWidth=3;
    [padL,padL+plotW].forEach(x=>{
      ctx.beginPath(); ctx.moveTo(x,padT); ctx.lineTo(x,padT+plotH*2+22); ctx.stroke();
    });

    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.font='11px JetBrains Mono,monospace';
    ctx.fillText('0',padL-6,padT+plotH*2+34);
    ctx.fillText('L',padL+plotW-4,padT+plotH*2+34);

    document.getElementById('iweq').textContent =
      `ψ${n1}(x) = √(2/L) sin(${n1}πx/L)      E${n1} = ${n1*n1}E₁ = ${n1*n1}·(π²ℏ²/2mL²)\nNodes at x = kL/${n1}  (k = 1..${n1-1>0?n1-1:0})`;
  }

  function drawSuper(ctx, W, H, { n1, n2, t }) {
    const padL=60, padR=30, padT=24, padB=40;
    const plotH=H-padT-padB, plotW=W-padL-padR, base=padT+plotH/2;

    ctx.strokeStyle=C.grid; ctx.lineWidth=0.5;
    for (let g=0.25;g<=0.76;g+=0.25){
      ctx.beginPath(); ctx.moveTo(padL+g*plotW,padT); ctx.lineTo(padL+g*plotW,padT+plotH); ctx.stroke();
    }

    const dE=En(n2)-En(n1);

    ctx.beginPath(); ctx.strokeStyle=C.accent; ctx.lineWidth=2;
    for (let i=0;i<=600;i++) {
      const x=i/600;
      const re=(psi(n1,x)*Math.cos(-En(n1)*t)+psi(n2,x)*Math.cos(-En(n2)*t))/Math.SQRT2;
      const px=padL+x*plotW, py=base-re*plotH*0.43;
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.stroke();

    ctx.beginPath();
    for (let i=0;i<=600;i++) {
      const x=i/600;
      const re=(psi(n1,x)*Math.cos(-En(n1)*t)+psi(n2,x)*Math.cos(-En(n2)*t))/Math.SQRT2;
      const im=(psi(n1,x)*Math.sin(-En(n1)*t)+psi(n2,x)*Math.sin(-En(n2)*t))/Math.SQRT2;
      const prob=re*re+im*im;
      const px=padL+x*plotW, py=base-prob*plotH*0.43;
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.lineTo(padL+plotW,base); ctx.lineTo(padL,base); ctx.closePath();
    ctx.fillStyle='rgba(29,158,117,0.15)'; ctx.fill();

    ctx.beginPath(); ctx.strokeStyle=C.teal; ctx.lineWidth=2;
    for (let i=0;i<=600;i++) {
      const x=i/600;
      const re=(psi(n1,x)*Math.cos(-En(n1)*t)+psi(n2,x)*Math.cos(-En(n2)*t))/Math.SQRT2;
      const im=(psi(n1,x)*Math.sin(-En(n1)*t)+psi(n2,x)*Math.sin(-En(n2)*t))/Math.SQRT2;
      const prob=re*re+im*im;
      const px=padL+x*plotW, py=base-prob*plotH*0.43;
      i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
    }
    ctx.stroke();

    ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(padL,base); ctx.lineTo(padL+plotW,base); ctx.stroke();
    ctx.strokeStyle='rgba(127,119,221,0.5)'; ctx.lineWidth=3;
    [padL,padL+plotW].forEach(x=>{ctx.beginPath();ctx.moveTo(x,padT);ctx.lineTo(x,padT+plotH);ctx.stroke();});

    ctx.font='11px JetBrains Mono,monospace';
    ctx.fillStyle=C.accent+'cc'; ctx.fillText('Re[Ψ]',padL+4,padT+16);
    ctx.fillStyle=C.teal+'cc';   ctx.fillText('|Ψ|²', padL+4,padT+30);

    const Tosc=2*PI/dE;
    ctx.fillStyle='rgba(239,159,39,0.8)'; ctx.font='10px JetBrains Mono,monospace';
    ctx.fillText(`beat period = ${Tosc.toFixed(1)} ℏ/E₁`, W-padR-200, padT+16);

    document.getElementById('iweq').textContent =
      `Ψ(x,t) = [ψ${n1}e^{−iE${n1}t/ℏ} + ψ${n2}e^{−iE${n2}t/ℏ}] / √2\nBeat period T = 2πℏ/(E${n2}−E${n1}) = ${Tosc.toFixed(2)} ℏ/E₁`;
  }

  function drawEnergy(ctx, W, H, { n1 }) {
    const NMAX=8, padL=80, padR=200, padT=20, padB=40;
    const plotH=H-padT-padB, plotW=W-padL-padR;
    const Emax=NMAX*NMAX+1;
    function ey(E){ return padT+plotH*(1-E/Emax); }

    ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(padL,padT); ctx.lineTo(padL,padT+plotH); ctx.stroke();

    for (let n=1;n<=NMAX;n++) {
      const E=n*n, y=ey(E), sel=n===n1;
      const col=sel?C.accent:'rgba(127,119,221,0.4)';

      ctx.strokeStyle=col; ctx.lineWidth=sel?2.5:1.5;
      ctx.beginPath(); ctx.moveTo(padL+8,y); ctx.lineTo(padL+plotW-4,y); ctx.stroke();

      const yRange=plotH*0.055;
      ctx.beginPath(); ctx.strokeStyle=col; ctx.lineWidth=sel?1.5:1;
      for (let i=0;i<=120;i++){
        const x=i/120;
        const py=y-psi(n,x)*yRange*0.55;
        const px=padL+14+x*(plotW-20);
        i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
      ctx.stroke();

      ctx.fillStyle=sel?C.accent:'rgba(200,200,200,0.5)';
      ctx.font=sel?'bold 12px JetBrains Mono,monospace':'11px JetBrains Mono,monospace';
      ctx.fillText(`n=${n}`,padL+plotW+6,y+4);
      ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.font='10px JetBrains Mono,monospace';
      ctx.fillText(`${n*n}E₁`,padL+plotW+40,y+4);

      // y-axis tick
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(padL-5,y); ctx.lineTo(padL,y); ctx.stroke();
    }

    ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.font='10px JetBrains Mono,monospace';
    for (let n=1;n<=NMAX;n++){
      const y=ey(n*n); ctx.fillText(`${n*n}E₁`,2,y+3);
    }

    if (n1>1){
      const ya=ey(n1*n1), yb=ey((n1-1)*(n1-1));
      const ax=padL-26;
      ctx.strokeStyle=C.gold; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(ax,ya); ctx.lineTo(ax,yb); ctx.stroke();
      ctx.fillStyle=C.gold;
      [[ya,1],[yb,-1]].forEach(([y,dir])=>{
        ctx.beginPath(); ctx.moveTo(ax,y); ctx.lineTo(ax-3,y+dir*6); ctx.lineTo(ax+3,y+dir*6); ctx.closePath(); ctx.fill();
      });
      const dE=n1*n1-(n1-1)*(n1-1);
      ctx.fillStyle=C.gold; ctx.font='10px JetBrains Mono,monospace';
      ctx.fillText(`ΔE=${dE}E₁`,ax-22,(ya+yb)/2+4);
    }

    document.getElementById('iweq').textContent =
      `Eₙ = n²π²ℏ²/(2mL²) = n²E₁\nGap above n: ΔE = (2n+1)E₁  (gaps grow linearly with n)`;
  }

  function updateStats({ n1, n2, t }) {
    const E = mode==='super' ? (En(n1)+En(n2))/2 : En(n1);
    const avgX = 0.5;
    document.getElementById('iwstats').innerHTML =
      `<span class="stat-card">n₁ = ${n1}</span>` +
      (mode==='super'?`<span class="stat-card">n₂ = ${n2}</span>`:'') +
      `<span class="stat-card">⟨E⟩ = ${E.toFixed(2)} E₁</span>` +
      `<span class="stat-card">⟨x⟩ = L/2</span>` +
      (mode==='single'?`<span class="stat-card">nodes = ${n1-1}</span>`:'');
  }

  window.setMode = function (m, btn) {
    mode = m;
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const n2c=document.getElementById('n2-ctrl');
    const tc =document.getElementById('time-ctrl');
    n2c.style.display = m==='super'?'':'none';
    tc.style.display  = m==='super'?'':'none';
    document.getElementById('n1-ctrl').querySelector('label').textContent =
      m==='energy'?'Highlighted n':'Level n₁';
    stopAnim();
    render(getP());
  };

  function startAnim() {
    if (animId) return; playing=true;
    const p=getP(); const dE=En(p.n2)-En(p.n1);
    let t0=null;
    function step(ts){
      if (!playing) return;
      if (!t0) t0=ts;
      const tAnim=((ts-t0)/1000)*dE;
      const pp=Object.assign({},p,{t:tAnim});
      render(pp);
      const sl=document.getElementById('iw-t');
      sl.value=((tAnim%(2*PI))/(2*PI)*628).toFixed(0);
      document.getElementById('iw-tv').textContent=((tAnim/PI)%2).toFixed(2)+'π';
      animId=requestAnimationFrame(step);
    }
    animId=requestAnimationFrame(step);
  }
  function stopAnim(){playing=false; if(animId){cancelAnimationFrame(animId);animId=null;}}

  const playBtn=document.getElementById('playbtn');
  if (playBtn) playBtn.addEventListener('click',()=>{
    if (playing){stopAnim();playBtn.textContent='▶ Play';}
    else{startAnim();playBtn.textContent='⏸ Pause';}
  });

  window.addEventListener('resize',()=>render(getP()));
  render(getP());
})();
