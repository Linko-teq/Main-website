# Wind Acceleration by Simiu & Miyata — Theory, Aerodynamic Formulations & Verification

Related workbook: `/learning/workbooks/wind-acceleration-by-simiu-miyata` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/Simiu Miyata.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards & References:**
  - `Simiu & Miyata, "Design of Buildings and Bridges for Wind", John Wiley & Sons, 2006`:
    - Chapter 5: Along-Wind Dynamic Response, Atmospheric Boundary Layer Profiles, Turbulence Spectra, and Resonant Inertial Acceleration.
    - Chapter 6: Across-Wind Aerodynamic Response, Vortex Shedding, Wake Buffeting, and Dynamic Torsional Moments of Tall Buildings.
  - `ASCE 7 (Minimum Design Loads and Associated Criteria for Buildings and Other Structures)`:
    - Section 26.11 & Chapter 31: Wind tunnel / dynamic procedures and occupant comfort criteria.
  - `ISO 6897 / ISO 10137 & NBCC Commentary I`: Serviceability occupant comfort acceleration and rotational velocity criteria for wind-sensitive tall structures.
- **Lineage and Context:**
  - Direct clean-room analytical implementation and normative verification against the structural engineering wind dynamics design aid authored by Joseph Fu / GFG / AH (Mar 2008) (`Simiu Miyata.xls`).
  - Essential for evaluating human comfort in high-rise and slender commercial/residential towers subjected to dynamic wind forces. While standard code static force procedures evaluate strength, serviceability limit states for tall buildings are governed by wind-induced motion perception and occupant comfort.
  - Evaluates coupled three-dimensional dynamic response:
    1. **Along-Wind Response ($a_1$):** Fluctuating drag forces driven by longitudinal atmospheric turbulence.
    2. **Across-Wind Response ($a_2$):** Lateral aerodynamic forces driven by alternating Karman vortex shedding in the wake.
    3. **Torsional Response ($a_T, V_t$):** Dynamic twisting moments driven by asymmetric wind pressure and gust eccentricity, producing translational corner accelerations ($a_3$).

---

## Core Engineering Formulations

### 1. Atmospheric Boundary Layer Wind Profile
- **Mean Hourly Wind Speed at Roof Height $H$ ($V(H)$):**
  $$V(H) = V_{10} \left(\frac{z_0}{0.02}\right)^{0.07} \frac{\ln(H / z_0)}{\ln(10 / 0.02)}\text{ (m/s)}$$
  Where:
  - $V_{10}$ = 10-year mean hourly reference wind speed at 10 m standard height (m/s).
  - $z_0$ = Surface roughness length (m), selectable from standard terrain categories:
    - Sand: $z_0 = 0.0005\text{ m}$
    - Water / Coastal: $z_0 = 0.005\text{ m}$
    - Open terrain / fields: $z_0 = 0.02\text{ m}$
    - Suburbs / towns: $z_0 = 0.15\text{ m}$
    - Pine forest / dense urban: $z_0 = 1.0\text{ m}$
    - City centre: $z_0 = 2.0\text{ m}$
  - $H$ = Total building height (m).

- **Profile Logarithmic Factor $Q$ & Friction Velocity $u_*$:**
  $$Q = 2 \ln\left(\frac{H}{z_0}\right) - 1$$
  $$u_* = \frac{V(H) / 2.5}{\ln(H / z_0)}\text{ (m/s)}$$

---

### 2. Along-Wind Dynamic Response & Acceleration ($a_1$)
- **Modal Mass ($M_1$) & Total Drag ($C_D$):**
  $$M_1 = \frac{B \cdot L \cdot H \cdot \rho_b}{3}\text{ (kg)}$$
  $$C_D = C_w + C_l$$
  Where $B$ is building width, $L$ is building length, $\rho_b$ is average bulk building density ($\text{kg/m}^3$), and $C_w, C_l$ are windward and leeward pressure coefficients.

- **Reduced Frequency Parameters ($N_1, N_2$):**
  $$N_1 = \frac{n_1 H / u_*}{Q},\quad N_2 = \frac{n_2 H / u_*}{Q}$$
  Where $n_1, n_2$ are fundamental natural frequencies in Direction 1 and Direction 2 (Hz).

- **Spatial Correlation Parameters ($\nu_1, \nu_2$) and Frequency Response Integrals ($C_1, C_2$):**
  $$\nu_{1,i} = 3.55 N_i,\quad \nu_{2,i} = 12.32 N_i \frac{\min(B, L)}{H}$$
  $$C_1(\nu) = \frac{1}{\nu} - \frac{1 - e^{-2\nu}}{2\nu^2},\quad C_2(\nu) = \frac{1}{\nu} - \frac{1 - e^{-2\nu}}{2\nu^2}$$

