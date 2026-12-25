# Equal-Leg Angle Bending — AISC 360-10/16/22 & CSA S16:19 Theory

Related workbook: `/learning/workbooks/equal-leg-angle-bending` (`Linko-teq/Linkoteq_Excels`: `Single Angle Bending.xlsx`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `AISC 360-22 Specification for Structural Steel Buildings` (Chapter F Section F10: Members of Single-Angle Cross Section in Flexure; Chapter G: Shear).
  - `AISC 360-10 / AISC 360-16 Specification for Structural Steel Buildings` (Section F10).
  - `CSA S16:19 Design of Steel Structures` (Clauses 11.2: Width-to-Thickness Ratios; 13.4.1: Shear Resistance; 13.5: Bending of Single Angles).
- **Primary Design Concept:** Evaluates structural steel equal-leg angle members subjected to flexure and shear about geometric and principal axes, determining nominal strengths and factored resistances for yielding, lateral-torsional buckling (LTB), leg local buckling (LLB), and web shear.
- **Core Engineering Boundaries:**
  1. **Cross-Sectional Properties:** Evaluates equal-leg angle geometry ($b_1 = b_2 = b$), calculating gross area $A_g$, centroid distance $\bar{y}$, geometric moments of inertia $I_x = I_y$, principal axes $w$ (major) and $z$ (minor) oriented at $45^\circ$, minor principal radius of gyration $r_y$, and principal section modulus $S_y$.
  2. **Yielding Limit State ($M_{n,\text{yield}}$):** Evaluates cross-section yielding, capping nominal strength at $1.5 M_y$ per AISC 360 Section F10.1 / Equation F10-1.
  3. **Lateral-Torsional Buckling ($M_{n,\text{LTB}}$):** Evaluates elastic lateral-torsional buckling moment $M_e$ and inelastic/elastic buckling curves per AISC 360 Equations F10-3, F10-4, and F10-5 for unbraced equal-leg angles.
  4. **Leg Local Buckling ($M_{n,\text{LLB}}$):** Classifies leg slenderness ratio $b/t$ into Compact, Noncompact, and Slender regimes per AISC Table B4.1b Case 12 and CSA S16 Table 2, applying local buckling reductions per Equations F10-6 and F10-7.
  5. **Leg Web Shear Resistance ($V_r$):** Calculates shear capacity of the angle leg $A_w = b \cdot t$ across stocky yield, inelastic shear buckling, and elastic shear buckling regimes per AISC Chapter G and CSA S16 Clause 13.4.1.
  6. **Serviceability Deflection:** Verifies midspan elastic deflection $\Delta = \frac{5 w L^4}{384 E I_x}$ against standard deflection limit $L / 360$.

---

## Analytical Formulations

### 1. Cross-Sectional Geometry
For an equal-leg angle with leg width $b$ and thickness $t$:
- Gross Area:
  $$A_g = t (2b - t)$$
- Centroid from heel along geometric axes:
  $$\bar{x} = \bar{y} = \frac{t(b^2 + b t - t^2)}{2 A_g}$$
- Strong-Axis Moment of Inertia $I_x$:
  $$I_x = I_y = \frac{t b^3}{12} + b t \left(\frac{b}{2} - \bar{y}\right)^2 + \frac{(b - t) t^3}{12} + (b - t) t \left(\bar{y} - \frac{t}{2}\right)^2$$
- Product of Inertia about centroid:
  $$I_{xy} = I_{xy,\text{heel}} - A_g \bar{y}^2, \quad \text{where } I_{xy,\text{heel}} = \frac{b t^2 (b + t)}{4}$$
- Principal Axes ($w$ major principal axis, $z$ minor principal axis):
  For equal legs, the principal axis angle is $\alpha = 45^\circ$:
  $$I_w = I_x + |I_{xy}| \quad (\text{major principal axis})$$
  $$I_z = I_x - |I_{xy}| \quad (\text{minor principal axis})$$
  $$r_z = \sqrt{\frac{I_z}{A_g}} \quad (\text{labeled } r_y \text{ in single-angle bending reference})$$
  $$S_z = \frac{I_z}{r_z} \quad (\text{elastic section modulus for bending})$$

---

### 2. Flexural Limit States (AISC 360 Section F10)

#### A. Yielding Limit State
The nominal flexural strength for the limit state of yielding is:
$$M_y = \phi_s \cdot S_z \cdot F_y$$
$$M_{n,\text{yield}} = 1.50 \cdot M_y \quad (\text{AISC Eq. F10-1})$$

#### B. Lateral-Torsional Buckling (LTB)
For equal-leg angles without continuous lateral-torsional restraint along the span, the elastic lateral-torsional buckling moment $M_e$ is:
$$M_e = \frac{0.46 E b^2 t^2 C_b}{L_u} \quad (\text{AISC Eq. F10-5})$$
where:
- $E$ is the modulus of elasticity ($200\,000\text{ MPa}$).
- $b$ is the leg width ($mm$).
- $t$ is the leg thickness ($mm$).
- $L_u$ is the laterally unbraced length ($mm$).
- $C_b$ is the lateral-torsional buckling modification factor ($1.136$ for simple span UDL).

The nominal flexural strength for LTB is:
- When $M_e > M_y$:
  $$M_{n,\text{LTB}} = \min\left(1.5 M_y, \; \left(1.92 - 1.17 \sqrt{\frac{M_y}{M_e}}\right) M_y\right) \quad (\text{AISC Eq. F10-3})$$
- When $M_e \le M_y$:
  $$M_{n,\text{LTB}} = \left(0.92 - \frac{0.17 M_e}{M_y}\right) M_e \quad (\text{AISC Eq. F10-4})$$

#### C. Leg Local Buckling (LLB)
The leg width-to-thickness ratio is $\lambda = b / t$.
- Slenderness limits per AISC 360 Table B4.1b Case 12:
  $$\lambda_p = 0.54 \sqrt{\frac{E}{F_y}} \quad (\text{Compact limit})$$
  $$\lambda_r = 0.91 \sqrt{\frac{E}{F_y}} \quad (\text{Noncompact / Slender limit})$$
- Classification & Nominal LLB Strength:
  - **Compact Leg ($\lambda \le \lambda_p$):** Local buckling does not apply ($M_{n,\text{LLB}}$ does not reduce capacity).
  - **Noncompact Leg ($\lambda_p < \lambda \le \lambda_r$):**
    $$M_{n,\text{LLB}} = F_y S_c \left(2.43 - 1.72 \left(\frac{b}{t}\right)\sqrt{\frac{F_y}{E}}\right) \quad (\text{AISC Eq. F10-6})$$
  - **Slender Leg ($\lambda > \lambda_r$):**
    $$F_{cr} = \frac{0.71 E}{(b/t)^2} \quad (\text{AISC Eq. F10-7})$$
    $$M_{n,\text{LLB}} = F_{cr} \cdot S_c$$

#### D. Governing Flexural Capacity
The governing nominal flexural strength is:
$$M_n = \min(M_{n,\text{yield}}, \; M_{n,\text{LTB}}, \; M_{n,\text{LLB}})$$
Factored design flexural resistance:
- AISC LRFD & CSA S16: $M_r = M_n$ (with $\phi_s = 0.90$ incorporated).
- AISC ASD: $M_a = \frac{M_n / \phi_s}{1.67}$.

---

### 3. Leg Web Shear Resistance (AISC Chapter G & CSA S16 Cl. 13.4.1)
The web shear area is $A_w = b \cdot t$, and depth-to-thickness ratio is $h/w = b / t$.
Critical shear stress $F_s$:
- **Regime (i) — Plastic / Stocky Leg Yielding:**
  $$\frac{h}{w} \le \frac{1014}{\sqrt{F_y}} \implies F_s = 0.66 F_y$$
- **Regime (ii) — Inelastic Shear Buckling:**
  $$\frac{1014}{\sqrt{F_y}} < \frac{h}{w} \le \frac{1435}{\sqrt{F_y}} \implies F_s = \frac{670 \sqrt{F_y}}{h/w}$$
- **Regime (iii) — Elastic Shear Buckling:**
  $$\frac{h}{w} > \frac{1435}{\sqrt{F_y}} \implies F_s = \frac{961\,200}{(h/w)^2}$$

Factored shear resistance:
$$V_r = \phi_s \cdot A_w \cdot F_s$$

---

## Benchmark Parity Evidence

Verification against `Single Angle Bending.xlsx` (`Linko-teq/Linkoteq_Excels`):

| Parameter | Reference Workbook Value | Engine Computed Value | Parity Status |
| :--- | :--- | :--- | :--- |
| Section Designation | `L127x127x7.9` | `L127x127x7.9` | Exact Match |
| Leg Width $b$ | $127\text{ mm}$ | $127\text{ mm}$ | Exact Match |
| Leg Thickness $t$ | $7.94\text{ mm}$ | $7.94\text{ mm}$ | Exact Match |
| Gross Area $A$ | $1950\text{ mm}^2$ | $1950\text{ mm}^2$ | Exact Match |
| Minor Radius of Gyration $r_y$ | $25.2\text{ mm}$ | $25.2\text{ mm}$ | Exact Match |
| Section Modulus $S_y$ | $49\,140\text{ mm}^3$ | $49\,140\text{ mm}^3$ | Exact Match |
| Yield Moment $M_y$ | $13.268\text{ kN}\cdot\text{m}$ | $13.268\text{ kN}\cdot\text{m}$ | $< 0.001\%$ diff |
| Nominal Yield Moment $M_{n,\text{yield}}$ | $19.902\text{ kN}\cdot\text{m}$ | $19.902\text{ kN}\cdot\text{m}$ | $< 0.001\%$ diff |
| Elastic LTB Moment $M_e$ | $34.292\text{ kN}\cdot\text{m}$ | $34.292\text{ kN}\cdot\text{m}$ | $< 0.001\%$ diff |
| Nominal LTB Moment $M_{n,\text{LTB}}$ | $15.818\text{ kN}\cdot\text{m}$ | $15.818\text{ kN}\cdot\text{m}$ | $< 0.001\%$ diff |
| Leg Local Buckling $M_{n,\text{LLB}}$ | $20.115\text{ kN}\cdot\text{m}$ | $20.115\text{ kN}\cdot\text{m}$ | $< 0.001\%$ diff |
| Governing Resistance $M_r$ | **$15.818\text{ kN}\cdot\text{m}$** | **$15.818\text{ kN}\cdot\text{m}$** | **Exact Parity** |
| Governing Limit State | **Lateral-Torsional Buckling** | **Lateral-Torsional Buckling** | Exact Match |
| Web Shear Stress $F_s$ | $198\text{ MPa}$ | $198\text{ MPa}$ | Exact Match |
| Factored Shear Resistance $V_r$ | **$179.69\text{ kN}$** | **$179.69\text{ kN}$** | **Exact Parity** |

---

## Limitations and Practical Assumptions
1. **Equal Legs Only:** Formulations apply strictly to equal-leg single angle members ($b_1 = b_2 = b$). Unequal angles require principal axis coordinates and asymmetrical cross-product terms ($I_{xy}, \beta_w$).
2. **End Restraints:** Unbraced length $L_u$ assumes torsional end restraint preventing angle rotation/twist at support boundaries.
3. **Pure Bending & Shear:** Does not account for combined axial thrust ($P-M_x-M_y$ interaction per AISC Chapter H / CSA S16 Clause 13.8).
4. **Engineering Review Notice:** Development Preview and Beta Engineering Classification. Output is intended for technical review and educational comparison; professional engineering review and stamped verification are required prior to construction.
