# Concrete Column and Element Design Workbook — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/concrete-column-and-element-design-workbook` (`Linko-teq/Linkoteq_Excels`: `From Joseph/Column Design.xls` / `RCC11 Element Design.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `BS 8110-1:1997` (Structural use of concrete — Part 1: Code of practice for design and construction):
    - Clause 3.8: Design of Columns (Short braced/unbraced columns, symmetrical reinforcement).
    - Clause 3.4.4.1 & Figures 2.1, 2.2, 3.3: Analysis of Sections (Rectangular stress block $d_c = \min(h, 0.9x)$).
    - Table 2.2: Partial Safety Factors for Loads and Materials ($\gamma_{mc} = 1.50$ for concrete, $\gamma_{ms} = 1.05$ for steel).
    - Clause 3.4.5.12 & Table 3.8: Shear Resistance with Axial Compression (Formula 6b: $v_c' = v_c \sqrt{1 + \frac{N}{A_c v_c}}$).
    - Clause 3.12.5.3: Minimum and Maximum Longitudinal Reinforcement ($0.40\% \le A_{stot} \le 6.00\%$).
    - Clause 3.12.7.1 & 3.12.7.2: Containment Links & Spacing ($\phi_{link} \ge \max(6, \phi_{bar}/4)$, link pitch $\le \min(12\phi_{bar}, b, h, 300\text{ mm})$).
- **Lineage and Context:**
  - Direct clean-room implementation and verification against the British Cement Association (BCA) / Reinforced Concrete Council (RCC) standard design spreadsheets authored by Joseph Fu / British Cement Association (`Column Design.xls` / `RCC11 Element Design.xls`).
  - Covers symmetrical rectangular reinforced concrete building columns subject to combined ultimate axial load $N$ and uniaxial bending moment $M$, evaluating equilibrium, neutral axis depth $x$, concrete compressive force $F_c$, steel strains and stresses ($f_{sc}, f_{st}$), required reinforcement $A_s$, and enhanced shear capacity under axial compression.

---

## Core Engineering Formulations

### 1. Cross-Section Geometry & Material Strengths
- **Section Dimensions:**
  - Column breadth: $b$ (mm).
  - Column depth in bending direction: $h$ (mm).
  - Gross cross-sectional area: $A_c = b \cdot h$ ($\text{mm}^2$).
- **Reinforcement Cover & Depths:**
  - Distance from compression face to compression steel centroid:
    $$d' = c_{nom} + \phi_{link} + \frac{\phi_{bar}}{2}$$
  - Effective depth to tension steel centroid:
    $$d = h - d'$$
  - Lever arm between steel layers:
    $$z_{steel} = h - 2 d'$$
- **Design Strengths & Strains (BS 8110-1:1997 Table 2.2):**
  - Concrete design compressive stress:
    $$f_{cd} = \frac{0.67 f_{cu}}{\gamma_{mc}} = \frac{0.67 f_{cu}}{1.50} = 0.4467 f_{cu}\text{ (N/mm}^2\text{)}$$
  - Steel design yield stress:
    $$f_{yd} = \frac{f_y}{\gamma_{ms}} = \frac{f_y}{1.05} = 0.9524 f_y\text{ (N/mm}^2\text{)}$$
  - Steel elastic modulus: $E_s = 200,000\text{ N/mm}^2$.
  - Steel yield strain: $\epsilon_y = \frac{f_{yd}}{E_s} \approx 0.00219$ (for $f_y = 460\text{ N/mm}^2$).
  - Ultimate concrete compressive strain: $\epsilon_{cu} = 0.0035$.

---

### 2. Cross-Section Equilibrium & Neutral Axis Iteration
- **Concrete Equivalent Stress Block (Clause 3.4.4.1):**
  - Stress block depth: $d_c = \min(h, 0.9 x)$, where $x$ is the neutral axis depth from the extreme compression fiber.
  - Concrete compressive force:
    $$F_c = f_{cd} \cdot b \cdot d_c = \frac{0.67 f_{cu}}{\gamma_{mc}} b d_c\text{ (N)}$$
  - Moment of concrete compressive force about section centerline ($h/2$):
    $$M_c = F_c \left( \frac{h}{2} - \frac{d_c}{2} \right)\text{ (N}\cdot\text{mm)}$$
- **Steel Strains & Stresses:**
  - Compression steel strain (at depth $d'$):
    $$\epsilon_{sc} = 0.0035 \frac{x - d'}{x}$$
  - Tension steel strain (at depth $d$):
    $$\epsilon_{st} = 0.0035 \frac{d - x}{x}$$
  - Steel stresses (bilinear elastic-perfectly plastic):
    $$f_{sc} = \max\left( -f_{yd}, \min(f_{yd}, E_s \epsilon_{sc}) \right)$$
    $$f_{st} = \max\left( -f_{yd}, \min(f_{yd}, E_s \epsilon_{st}) \right)$$
- **Equilibrium Equations for Symmetrical Reinforcement ($A_{sc} = A_{st} = A_s$ per face):**
  - From axial force equilibrium ($N = F_c + f_{sc} A_s - f_{st} A_s$):
    $$A_{s(N)} = \frac{N - F_c}{f_{sc} - f_{st}}$$
  - From moment equilibrium about mid-depth $h/2$ ($M = M_c + A_s (h/2 - d') (f_{sc} + f_{st})$):
    $$A_{s(M)} = \frac{M - M_c}{\left(\frac{h}{2} - d'\right) (f_{sc} + f_{st})}$$
- **Root-Finding Iteration:**
  - Find the unique neutral axis depth $x$ such that:
    $$A_{s(N)}(x) - A_{s(M)}(x) = 0$$
  - Once solved, $A_s = A_{s(M)}(x)$, and total longitudinal steel area $A_{stot} = 2 A_s$.

---

### 3. Detailing Checks & Code Provisions
- **Reinforcement Area Limits (BS 8110-1:1997 Clause 3.12.5.3):**
  - Minimum steel: $A_{s,min} = 0.004 \cdot A_c$ ($0.40\%$).
  - Maximum steel: $A_{s,max} = 0.060 \cdot A_c$ ($6.00\%$ for vertically cast columns).
- **Longitudinal Bar Spacing (Clause 3.12.7.2):**
  - Minimum clear distance between bars: $s_{clear} \ge \max(25\text{ mm}, \phi_{bar})$.
  - Maximum distance between laterally restrained bars: $s_{clear} \le 300\text{ mm}$.
- **Containment Links & Ties (Clause 3.12.7.1 & 3.12.7.2):**
  - Minimum link diameter: $\phi_{link} \ge \max(6\text{ mm}, \phi_{bar}/4)$.
  - Maximum link pitch / spacing: $s_{link,max} = \min(12\phi_{bar}, b, h, 300\text{ mm})$.

---

### 4. Shear Resistance with Axial Compression Enhancement
- **Design Shear Stress:**
  $$v = \frac{V \times 10^3}{b \cdot d}\text{ (N/mm}^2\text{)}$$
- **Basic Concrete Shear Resistance $v_c$ (Table 3.8):**
  $$v_c = \frac{0.79}{\gamma_{mv}} \left( \frac{100 A_{s,prov}}{b \cdot d} \right)^{1/3} \left( \frac{400}{d} \right)^{1/4} \left( \frac{f_{cu}}{25} \right)^{1/3}$$
  where $\gamma_{mv} = 1.25$, $\frac{100 A_s}{bd} \le 3.0$, and $f_{cu} \le 40\text{ N/mm}^2$.
- **Enhanced Shear Resistance $v_c'$ under Axial Compression (Formula 6b):**
  $$v_c' = v_c \sqrt{1 + \frac{N \times 10^3}{A_c \cdot v_c}}$$
- **Shear Capacity without Shear Links:**
  $$V_{c,max} = \frac{v_c' \cdot b \cdot d}{1000}\text{ (kN)}$$
  If $V \le V_{c,max}$, shear links are not required for shear strength; nominal containment links are provided.

---

## Benchmark Parity & Verification Table

| Benchmark / Check | Workbook Source / Basis | Target Value | Linkoteq Engine | Relative Difference | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Gross Area $A_c$** | D&D External Column ($300 \times 300$) | $90,000.0\text{ mm}^2$ | $90,000.0\text{ mm}^2$ | $0.00\%$ | **PASS** |
| **$d'$ to Rebar** | Cover 30 + Link 8 + Bar 32/2 | $54.0\text{ mm}$ | $54.0\text{ mm}$ | $0.00\%$ | **PASS** |
| **Effective Depth $d$** | $h - d'$ | $246.0\text{ mm}$ | $246.0\text{ mm}$ | $0.00\%$ | **PASS** |
| **Concrete Stress $f_{cd}$** | $0.67 f_{cu} / 1.5$ | $17.867\text{ MPa}$ | $17.867\text{ MPa}$ | $< 0.001\%$ | **PASS** |
| **Steel Stress $f_{yd}$** | $f_y / 1.05 = 460 / 1.05$ | $438.095\text{ MPa}$ | $438.095\text{ MPa}$ | $< 0.001\%$ | **PASS** |
| **Neutral Axis $x$** | Workbook binary iteration | $225.82\text{ mm}$ | $225.80\text{ mm}$ | $0.007\%$ | **PASS** |
| **Stress Block $d_c$** | $0.9x$ | $203.24\text{ mm}$ | $203.22\text{ mm}$ | $0.007\%$ | **PASS** |
| **Concrete Force $F_c$** | $f_{cd} b d_c$ | $1089.36\text{ kN}$ | $1089.28\text{ kN}$ | $0.007\%$ | **PASS** |
| **Steel Strain $\epsilon_{sc}$** | $0.0035 (x - d')/x$ | $0.002663$ | $0.002663$ | $< 0.01\%$ | **PASS** |
| **Steel Strain $\epsilon_{st}$** | $0.0035 (d - x)/x$ | $0.000313$ | $0.000313$ | $< 0.01\%$ | **PASS** |
| **Steel Stress $f_{sc}$** | Yielded in compression | $438.10\text{ MPa}$ | $438.10\text{ MPa}$ | $0.00\%$ | **PASS** |
| **Steel Stress $f_{st}$** | Elastic in tension ($E_s \epsilon_{st}$) | $62.65\text{ MPa}$ | $62.61\text{ MPa}$ | $0.06\%$ | **PASS** |
| **Required Steel $A_{s,req}$** | Per face | $1503.92\text{ mm}^2$ | $1503.97\text{ mm}^2$ | $0.003\%$ | **PASS** |
| **Total Steel $A_{stot,req}$** | $2 \times A_s$ | $3007.84\text{ mm}^2$ | $3007.93\text{ mm}^2$ | $0.003\%$ | **PASS** |
| **Provided Steel $A_{stot,prov}$** | $4 \times \varnothing 32\text{ mm}$ | $3217.41\text{ mm}^2$ | $3216.99\text{ mm}^2$ | $0.013\%$ | **PASS** |
| **Steel Percentage $\rho$** | $A_{stot} / A_c$ | $3.57\%$ | $3.57\%$ | $0.00\%$ | **PASS** |
| **Base Shear $v_c$** | Table 3.8 | $1.082\text{ MPa}$ | $1.082\text{ MPa}$ | $0.00\%$ | **PASS** |
| **Enhanced Shear $v_c'$** | Formula 6b | $4.589\text{ MPa}$ | $4.589\text{ MPa}$ | $0.00\%$ | **PASS** |
| **Shear Capacity $V_{c,max}$** | $v_c' b d$ | $338.69\text{ kN}$ | $338.69\text{ kN}$ | $0.00\%$ | **PASS** |

---

## Assumptions and Limitations
1. **Design Assumptions:**
   - Symmetrical longitudinal reinforcement with identical steel bars placed along opposite faces.
   - Plane sections remain plane before and after bending (linear strain compatibility).
   - Concrete tensile strength is ignored in flexural calculation.
   - Equivalent rectangular stress block of depth $d_c = \min(h, 0.9x)$ and uniform compressive stress $0.67 f_{cu} / \gamma_{mc}$.
   - Nominal link containment prevents buckling of longitudinal bars prior to concrete crushing.
2. **Limitations & Exclusions:**
   - Slenderness additional moments ($M_{add} = N \cdot a_{u}$) for slender columns ($l_e / h > 15$) per Clause 3.8.3 must be evaluated separately.
   - Biaxial bending requires magnification of uniaxial moments to an equivalent single-axis moment per Clause 3.8.4.5.
   - Development Preview: Stamped engineering calculations by a registered Chartered Engineer (CEng) or Professional Engineer (P.Eng.) are required prior to construction.
