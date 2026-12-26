# Spread Footing Design Template — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/spread-footing-design-template` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/Foundation Template.xlsx`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA-A23.3-94` / `CSA A23.3-04` / `CSA A23.3:19` (Design of Concrete Structures):
    - Clause 15: Footings (Pressure distribution, critical moment sections, one-way shear, two-way punching shear, reinforcement transfer).
    - Clause 13.4.4: Two-Way Punching Shear Resistance for Slabs and Footings:
      $$v_c = \min\left( \left(1 + \frac{2}{\beta_c}\right) 0.2 \phi_c \sqrt{f'_c}, \left(\frac{\alpha_s d}{b_0} + 0.2\right) \phi_c \sqrt{f'_c}, 0.4 \phi_c \sqrt{f'_c} \right)$$
    - Clause 13.4.5: Shear and Moment Transfer at Column-Footing Connections (Polar moment $J_c$ and fraction of unbalanced moment transferred by shear $\gamma_v$).
    - Clause 11.3: One-Way Beam Shear Resistance ($V_c$ with size effect factor for $d \ge 300\text{ mm}$).
    - Clause 12.2 & 12.3: Development Length and Hooking Provisions for Tension and Compression Reinforcement.
  - `NBCC` (National Building Code of Canada) Part 4:
    - Load Case 1 (Gravity ULS): $1.25\text{DL} + 1.5\text{LL}$.
    - Load Case 2 (Seismic ULS): $1.0\text{DL} + 1.0\text{E}$.
    - Load Case 3 (Seismic ULS with Live Load): $1.0\text{DL} + 0.5\text{LL} + 1.0\text{E}$.
    - Soil allowable bearing capacity checks and minimum factor of safety against overturning ($\text{FOS} \ge 2.0$).
- **Lineage and Context:**
  - Direct reproduction and numerical verification against the Linkoteq Spread Footing Design Template spreadsheet (`Foundation Template.xlsx`) containing project design sheets for the *Federal Judicial Court/02111* (Sheet 2) and *Spread Footing Benchmark 1* (Sheet 1).
  - Handles isolated rectangular reinforced concrete spread footings supporting concentric or eccentric rectangular concrete column piers under axial compression and biaxial overturning moments.

---

## Core Engineering Formulations

### 1. Geometric & Material Properties
- **Footing Dimensions:**
  - Plan length along x-axis: $f$ (m).
  - Plan width along y-axis: $e$ (m).
  - Footing slab thickness: $c = h_f$ (m).
  - Pier dimensions: $g$ (x-axis, m) and $h$ (y-axis, m).
  - Column centerline offsets along x-axis: left distance $i$ (m), right distance $j$ (m), satisfying $i + j = f$.
- **Section Properties:**
  - Gross plan area: $A_f = e \cdot f$ ($\text{m}^2$).
  - Second moments of area about central axes:
    $$I_x = \frac{e \cdot f^3}{12}\text{ (m}^4\text{)}, \quad I_y = \frac{f \cdot e^3}{12}\text{ (m}^4\text{)}$$
  - Overburden soil pressure at footing base:
    $$q_{over} = (a + b) \gamma_{soil} + c \cdot \gamma_c\text{ (kPa)}$$
  - Effective flexural depth:
    $$d = c \cdot 1000 - c_{cover} - d_b\text{ (mm)}$$

---

### 2. Factored Soil Bearing Pressures & Stability
- **Load Case 1 (1.25 DL + 1.5 LL):**
  - Factored net bearing pressure:
    $$q_{net,LC1} = \frac{1.25 P_{DL} + 1.5 P_{LL}}{A_f}\text{ (kPa)}$$
  - Factored gross edge pressure including overburden:
    $$q_{edge,LC1} = q_{net,LC1} + 1.25 q_{over}\text{ (kPa)}$$
  - Allowable bearing limit under factored load combination:
    $$q_{allow,factored} = q_{allow} \left( \frac{P_{DL}}{P_{DL} + P_{LL}} \cdot 1.25 + \frac{P_{LL}}{P_{DL} + P_{LL}} \cdot 1.5 \right)$$
- **Load Case 2 (1.0 DL + 1.0 E) & Load Case 3 (1.0 DL + 0.5 LL + 1.0 E):**
  - Parallel axis theorem for pier eccentricity along x-axis ($e_x = f/2 - j$):
    $$I'_x = I_x + A_f \left( \frac{f}{2} - j \right)^2\text{ (m}^4\text{)}$$
  - Corner/edge bearing pressures:
    $$q_{edge1} = \frac{P}{A_f} + \frac{M_x \cdot j}{I'_x} + q_{over}\text{ (Right, Edge 1)}$$
    $$q_{edge2} = \frac{P}{A_f} - \frac{M_x \cdot i}{I'_x} + q_{over}\text{ (Left, Edge 2)}$$
    $$q_{edge3} = \frac{P}{A_f} + \frac{M_y \cdot (e/2)}{I_y} + q_{over}\text{ (Top, Edge 3)}$$
    $$q_{edge4} = \frac{P}{A_f} - \frac{M_y \cdot (e/2)}{I_y} + q_{over}\text{ (Bottom, Edge 4)}$$
  - Requirements: $0 \le q_{edge} \le q_{allow}$ (No tension and no bearing exceedance).
- **Overturning Factors of Safety (FOS $\ge 2.0$):**
  - Edge 1 (for $M_x > 0$): $\text{FOS}_1 = \left| \frac{P_{DL} j + q_{over} A_f (f/2)}{M_x} \right|$
  - Edge 2 (for $M_x < 0$): $\text{FOS}_2 = \left| \frac{P_{DL} i + q_{over} A_f (f/2)}{M_x} \right|$
  - Edge 3 (for $M_y > 0$): $\text{FOS}_3 = \left| \frac{P_{DL} (e/2) + q_{over} A_f (e/2)}{M_y} \right|$
  - Edge 4 (for $M_y < 0$): $\text{FOS}_4 = \left| \frac{P_{DL} (e/2) + q_{over} A_f (e/2)}{M_y} \right|$

---

### 3. Shear Verification
- **One-Way (Beam) Shear (Clause 11.3):**
  - Critical sections are located at distance $d$ from the pier faces.
  - Transverse cantilever shear:
    $$V_{f,x} = \left( \frac{e - h}{2} - d \right) f \cdot q_{net,LC1}\text{ (kN)}$$
  - Longitudinal right cantilever shear:
    $$V_{f,y,right} = \left( j - \frac{g}{2} - d \right) e \cdot q_{net,LC1}\text{ (kN)}$$
  - Concrete one-way shear resistance:
    $$V_c = \begin{cases} 0.2 \phi_c \sqrt{f'_c} b d & \text{for } d < 300\text{ mm} \\ \frac{156 b d \sqrt{f'_c}}{1000 + d} & \text{for } d \ge 300\text{ mm} \end{cases}$$
- **Two-Way Punching Shear (Clause 13.4.4):**
  - Critical perimeter $b_0$ located at $d/2$ from pier faces:
    $$b_0 = 2(g + d) + 2(h + d)\text{ (mm)}$$
  - Factored punching shear demand under LC1:
    $$V_f = \left[ A_f - (g + d)(h + d) \right] q_{net,LC1}\text{ (kN)}$$
  - Concrete punching resistance:
    $$V_r = v_c \cdot b_0 \cdot d\text{ (kN)}$$
- **Combined Punching Shear and Moment Transfer (Clause 13.4.5):**
  - Fraction of moment transferred by shear:
    $$\gamma_{vx} = 1 - \frac{1}{1 + \frac{2}{3}\sqrt{\frac{g+d}{h+d}}}, \quad \gamma_{vy} = 1 - \frac{1}{1 + \frac{2}{3}\sqrt{\frac{h+d}{g+d}}}$$
  - Polar moment of inertia $J_x, J_y$:
    $$J_x = \frac{(g+d) d^3}{6} + \frac{(g+d)^3 d}{6} + 2 (h+d) d \left( \frac{g+d}{2} \right)^2$$
    $$J_y = \frac{(h+d) d^3}{6} + \frac{(h+d)^3 d}{6} + 2 (g+d) d \left( \frac{h+d}{2} \right)^2$$
  - Maximum combined shear stress:
    $$v_{max} = \frac{P}{b_0 d} + \frac{\gamma_{vx} |M_x| (b_1/2)}{J_x} + \frac{\gamma_{vy} |M_y| (b_2/2)}{J_y}$$
    $$V_{f,comb} = v_{max} b_0 d \le V_r$$

---

### 4. Flexural Design & Reinforcement Detailing
- **Critical Moments at Pier Faces:**
  - Evaluated at pier faces across LC1, LC2, and LC3.
- **Minimum Reinforcement ($A_{s,min}$):**
  $$A_{s,min,x} = 0.002 (c \cdot 1000)(e \cdot 1000)\text{ (mm}^2\text{)}$$
  $$A_{s,min,y} = 0.002 (c \cdot 1000)(f \cdot 1000)\text{ (mm}^2\text{)}$$
- **Required Flexural Reinforcement ($A_{s,req}$):**
  $$A_{s,req} = \frac{M_f \cdot 10^6}{\phi_s f_y \cdot 0.9 d}\text{ (mm}^2\text{)}$$
  Design steel $A_s = \max(A_{s,req}, A_{s,min})$.
- **Bar Spacing Limits:**
  $$s = \left\lfloor \frac{\text{width}\cdot 1000 - 2 c_{cover}}{n} \right\rfloor\text{ (mm)}$$
  $$s_{min} = \max(1.4 d_b, 1.4 a_{max}, 30\text{ mm}) \le s \le s_{max} = 500\text{ mm}$$
- **Development Length (Clauses 12.2 & 12.3):**
  - Tension development length:
    $$l_d = \max\left( \left\lceil 0.45 d_b \frac{f_y}{\sqrt{f'_c}} \cdot (\text{factor}) \right\rceil, 300\text{ mm} \right)$$
    where factor = $0.8$ for $d_b \le 20\text{ mm}$, else $1.0$.
  - Available lengths right, left, and top/bottom compared against $l_d$.

---

## Verification Evidence (Node v22.23.5)

### Benchmark 2: Federal Judicial Court/02111 (Sheet 2)
- Dimensions: $a = 0.3\text{ m}, b = 0.5\text{ m}, c = 0.6\text{ m}, e = 4.0\text{ m}, f = 6.0\text{ m}, g = 1.0\text{ m}, h = 0.75\text{ m}, i = 2.0\text{ m}, j = 4.0\text{ m}$.
- Loading: $P_{DL} = 1000\text{ kN}, P_{LL} = 200\text{ kN}, M_x = -500\text{ kNm}, M_y = 100\text{ kNm}$.
- Results:
  - $A_f = 24.00\text{ m}^2, d = 535.5\text{ mm}, I_x = 72.0\text{ m}^4, I_y = 32.0\text{ m}^4, q_{over} = 30.4\text{ kPa}$.
  - LC1 Net Pressure: $q_{net} = 64.5833\text{ kPa}$, Gross Edge $= 102.5833\text{ kPa} \le 192.5\text{ kPa}$ (**PASS**).
  - LC2 Edge Pressures: Edge 1 $= 51.2333\text{ kPa}$, Edge 2 $= 82.4833\text{ kPa}$, Edge 3 $= 78.3167\text{ kPa}$, Edge 4 $= 65.8167\text{ kPa}$ (**PASS**).
  - LC3 Edge Pressures: Edge 1 $= 55.40\text{ kPa}$, Edge 2 $= 86.65\text{ kPa}$, Edge 3 $= 82.4833\text{ kPa}$, Edge 4 $= 69.9833\text{ kPa}$ (**PASS**).
  - Overturning FOS: LC2 Edge 2 $= 8.3776 \ge 2.0$, Edge 3 $= 34.592 \ge 2.0$; LC3 Edge 2 $= 8.7776$, Edge 3 $= 36.592$ (**PASS**).
  - One-Way Shear: $V_{f,x} = 422.181\text{ kN} \le V_{c,x} = 1787.912\text{ kN}$; $V_{f,y,right} = 765.829\text{ kN} \le V_{c,y} = 1191.941\text{ kN}$; $V_{f,y,left} = 249.163\text{ kN}$ (**PASS**).
  - Punching Shear: $b_0 = 5642.0\text{ mm}, v_c = 1.31453\text{ MPa}, V_r = 3971.590\text{ kN}, V_f = 1422.520\text{ kN} \le V_r$ (**PASS**).
  - Moment Transfer: $J_x = 1.173938\text{ m}^4, J_y = 0.901891\text{ m}^4, \gamma_{vx} = 0.421502, \gamma_{vy} = 0.378874$; LC2 $V_{f,comb} = 1498.004\text{ kN} \le V_r$; LC3 $V_{f,comb} = 1598.004\text{ kN} \le V_r$ (**PASS**).
  - Flexure X: $M_x = 1582.292\text{ kNm}, A_{s,min} = 4800\text{ mm}^2, A_{s,req} = 9656.186\text{ mm}^2 \to 33\text{ No. } 20\text{ bars @ } 118\text{ mm c/c}$ (**PASS**).
  - Flexure Y: $M_y = 511.621\text{ kNm}, A_{s,min} = 7200\text{ mm}^2, A_{s,req} = 3122.249\text{ mm}^2 \to 24\text{ No. } 20\text{ bars @ } 246\text{ mm c/c}$ (governed by $A_{s,min}$) (**PASS**).
  - Development Length: $l_d = 520\text{ mm} \le \text{available } 3455\text{ mm} \to$ No hooks required (**PASS**).
