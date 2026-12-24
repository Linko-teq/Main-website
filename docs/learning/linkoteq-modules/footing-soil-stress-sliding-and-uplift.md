# Footing Soil Stress, Sliding and Uplift — ACI 318, CSA A23.3 & CFEM

Related workbook: `/learning/workbooks/footing-soil-stress-sliding-and-uplift` (`Linko-teq/Linkoteq_Excels`: `Footing Soil Stress, Sliding and Uplift`).

---

## Engineering Scope and Code Edition

- **Governing Standards:**
  - `ACI 318-19: Building Code Requirements for Structural Concrete`:
    - Chapter 13: Foundations (Spread Footings and Pedestals).
    - Chapter 22: Sectional Strength (One-way shear §22.5, Two-way punching shear §22.6, Flexure §22.2).
    - Chapter 24: Serviceability Requirements and Shrinkage/Temperature Reinforcement (§24.4).
  - `CSA A23.3:19: Design of Concrete Structures`:
    - Clause 13: Two-Way Slabs and Footings (Two-way punching shear resistance Cl. 13.3.4).
    - Clause 15: Footings (One-way shear and cantilever flexure Cl. 15.4, 15.5).
    - Clause 10 & Clause 7.8: Factored flexural equilibrium and minimum reinforcement ($A_{s,\min} = 0.002 b t_f$).
  - `Canadian Foundation Engineering Manual (CFEM 4th Edition)` & `IBC 2021/2024 / ASCE 7-16/7-22`:
    - Limit states and Allowable Stress Design (ASD) geotechnical foundation stability.
    - Factor of safety against base sliding: $FS_{\text{slide}} = R_{\text{slide}} / H_{\text{applied}} \ge 1.50$.
    - Factor of safety against overturning: $FS_{\text{ot}} = M_{\text{res}} / M_{\text{ot}} \ge 1.50$.
    - Factor of safety against net tensile uplift: $FS_{\text{uplift}} = W_{\text{ballast}} / |P_{\text{tens}}| \ge 1.50$.
    - Biaxial kern eccentricity limit ($e_x \le L/6$, $e_y \le B/6$) and partial contact tension detachment with zero soil tension cutoff.

- **Primary Structural Objective:**
  Structural and geotechnical engineers designing shallow spread footings supporting building columns, equipment pedestals, shear walls, or transmission towers must simultaneously verify global stability against sliding, overturning, and uplift, enforce bearing capacity limits, and satisfy reinforced concrete strength demands. This module evaluates:
  1. **Footing, Pier & Soil Overburden Ballast:** Computes concrete slab self-weight $W_{\text{ftg}}$, pedestal self-weight $W_{\text{pier}}$, soil overburden weight $W_{\text{soil}}$, and uniform surface surcharge $W_{\text{surch}}$.
  2. **Net Vertical Reaction & Tension Uplift:** Identifies whether the foundation is in net compression or net tension (uplift), evaluating stabilizing dead ballast with $FS_{\text{uplift}} \ge 1.50$.
  3. **Biaxial Moments & Kern Eccentricities:** Transposes applied shears and moments to the footing base, calculating eccentricities $e_x = |M_{y,\text{base}}| / R_v$ and $e_y = |M_{x,\text{base}}| / R_v$.
  4. **Soil Bearing Distribution & Partial Contact:** Checks middle-third kern limits ($e_x \le L/6, e_y \le B/6$). For resultant outside the kern, enforces compression-only soil equilibrium with effective contact length $L' = 3(L/2 - e)$ and peak triangular bearing pressure $q_{\max} = 2 R_v / (3 B (L/2 - e))$.
  5. **Base Sliding Resistance:** Evaluates frictional interface resistance $F_{\text{fric}} = \mu \cdot R_v$, base adhesion $c_a \cdot A_{\text{eff}}$, and optional Rankine passive soil wedge resistance $P_p$, enforcing $FS_{\text{slide}} \ge 1.50$.
  6. **Overturning Stability:** Evaluates toe restoring moment $M_{\text{res}} = R_v \cdot (L/2)$ versus base overturning moment $M_{\text{ot}}$, enforcing $FS_{\text{ot}} \ge 1.50$.
  7. **Structural Concrete Verification:** Evaluates critical one-way beam shear at distance $d$ from pier face, two-way punching shear on perimeter $b_0$ at $d/2$, and cantilever flexural moment at pier face versus factored capacities ($\phi V_c, \phi V_{c,\text{punch}}, \phi M_n$).

---

## Analytical Formulations

