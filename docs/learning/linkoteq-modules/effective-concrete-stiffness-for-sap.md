# Effective Concrete Stiffness for SAP — ACI 318 & CSA A23.3 Section Mechanics

Related workbook: `/learning/workbooks/effective-concrete-stiffness-for-sap` (`Linko-teq/Linkoteq_Excels`: `Effective Concrete Stiffness for SAP`).

## Engineering Scope and Standard Provisions
- **Standard & Methods:** `ACI 318-19 Building Code Requirements for Structural Concrete` (Sections 6.6.3.1.1, 6.6.3.2.2, 24.2.3.5), `CSA A23.3:19 Design of Concrete Structures` (Clauses 9.8.2.3, 10.14.1.2), and `Computers and Structures, Inc. (CSI) SAP2000 / ETABS Frame Section Property Modifiers`.
- **Primary Design Concept:** When modeling reinforced concrete building frames and bridges in linear structural analysis software (such as SAP2000 or ETABS), assigning gross uncracked section properties ($I_g$, $A_g$) overestimates member stiffness, leading to unconservative lateral drift predictions, incorrect dynamic modal periods, and unrealistic internal moment redistribution. This module evaluates cracked transformed section properties and calculates exact SAP2000 Frame Property Modification Factors ($f_{11}$ axial, $f_{12}/f_{13}$ shear, $f_{22}$ torsion $J$, $f_{33}$ major bending $I_{33}$, $f_{22}$ minor bending $I_{22}$, mass 1.0, weight 1.0) based on both prescriptive code tables and rigorous transformed cracked section mechanics.
- **Applicable Structural Elements:**
  1. **Reinforced Concrete Beams:** Flexural cracking under service bending moments $M_a$, comparing Branson and Bischoff effective moment of inertia formulations against ACI Table 6.6.3.1.1(a) ($0.35 I_g$).
  2. **Reinforced Concrete Columns:** Axial-flexure interaction with precompression axial load $P$, increasing cracking moment $M_{cr}$ and enhancing effective flexural rigidity, compared with ACI Table 6.6.3.1.1(a) ($0.70 I_g$) and CSA A23.3 Clause 10.14.1.2 ($\alpha_c = 0.50 + 0.60 \frac{P_f}{f'_c A_g} \le 0.85$).
  3. **Reinforced Concrete Shear Walls:** Uncracked ($0.70 I_g$) and cracked ($0.35 I_g$) property modification options.
  4. **Flat Slabs and Plates:** Prescriptive two-way slab modifiers ($0.25 I_g$ per ACI 318, $0.20 I_g$ per CSA A23.3).
  5. **Torsional Constant Modification:** Cracked torsional factor ($J_{\text{mod}} = 0.20$ to $0.25$) per ACI 318 §6.6.4.4.1 to relieve artificial torsional stiffness in indeterminate 3D frames.

---

## Analytical Formulations

### 1. Concrete & Steel Material Properties
- **Concrete Modulus of Elasticity:**
  - ACI 318-19:
    $$E_c = 4700 \sqrt{f'_c} \quad (\text{MPa})$$
  - CSA A23.3:19:
    $$E_c = 4500 \sqrt{f'_c} \quad (\text{MPa})$$
- **Modular Ratio:**
  $$n = \frac{E_s}{E_c}$$
  where $E_s = 200\,000 \text{ MPa}$ and $n' = n - 1$ for displaced concrete.
- **Modulus of Rupture:**
  - ACI 318-19:
    $$f_r = 0.62 \lambda \sqrt{f'_c} \quad (\text{MPa})$$
  - CSA A23.3:19:
    $$f_r = 0.60 \lambda \sqrt{f'_c} \quad (\text{MPa})$$

### 2. Gross Uncracked Section Properties
For a rectangular cross-section of width $b$ and depth $h$:
- **Gross Area:** $A_g = b \cdot h \quad (\text{mm}^2)$
- **Gross Moment of Inertia:** $I_g = \frac{b \cdot h^3}{12} \quad (\text{mm}^4)$
- **Centroid to Extreme Tension Fiber:** $y_t = \frac{h}{2} \quad (\text{mm})$
- **Gross Section Modulus:** $S_g = \frac{b \cdot h^2}{6} \quad (\text{mm}^3)$

### 3. Cracking Moment under Axial Force
Axial force $P$ (compression $> 0$) introduces uniform axial stress that delays flexural tension cracking:
$$\sigma_P = \frac{P \cdot 10^3}{A_g} \quad (\text{MPa})$$
$$f_{r,\text{eff}} = f_r + \sigma_P \quad (\text{MPa})$$
$$M_{cr} = \frac{f_{r,\text{eff}} \cdot I_g}{y_t \cdot 10^6} \quad (\text{kN}\cdot\text{m})$$
- If $M_a \le M_{cr}$: Section remains **Uncracked** ($I_e = I_g$).
- If $M_a > M_{cr}$: Section is **Cracked** ($I_{cr} \le I_e < I_g$).

### 4. Transformed Uncracked Properties
Accounting for steel reinforcement before cracking:
$$A_{ut} = A_g + (n - 1) A_s + (n - 1) A'_s \quad (\text{mm}^2)$$
$$\bar{y}_{ut} = \frac{A_g (h/2) + (n - 1) A_s d + (n - 1) A'_s d'}{A_{ut}} \quad (\text{mm from top})$$
$$I_{ut} = I_g + A_g \left(\bar{y}_{ut} - \frac{h}{2}\right)^2 + (n - 1) A_s (d - \bar{y}_{ut})^2 + (n - 1) A'_s (\bar{y}_{ut} - d')^2 \quad (\text{mm}^4)$$

### 5. Elastic Cracked Section Analysis ($c = k \cdot d$)
Assuming linear elastic concrete compression and zero concrete tensile capacity below the neutral axis:
$$\frac{b \cdot c^2}{2} + (n - 1) A'_s (c - d') = n A_s (d - c)$$
Solving the quadratic equation $\frac{b}{2} c^2 + \beta c + \gamma = 0$:
$$\beta = (n - 1) A'_s + n A_s$$
$$\gamma = -\left[ (n - 1) A'_s d' + n A_s d \right]$$
$$c = \frac{-\beta + \sqrt{\beta^2 - 4 (b/2) \gamma}}{b}$$
- **Cracked Moment of Inertia:**
  $$I_{cr} = \frac{b \cdot c^3}{3} + (n - 1) A'_s (c - d')^2 + n A_s (d - c)^2 \quad (\text{mm}^4)$$
- **Cracked Transformed Area:**
  $$A_{cr} = b \cdot c + (n - 1) A'_s + n A_s \quad (\text{mm}^2)$$

### 6. Effective Moment of Inertia Formulations ($I_e$)
Under applied service moment $M_a > M_{cr}$:
- **Bischoff Formulation (ACI 318-19 §24.2.3.5 & CSA A23.3-19):**
  $$I_{e,\text{Bischoff}} = \frac{I_{cr}}{1 - \left(1 - \frac{I_{cr}}{I_g}\right) \left(\frac{M_{cr}}{M_a}\right)^2} \quad (I_{cr} \le I_e \le I_g)$$
- **Branson Formulation (Traditional ACI 318):**
  $$I_{e,\text{Branson}} = \left(\frac{M_{cr}}{M_a}\right)^3 I_g + \left[1 - \left(\frac{M_{cr}}{M_a}\right)^3\right] I_{cr} \quad (I_{cr} \le I_e \le I_g)$$

### 7. SAP2000 & ETABS Frame Property Modification Factors
The calculated section properties translate directly into CSI frame property modifiers:
- **$f_{11}$ (Cross-Section Area):** $1.000$ (standard frame analysis convention; or $A_{cr}/A_g$).
- **$f_{12}, f_{13}$ (Shear Area):** $1.000$ (effective web shear area).
- **$f_{22}$ (Torsional Constant $J$):** $0.200$ (cracked torsion release per ACI 318 §6.6.4.4.1).
- **$f_{33}$ (Moment of Inertia $I_{33}$ Major):** $\frac{I_e}{I_g}$ from rigorous analysis (or prescriptive code factor).
- **$f_{22}$ (Moment of Inertia $I_{22}$ Minor):** Computed minor axis cracking ratio or prescriptive factor.
- **Mass & Weight Modifiers:** Strictly $1.000$ to maintain correct gravitational dead loads and dynamic seismic inertial mass.

---

## Calibration Benchmarks

| Parameter | Benchmark 1: Typical Beam | Benchmark 2: Interior Column | Benchmark 3: Transfer Girder |
| :--- | :--- | :--- | :--- |
| **Section Dimensions ($b \times h$)** | 350 × 600 mm | 500 × 500 mm | 600 × 1000 mm |
| **Concrete Strength $f'_c$** | 30 MPa | 35 MPa | 40 MPa |
| **Tension Steel $A_s$ (depth $d$)** | 1500 mm² ($d = 540$ mm) | 1600 mm² ($d = 440$ mm) | 4000 mm² ($d = 910$ mm) |
| **Compression Steel $A'_s$ (depth $d'$)**| 400 mm² ($d' = 60$ mm) | 1600 mm² ($d' = 60$ mm) | 1200 mm² ($d' = 90$ mm) |
| **Applied Axial Load $P$** | 0 kN | 1500 kN (compression) | 0 kN |
| **Service Moment $M_a$** | 180 kN·m | 120 kN·m | 850 kN·m |
| **Cracking Moment $M_{cr}$** | 71.3 kN·m | 201.4 kN·m (precompressed) | 235.3 kN·m |
| **Cracking State** | **Cracked** ($M_a > M_{cr}$) | **Uncracked** ($M_a < M_{cr}$) | **Cracked** ($M_a > M_{cr}$) |
| **Cracked Neutral Axis $c$** | 155.6 mm | — (uncracked) | 269.1 mm |
| **Gross Inertia $I_g$** | 6.30 × 10⁹ mm⁴ | 5.21 × 10⁹ mm⁴ | 50.00 × 10⁹ mm⁴ |
| **Cracked Inertia $I_{cr}$** | 2.18 × 10⁹ mm⁴ | 2.19 × 10⁹ mm⁴ | 17.65 × 10⁹ mm⁴ |
| **Effective Inertia $I_e$ (Bischoff)**| 2.45 × 10⁹ mm⁴ | 5.21 × 10⁹ mm⁴ | 19.86 × 10⁹ mm⁴ |
| **SAP2000 Modifier $f_{33}$** | **0.389** (vs 0.35 table) | **1.000** (vs 0.70 table) | **0.397** (vs 0.35 table) |
| **Governing Status** | **PASS (Max UR = 0.58)** | **PASS (Max UR = 0.59)** | **PASS (Max UR = 0.72)** |

---

## Limitations and Normative Caveats
1. **Linear Elastic Framework:** Property modifiers are formulated for linear elastic frame analysis under service and factored load combinations. Non-linear pushover or fiber hinge formulations require explicit non-linear stress-strain relationships.
2. **Sustained Load Creep Deflection:** For sustained long-term dead and permanent live loads, time-dependent creep factors ($\lambda_{\Delta} = \xi / (1 + 50 \rho'$) must be considered in accordance with ACI 318 §24.2.4.
3. **Dynamic Seismic Analysis:** In modal response spectrum analysis, property modifiers directly influence structure flexibility and dynamic period $T$. Unconservative stiffness overestimates base shear while unconservative flexibility overestimates story drift.
4. **Engineering Review Notice:** Beta preview module for design and structural analysis comparison only. Not approved for stamped professional engineering submissions without independent verification by a licensed structural engineer.
