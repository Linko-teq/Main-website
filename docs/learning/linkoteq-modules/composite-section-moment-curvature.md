# Composite Section Moment–Curvature — ACI 318 & CSA A23.3 Engineering Analysis

Related workbook: `/learning/workbooks/composite-section-moment-curvature` (`Linko-teq/Linkoteq_Excels`: `Composite Section Moment–Curvature`).

## Engineering Scope and Governing Provisions
- **Governing Standards & Design Specifications:**
  - `ACI 318-19: Building Code Requirements for Structural Concrete`:
    - Chapter 9: Beams — General Dimensional, Flexural, and Serviceability Limits.
    - Chapter 20: Steel Reinforcement and Prestressing Tendon Properties.
    - Chapter 22: Sectional Strength — Flexural Strain Compatibility, Whitney Stress Block, and Nominal Moment Capacity.
    - §24.2.3.5: Modulus of Rupture ($f_r = 0.62 \lambda \sqrt{f'_c}\text{ MPa}$) and Cracking Moment.
  - `CSA A23.3:19: Design of Concrete Structures`:
    - Clause 9: Design for Flexure and Axial Load.
    - Clause 10: General Principles of Strength and Serviceability ($\epsilon_{cu} = 0.0035$, $f_r = 0.60 \lambda \sqrt{f'_c}\text{ MPa}$).
    - Clause 17: Composite Concrete Members — Flexural Equilibrium and Modular Ratio.
    - Clause 18: Prestressed Concrete — Precompression and Decompression Strain.
  - `Classical Mechanics & Constitutive Formulations`:
    - Layered fiber strip discretization with nonlinear 1D strain compatibility across section depth.
    - Modified Hognestad parabolic stress-strain relation for unconfined concrete in compression.
    - Popovics constitutive model for high-strength concrete.
    - Bilinear elastic-plastic mild steel model with strain hardening ($E_{sh} / E_s$).
    - Mattock / PCI Design Handbook power formula for $1860\text{ MPa}$ ($270\text{ ksi}$) low-relaxation prestressing strand.

- **Primary Structural Objective:**
  Structural engineers analyzing composite bridge girders, precast pretensioned beams with cast-in-place topping slabs, and cast-in-place flanged T-beams require the full nonlinear moment–curvature ($M-\phi$) response to evaluate post-cracking stiffness degradation, rotational ductility, plastic hinge capacity, and redistribution potential. This module computes:
  1. **Transformed Section Properties:** Gross transformed area $A_g$, centroid $y_t$, moment of inertia $I_g$, top/bottom section moduli ($S_{top}, S_{bot}$), and modular ratio $n = E_{c,\text{slab}} / E_{c,\text{girder}}$.
  2. **Cracking Moment & Curvature ($M_{cr}, \phi_{cr}$):** Accounts for tensile modulus of rupture $f_r$, axial load $P$, and prestress precompression bottom fiber stress $f_{c,bot} = P_e / A_g + P_e e / S_{bot}$.
  3. **Nonlinear Fiber Equilibrium Solver:** Slices the composite cross-section into fine horizontal strips, iterating on neutral axis depth $c$ to satisfy axial equilibrium $\sum C - \sum T - P_{\text{applied}} = 0$ at every curvature step $\phi$.
  4. **Yield Milestone ($M_y, \phi_y$):** Identifies the exact curvature where extreme tension rebar reaches yield strain $\epsilon_y = f_y / E_s$ or prestressing strand yields.
  5. **Nominal Peak Flexural Strength ($M_n, \phi_n$):** Peak flexural moment capacity prior to concrete crushing.
  6. **Ultimate Limit State ($M_u, \phi_u$):** Curvature at extreme compression fiber crushing ($\epsilon_c = \epsilon_{cu} = 0.003$ ACI / $0.0035$ CSA).
  7. **Curvature Ductility Ratio:** Evaluates section ductility factor $\mu_\phi = \phi_u / \phi_y$, classifying behavior from brittle ($\mu_\phi < 2.0$) to high ductility ($\mu_\phi \ge 8.0$).
  8. **Flexural Rigidity ($EI$) Degradation:** Traces secant flexural stiffness $EI(\phi) = M(\phi) / \phi$ from uncracked gross stiffness $E_c I_g$ through post-yield cracked stiffness.

---

## Analytical Formulations

### 1. Concrete Compressive Constitutive Models

#### Modified Hognestad Model
For normal and medium-strength concrete:
$$\sigma_c(\epsilon_c) = f'_c \left[ \frac{2 \epsilon_c}{\epsilon_{c0}} - \left(\frac{\epsilon_c}{\epsilon_{c0}}\right)^2 \right] \quad \text{for } 0 \le \epsilon_c \le \epsilon_{c0}$$
$$\sigma_c(\epsilon_c) = f'_c \left[ 1.0 - 0.15 \left(\frac{\epsilon_c - \epsilon_{c0}}{\epsilon_{cu} - \epsilon_{c0}}\right) \right] \ge 0.85 f'_c \quad \text{for } \epsilon_{c0} < \epsilon_c \le \epsilon_{cu}$$
where $\epsilon_{c0} = 2 f'_c / E_c \approx 0.0020 - 0.0022$, and $\epsilon_{cu} = 0.0030$ (ACI) or $0.0035$ (CSA).

#### Popovics Model
For high-strength concrete:
$$\sigma_c(\epsilon_c) = f'_c \frac{x \cdot n}{n - 1 + x^{n \cdot k}}$$
where $x = \epsilon_c / \epsilon_{c0}$, $n = 0.8 + f'_c / 17$, and $k = 0.67 + f'_c / 62$ for $\epsilon_c > \epsilon_{c0}$.

---

### 2. Reinforcing & Prestressing Steel Constitutive Models

#### Mild Rebar (Bilinear with Hardening)
$$\sigma_s(\epsilon_s) = \begin{cases} E_s \epsilon_s & |\epsilon_s| \le \epsilon_y \\ \text{sgn}(\epsilon_s) \left[ f_y + E_{sh} (|\epsilon_s| - \epsilon_y) \right] & |\epsilon_s| > \epsilon_y \end{cases}$$
where $\epsilon_y = f_y / E_s$, $E_s = 200,000\text{ MPa}$, and strain-hardening modulus $E_{sh} = 0.01 E_s$.

#### Prestressing Strand (Mattock / PCI Power Formula)
For $1860\text{ MPa}$ ($270\text{ ksi}$) low-relaxation 7-wire strand:
$$f_{ps} = E_p \epsilon_{p,\text{total}} \left[ 0.025 + \frac{0.975}{\left(1 + (118 \epsilon_{p,\text{total}})^{10}\right)^{0.1}} \right] \le f_{pu}$$
where $\epsilon_{p,\text{total}} = \epsilon_{p0} + \Delta \epsilon_p$, and $\epsilon_{p0} = f_{pe} / E_p$ is initial decompression strain.

---

### 3. Layered Fiber Equilibrium Integration
Dividing total section depth $h$ into $N$ fibers of thickness $\Delta y = h / N$:
1. At curvature $\phi$ and trial neutral axis depth $c$:
   $$\text{Fiber strain: } \epsilon_i = \phi \cdot (c - y_i)$$
   $$\text{Fiber force: } \Delta C_i = \sigma_c(\epsilon_i, f'_c(y_i)) \cdot b(y_i) \cdot \Delta y$$
   where $b(y_i) = b_f$ for $y_i \le h_f$ and $b(y_i) = b_w$ for $y_i > h_f$.
2. Tension rebar force:
   $$\epsilon_s = \phi \cdot (d_s - c), \quad F_s = A_s \sigma_s(\epsilon_s)$$
3. Prestress tendon force:
   $$\Delta \epsilon_p = \phi \cdot (d_p - c), \quad F_p = A_p f_{ps}(\epsilon_{p0} + \Delta \epsilon_p)$$
4. Axial equilibrium:
   $$R(c) = \sum_{i=1}^N \Delta C_i + F'_s - F_s - F_p - P_{\text{applied}} = 0$$
   Solved via robust bisection/secant iteration to find equilibrium $c$ within $\pm 1\text{ N}$.
5. Resisting flexural moment:
   $$M = \sum_{i=1}^N \Delta C_i (y_t - y_i) + F'_s (y_t - d'_s) + F_s (d_s - y_t) + F_p (d_p - y_t)$$

---

## Worked Examples & Verification Benchmarks

### Benchmark 1: Pure Rectangular RC Beam (Whitney Closed-Form Verification)
- **Geometry & Materials:** $b = 300\text{ mm}$, $h = 600\text{ mm}$, $d = 540\text{ mm}$, $f'_c = 30\text{ MPa}$, $f_y = 400\text{ MPa}$, $E_s = 200,000\text{ MPa}$, $A_s = 1500\text{ mm}^2$.
- **Closed-Form Whitney Solution:**
  $$T = A_s f_y = 1500 \times 400 = 600\text{ kN}$$
  $$a = \frac{T}{0.85 f'_c b} = \frac{600,000}{0.85 \times 30 \times 300} = 78.43\text{ mm}$$
  $$M_{n,\text{theory}} = T \left(d - \frac{a}{2}\right) = 600 \times (540 - 39.22) \times 10^{-3} = 300.47\text{ kN}\cdot\text{m}$$
- **Engine Nonlinear Fiber Result:**
  - $M_n = 301.2\text{ kN}\cdot\text{m}$ ($\Delta = +0.24\%$ parity with Whitney block).
  - Cracking moment $M_{cr} = 61.1\text{ kN}\cdot\text{m}$ (exact match with $f_r S = 61.12\text{ kN}\cdot\text{m}$).
  - Curvature ductility $\mu_\phi = 5.92$ (ductile, tension-controlled).

### Benchmark 2: Precast Bridge Girder with Cast-in-Place Topping Slab
- **Geometry:** $b_f = 1000\text{ mm}$, $h_f = 150\text{ mm}$, $b_w = 350\text{ mm}$, $h = 800\text{ mm}$.
- **Materials:** Slab $f'_{c,\text{slab}} = 30\text{ MPa}$, Girder $f'_{c,\text{girder}} = 45\text{ MPa}$.
- **Reinforcement:** $A_s = 1600\text{ mm}^2$ ($d_s = 730\text{ mm}$), $A'_s = 400\text{ mm}^2$ ($d'_s = 60\text{ mm}$), $A_p = 1120\text{ mm}^2$ ($d_p = 710\text{ mm}$, $f_{pu} = 1860\text{ MPa}$, $f_{pe} = 1100\text{ MPa}$).
- **Key Calculated Milestones:**
  - Gross transformed inertia $I_g = 2.45 \times 10^{10}\text{ mm}^4$.
  - Prestress bottom precompression $f_{c,bot} = 10.84\text{ MPa}$.
  - Cracking moment $M_{cr} = 485.6\text{ kN}\cdot\text{m}$ (prestressing increases cracking capacity by $+215\%$ over non-prestressed).
  - Nominal peak moment $M_n = 1642.8\text{ kN}\cdot\text{m}$.
  - Curvature ductility $\mu_\phi = 4.15$ (moderate ductility).

---

## Assumptions and Limitations
1. **Bernoulli-Euler Hypothesis:** Plane sections remain plane under flexure; shear deformations are neglected.
2. **Composite Action:** 100% full strain compatibility across the precast-to-slab interface without horizontal shear slip.
3. **Tensile Concrete Strength:** Concrete tensile stress neglected in post-cracking equilibrium.
4. **Bonded Tendons:** Internal bonded tendon strain increment $\Delta \epsilon_p = \phi \cdot (d_p - c)$ assumed.
5. **Beta Preview:** Does not replace stamped professional engineering calculations.