- **Coherence Pressure Factors ($C_{2Df}$):**
  $$C_{2Df,i} = C_w^2 + C_l^2 + 2 C_w C_l C_2(\nu_{2,i})$$

- **Resonant Response Factors ($R_1, R_2$):**
  $$R_1 = \frac{0.59 Q^2 N_1^{-2/3}}{\xi_1} \frac{C_{2Df,1}}{C_D^2} \frac{C_1(\nu_{1,1})}{1 + 3.95 N_1 (B / H)}$$
  $$R_2 = \frac{0.59 Q^2 N_2^{-2/3}}{\xi_2} \frac{C_{2Df,2}}{C_D^2} \frac{C_1(\nu_{1,2})}{1 + 3.95 N_2 (L / H)}$$
  Where $\xi_1, \xi_2$ are structural damping ratios.

- **Peak Along-Wind Accelerations at Building Top:**
  $$a_{1,z}(\text{Dir 1}) = \frac{4 \times 0.5 \rho_a u_*^2 C_D B H \sqrt{R_1}}{M_1}\text{ (m/s}^2\text{)}$$
  $$a_{1}(\text{Dir 1}) = \frac{a_{1,z} \times 1000}{9.81}\text{ (milli-g)}$$

  $$a_{2,z}(\text{Dir 2}) = \frac{4 \times 0.5 \rho_a u_*^2 C_D L H \sqrt{R_2}}{M_1}\text{ (m/s}^2\text{)}$$
  $$a_{1}(\text{Dir 2}) = \frac{a_{2,z} \times 1000}{9.81}\text{ (milli-g)}$$

---

### 3. Across-Wind Vortex Shedding Response & Acceleration ($a_2$)
- **Peak Roof Displacement ($y_{pk}(H)$):**
  Per Simiu & Miyata (2006) empirical vortex shedding formulations:
  $$y_{pk}(H)_i = C \left(\frac{V(H) / n_i}{\sqrt{A}}\right)^p \frac{\sqrt{A}}{\sqrt{\xi_i}} \frac{\rho_a}{\rho_b}\text{ (m)}$$
  Where:
  - $A = B \cdot L$ = Floor plan area ($\text{m}^2$).
  - $C = 0.00065$ = Empirical wake excitation constant.
  - $p = 3.3$ = Reduced velocity exponent reflecting nonlinear vortex lock-in amplification.

- **Peak Across-Wind Acceleration ($a_2$):**
  $$a_{pk}(z)_i = (2 \pi n_i)^2 y_{pk}(H)_i\text{ (m/s}^2\text{)}$$
  $$a_2 = \frac{a_{pk}(z)_i \times 1000}{9.81}\text{ (milli-g)}$$

---

### 4. Dynamic Torsional Response & Rotational Velocities
- **Torsional Reference Length ($L_{tor}$) & Radius of Gyration ($r_m$):**
  $$L_{tor} = \frac{B^2 + L^2}{2 \sqrt{B \cdot L}}\text{ (m)}$$
  $$r_m = \sqrt{\frac{B^2 + L^2}{12}}\text{ (m)}$$

- **RMS Torsional Moment ($T_{rms}$):**
  $$T_{rms} = \frac{0.0017}{\sqrt{\xi_T}} \rho_a L_{tor}^4 H n_T^2 \left(\frac{V(H) / n_T}{L_{tor}}\right)^{2.68} \times 10^{-3}\text{ (kN}\cdot\text{m)}$$

- **Peak Roof Torsional Acceleration ($a_T$):**
  $$a_{pk}(H) = \frac{7.6 \cdot T_{rms} \cdot 1000}{\rho_b \cdot A \cdot H \cdot r_m^2}\text{ (rad/s}^2\text{)}$$
  $$a_T = a_{pk}(H) \times 1000\text{ (milli-rad/s}^2\text{)}$$

- **Torsional Velocity ($V_t$):**
  $$V_t(10\text{-year}) = \frac{a_T}{2 \pi n_T}\text{ (milli-rad/s)}$$
  $$V_t(1\text{-year}) = 0.6 \times V_t(10\text{-year})\text{ (milli-rad/s)}$$

---