### 1. Geometry, Overburden, and Stabilizing Dead Ballast
- Footing plan area: $A = L \cdot B$ ($\text{m}^2$)
- Pier plan area: $A_p = c_x \cdot c_y$ ($\text{m}^2$)
- Soil overburden depth: $h_{\text{soil}} = \max(0, D_f - H)$ ($\text{m}$)
- Total pier height: $h_{\text{pier}} = h_{\text{soil}} + h_{p,\text{ext}}$ ($\text{m}$)
- Lever arm from pier top to footing base: $z_{\text{arm}} = h_{\text{pier}} + H$ ($\text{m}$)
- Footing self-weight: $W_{\text{ftg}} = A \cdot H \cdot \gamma_c$ ($\text{kN}$)
- Pier self-weight: $W_{\text{pier}} = A_p \cdot h_{\text{pier}} \cdot \gamma_c$ ($\text{kN}$)
- Soil overburden weight: $W_{\text{soil}} = (A - A_p) \cdot h_{\text{soil}} \cdot \gamma_{\text{soil}}$ ($\text{kN}$)
- Surcharge load: $W_{\text{surch}} = (A - A_p) \cdot q_{\text{surch}}$ ($\text{kN}$)
- Service dead ballast: $W_{\text{dead,serv}} = W_{\text{ftg}} + W_{\text{pier}} + W_{\text{soil}} + W_{\text{surch}}$
- Net vertical service reaction: $R_{v,\text{serv}} = P_{\text{serv}} + W_{\text{dead,serv}}$

---

### 2. Base Moments, Eccentricity, and Soil Bearing Pressure

#### Transposed Base Moments
$$M_{x,\text{base}} = |M_{x,\text{applied}}| + |H_y| \cdot z_{\text{arm}}$$
$$M_{y,\text{base}} = |M_{y,\text{applied}}| + |H_x| \cdot z_{\text{arm}}$$

#### Eccentricities & Kern Limits
$$e_x = \frac{M_{y,\text{base}}}{R_v}, \quad e_y = \frac{M_{x,\text{base}}}{R_v}$$
$$\text{Kern boundaries: } e_{x,\text{kern}} = \frac{L}{6}, \quad e_{y,\text{kern}} = \frac{B}{6}$$

#### Case 1: Resultant Inside Kern ($e_x \le L/6$ and $e_y \le B/6$)
Full compression contact across the entire footing footprint:
$$q_{\max,\text{serv}} = \frac{R_{v,\text{serv}}}{A} \left(1 + \frac{6 e_x}{L} + \frac{6 e_y}{B}\right)$$
$$q_{\min,\text{serv}} = \frac{R_{v,\text{serv}}}{A} \left(1 - \frac{6 e_x}{L} - \frac{6 e_y}{B}\right) \ge 0$$

