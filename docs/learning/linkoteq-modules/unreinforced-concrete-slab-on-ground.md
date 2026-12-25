# Unreinforced Concrete Slab on Ground — ACI 360R-06 & PCA Plain Concrete Theory

Related workbook: `/learning/workbooks/unreinforced-concrete-slab-on-ground` (`Linko-teq/Linkoteq_Excels`: `Unreinforced Concrete Slab on Ground`).

## Engineering Scope and Standard Provisions
- **Standards & Specifications:** `ACI 360R-06 Design of Slabs-on-Ground` (Chapter 5: Plain concrete slabs on ground), `ACI 318-19 Building Code Requirements for Structural Concrete` (Chapter 14: Plain Concrete), `Portland Cement Association (PCA) Concrete Floors on Ground (EB075)`, and `Westergaard / Hetenyi Elastic Foundation Formulations`.
- **Primary Design Concept:** Unreinforced (plain structural concrete) slabs-on-ground supported continuously on a uniform Winkler elastic subgrade characterized by modulus of subgrade reaction $k$. Flexural tension capacity is governed by plain concrete modulus of rupture $f_r$ divided by a code-prescribed factor of safety ($FS$).
- **Crack Control Mechanism:** In unreinforced slabs, no continuous steel reinforcement is provided to restrain drying shrinkage or resist bending moments. Drying shrinkage and thermal contraction strains are controlled purely through contraction joint layout, limiting panel dimensions to $24 \cdot h$ to $30 \cdot h$ (maximum 4.5 m / 15 ft) and aspect ratios to $L/W \le 1.25$ to induce controlled relief cracks beneath early sawcuts.
- **Applicable Loading Cases:**
  1. **Concentrated Wheel Loads (Forklifts & Vehicles):** Interior loading, jointed/edge loading (unreinforced sawcut aggregate interlock, doweled joint, or free isolation edge), and corner loading.
  2. **Warehouse Rack Post Loads:** Concentrated upright post loads on base plates, checking interior flexural tension and two-way punching shear through the plain concrete slab.
  3. **Continuous Storage Aisle Loads:** Semi-infinite uniform bay loading with variable aisle widths, checking peak negative moment in the aisle.
  4. **Subgrade Soil Bearing:** Maximum contact pressure directly below concentrated loads evaluated against allowable soil bearing capacity $q_a$.
  5. **Contraction Joint Detailing:** Maximum recommended joint spacing ($30 \cdot h$, max 4.5 m), minimum sawcut depth ($\ge h/4$, min 30 mm), and aspect ratio limit ($L/W \le 1.25$).
  6. **Drying Shrinkage & Aggregate Interlock:** Expected joint opening calculated from drying shrinkage strain ($\epsilon_{sh}$) and subgrade restraint ($C$). Aggregate interlock load transfer threshold evaluated at $0.9$ mm ($0.035$ in).

---

## Analytical Formulations