### 5. Multi-Axis Coincidence Combination & Occupant Comfort
- **Corner Translational Acceleration ($a_3$):**
  Torsional twisting about the vertical axis produces a maximum lateral translation at the building corner:
  $$a_3 = \frac{a_T \cdot r_m}{9.81}\text{ (milli-g)}$$

- **Coincidence Combination (0.80 Factor):**
  Per Simiu & Miyata Eq. 6.12, because peak along-wind, across-wind, and torsional responses do not peak simultaneously:
  $$\text{comb}_{across,tor} = \max\left(0.80 \times (a_2 + a_3),\, a_2,\, a_3\right)\text{ (milli-g)}$$
  $$\text{comb}_{along,tor} = \max\left(0.80 \times (a_1 + a_3),\, a_1,\, a_3\right)\text{ (milli-g)}$$

- **Occupant Comfort Acceptance Criteria:**
  - **Translational Accelerations (10-Year Return Period):**
    - Residential buildings guideline: **15 to 18 milli-g**.
    - Commercial office buildings guideline: **20 to 30 milli-g**.
  - **Torsional Rotational Velocity Limits (Residential Buildings):**
    - 10-Year return period limit: **$\le 3.0\text{ milli-rad/s}$**.
    - 1-Year return period limit: **$\le 1.5\text{ milli-rad/s}$**.

---

## Benchmark Parity & Verification Table

Exact verification against `Simiu Miyata.xls` (Joseph Fu / GFG / AH, Mar 2008):

| Parameter | Unit | Excel Workbook Baseline | Linkoteq Pure TS Engine | Analytical Error | Status |
|:---|:---:|:---:|:---:|:---:|:---:|
| Roof Wind Speed $V(H)$ | m/s | 37.180057 | 37.180057 | 0.000% | Exact match |
| Profile Factor $Q$ | — | 17.785324 | 17.785324 | 0.000% | Exact match |
| Modal Mass $M_1$ | kg | 48,000,000 | 48,000,000 | 0.000% | Exact match |
| Friction Velocity $u_*$ | m/s | 1.583366 | 1.583366 | 0.000% | Exact match |
| Resonant Factor $R_1$ (Dir 1) | — | 180.270029 | 180.270029 | 0.000% | Exact match |
| Resonant Factor $R_2$ (Dir 2) | — | 237.430133 | 237.430133 | 0.000% | Exact match |
| Dir 1 Along-Wind $a_1$ | milli-g | 2.230328 | 2.230328 | 0.000% | Exact match |
| Dir 2 Along-Wind $a_1$ | milli-g | 3.839425 | 3.839425 | 0.000% | Exact match |
| Dir 1 Across-Wind $a_2$ | milli-g | 11.053946 | 11.053946 | 0.000% | Exact match |
| Dir 2 Across-Wind $a_2$ | milli-g | 14.774076 | 14.774076 | 0.000% | Exact match |
| Torsional Radius $r_m$ | m | 20.816660 | 20.816660 | 0.000% | Exact match |
| RMS Torque $T_{rms}$ | kN·m | 24,995.916 | 24,995.916 | 0.000% | Exact match |
| Torsional Acc $a_T$ | milli-rad/s² | 3.044374 | 3.044374 | 0.000% | Exact match |
| Torsional Velocity $V_t(10)$ | milli-rad/s | 1.615091 | 1.615091 | 0.000% | Exact match |
| Torsional Velocity $V_t(1)$ | milli-rad/s | 0.969054 | 0.969054 | 0.000% | Exact match |
| Corner Translation $a_3$ | milli-g | 6.460113 | 6.460113 | 0.000% | Exact match |
| Dir 1 Comb Across+Tor | milli-g | 14.011247 | 14.011247 | 0.000% | Exact match |
| Dir 2 Comb Across+Tor | milli-g | 16.987351 | 16.987351 | 0.000% | Exact match |

---

## Limitations & Engineering Assumptions
1. **Geometric Prisms:** Formulations apply to rectangular prisms of uniform or near-uniform cross-section. Complex tapering, aero-elastic step setbacks, or aerodynamic corner rounding require boundary layer wind tunnel (BLWT) physical testing or high-fidelity large-eddy simulation (LES) CFD.
2. **Dynamic Uncoupling:** Assumes translational and torsional modes are weakly coupled. Severe eccentricities between the center of mass (CM) and center of rigidity (CR) require 3D coupled state-space modal analysis.
3. **Engineering Use Disclaimer:** Classified as **BETA (Development Preview)**. Professional engineer (P.Eng. / PE) oversight is required for actual building design and construction.
