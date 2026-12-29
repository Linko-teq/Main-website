# CSA S16-01 Steel Beam-Column Design — Theory, Standard Provisions & Verification

Related workbook: `Excell Spreadsheets/S16-01_column-beam_mp-design.2.xls` (`Linko-teq/Linkoteq_Excels`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01` (Limit States Design of Steel Structures) / `CAN/CSA S16-14` / `CSA S16:19`:
    - **Clause 11 & Table 1:** Width-to-thickness limits and cross-section classification (Class 1, Class 2, Class 3, Class 4) for flanges and webs under combined axial compression and bending.
    - **Clause 13.3.1:** Factored axial compressive resistance $C_r$, column slenderness parameter $\lambda$, Euler buckling load $C_e$, and non-dimensional column curve with parameter $n = 1.34$ (structural shapes and welded columns) or $n = 2.24$ (stress-relieved WWF).
    - **Clause 13.5:** Factored flexural resistance for members not subject to lateral-torsional buckling ($M_r = \phi M_p$ for Class 1 and 2; $M_r = \phi M_y$ for Class 3).
    - **Clause 13.6:** Factored lateral-torsional buckling moment resistance $M_{rx}$, elastic buckling moment $M_{ux}$, and moment gradient factor $\omega_2$.
    - **Clause 13.8.1:** Independent axial compression check (Ratio A) and pure biaxial bending check (Ratio D).
    - **Clause 13.8.2:** Cross-sectional strength interaction (Ratio B) under combined axial compression and biaxial bending.
    - **Clause 13.8.3:** Overall member stability interaction (Ratio C) under combined axial compression and biaxial bending.
    - **Clause 13.8.5:** Moment amplification factor $U_1$ and Euler buckling load $C_e$ for braced and unbraced frame members.
- **Lineage and Context:**
  - Direct clean-room implementation of the Canadian structural design workbook `S16-01_column-beam_mp-design.2.xls`.
  - Implements full cross-sectional classification, axial column buckling, lateral-torsional buckling, and interaction formulas with option for strict standard $\phi M_p$ capping.

---

## Core Engineering Formulations

### 1. Section Classification (Clause 11 & Table 1)
- **Flange Slenderness (Unstiffened Elements):**
  - Ratio: $b / (2 t)$ for I-shapes (W, WWF), or $b / t$ for channels.
  - Class 1 limit: $b / (2t) \le 145 / \sqrt{F_y}$.
  - Class 2 limit: $b / (2t) \le 170 / \sqrt{F_y}$.
  - Class 3 limit: $b / (2t) \le 200 / \sqrt{F_y}$.
  - Class 4: Exceeds Class 3 limit (slender flange).
- **Web Slenderness (Stiffened Elements in Combined Axial and Bending):**
  - Clear web depth: $h = d - 2t$, ratio: $h / w$.
  - Axial load ratio: $r = \frac{C_f}{\phi C_y} = \frac{C_f}{\phi A F_y}$.
  - Under pure flexure ($r \le 0.001$):
    - Class 1: $h / w \le 1100 / \sqrt{F_y}$.
    - Class 2: $h / w \le 1700 / \sqrt{F_y}$.
    - Class 3: $h / w \le 1900 / \sqrt{F_y}$.
  - Under combined flexure and axial compression:
    - For $r \le 0.39$:
      - Class 1: $h / w \le \frac{1100}{\sqrt{F_y}} (1 - 0.39 r)$.
      - Class 2: $h / w \le \frac{1700}{\sqrt{F_y}} (1 - 0.61 r)$.
      - Class 3: $h / w \le \frac{1900}{\sqrt{F_y}} (1 - 0.65 r) \ge 660 / \sqrt{F_y}$.
    - For $r > 0.39$:
      - Class 1 & 2 limit: $660 / \sqrt{F_y}$.
      - Class 3 limit: $660 / \sqrt{F_y}$.
- **Governing Class:** Maximum of flange class and web class: $\text{Class} = \max(\text{Class}_{flange}, \text{Class}_{web})$.

---

### 2. Factored Compressive Resistance (Clause 13.3.1)
- **Slenderness Ratio:**
  $$k_x L_x / r_x, \quad k_y L_y / r_y$$
  Governing slenderness: $KL/r = \max(k_x L_x / r_x, k_y L_y / r_y) \le 200$ (Clause 10.2).
- **Non-Dimensional Slenderness Parameter $\lambda$:**
  $$\lambda = \frac{KL}{r} \sqrt{\frac{F_y}{\pi^2 E}}$$
- **Factored Compressive Resistance $C_r$:**
  $$C_r = \phi A F_y \left(1 + \lambda^{2n}\right)^{-1/n}$$
  where $\phi = 0.90$, and $n = 1.34$ (standard hot-rolled and welded shapes) or $n = 2.24$ (stress-relieved WWF).
- **Euler Buckling Load $C_e$ (Clause 13.8.5):**
  $$C_{ex} = \frac{\pi^2 E I_x}{(k_x L_x)^2}, \quad C_{ey} = \frac{\pi^2 E I_y}{(k_y L_y)^2}$$

---

### 3. Factored Flexural Resistance (Clause 13.5 & 13.6)
- **Plastic and Yield Moments:**
  $$M_{px} = Z_x F_y / 10^6, \quad M_{py} = Z_y F_y / 10^6$$
  $$M_{yx} = S_x F_y / 10^6, \quad M_{yy} = S_y F_y / 10^6$$
  Reference moment $M_{ref} = M_p$ for Class 1 and 2, or $M_{ref} = M_y$ for Class 3.
- **Elastic Lateral-Torsional Buckling Moment $M_u$ (Clause 13.6):**
  $$M_{ux} = \frac{\omega_2 \pi}{L_x} \sqrt{E I_y G J + \left(\frac{\pi E}{L_x}\right)^2 I_y C_w} \times 10^{-6}\text{ (kN}\cdot\text{m)}$$
  For Hollow Structural Sections (HSS), torsional rigidity prevents lateral-torsional buckling; $M_r = \phi M_{ref}$.
- **Factored Moment Resistance $M_{rx}$:**
  - For $M_{ux} > 0.67 M_{ref}$:
    $$M_{rx} = 1.15 \phi M_{ref} \left(1 - \frac{0.28 M_{ref}}{M_{ux}}\right) \le \phi M_{ref}$$
  - For $M_{ux} \le 0.67 M_{ref}$:
    $$M_{rx} = \phi M_{ux}$$
  - **Parity Note:** Historical spreadsheet formulation omits the $\phi M_p$ cap in certain legacy cells; the calculation engine exposes both the raw equation ($8718.68\text{ kN}\cdot\text{m}$) for exact workbook parity and strict CSA S16-01 capped value ($\phi M_p = 7654.50\text{ kN}\cdot\text{m}$).

---

### 4. Moment Amplification $U_1$ (Clause 13.8.5)
- For braced members:
  $$U_1 = \frac{\omega_1}{1 - C_f / C_e} \ge 1.0$$
  where $\omega_1 = 0.6 - 0.4 (M_1 / M_2) \ge 0.4$ for members with no transverse loading between supports.
- For unbraced sway frames: $U_1 = 1.0$ when second-order $P$-$\Delta$ effects are accounted for in analysis, or amplified per Clause 13.8.5.

---

### 5. Interaction Equations (Clause 13.8)
1. **Ratio A — Pure Compression (Clause 13.8.1):**
   $$\text{Ratio A} = \frac{C_f}{C_r} \le 1.0$$
2. **Ratio B — Cross-Section Strength (Clause 13.8.2):**
   - For Class 1 and 2 sections:
     $$\text{Ratio B} = \frac{C_f}{C_{r,cross}} + \frac{0.85 U_{1x} M_{fx}}{M_{rx}} + \frac{\beta_{cross} U_{1y} M_{fy}}{M_{ry}} \le 1.0$$
     where $C_{r,cross} = \phi A F_y$ (cross-sectional compressive resistance at $\lambda = 0$), and $\beta_{cross} = 0.60$.
   - For Class 3 sections:
     $$\text{Ratio B} = \frac{C_f}{C_{r,cross}} + \frac{U_{1x} M_{fx}}{M_{rx}} + \frac{U_{1y} M_{fy}}{M_{ry}} \le 1.0$$
3. **Ratio C — Overall Member Stability (Clause 13.8.3):**
   - For Class 1 and 2 sections:
     $$\text{Ratio C} = \frac{C_f}{C_r} + \frac{0.85 U_{1x} M_{fx}}{M_{rx}} + \frac{\beta_{stab} U_{1y} M_{fy}}{M_{ry}} \le 1.0$$
     where $\beta_{stab} = \min(0.60 + 0.40 \lambda_y, 0.85)$.
   - For Class 3 sections:
     $$\text{Ratio C} = \frac{C_f}{C_r} + \frac{U_{1x} M_{fx}}{M_{rx}} + \frac{U_{1y} M_{fy}}{M_{ry}} \le 1.0$$
4. **Ratio D — Pure Biaxial Bending (Clause 13.8.1):**
   $$\text{Ratio D} = \frac{M_{fx}}{M_{rx}} + \frac{M_{fy}}{M_{ry}} \le 1.0$$
- **Governing Utilization Ratio:**
  $$\text{UR}_{gov} = \max(\text{Ratio A}, \text{Ratio B}, \text{Ratio C}, \text{Ratio D}) \le 1.0$$

---

## Verification & Parity Benchmarks

| Benchmark | Description | Key Reference Value | TS Engine Result | Relative Difference | Verdict |
|---|---|---|---|---|---|
| **Benchmark 1** | Workbook Base Case (`W360x990`, $L=2.032\text{ m}$, $M_{fx}=264.8\text{ kN}\cdot\text{m}$) | $M_{px} = 8505.0\text{ kN}\cdot\text{m}$ | $8505.00\text{ kN}\cdot\text{m}$ | **0.000%** | PASS |
| | | $M_{ux} = 249575.1\text{ kN}\cdot\text{m}$ | $249575.10\text{ kN}\cdot\text{m}$ | **0.000%** | PASS |
| | | $M_{rx} = 8718.68\text{ kN}\cdot\text{m}$ | $8718.68\text{ kN}\cdot\text{m}$ | **0.000%** | PASS |
| | | $C_r = 39114.61\text{ kN}$ | $39114.61\text{ kN}$ | **0.000%** | PASS |
| | | $\text{Ratio B} = 0.025816$ | $0.025816$ | **0.000%** | PASS |
| | | $\text{Ratio C} = 0.025816$ | $0.025816$ | **0.000%** | PASS |
| | | $\text{Ratio D} = 0.030372$ | $0.030372$ | **0.000%** | PASS |
| **Benchmark 2** | Heavy axial compression with biaxial bending | $\text{UR}_{gov} \le 1.0$ | $\text{UR} = 0.829$ | Analytical parity | PASS |
| **Benchmark 3** | Standard wide-flange column (`W310x97`) with strict $\phi M_p$ cap | $M_{rx} \le \phi M_{px}$ ($500.85\text{ kN}\cdot\text{m}$) | $453.60\text{ kN}\cdot\text{m}$ | Exact capping | PASS |
| **Benchmark 4** | Hollow Structural Section (`HSS203x203x13`) verifying LTB immunity | $M_{rx} = \phi M_{px} = 202.23\text{ kN}\cdot\text{m}$ | $202.23\text{ kN}\cdot\text{m}$ | **0.000%** | PASS |
| **Benchmark 5** | Column slenderness threshold ($KL/r \le 200$) | Warning raised at $KL/r = 200.7$ | Warning triggered | Exact threshold | PASS |
| **Benchmark 6** | Unbraced sway frame interaction vs braced frame | Sway frame $U_1 = 1.0$, Braced $U_1 > 1.0$ | Verified | Analytical parity | PASS |
| **Benchmark 7** | Section classification across Class 1, 2, 3, 4 | Class 1 flange/web to Class 4 slender | Exact limits | Analytical parity | PASS |
| **Benchmark 8** | Non-finite boundary rejection ($F_y \le 0$, NaN inputs) | Strict exception throwing | Thrown | Strict safety | PASS |

---

## Safety Notes & Usage Limitations
1. **Design vs Assessment:** This module provides limit states design checks under CAN/CSA S16-01 for structural steel beam-columns. Field engineers must confirm appropriate second-order analysis assumptions ($P$-$\Delta$ and $P$-$\delta$) when selecting $\omega_1$ and effective length factors.
2. **Class 4 Slender Sections:** Under CSA S16-01 Clause 13.5(c), Class 4 sections require effective width calculations or reduced section properties; this engine flags Class 4 sections with explicit warnings.
3. **High Axial Loads:** When $C_f \ge C_e$, elastic buckling instability occurs and moment magnification factors diverge; the module issues prominent warnings when $C_f \ge C_{ex}$ or $C_f \ge C_{ey}$.