#### Case 2: Resultant Outside Kern ($e > L/6$)
Partial contact with soil tension detachment (soil cannot sustain tensile stress). For governing eccentricity along length $L$:
$$L' = 3 \left(\frac{L}{2} - e_x\right)$$
$$q_{\max,\text{serv}} = \frac{2 R_{v,\text{serv}}}{3 B \left(\frac{L}{2} - e_x\right)} = \frac{2 R_{v,\text{serv}}}{B \cdot L'}, \quad q_{\min,\text{serv}} = 0$$
$$\text{Effective contact area ratio: } \frac{A_{\text{eff}}}{A} = \frac{L'}{L} = 3 \left(0.5 - \frac{e_x}{L}\right)$$

---

### 3. Stability Factors of Safety

#### Base Sliding Stability
$$\text{Driving shear: } H_{\text{drive}} = \sqrt{H_x^2 + H_y^2}$$
$$\text{Interface friction: } F_{\text{fric}} = \mu \cdot \max(0, R_v)$$
$$\text{Base adhesion: } F_{\text{adh}} = c_a \cdot A_{\text{eff}}$$
$$\text{Allowable passive resistance: } P_{p,\text{allow}} = 0.5 \left(0.5 K_p \gamma_{\text{soil}} H^2 \cdot \min(L, B)\right)$$
$$FS_{\text{slide}} = \frac{F_{\text{fric}} + F_{\text{adh}} + P_{p,\text{allow}}}{H_{\text{drive}}} \ge 1.50$$

#### Overturning Stability
$$M_{\text{ot}} = \sqrt{M_{x,\text{base}}^2 + M_{y,\text{base}}^2}$$
$$M_{\text{res}} = R_v \cdot d_{\text{toe}} \quad \text{where } d_{\text{toe}} = \frac{L}{2} \text{ or } \frac{B}{2}$$
$$FS_{\text{ot}} = \frac{M_{\text{res}}}{M_{\text{ot}}} \ge 1.50$$

#### Uplift Ballast Stability
When applied axial load is tensile ($P_{\text{serv}} < 0$):
$$W_{\text{ballast}} = W_{\text{ftg}} + W_{\text{pier}} + W_{\text{soil}}$$
$$FS_{\text{uplift}} = \frac{W_{\text{ballast}}}{|P_{\text{serv}}|} \ge 1.50$$

---

### 4. Structural Concrete Verification

#### One-Way Beam Shear
Critical section at effective depth $d = H - c_c - d_b$ from pier face:
$$V_u = q_{\text{net},u} \cdot B \cdot \max\left(0, \frac{L - c_x}{2} - d\right)$$
$$\text{ACI 318-19: } \phi V_c = 0.75 \cdot 0.17 \sqrt{f'_c} \cdot (B \cdot 1000) \cdot d \cdot 10^{-3} \text{ kN}$$
$$\text{CSA A23.3:19: } V_r = 0.65 \cdot 0.18 \sqrt{f'_c} \cdot (B \cdot 1000) \cdot d \cdot 10^{-3} \text{ kN}$$

#### Two-Way Punching Shear
Critical perimeter $b_0 = 2(c_x + d) + 2(c_y + d)$ at $d/2$ from pier periphery:
$$V_{p,u} = P_u - q_{\text{net},u} \cdot A_{\text{punch}}$$
$$v_u = \frac{V_{p,u} \cdot 1000}{b_0 \cdot d} \le \phi v_c = 0.75 \cdot 0.33 \sqrt{f'_c} \text{ MPa}$$

#### Flexure at Pier Face
$$M_{u,x} = q_{\text{net},u} \cdot B \cdot \frac{\left(\frac{L - c_x}{2}\right)^2}{2} \le \phi M_n$$
$$A_{s,\min} = 0.0018 \cdot (B \cdot 1000) \cdot H \text{ mm}^2$$

---

## Worked Examples & Verification Benchmarks

### Benchmark 1: Standard Industrial Spread Footing
- **Geometry & Materials:** $L = 2.80\text{ m}, B = 2.40\text{ m}, H = 600\text{ mm}, D_f = 1.50\text{ m}, c_x = c_y = 500\text{ mm}, f'_c = 30\text{ MPa}, f_y = 400\text{ MPa}, \mu = 0.45$.
- **Applied Loads:** $P_{\text{serv}} = 750\text{ kN}, H_{x,\text{serv}} = 60\text{ kN}, H_{y,\text{serv}} = 40\text{ kN}, M_{x,\text{serv}} = 50\text{ kN}\cdot\text{m}, M_{y,\text{serv}} = 80\text{ kN}\cdot\text{m}$.
- **Calculated Results:**
  - Dead ballast $W_{\text{dead}} = 275.8\text{ kN}$ ($W_{\text{ftg}} = 96.8\text{ kN}, W_{\text{pier}} = 6.6\text{ kN}, W_{\text{soil}} = 107.7\text{ kN}, W_{\text{surch}} = 64.7\text{ kN}$).
  - Total vertical reaction $R_{v,\text{serv}} = 1025.8\text{ kN}$.
  - Base moments $M_{x,\text{base}} = 118.0\text{ kN}\cdot\text{m}, M_{y,\text{base}} = 182.0\text{ kN}\cdot\text{m}$.
  - Eccentricities $e_x = 0.177\text{ m} \le L/6 = 0.467\text{ m}, e_y = 0.115\text{ m} \le B/6 = 0.400\text{ m}$ (Resultant inside kern, 100% full contact).
  - Peak bearing pressure $q_{\max} = 254.5\text{ kPa} \approx q_a = 250\text{ kPa}$ ($D/C = 1.01$).
  - Base sliding $FS_{\text{slide}} = 461.6 / 72.1 = 6.40 \ge 1.50$ (PASS).
  - Overturning $FS_{\text{ot}} = 6.60 \ge 1.50$ (PASS).

### Benchmark 2: Tension Uplift Ballast Stability
- **Geometry:** $L = 3.60\text{ m}, B = 3.60\text{ m}, H = 900\text{ mm}, D_f = 2.20\text{ m}, c_x = c_y = 600\text{ mm}$.
- **Applied Tension:** $P_{\text{serv}} = -320\text{ kN}$ (Net tensile upward pull).
- **Ballast Resistance:**
  - $W_{\text{ftg}} = 279.9\text{ kN}, W_{\text{pier}} = 11.2\text{ kN}, W_{\text{soil}} = 303.1\text{ kN}$.
  - Total resisting dead ballast $W_{\text{ballast}} = 594.3\text{ kN}$.
  - Uplift factor of safety $FS_{\text{uplift}} = 594.3 / 320.0 = 1.86 \ge 1.50$ (PASS).
  - Net uplift $T_{\text{net}} = 0\text{ kN}$.

---

## Assumptions and Limitations
1. **Soil Bearing Distribution:** Rigid footing assumption on homogeneous subgrade; flexible soil-structure contact redistribution is not modeled.
2. **Zero Soil Tension:** Soil cannot sustain tensile adhesion; outside the kern, contact reduces to an equivalent compression-only triangular block.
3. **Passive Resistance:** Passive soil pressure requires significant horizontal displacement (typically $0.02 - 0.05 H$) to fully mobilize; user toggle allows conservative neglect.
4. **Water Table:** Effective buoyant soil unit weights should be input directly if the water table rises above the footing base.
5. **Beta Preview:** Does not replace stamped geotechnical or structural engineering calculations by a licensed Professional Engineer (P.Eng. / PE).
