# Slab-on-Grade Analysis — ACI 360R-10 & PCA Westergaard Theory

Related workbook: `/learning/workbooks/slab-on-grade-analysis-archive-1` (`Linko-teq/Linkoteq_Excels`: `Slab-on-Grade Analysis (Archive 1)` / GRDSLAB).

## Engineering Scope and Standard Provisions
- **Standard & Method:** `ACI 360R-10 Guide to Design of Slabs-on-Ground`, `Portland Cement Association (PCA) Concrete Floors on Ground (EB075)`, and `Westergaard / Hetenyi Elastic Foundation Formulations`.
- **Primary Design Concept:** Industrial unreinforced or crack-control reinforced concrete slabs-on-ground supported by a Winkler elastic subgrade (modulus of subgrade reaction $k$). Design is governed by limiting flexural tensile stresses under service loads to an allowable stress based on concrete modulus of rupture $f_r$ divided by an appropriate safety factor ($FS$).
- **Applicable Loading Cases:**
  1. **Concentrated Wheel Loads (Forklifts & Vehicles):** Interior loading, edge loading (free edge or doweled/keyed joint with load transfer), and corner loading.
  2. **Warehouse Rack Post Loads:** Concentrated upright post loads on base plates, checking interior flexural tension and two-way punching shear through the slab.
  3. **Continuous Storage Aisle Loads:** Semi-infinite uniform bay loading with variable aisle widths, checking peak negative moment in the aisle.
  4. **Linear Wall / Partition Loads:** Continuous partition or light wall loads supported directly on the slab.
  5. **Subgrade Soil Bearing:** Maximum contact pressure directly below concentrated loads evaluated against allowable bearing capacity $q_a$.
  6. **Subgrade Drag Crack Control Reinforcement:** Minimum steel area to control shrinkage and temperature cracking between contraction joints per ACI 360R-10 §6.5.
  7. **Contraction Joint Detailing:** Maximum recommended joint spacing ($30 \cdot h$, max 5.5 m) and minimum sawcut depth ($\ge h/4$, min 25 mm).

---

## Analytical Formulations

