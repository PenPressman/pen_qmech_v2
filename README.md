# QM Visualizer

**Interactive quantum mechanics applets following Griffiths' *Introduction to Quantum Mechanics*.**

Built for undergraduate physics students. Zero dependencies, zero build tools — just open `index.html` in a browser.

---

## Applets

| Applet | Griffiths Chapter | Topics |
|--------|------------------|--------|
| [Double-Slit Experiment](applets/double-slit.html) | Ch. 1 | Wave-particle duality, interference, which-way measurement |
| [Wave Packets & TDSE](applets/wave-packet.html) | Ch. 1–2 | Time-dependent Schrödinger equation, spreading, uncertainty principle, probability current |
| [Infinite Square Well](applets/infinite-well.html) | Ch. 2.2 | Stationary states, n² energy scaling, nodes, quantum confinement |
| [Harmonic Oscillator](applets/harmonic-oscillator.html) | Ch. 2.3 | Hermite polynomials, ladder operators â/â⁺, coherent states |
| [Finite Well & Tunneling](applets/finite-well.html) | Ch. 2.6–2.7 | Bound states, tunneling T(E), scattering, R+T=1 |
| [Hydrogen Atom](applets/hydrogen.html) | Ch. 4.2 | R_nℓ radial functions, spherical harmonics Y_ℓm, orbital clouds |
| [Spin-½ & Bloch Sphere](applets/spin.html) | Ch. 4.4 | Spinors, Pauli matrices, Larmor precession |

---

## Running locally

```bash
git clone https://github.com/YOUR_USERNAME/qm-visualizer.git
cd qm-visualizer
# Option 1: just open index.html in your browser
open index.html

# Option 2: serve with Python
python3 -m http.server 8000
# then visit http://localhost:8000
```

No npm, no webpack, no node_modules. It's just HTML, CSS, and JS.

---

## Physics implementation

- **Wave packet (TDSE)**: Finite-difference time evolution using an explicit FTCS scheme on a 512-point grid. Numerically stable for the demonstrated time scales.
- **Harmonic oscillator**: Exact Hermite polynomial eigenstates computed via three-term recurrence. Coherent states constructed as Poisson-weighted superpositions of Fock states.
- **Finite well / tunneling**: Bound state energies found by graphical solution of the transcendental equations. Transmission coefficients computed from the exact transfer-matrix formula.
- **Hydrogen atom**: Radial wavefunctions via associated Laguerre polynomials (recurrence relation). Spherical harmonics via associated Legendre polynomials. Orbital clouds rendered pixel-by-pixel using `ImageData`.
- **Spin / Bloch sphere**: Simple isometric projection of the 3D Bloch sphere. Expectation values computed analytically from the spinor components.

---

## Structure

```
qm-visualizer/
├── index.html              # Landing page
├── css/
│   └── main.css            # Global styles
├── js/
│   ├── hero.js             # Landing page animation
│   └── applets/
│       ├── double-slit.js
│       ├── wave-packet.js
│       ├── infinite-well.js
│       ├── harmonic-oscillator.js
│       ├── finite-well.js
│       ├── hydrogen.js
│       └── spin.js
└── applets/
    ├── double-slit.html
    ├── wave-packet.html
    ├── infinite-well.html
    ├── harmonic-oscillator.html
    ├── finite-well.html
    ├── hydrogen.html
    └── spin.html
```

---

## Deploying to GitHub Pages

1. Push this repository to GitHub
2. Go to **Settings → Pages**
3. Set source to **Deploy from a branch → main → / (root)**
4. Your site will be live at `https://YOUR_USERNAME.github.io/qm-visualizer`

---

## Reference

- D.J. Griffiths, *Introduction to Quantum Mechanics*, 3rd ed. (Cambridge University Press, 2018)

---

## License

MIT — use freely, attribution appreciated.