### 1. Concrete & Subgrade Parameters
- **Concrete Elastic Modulus:**
  $$E_c = 4700 \sqrt{f'_c} \quad (\text{MPa})$$
- **Modulus of Rupture (Plain Concrete):**
  $$f_r = 0.62 \sqrt{f'_c} \quad (\text{MPa})$$
  *(per ACI 318-19 §19.2.3.1 and ACI 360R-06 §5.2)*
- **Flexural Rigidity of Slab:**
  $$D = \frac{E_c \cdot h^3}{12 (1 - \nu^2)} \quad (\text{N}\cdot\text{mm})$$
  where $\nu = 0.15$ (concrete Poisson's ratio) and $h$ is slab thickness in mm.
- **Radius of Relative Stiffness (Westergaard):**
  $$\ell = \sqrt[4]{\frac{D}{k}} \quad (\text{mm})$$
  where $k$ is converted to $\text{N/mm}^3$ ($1 \text{ MPa/m} = 10^{-3} \text{ N/mm}^3$).
- **Characteristic Foundation Parameter (Hetenyi):**
  $$\lambda = \frac{1}{\sqrt{2} \cdot \ell} \quad (\text{mm}^{-1})$$

### 2. Allowable Flexural Tensile Stresses (Plain Concrete)
- **Wheel Loads:** $f_{t,\text{allow,wheel}} = f_r / FS_{\text{wheel}}$ (typically $FS = 1.70$ to $2.00$ for high-repetition industrial traffic).
- **Rack Posts:** $f_{t,\text{allow,post}} = f_r / FS_{\text{post}}$ (typically $FS = 1.50$ for stationary pallet racks).
- **Uniform Storage Aisle:** $f_{t,\text{allow,uniform}} = f_r / FS_{\text{uniform}}$ (typically $FS = 1.50$).

### 3. Concentrated Wheel Loading (Westergaard Theory)
- **Equivalent Circular Contact Radius:**
  $$a = \sqrt{\frac{b_w \cdot L_w}{\pi}} \quad (\text{mm})$$
- **Equivalent Thick-Plate Shear Radius $b_0$:**
  $$\begin{cases} b_0 = \sqrt{1.6 a^2 + h^2} - 0.675 h & \text{if } a < 1.724 h \\ b_0 = a & \text{if } a \ge 1.724 h \end{cases}$$

- **Interior Load Flexural Stress:**
  $$\sigma_i = \frac{3 (1 + \nu) P_{\text{wheel}}}{2 \pi h^2} \left[ \ln\left(\frac{2 \ell}{b_0}\right) + 0.6159 \right] \quad (\text{MPa})$$

- **Free Edge Load Stress:**
  $$\sigma_{e,\text{free}} = \frac{3 (1 + \nu) P_{\text{wheel}}}{\pi (3 + \nu) h^2} \left[ \ln\left(\frac{E_c h^3}{100 k a^4}\right) + 1.84 - \frac{4\nu}{3} + \frac{1-\nu}{2} + 1.18(1+2\nu)\left(\frac{a}{\ell}\right) \right]$$

- **Joint Load Transfer Efficiency ($\eta$):**
  - **Doweled Joint:** $\eta = 0.25$
  - **Unreinforced Sawcut Joint:** Relies on aggregate interlock. If expected joint opening $\Delta \le 0.9$ mm:
    $$\eta = 0.15 \left(1 - \frac{\Delta}{0.9}\right)$$
    If $\Delta > 0.9$ mm, aggregate interlock is lost ($\eta = 0$).
  - **Free Isolation Edge:** $\eta = 0$
  - Resulting edge stress: $\sigma_{e,\text{joint}} = \sigma_{e,\text{free}} \cdot (1 - \eta)$

- **Corner Load Stress (Top Surface Tension):**
  $$\sigma_c = \frac{3 P_{\text{wheel}}}{h^2} \left[ 1 - \left(\frac{a \sqrt{2}}{\ell}\right)^{0.6} \right] \quad (\text{MPa})$$

- **Subgrade Deflection and Contact Bearing Pressure:**
  $$w_i = \frac{P_{\text{wheel}}}{8 k \ell^2} \quad (\text{mm})$$
  $$q_{\text{soil}} = k \cdot w_i = \frac{P_{\text{wheel}}}{8 \ell^2} \quad (\text{kPa})$$

### 4. Warehouse Rack Post & Plain Concrete Two-Way Punching Shear
- Interior bending stress under post base plate ($B_p \times L_p$) computed via Westergaard interior formulation with equivalent radius $b_{0,\text{post}}$.
- **Plain Concrete Two-Way Punching Shear (ACI 318-19 §14.5.3 / ACI 360R-06 §5.4):**
  Critical perimeter at $d/2 = h/2$ from face of plate (effective depth $d = h$ for unreinforced concrete):
  $$b_0 = 2 (B_p + h) + 2 (L_p + h) \quad (\text{mm})$$
  Punching shear stress:
  $$v_p = \frac{P_{\text{post}}}{b_0 \cdot h} \quad (\text{MPa})$$
  Allowable plain concrete two-way shear capacity per ACI 318-19 §14.5.3.1:
  $$v_{\text{allow}} = 0.11 \lambda_c \sqrt{f'_c} \quad (\text{MPa})$$

### 5. Continuous Aisle Storage Loading
- Maximum negative bending moment at center of aisle of width $W_{\text{aisle}}$ between two semi-infinite loaded storage bays of magnitude $q$:
  $$M_{\text{aisle}} = \frac{q}{2 \lambda^2} \exp\left(-\frac{\lambda W_{\text{aisle}}}{2}\right) \sin\left(\frac{\lambda W_{\text{aisle}}}{2}\right) \quad (\text{N}\cdot\text{mm/mm} = 10^{-3} \text{ kN}\cdot\text{m/m})$$
- Flexural tensile stress on top slab surface:
  $$\sigma_{\text{uniform}} = \frac{6 |M_{\text{aisle}}|}{h^2} \quad (\text{MPa})$$
- **Critical Aisle Width:**
  $$W_{\text{crit}} = \pi \ell \quad (\text{mm})$$

### 6. Contraction Joint Detailing & Drying Shrinkage (ACI 360R-06 §5.2)
- **Maximum Recommended Joint Spacing:**
  $$S_{\max} = \min(30 \cdot h, 4500 \text{ mm})$$
- **Panel Aspect Ratio:**
  $$\frac{L_{\text{panel}}}{W_{\text{panel}}} \le 1.25 \quad (\text{maximum } 1.50)$$
- **Minimum Sawcut Depth:**
  $$d_{\text{saw}} \ge \max(h/4, 30 \text{ mm})$$
- **Expected Contraction Joint Opening:**
  $$\Delta = C_{\text{subgrade}} \cdot L_{\text{joint}} \cdot \epsilon_{sh} \quad (\text{mm})$$
  where $C_{\text{subgrade}} \approx 0.65$ (subgrade restraint factor) and $\epsilon_{sh} \approx 0.0004 - 0.0005$.

---

## Calibration Benchmarks

| Parameter | Benchmark 1: Light Warehouse | Benchmark 2: Commercial Retail | Benchmark 3: Industrial Storage |
| :--- | :--- | :--- | :--- |
| **Slab Thickness $h$** | 150 mm | 175 mm | 225 mm |
| **Concrete Strength $f'_c$** | 28 MPa | 30 MPa | 35 MPa |
| **Subgrade Modulus $k$** | 35 MPa/m (~130 pci) | 40 MPa/m (~147 pci) | 55 MPa/m (~203 pci) |
| **Wheel Load $P_{\text{wheel}}$** | 14 kN (~3,150 lb) | 24 kN (~5,400 lb) | 38 kN (~8,540 lb) |
| **Tire Footprint ($b_w \times L_w$)** | 160 × 180 mm | 180 × 220 mm | 220 × 260 mm |
| **Post Load $P_{\text{post}}$** | 20 kN (~4,500 lb) | 40 kN (~9,000 lb) | 65 kN (~14,600 lb) |
| **Base Plate ($B_p \times L_p$)** | 160 × 160 mm | 180 × 180 mm | 200 × 200 mm |
| **Uniform Aisle Load $q$** | 15 kPa (~315 psf) | 20 kPa (~418 psf) | 30 kPa (~625 psf) |
| **Aisle Width $W_{\text{aisle}}$** | 2200 mm | 2400 mm | 2800 mm |
| **Joint Spacing ($L \times W$)** | 3.0 × 3.0 m | 3.5 × 3.5 m | 4.0 × 4.0 m |
| **Sawcut Depth $d_{\text{saw}}$** | 40 mm ($\ge 37.5$ mm) | 45 mm ($\ge 43.8$ mm) | 60 mm ($\ge 56.3$ mm) |
| **Overall Status** | **PASS** | **PASS** | **PASS** |

---

## Engineering Assumptions and Boundaries
1. **Unreinforced Plain Concrete:** Relies solely on concrete modulus of rupture in flexural tension ($f_r = 0.62 \sqrt{f'_c}$) with no bonded steel rebar. Not suitable for post-cracking moment redistribution.
2. **Elastic Winkler Subgrade:** Modulus of subgrade reaction $k$ represents uniform, well-compacted subbase. Non-uniform settlement, localized soft spots, and pumping must be prevented with proper subbase drainage and compaction.
3. **Contraction Jointing:** Joints must be sawcut early (typically 4 to 12 hours after finishing with conventional saws, or 1 to 4 hours with early-entry dry-cut saws) to establish relief planes before random drying shrinkage cracking occurs.
4. **Aggregate Interlock:** Valid only for tight joints ($\Delta \le 0.9$ mm / $0.035$ in). In slabs with wider joint spacing or low aggregate interlock, smooth dowel bars must be provided.
5. **Non-PE Disclaimer:** Technical preview for engineering review, comparative analysis, and educational evaluation only. Stamped professional engineering review by a licensed P.Eng. / PE is required before construction.