### 1. Concrete & Subgrade Parameters
- **Concrete Elastic Modulus:**
  $$E_c = 4700 \sqrt{f'_c} \quad (\text{MPa})$$
- **Modulus of Rupture:**
  $$f_r = 0.62 \sqrt{f'_c} \quad (\text{MPa})$$
- **Flexural Rigidity of Slab:**
  $$D = \frac{E_c \cdot h^3}{12 (1 - \nu^2)} \quad (\text{N}\cdot\text{mm})$$
  where $\nu = 0.15$ (concrete Poisson's ratio) and $h$ is slab thickness in mm.
- **Radius of Relative Stiffness (Westergaard):**
  $$\ell = \sqrt[4]{\frac{D}{k}} \quad (\text{mm})$$
  where $k$ is converted to $\text{N/mm}^3$ ($1 \text{ MPa/m} = 10^{-3} \text{ N/mm}^3$).
- **Characteristic Foundation Parameter (Hetenyi):**
  $$\lambda = \frac{1}{\sqrt{2} \cdot \ell} \quad (\text{mm}^{-1})$$

### 2. Allowable Flexural Tensile Stresses
- **Wheel Loads:** $f_{t,\text{allow,wheel}} = f_r / FS_{\text{wheel}}$ (typically $FS = 1.70$ to $2.00$ for high-repetition traffic).
- **Rack Posts:** $f_{t,\text{allow,post}} = f_r / FS_{\text{post}}$ (typically $FS = 1.50$ to $1.60$).
- **Uniform Loads:** $f_{t,\text{allow,uniform}} = f_r / FS_{\text{uniform}}$ (typically $FS = 1.50$).

### 3. Concentrated Wheel Loading (Westergaard Theory)
- **Equivalent Circular Contact Radius:**
  $$a = \sqrt{\frac{b_w \cdot L_w}{\pi}} \quad (\text{mm})$$
- **Equivalent Thick-Plate Shear Radius $b_0$:**
  $$\begin{cases} b_0 = \sqrt{1.6 a^2 + h^2} - 0.675 h & \text{if } a < 1.724 h \\ b_0 = a & \text{if } a \ge 1.724 h \end{cases}$$

- **Interior Load Flexural Stress:**
  $$\sigma_i = \frac{3 (1 + \nu) P_{\text{wheel}}}{2 \pi h^2} \left[ \ln\left(\frac{2 \ell}{b_0}\right) + 0.6159 \right] \quad (\text{MPa})$$

- **Free Edge Load Stress:**
  $$\sigma_{e,\text{free}} = \frac{3 (1 + \nu) P_{\text{wheel}}}{\pi (3 + \nu) h^2} \left[ \ln\left(\frac{E_c h^3}{100 k a^4}\right) + 1.84 - \frac{4\nu}{3} + \frac{1-\nu}{2} + 1.18(1+2\nu)\left(\frac{a}{\ell}\right) \right]$$

- **Doweled Joint Load Transfer:**
  $$\sigma_{e,\text{doweled}} = \sigma_{e,\text{free}} \cdot (1 - \eta)$$
  where $\eta$ is joint load transfer efficiency ($\eta \approx 0.25$ to $0.35$ for doweled or keyed contraction joints).

- **Corner Load Stress (Top Surface Tension):**
  $$\sigma_c = \frac{3 P_{\text{wheel}}}{h^2} \left[ 1 - \left(\frac{a \sqrt{2}}{\ell}\right)^{0.6} \right] \quad (\text{MPa})$$

- **Subgrade Deflection and Contact Bearing Pressure:**
  $$w_i = \frac{P_{\text{wheel}}}{8 k \ell^2} \quad (\text{mm})$$
  $$q_{\text{soil}} = k \cdot w_i = \frac{P_{\text{wheel}}}{8 \ell^2} \quad (\text{kPa})$$

### 4. Warehouse Rack Post & Two-Way Punching Shear
- Interior bending stress under post base plate ($B_p \times L_p$) computed via Westergaard interior formulation with equivalent radius $b_{0,\text{post}}$.
- **Two-Way Punching Shear:**
  Critical perimeter at $d/2$ from face of plate ($d = 0.80 h$):
  $$b_0 = 2 (B_p + d) + 2 (L_p + d) \quad (\text{mm})$$
  Punching shear stress:
  $$v_p = \frac{P_{\text{post}}}{b_0 \cdot d} \quad (\text{MPa})$$
  Allowable plain concrete two-way shear capacity per ACI 360R-10:
  $$v_{\text{allow}} = 0.17 \sqrt{f'_c} \quad (\text{MPa})$$

### 5. Continuous Aisle Storage Loading
- Maximum negative bending moment at center of aisle of width $W_{\text{aisle}}$ between two semi-infinite loaded storage bays of magnitude $q$:
  $$M_{\text{aisle}} = \frac{q}{2 \lambda^2} \exp\left(-\frac{\lambda W_{\text{aisle}}}{2}\right) \sin\left(\frac{\lambda W_{\text{aisle}}}{2}\right) \quad (\text{N}\cdot\text{mm/mm} = \text{kN}\cdot\text{m/m})$$
- Flexural stress:
  $$\sigma_{\text{uniform}} = \frac{6 |M_{\text{aisle}}|}{h^2} \quad (\text{MPa})$$
- **Critical Aisle Width:**
  $$W_{\text{crit}} = \frac{\pi}{2 \lambda} = \frac{\pi \ell}{\sqrt{2}} \quad (\text{mm})$$

### 6. Subgrade Drag Crack-Control Steel (ACI 360R-10 §6.5)
- **Subgrade Drag Equation:**
  $$A_s = \frac{\mu \cdot w \cdot L \cdot 1000}{2 f_s} \quad (\text{mm}^2/\text{m})$$
  where:
  - $\mu$ = subgrade friction coefficient ($1.5$ for granular base, $1.0$ with smooth slip sheet).
  - $w = \gamma_c \cdot (h / 1000)$ = slab self-weight ($\text{kPa}$).
  - $L$ = distance between contraction/free joints ($\text{m}$).
  - $f_s = 0.67 f_y$ = allowable tensile steel stress ($\text{MPa}$).

---

## Calibration Benchmarks

| Parameter | Benchmark 1: Heavy Industrial | Benchmark 2: Light Commercial | Benchmark 3: Logistics Terminal |
| :--- | :--- | :--- | :--- |
| **Slab Thickness $h$** | 220 mm | 150 mm | 280 mm |
| **Concrete Strength $f'_c$** | 32 MPa | 25 MPa | 35 MPa |
| **Subgrade Modulus $k$** | 45 MPa/m (~165 pci) | 30 MPa/m (~110 pci) | 60 MPa/m (~220 pci) |
| **Wheel Load $P_{\text{wheel}}$** | 38 kN (~8,500 lb) | 16 kN (~3,600 lb) | 60 kN (~13,500 lb) |
| **Tire Footprint ($b_w \times L_w$)** | 200 × 250 mm | 160 × 180 mm | 250 × 300 mm |
| **Joint Load Transfer $\eta$** | 30% (doweled) | 25% (doweled) | 35% (heavy dowels) |
| **Rack Post $P_{\text{post}}$** | 45 kN (~10,000 lb) | 18 kN (~4,000 lb) | 85 kN (~19,000 lb) |
| **Base Plate ($B_p \times L_p$)** | 150 × 150 mm | 120 × 120 mm | 200 × 200 mm |
| **Aisle Storage $q$** | 25 kPa | 12 kPa | 35 kPa |
| **Aisle Width $W_{\text{aisle}}$** | 2400 mm | 2000 mm | 2600 mm |
| **Joint Spacing $L_{\text{joint}}$** | 4.5 m | 3.5 m | 5.0 m |
| **Reinforcement** | 10M @ 300 mm (333 mm²/m) | WWF 6×6 W2.9/W2.9 (61 mm²/m)| 15M @ 300 mm (667 mm²/m) |
| **Relative Stiffness $\ell$** | 948 mm | 733 mm | 1074 mm |
| **Interior Wheel Stress $\sigma_i$** | 1.63 MPa (vs 2.06 MPa) | 1.48 MPa (vs 1.82 MPa) | 1.61 MPa (vs 1.83 MPa) |
| **Doweled Edge Stress $\sigma_e$** | 1.60 MPa (vs 2.06 MPa) | 1.46 MPa (vs 1.82 MPa) | 1.34 MPa (vs 1.83 MPa) |
| **Post Punching Shear $v_p$** | 0.20 MPa (vs 0.96 MPa) | 0.18 MPa (vs 0.85 MPa) | 0.22 MPa (vs 1.01 MPa) |
| **Governing Status** | **PASS (Max UR = 0.82)** | **PASS (Max UR = 0.82)** | **PASS (Max UR = 0.91)** |

---

## Limitations and Normative Caveats
1. **Plain Concrete Elastic Assumption:** The module evaluates slabs designed elastically to prevent bottom-surface flexural cracking under repeated wheel traffic. It does not perform yield-line post-cracking plastic analysis or fiber-reinforced residual flexural strength calculations.
2. **Subgrade Uniformity:** Subgrade support is modeled as a uniform Winkler foundation. Local soft spots, voids, pumping, or frost heave require geotechnical investigation and subgrade remediation.
3. **Curling and Thermal Gradients:** Differential shrinkage curling and vertical temperature gradients produce additional tensile stresses not superimposed in these basic load checks.
4. **Engineering Review Notice:** Beta preview module for design evaluation only. Not approved for professional engineering certification without independent site-specific verification by a licensed professional engineer.
