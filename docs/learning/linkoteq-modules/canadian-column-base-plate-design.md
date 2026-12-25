# Canadian Column Base Plate Design — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/canadian-column-base-plate-design` (`Linko-teq/Linkoteq_Excels`: `From Joseph/CANADIAN BASEPLATE DESIGN.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01` (Limit States Design of Steel Structures):
    - Clause 10.8: Concrete Bearing Resistance.
    - Clause 13.1 & 13.4: Member and Connection Flexural Resistance ($M_r = \phi F_y Z$).
    - Table 6-7: Structural steel material grades (300W, 350W) and yield strength reduction thresholds for plate thickness $t_p > 65\text{ mm}$.
  - `CSA A23.3-94` & `CSA A23.3:19` (Design of Concrete Structures):
    - Clause 10.8: Factored Bearing Resistance on Concrete ($b_r = 0.85 \phi_c f'_c k$).
    - Clause 13.4.4: Factored Two-Way Concrete Shear Resistance ($v_c = \min(v_{c1}, v_{c2}, v_{c3})$).
    - Clause 13.4.5: Shear and Moment Transfer in Two-Way Member Connections ($\gamma_v$ eccentric shear).
    - Clause 15.4.2(c): Critical section definition for base plates resting directly on footings and slabs.
- **Lineage and Context:**
  - Direct clean-room implementation of the Canadian structural design workbook authored by Halcrow Yolles / Joseph Fu (`CANADIAN BASEPLATE DESIGN.xls`).
  - Implements the complete dual-option engineering workflow:
    1. **Option 1: Base Plate on Concrete Cap (Yolles Typical Detail CF3)** — focuses on bearing confinement, three-way yield-line flexural theories, and deflection control.
    2. **Option 2: Base Plate on Concrete Footing or Slab** — integrates bearing confinement, yield-line flexural theories, and comprehensive two-way punching shear under combined axial load and transferred moment.

---

## Core Engineering Formulations

### 1. Concrete Bearing Confinement & Effective Bearing Area
- **Small Eccentricity Assumption ($e \le D/6$):**
  - Factored eccentricity: $e = (M_f / C_f) \times 1000\text{ mm}$.
  - Under small eccentricity ($e \le D/6$), bearing pressure is compressive across the entire contact width.
  - Effective bearing area: $A_{e1} = 2 (D/2 - e) B = (D - 2e) B$.
  - Applied bearing stress: $\sigma = \frac{C_f \times 1000}{A_{e1}}\text{ (MPa)}$.
- **Supporting Area ($A_2$) & Confinement Factor ($k$):**
  - Concrete failure path spreads at a 1:2 slope ($45^\circ$) outward from the base plate edges until exiting the cap/footing boundaries or reaching member depth.
  - Depth to boundary: $d_{EW} = (B_{support} - B) / 4$, $d_{NS} = (D_{support} - D) / 4$.
  - Critical failure depth: $d_{crit} = \min(d_{EW}, d_{NS}, h_{support})$.
  - Supporting area: $A_2 = (B + 4 d_{crit}) (D + 4 d_{crit})$, bounded by $B_{support} \times D_{support}$.
  - Confinement factor: $1.0 \le k = \sqrt{A_2 / A_1} \le 2.0$.
  - Factored bearing resistance: $b_r = 0.85 \phi_c f'_c k$ (with $\phi_c = 0.60$ for CSA A23.3-94, or $0.65$ for CSA A23.3:19).
  - Utilization ratio: $U_b = \sigma / b_r \le 1.0$.

### 2. Flexural Plate Thickness ($t_p$) Formulations
- **Effective Column Dimensions & Overhangs:**
  - For I-shapes (W, WWF): $d_{eff} = 0.95 d$, $b_{eff} = 0.80 b$.
  - For HSS shapes: $d_{eff} = d - 3t$, $b_{eff} = b - 3t$.
  - Cantilever overhangs: $m = (D - d_{eff}) / 2$, $n = (B - b_{eff}) / 2$.
- **Criteria Evaluated:**
  1. **Classical Cantilever:** $t_{cant} = \max(m, n) \sqrt{\frac{2 \sigma}{\phi F_y}}$, where $\phi = 0.90$.
  2. **Fling (1970) Yield-Line Solution:**
     $$\alpha = \frac{2d}{b}, \quad \lambda = \sqrt{0.75 + \frac{1}{4\alpha^2}} - \frac{1}{2\alpha}$$
     $$t_{fling} = 0.43 b \lambda \sqrt{\frac{\sigma}{\phi F_y (1 - \lambda^2)}}$$
  3. **Thornton (1990) Equivalent Cantilever:**
     $$n' = \frac{\sqrt{d b}}{4}, \quad c = \max(m, n, 1.0 n')$$
     $$t_{thornton} = c \sqrt{\frac{2 \sigma}{\phi F_y}}$$
  4. **Box Section 2-Way Bending (HSS only):**
     $$M_f = C_a \sigma L_a^2 \implies t_{box} = \sqrt{\frac{4 C_a \sigma L_a^2}{\phi F_y}}$$
     where $C_a$ is interpolated from the Navier/Timoshenko aspect ratio table for $L_a / L_b$.
  5. **Deflection Recommendation:** $t_{defl} = \max(m, n) / 5.0$.
