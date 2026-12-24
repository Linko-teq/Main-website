# Concrete Corbel Design and Detailing — ACI 318-19, CSA A23.3:19 & STM Theory

Related workbook: `/learning/workbooks/concrete-corbel-design-and-detailing` (`Linko-teq/Linkoteq_Excels`: `Concrete Corbel Design and Detailing`).

## Engineering Scope and Standard Provisions
- **Governing Standards:** `ACI 318-19 Building Code Requirements for Structural Concrete` (Section 16.5 "Brackets and Corbels", Section 22.9 "Shear Friction", and Chapter 23 "Strut-and-Tie Method"), `CSA A23.3:19 Design of Concrete Structures` (Clause 11.5 "Shear Friction" and Clause 23 "Strut-and-Tie Models"), and `PCI Design Handbook Precast and Prestressed Concrete (8th Edition, Section 5.5)`.
- **Primary Design Concept:** Formulates structural design and detailing of reinforced concrete corbels (cantilever brackets projecting from columns or walls to support precast beams, crane runway girders, and transfer elements) using both direct shear-friction mechanics and Strut-and-Tie Method (STM) truss models.
- **Corbel Classification & Geometric Boundary Limits:**
  1. **Shear Span to Depth Ratio:** $a_v / d \le 1.0$ (defines deep D-region behavior; for $a_v / d > 1.0$, ordinary beam flexure and slender shear provisions govern).
  2. **Tensile Demand Ratio:** $N_{uc} \le V_u$.
  3. **Minimum Horizontal Tension:** $N_{uc} \ge 0.2 V_u$ enforced by code unless low-friction elastomeric bearings with slip joints are verified.
  4. **Outer Edge Depth:** $h_1 \ge 0.5 d$ at the outer edge of the bearing plate to avoid premature edge shear failure.
  5. **Bearing Plate Clearance:** $c_{end} \ge 50\text{ mm}$ clear edge distance from outer corbel face.

---

## Analytical Formulations

### 1. Factored Demands & Section Geometry
- **Effective Depth to Primary Steel ($d$):**
  $$d = h - c_c - \frac{d_b}{2}$$
- **Factored Moment at Column Support Face ($M_u$):**
  $$M_u = V_u a_v + N_{uc} (h - d)$$
  where $N_{uc}$ acts at the top bearing plate elevation and $(h - d)$ is the lever arm to the centroid of primary tension steel.

### 2. Direct Shear-Friction Mechanics
- **Friction Coefficient ($\mu$):**
  - Concrete cast monolithic: $\mu = 1.4 \lambda$
  - Hardened concrete surface intentionally roughened to 5 mm: $\mu = 1.0 \lambda$
  - Hardened concrete not intentionally roughened: $\mu = 0.6 \lambda$
  - Anchored to structural steel: $\mu = 1.0 \lambda$ (ACI) / $0.9 \lambda$ (CSA)
- **Maximum Nominal Shear Resistance ($V_{n,\max}$):**
  - **ACI 318-19 §16.5.2.4 (Normalweight):**
    $$V_{n,\max} = \min\left(0.20 f'_c b_w d,\; (3.3 + 0.08 f'_c) b_w d,\; 11 b_w d\right) \quad (\text{N, MPa})$$
  - **CSA A23.3:19 Clause 11.5.3:**
    $$V_{r,\max} = \min\left(0.25 \phi_c f'_c b_w d,\; 7.0 \phi_c b_w d\right)$$
- **Required Shear-Friction Reinforcement ($A_{vf}$):**
  $$A_{vf} = \frac{V_u}{\phi_v f_y \mu}$$
  where $\phi_v = 0.75$ (ACI 318-19 §21.2.1) or $\phi_s = 0.85$ (CSA A23.3:19).

### 3. Flexural & Direct Tension Reinforcement
- **Direct Tension Reinforcement ($A_n$):**
  $$A_n = \frac{N_{uc}}{\phi f_y}$$
- **Flexural Reinforcement ($A_f$ by Whitney Stress Block):**
  $$M_u = \phi A_f f_y \left(d - \frac{a}{2}\right), \quad a = \frac{A_f f_y}{\alpha_1 f'_c b_w}$$
  $$A_f = \frac{\alpha_1 f'_c b_w}{f_y} \left( d - \sqrt{d^2 - \frac{2 M_u}{\phi \alpha_1 f'_c b_w}} \right)$$
- **Governing Primary Tension Reinforcement ($A_{sc}$):**
  ACI 318-19 §16.5.5.1:
  $$A_{sc} \ge \max\left( A_f + A_n,\; \frac{2}{3} A_{vf} + A_n,\; A_{sc,\min} \right)$$
  where $A_{sc,\min} = 0.04 \frac{f'_c}{f_y} b_w d$ (ACI 318-19) or $0.002 b_w d$ (CSA A23.3:19).

### 4. Closed Horizontal Stirrups / Ties ($A_h$)
- **Required Tie Area:**
  $$A_h \ge 0.5 (A_{sc} - A_n)$$
- **Distribution Zone:**
  Uniformly distributed within the upper $\frac{2}{3} d$ adjacent to primary tension reinforcement $A_{sc}$.

### 5. Concrete Bearing Capacity
- **Bearing Stress:** $\sigma_b = \frac{V_u}{W_p L_p} \le \phi F_b$
- Nominal bearing strength: $F_b = 0.85 f'_c A_1$ with $\phi_b = 0.65$.

### 6. Strut-and-Tie Method (STM) Analysis
- **Internal Lever Arm ($j d$):** $j d \approx d - a/2 \ge 0.5 d$.
- **Strut Inclination Angle ($\theta$):**
  $$\theta = \arctan\left(\frac{j d}{a_v}\right)$$
- **Truss Equilibrium Demands:**
  - Compressive strut force: $C_{strut} = \frac{V_u}{\sin\theta}$
  - Tensile tie demand: $T_{tie} = \frac{V_u}{\tan\theta} + N_{uc}$
  - Required STM tie area: $A_{st,STM} = \frac{T_{tie}}{\phi f_y}$
- **Compression Strut Capacity:**
  - Strut width: $w_s = L_p \sin\theta + w_t \cos\theta$
  - Effective strength: $f_{ce} = 0.85 \beta_s f'_c$ (with $\beta_s = 0.75$ for bottle-shaped strut with transverse ties).
  - Factored capacity: $\phi F_{ns} = \phi f_{ce} b_w w_s \ge C_{strut}$.

### 7. Detailing & Outer End Anchorage
- **Outer End Anchorage:** Primary tension bars must be developed at the inner face of the bearing plate. Standard 90° hooks do not fit within the small clear cover; code requires welding a transverse cross bar with diameter $d_{cross} \ge d_b$ across the main bars, or welding to an anchor plate / angle.
- **Column Development Length ($l_d$):**
  $$l_d = \left(\frac{f_y}{1.7 \lambda \sqrt{f'_c}}\right) d_b \cdot \left(\frac{A_{sc,req}}{A_{sc,prov}}\right) \ge 300\text{ mm}$$
  Anchored straight into the column core or bent down into the column with standard hook.

---

## Verification & Parity Evidence
- **PCI Design Handbook Precast Girder Corbel Benchmark:** Verified within 1e-3 against standard 350 kN precast bracket design.
- **CSA A23.3:19 Industrial Crane Runway Benchmark:** 550 kN corbel verified under Canadian material factors ($\phi_c = 0.65, \phi_s = 0.85$) and roughened shear friction.
- **Automated Regression Suite:** 8/8 PASS under native Node test runner (`tests/linkoteq-modules-concrete-corbel-design-and-detailing.test.ts`).
