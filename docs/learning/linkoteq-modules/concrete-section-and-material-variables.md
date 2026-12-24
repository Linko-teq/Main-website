# Concrete Section and Material Variables — ACI 318-19 & CSA A23.3:19 Theory

Related workbook: `/learning/workbooks/concrete-section-and-material-variables` (`Linko-teq/Linkoteq_Excels`: `Concrete Section and Material Variables`).

## Engineering Scope and Standard Provisions
- **Standards & Specifications:** `ACI 318-19 Building Code Requirements for Structural Concrete` (Chapters 19, 20, 22, 24), `CSA A23.3:19 Design of Concrete Structures` (Clauses 8, 10, 18), `PCI Design Handbook Precast and Prestressed Concrete (8th Edition)`, and `AASHTO LRFD Bridge Design Specifications (9th Edition)`.
- **Primary Design Concept:** Integrates cross-section geometric layout (the historical workbook's *x-x* tab) with comprehensive material constitutive parameters (the *vars* tab) for reinforced, prestressed, and composite concrete sections.
- **Section Geometries:**
  1. **Rectangular Sections:** Solid rectangular beam, slab strip, or column section defined by total depth $h$ and width $b$.
  2. **Flanged T-Beams:** Monolithic or precast T-beam defined by top flange width $b_f$, flange thickness $h_f$, web thickness $b_w$, and total depth $h$.
  3. **I-Girders (Bulb-Tees):** Symmetrical or asymmetrical precast bridge and building I-girders defined by top flange ($b_{tf}, h_{tf}$), web ($b_w, h_w$), bottom flange ($b_{bf}, h_{bf}$), and total depth $h$.
- **Material Constitutive Families (vars tab):**
  1. **Concrete:** Cylinder compressive strength $f'_c$, density classification ($w_c$), elastic modulus $E_c$, modulus of rupture $f_r$, crushing strain $\epsilon_{cu}$, and Whitney equivalent rectangular stress block parameters ($\alpha_1, \beta_1$).
  2. **Mild Reinforcement:** Specified yield strength $f_y$, elastic modulus $E_s = 200\,000\text{ MPa}$, and yield strain $\epsilon_y = f_y / E_s$.
  3. **Prestressing Steel:** Low-relaxation strands (Grade 1860 MPa / 270 ksi), strand modulus $E_p = 196\,500\text{ MPa}$, effective prestress $f_{se}$, decompression force $P_e$, and Mattock / Ramberg-Osgood power-law constitutive curve.
- **Structural Limit States Evaluated:**
  1. **Geometric & Transformed Section Properties:** Gross area $A_g$, centroid datum $y_b, y_t$, gross moment of inertia $I_g$, section moduli $S_b, S_t$, modular ratios $n_s = E_s / E_c, n_p = E_p / E_c$, uncracked transformed section ($A_{tr}, I_{tr}, S_{b,tr}, S_{t,tr}$), and cracked section properties ($c_{cr}, I_{cr}$).
  2. **Prestress Decompression & Precompression Stresses:** Bottom fiber precompression $\sigma_{cp,bot} = P_e/A_g + P_e e / S_b$, top fiber stress $\sigma_{cp,top}$, and cracking moment $M_{cr} = S_b (f_r + \sigma_{cp,bot})$.
  3. **Serviceability Limit State (under $M_{serv}$):** Extreme fiber compressive and tensile stresses compared against allowable limits ($0.45 f'_c$ sustained, $0.60 f'_c$ total service), and concrete tensile stress classification (Class U uncracked, Class T transition, Class C cracked).
  4. **Ultimate Flexural Resistance (under $M_u$):** Tendon stress at nominal flexure $f_{ps}$, neutral axis depth $c$, Whitney block depth $a = \beta_1 c$, nominal moment capacity $M_n$, factored resistance $M_r$ (or $\phi M_n$), extreme steel strain $\epsilon_t$, minimum flexural reinforcement check ($M_r \ge 1.2 M_{cr}$), and tension-controlled ductility check ($c/d \le 0.50$ or $\epsilon_t \ge 0.004$).

---

## Analytical Formulations

### 1. Concrete Material Constitutive Parameters
- **Concrete Modulus of Elasticity ($E_c$):**
  - **ACI 318-19 §19.2.2.1:**
    $$E_c = 4700 \sqrt{f'_c} \quad (\text{normal-weight concrete, MPa})$$
    $$E_c = w_c^{1.5} \cdot 0.043 \sqrt{f'_c} \quad (\text{density } 1440 \le w_c \le 2560\text{ kg/m}^3)$$
  - **CSA A23.3:19 Clause 8.6.2.2:**
    $$E_c = \left(3300 \sqrt{f'_c} + 6900\right) \left(\frac{\gamma_c}{2300}\right)^{1.5} \quad (\text{MPa})$$
- **Modulus of Rupture ($f_r$):**
  - **ACI 318-19 §19.2.3.1:** $f_r = 0.62 \lambda \sqrt{f'_c}\text{ (MPa)}$.
  - **CSA A23.3:19 Clause 8.6.4:** $f_r = 0.60 \lambda \sqrt{f'_c}\text{ (MPa)}$.
- **Ultimate Concrete Crushing Strain ($\epsilon_{cu}$):**
  - ACI 318-19: $\epsilon_{cu} = 0.0030$.
  - CSA A23.3:19: $\epsilon_{cu} = 0.0035$.
- **Whitney Rectangular Stress Block Factors ($\alpha_1, \beta_1$):**
  - **ACI 318-19 §22.2.2.4:**
    $$\alpha_1 = 0.85$$
    $$\beta_1 = \max\left(0.65, 0.85 - \frac{0.05 (f'_c - 28)}{7}\right)$$
  - **CSA A23.3:19 Clause 10.1.7:**
    $$\alpha_1 = \max(0.67, 0.85 - 0.0015 f'_c)$$
    $$\beta_1 = \max(0.67, 0.97 - 0.0025 f'_c)$$

### 2. Reinforcement & Prestressing Steel Parameters
- **Mild Steel:** $E_s = 200\,000\text{ MPa}$, yield strain $\epsilon_y = f_y / E_s$.
- **Prestressing Strand (270 ksi Low-Relaxation):**
  - Specified tensile strength $f_{pu} = 1860\text{ MPa}$.
  - Tendon modulus $E_p = 196\,500\text{ MPa}$.
  - Specified yield strength $f_{py} = 0.90 f_{pu} = 1674\text{ MPa}$.
  - Mattock / Ramberg-Osgood power-law curve:
    $$f_{ps}(\epsilon_p) = E_p \epsilon_p \left[ 0.025 + \frac{0.975}{\left(1 + (118 \epsilon_p)^{10}\right)^{0.10}} \right] \le f_{pu}$$
  - Bonded tendon stress at nominal flexural strength (ACI 318-19 §20.3.2.3.1 / CSA Clause 18.2):
    $$f_{ps} = f_{pu} \left( 1 - \frac{\gamma_p}{\beta_1} \left[ \rho_p \frac{f_{pu}}{f'_c} + \frac{d_s}{d_p} (\omega - \omega') \right] \right)$$
    where $\gamma_p = 0.28$ for low-relaxation strand.

### 3. Cross-Section Geometric & Transformed Properties
- **Gross Concrete Properties:**
  $$A_g = \sum A_i, \quad y_{b,g} = \frac{\sum A_i y_i}{A_g}, \quad y_{t,g} = h - y_{b,g}$$
  $$I_g = \sum \left( I_{0,i} + A_i (y_i - y_{b,g})^2 \right)$$
  $$S_{b,g} = \frac{I_g}{y_{b,g}}, \quad S_{t,g} = \frac{I_g}{y_{t,g}}, \quad r_g = \sqrt{\frac{I_g}{A_g}}$$
- **Uncracked Transformed Section Properties:**
  Modular ratios $n_s = E_s / E_c, n_p = E_p / E_c$.
  Transformed steel additions: $\Delta A_s = (n_s - 1) A_s, \Delta A'_s = (n_s - 1) A'_s, \Delta A_{ps} = (n_p - 1) A_{ps}$.
  $$A_{tr} = A_g + \Delta A_s + \Delta A'_s + \Delta A_{ps}$$
  Centroid $y_{b,tr}$ and transformed inertia $I_{tr}$ computed via parallel axis theorem.
- **Cracked Section Properties ($I_{cr}, c_{cr}$):**
  Neutral axis depth $c_{cr}$ under positive bending solved from first-moment equilibrium:
  $$\frac{b_{eff} \cdot c_{cr}^2}{2} + (n_s - 1) A'_s (c_{cr} - d'_s) = n_s A_s (d_s - c_{cr}) + n_p A_{ps} (d_p - c_{cr})$$
  Cracked moment of inertia $I_{cr}$ evaluated about $c_{cr}$ neglecting tension concrete.

### 4. Cracking Moment & Serviceability Stresses
- **Prestress Eccentricity & Effective Force:**
  $$e_p = d_p - y_{t,g}, \quad P_e = A_{ps} \cdot f_{se}$$
- **Precompression Stresses:**
  $$\sigma_{cp,bot} = \frac{P_e}{A_g} + \frac{P_e e_p}{S_{b,g}}, \quad \sigma_{cp,top} = \frac{P_e}{A_g} - \frac{P_e e_p}{S_{t,g}}$$
- **Cracking Moment ($M_{cr}$):**
  $$M_{cr} = S_{b,g} (f_r + \sigma_{cp,bot})$$
- **Service Stresses under Service Bending Moment $M_{serv}$:**
  $$\sigma_{top} = \sigma_{cp,top} + \frac{M_{serv}}{S_{t,g}} \le 0.60 f'_c \quad (\text{Total Service Limit})$$
  $$\sigma_{bot} = \sigma_{cp,bot} - \frac{M_{serv}}{S_{b,g}}$$
- **Tensile Stress Classification (ACI 318-19 §24.5.2.1):**
  - **Class U (Uncracked):** $f_t \le 0.62 \lambda \sqrt{f'_c}$
  - **Class T (Transition):** $0.62 \lambda \sqrt{f'_c} < f_t \le 1.00 \lambda \sqrt{f'_c}$
  - **Class C (Cracked):** $f_t > 1.00 \lambda \sqrt{f'_c}$

### 5. Ultimate Flexural Resistance ($M_n, M_r$)
- **Internal Force Equilibrium:**
  $$C_c + C_s = T_s + T_p$$
  where $C_c = \alpha_1 f'_c b_{eff} a$, $C_s = A'_s (f'_s - \alpha_1 f'_c)$, $T_s = A_s f_y$, $T_p = A_{ps} f_{ps}$, and $a = \beta_1 c$.
- **Nominal Flexural Resistance ($M_n$):**
  $$M_n = C_c (d_t - y_c) + C_s (d_t - d'_s) - T_s (d_t - d_s) - T_p (d_t - d_p)$$
- **Factored Flexural Resistance ($M_r$ or $\phi M_n$):**
  - ACI 318-19: Factored resistance $\phi M_n$ using strength reduction factor $\phi$:
    $$\phi = \begin{cases} 0.90 & \text{if } \epsilon_t \ge 0.005 \\ 0.65 + 0.25 \frac{\epsilon_t - 0.002}{0.003} & \text{if } 0.002 < \epsilon_t < 0.005 \\ 0.65 & \text{if } \epsilon_t \le 0.002 \end{cases}$$
  - CSA A23.3:19: Factored resistance $M_r$ evaluated directly using material resistance factors $\phi_c = 0.65, \phi_s = 0.85, \phi_p = 0.90$.
- **Minimum Reinforcement Check:**
  $$M_r \ge 1.2 M_{cr} \quad (\text{or } \phi M_n \ge 1.2 M_{cr})$$
- **Ductility Limits:**
  Extreme tension reinforcement strain $\epsilon_t = \epsilon_{cu} \frac{d_t - c}{c} \ge 0.004$ (ACI) or $c/d \le 0.50$ (CSA Cl. 10.5.2).

---

## Verification Evidence & Quality Assurance
- **Unit Test Suite:** `tests/linkoteq-modules-concrete-section-and-material-variables.test.ts` (8/8 native Node tests passed).
- **Benchmark Cases Verified:**
  1. *Hollowcore Slab Preset:* 1200×250 mm section, 6 strands, $E_c = 29\,725\text{ MPa}$, $f_r = 3.92\text{ MPa}$, $P_e = 653.4\text{ kN}$, $M_{cr} = 128.5\text{ kN}\cdot\text{m}$, Class U uncracked behavior.
  2. *Bridge I-Girder Preset:* 1000 mm depth, 14 strands, CSA A23.3:19 material factors $\phi_c = 0.65, \phi_s = 0.85, \phi_p = 0.90$, $P_e = 1593.9\text{ kN}$, $M_r = 1485.6\text{ kN}\cdot\text{m}$, D/C = 0.71.
  3. *Monolithic RC T-Beam Preset:* 900 mm flange, 300 mm web, Grade 420 rebar ($A_s = 2000\text{ mm}^2$), $P_e = 0$, $\epsilon_t \ge 0.005 \implies \phi = 0.90$, $M_n = 420\text{ kN}\cdot\text{m}$, D/C = 0.63.
  4. *PT Transfer Beam Preset:* 500×1000 mm section, 20 strands + mild rebar, $M_r > 2200\text{ kN}\cdot\text{m}$, minimum flexure verified $M_r \ge 1.2 M_{cr}$.
- **Normative Verification Status:** Beta engineering preview. Normative text audit against licensed ACI 318-19 Chapters 19, 20, 22, 24 and CSA A23.3:19 Clauses 8, 10, 18 pending. Not approved for stamped construction.