- **Governing Required Thickness:** $t_{p,req} = \max(t_{cant}, t_{fling}, t_{thornton}, t_{box}, t_{defl})$.
- **Preferred Plate Increment:** Selected from CISC Table 6-7 standard plate thicknesses (10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100 mm).
- **Yield Strength Reduction ($t_p > 65\text{ mm}$):** Per CSA S16-01 Table 6-7, Grade 300W yield strength reduces from 300 to 280 MPa, and Grade 350W reduces from 350 to 320 MPa.

### 3. Two-Way Punching Shear (Footing / Slab Option)
- **Effective Column Size at Interface (Clause 15.4.2c):**
  - $e_{col} = b + (B - b)/2$, $f_{col} = d + (D - d)/2$.
- **Critical Shear Section:**
  - $d_c = h_{ftg} - cover$.
  - Critical perimeter dimensions: $E = e_{col} + d_c$, $F = f_{col} + d_c$, $b_o = 2(E + F)$.
- **Shear Resistance ($v_c$) per Clause 13.4.4:**
  $$v_c = \min\left( \left(1 + \frac{2}{\beta_c}\right) 0.2 \lambda \phi_c \sqrt{f'_c}, \; \left(\frac{\alpha_s d_c}{b_o} + 0.2\right) \lambda \phi_c \sqrt{f'_c}, \; 0.4 \lambda \phi_c \sqrt{f'_c} \right)$$
- **Combined Applied Shear Stress ($v$):**
  - Direct shear: $v_{Cf} = \frac{C_f \times 1000}{b_o d_c}$.
  - Eccentric moment shear fraction: $\gamma_v = 1 - \frac{1}{1 + \frac{2}{3} \sqrt{E/F}}$.
  - Critical section moment of inertia: $I_{xx} = \frac{F d_c^3}{6} + \frac{d_c F^3}{6} + 2 (E d_c) (F/2)^2$.
  - Moment shear: $v_{Mf} = \frac{\gamma_v (M_f \times 10^6) (F/2)}{I_{xx}}$.
  - Total applied shear: $v = v_{Cf} + v_{Mf} \le v_c$.

---

## Analytical Benchmark Parity

### Benchmark 1: Base Plate on Concrete Cap (Sheet "On Cap - CF3")
- **Inputs:** W310x129 column ($d = 318\text{ mm}, b = 308\text{ mm}, t = 20.6\text{ mm}, w = 13.1\text{ mm}$), $C_f = 3000\text{ kN}, M_f = 200\text{ kN-m}$, Grade 300W steel, $f'_c = 30\text{ MPa}$, Cap $800 \times 800 \times 600\text{ mm}$, Base plate $400 \times 400\text{ mm}$.

| Parameter / Check | Workbook Value | Engine Result | Tolerance / Verdict |
| :--- | :--- | :--- | :--- |
| **Eccentricity $e$** | $66.67\text{ mm}$ | $66.67\text{ mm}$ | **PASS (Exact)** |
| **Effective Area $A_{e1}$** | $106,666.7\text{ mm}^2$ | $106,666.7\text{ mm}^2$ | **PASS (Exact)** |
| **Supporting Area $A_2$** | $640,000\text{ mm}^2$ | $640,000\text{ mm}^2$ | **PASS (Exact)** |
| **Confinement Factor $k$** | $2.000$ | $2.000$ | **PASS (Exact)** |
| **Bearing Resistance $b_r$** | $30.60\text{ MPa}$ | $30.60\text{ MPa}$ | **PASS (Exact)** |
| **Applied Stress $\sigma$** | $28.125\text{ MPa}$ | $28.125\text{ MPa}$ | **PASS (Exact)** |
| **Bearing Utilization $U_b$** | $0.919$ | $0.919$ | **PASS (Exact)** |
| **Cantilever $t_{cant}$** | $35.05\text{ mm}$ | $35.05\text{ mm}$ | **PASS (Exact)** |
| **Fling (1970) $t_{fling}$** | $37.26\text{ mm}$ | $37.26\text{ mm}$ | **PASS (Exact)** |
| **Thornton (1990) $t_{thornton}$** | $35.71\text{ mm}$ | $35.71\text{ mm}$ | **PASS (Exact)** |
| **Deflection $t_{defl}$** | $15.36\text{ mm}$ | $15.36\text{ mm}$ | **PASS (Exact)** |
| **Governing Required $t_p$** | $37.26\text{ mm}$ | $37.26\text{ mm}$ | **PASS (Exact)** |
| **Proposed Plate Size** | $400 \times 400 \times 40\text{ mm}$ | $400 \times 400 \times 40\text{ mm}$ | **PASS (Exact)** |

### Benchmark 2: Base Plate on Footing / Slab (Sheet "On Footing or Slab")
- **Inputs:** WWF350x212 column ($d = 350\text{ mm}, b = 350\text{ mm}, t = 30.0\text{ mm}, w = 20.0\text{ mm}$), $C_f = 3500\text{ kN}, M_f = 175\text{ kN-m}$, Grade 350W steel, $f'_c = 30\text{ MPa}$, Footing $2000 \times 2000 \times 800\text{ mm}$, Cover $100\text{ mm}$, Base plate $450 \times 450\text{ mm}$.

| Parameter / Check | Workbook Value | Engine Result | Tolerance / Verdict |
| :--- | :--- | :--- | :--- |
| **Eccentricity $e$** | $50.00\text{ mm}$ | $50.00\text{ mm}$ | **PASS (Exact)** |
| **Effective Area $A_{e1}$** | $157,500.0\text{ mm}^2$ | $157,500.0\text{ mm}^2$ | **PASS (Exact)** |
| **Bearing Stress $\sigma$** | $22.222\text{ MPa}$ | $22.222\text{ MPa}$ | **PASS (Exact)** |
| **Bearing Utilization $U_b$** | $0.726$ | $0.726$ | **PASS (Exact)** |
| **Governing Required $t_p$** | $34.32\text{ mm}$ | $34.32\text{ mm}$ | **PASS (Exact)** |
| **Proposed Plate Size** | $450 \times 450 \times 35\text{ mm}$ | $450 \times 450 \times 35\text{ mm}$ | **PASS (Exact)** |
| **Punching Perimeter $b_o$** | $4400.0\text{ mm}$ | $4400.0\text{ mm}$ | **PASS (Exact)** |
| **Shear Resistance $v_c$** | $1.315\text{ MPa}$ | $1.315\text{ MPa}$ | **PASS (Exact)** |
| **Applied Axial Shear $v_{Cf}$** | $1.136\text{ MPa}$ | $1.136\text{ MPa}$ | **PASS (Exact)** |
| **Applied Moment Shear $v_{Mf}$** | $0.056\text{ MPa}$ | $0.056\text{ MPa}$ | **PASS (Exact)** |
| **Total Shear Stress $v$** | $1.193\text{ MPa}$ | $1.193\text{ MPa}$ | **PASS (Exact)** |
| **Punching Utilization $U_p$** | $0.907$ | $0.907$ | **PASS (Exact)** |

---

## Limitations and Assumptions
1. **Governing Codes:** CAN/CSA S16-01 and CSA A23.3-94 (with alignment to CSA S16:19 and CSA A23.3:19).
2. **Small Eccentricity Scope:** The closed-form analytical equations are valid for $e \le D/6$. When $e > D/6$, anchor bolt tensile forces develop, requiring elastic triangular/cracked or plastic strain compatibility methods.
3. **Punching Perimeter Contained:** Two-way shear checks are valid when the critical perimeter $b_o$ is fully contained within the plan footprint of the footing.
4. **Engineering Classification:** Classified as **`BETA`** (`Development Preview`). Professional engineering review and stamped design required prior to construction.
