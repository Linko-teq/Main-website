# Slab-on-Grade Analysis (Archive 2) — Theory, Standard Provisions & Verification

Related workbook: `Excell Spreadsheets/Slab On Grade/GRDSLAB.xls` (`Linko-teq/Linkoteq_Excels`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `ACI 360R-06` / `ACI 360R-10` (*Guide to Design of Slabs-on-Ground*, American Concrete Institute):
    - **Chapter 5:** Construction and contraction joints, joint spacing guidelines, load transfer mechanisms, and dowel bar concrete bearing stress formulation (Friberg analysis).
    - **Chapter 6:** Subgrade reaction modulus $k$, concentrated vehicle/post flexural design methods, and surface bearing limits.
    - **Chapter 8:** Subgrade drag theory for shrinkage and temperature reinforcement sizing.
    - **Appendix 2:** Heavy industrial storage loading and critical aisle width formulation $W_{cr}$.
  - `PCA IS195.01D` (*Slab Thickness Design for Industrial Concrete Floors on Grade*, Robert G. Packard, Portland Cement Association, 1976):
    - Concrete modulus of rupture $MR$, design safety factor $FS$ (1.5 to 2.0), equivalent contact radius $b$, and single/dual wheel industrial floor thickness design.
    - Stationary uniform live load capacity formulation based on modulus of subgrade reaction.
  - `US Army TM 5-809-12 / Air Force Manual AFM 88-3, Chapter 15` (*Concrete Floor Slabs on Grade Subjected to Heavy Loads*, 1987):
    - Continuous wall line load capacity equations on elastic foundations for interior joints and free edges.
    - Stationary uniform live load capacity formulation and minimum slab thickness back-calculation.
  - `M. Hetényi` (*Beams on Elastic Foundations*, University of Michigan Press):
    - Foundation stiffness parameter $\lambda$ and maximum bending moment coefficient $B_{\lambda x} = 0.3224$ for infinite beam/strip on Winkler foundation.
  - `H.M. Westergaard` (1926/1948):
    - Classical thin-plate on elastic Winkler subgrade formulations for interior, edge, and corner concentrated load flexural stresses.
- **Lineage and Context:**
  - Clean-room TypeScript implementation of the comprehensive industrial concrete floor design workbook `GRDSLAB.xls`.
  - Evaluates concentrated post/wheel loading, dowel joint load transfer, continuous wall loading, and stationary uniform warehouse storage loading within a single verified engineering engine.

---

## Core Engineering Formulations

### 1. Material and Elastic Properties
- **Effective Load Radius $a$:**
  $$a = \sqrt{\frac{A_c}{\pi}}$$
  where $A_c$ is the wheel or base plate contact area ($\text{in.}^2$).
- **Modulus of Elasticity $E_c$:**
  $$E_c = 33 \cdot w_c^{1.5} \sqrt{f'_c} \quad (\text{psi})$$
  For normal-weight concrete ($w_c = 150\text{ pcf}$, $f'_c = 5000\text{ psi}$): $E_c = 4,286,826\text{ psi}$.
  *(Note: Wall line load and uniform load sheets follow the standard $E_c = 57000 \sqrt{f'_c}$ convention per ACI 318).*
- **Modulus of Rupture $MR$:**
  $$MR = 9.0 \sqrt{f'_c} \quad (\text{psi})$$
- **Poisson's Ratio:**
  $$m = 0.15$$
- **Radius of Relative Stiffness $L_r$ (Westergaard):**
  $$L_r = \left[\frac{E_c \cdot t^3}{12 (1 - m^2) k}\right]^{0.25} \quad (\text{in.})$$
  where $t$ is slab thickness (in.) and $k$ is subgrade reaction modulus (pci).
- **Equivalent Radius $b$ (Westergaard thick-plate shear correction):**
  $$b = \begin{cases} \sqrt{1.6 a^2 + t^2} - 0.675 t & \text{if } a < 1.724 t \\ a & \text{if } a \ge 1.724 t \end{cases}$$

---

### 2. Case 1: Concentrated Wheel & Post Load Checks

#### A. Flexural Tensile Stresses ($f_b$)
- **Interior Load (Westergaard / Ref 1):**
  $$f_{b,\text{int}} = \frac{3 P (1 + m)}{2 \pi t^2} \left[\ln\left(\frac{L_r}{b}\right) + 0.6159\right]$$
- **Interior Load (Yoder & Witczak / PCA IS195.01D):**
  $$f_{b2} = \frac{0.316 P}{t^2} \left[4 \log_{10}\left(\frac{L_r}{b}\right) + 1.069\right]$$
- **Corner Load (Ref 1):**
  $$f_{b,\text{corner}} = \frac{3 P}{t^2} \left[1 - \left(\frac{1.772 a}{L_r}\right)^{0.72}\right]$$
- **Edge Load — Circular Footprint (Ref 1):**
  $$f_{b,\text{edge,circ}} = \frac{3(1+m)P}{\pi(3+m)t^2} \left[\ln\left(\frac{E_c t^3}{100 k a^4}\right) + 1.84 - \frac{4m}{3} + \frac{1-m}{2} + 1.18(1+2m)\frac{a}{L_r}\right]$$
- **Edge Load — Semi-Circular Footprint (Ref 1):**
  $$f_{b,\text{edge,semi}} = \frac{3(1+m)P}{\pi(3+m)t^2} \left[\ln\left(\frac{E_c t^3}{100 k a^4}\right) + 3.84 - \frac{4m}{3} + (1+2m)\frac{a}{2 L_r}\right]$$
- **Allowable Flexural Stress:**
  $$F_b(\text{allow}) = \frac{MR}{FS}$$
  where $FS$ is the design safety factor ($FS = 1.5$ to $2.0$). Utilization: $f_b / F_b(\text{allow}) \le 1.0$.

#### B. Surface Bearing Stress ($f_p$)
- **Actual Bearing Stress:**
  $$f_p = \frac{P}{A_c}$$
- **Allowable Bearing Stress (ACI 360R-10 §6.3):**
  $$F_p(\text{allow}) = \begin{cases} 4.2 \cdot MR & \text{for interior loading} \\ 2.1 \cdot MR & \text{for edge and corner loading} \end{cases}$$
  Utilization: $f_p / F_p(\text{allow}) \le 1.0$.

#### C. Two-Way Punching Shear Stress ($f_v$)
- **Critical Perimeter $b_o$:**
  $$b_o = 4 \sqrt{A_c} \quad (\text{in.})$$
- **Actual Shear Stress:**
  $$f_v = \begin{cases} \frac{P}{t (b_o + 4 t)} & \text{interior load} \\ \frac{P}{t (0.75 b_o + 2 t)} & \text{edge load} \\ \frac{P}{t (0.5 b_o + t)} & \text{corner load} \end{cases}$$
- **Allowable Shear Stress (PCA / ACI 360R):**
  $$F_v(\text{allow}) = 0.27 \cdot MR$$
  Utilization: $f_v / F_v(\text{allow}) \le 1.0$.

---

### 3. Shrinkage & Temperature Reinforcement (Subgrade Drag Method)
- **Slab Dead Weight $W$:**
  $$W = w_c \left(\frac{t}{12}\right) \quad (\text{psf})$$
- **Allowable Steel Tensile Stress $f_s$:**
  $$f_s = 0.75 \cdot f_y \quad (\text{psi})$$
- **Required Reinforcing Area $A_s$ (ACI 360R §8.2):**
  $$A_s = \frac{F \cdot L \cdot W}{2 \cdot f_s} \quad (\text{in.}^2/\text{ft})$$
  where $F$ is subgrade friction factor ($1.5$ to $2.0$) and $L$ is joint spacing (ft).

---

### 4. Construction Joint Dowel Bar Load Transfer
- **Applicable Distance $L_e$:**
  $$L_e = 1.0 \cdot L_r \quad (\text{in.})$$
- **Effective Number of Dowels $N_e$:**
  $$N_e = 1.0 + 2 \sum_{n=1}^{\lfloor L_e / s \rfloor} \left(1 - \frac{n \cdot s}{L_e}\right)$$
- **Transferred Load Across Joint $P_t$:**
  $$P_t = 0.50 \cdot P \quad (\text{lbs})$$
- **Critical Dowel Shear Demand $P_c$:**
  $$P_c = \frac{P_t}{N_e} \quad (\text{lbs})$$
- **Dowel Section Properties & Foundation Factor $\beta$:**
  $$I_b = \frac{\pi d_b^4}{64}, \quad \beta = \left[\frac{k_c \cdot d_b}{4 E_b I_b}\right]^{0.25} \quad (\text{in.}^{-1})$$
  where $k_c = 1.5 \times 10^6\text{ psi}$ (concrete modulus of dowel support) and $E_b = 29 \times 10^6\text{ psi}$ (steel modulus).
- **Actual Dowel Bearing Stress on Concrete $f_d$ (Friberg Formula):**
  $$f_d = k_c \left[\frac{P_c (2 + \beta z)}{4 \beta^3 E_b I_b}\right] \quad (\text{psi})$$
  where $z$ is the joint opening width (in.).
- **Allowable Dowel Bearing Stress $F_d(\text{allow})$ (ACI 360R §5.3):**
  $$F_d(\text{allow}) = \left(\frac{4 - d_b}{3}\right) f'_c \quad (\text{psi})$$
  Utilization: $f_d / F_d(\text{allow}) \le 1.0$.

---

### 5. Case 2: Continuous Wall Line Load (Hetényi Elastic Foundation)
- **Unit Strip Section Properties:**
  $$b = 12\text{ in.}, \quad S = \frac{b t^2}{6}, \quad I = \frac{b t^3}{12}$$
- **Elastic Foundation Stiffness Factor $\lambda$:**
  $$\lambda = \left[\frac{k \cdot b}{4 E_c I}\right]^{0.25} \quad (\text{in.}^{-1})$$
- **Allowable Concrete Bending Stress under Wall:**
  $$F_b = 1.6 \sqrt{f'_c} \quad (\text{psi})$$
- **Allowable Center Wall Load $P_c$:**
  $$P_c = 4 \cdot F_b \cdot S \cdot \lambda \quad (\text{lb/ft})$$
- **Allowable Free Edge Wall Load $P_e$:**
  $$P_e = \frac{F_b \cdot S \cdot \lambda}{B_{\lambda x}} \quad (\text{lb/ft})$$
  where $B_{\lambda x} = 0.3224$ is Hetényi's maximum bending moment coefficient at $x = \pi / (4 \lambda)$.
  Utilization: $P_{\text{wall}} / P_c \le 1.0$ and $P_{\text{wall}} / P_e \le 1.0$.

---

### 6. Case 3: Stationary Uniform Live Load (Warehouse Storage)
- **Critical Aisle Width $W_{cr}$ (ACI 360R-06 Appendix 2):**
  $$W_{cr} = \frac{2.209 \cdot L_r}{12} \quad (\text{ft})$$
- **Allowable Uniform Live Load — Ref 1 (US Army TM 5-809-12):**
  $$w_{LL}(\text{allow})_1 = 257.876 \cdot F_b \sqrt{\frac{k \cdot t}{E_c}} \quad (\text{psf})$$
- **Allowable Uniform Live Load — Ref 2 (Packard / PCA IS195.01D):**
  $$w_{LL}(\text{allow})_2 = 0.123 \cdot F_b \sqrt{k \cdot t} \quad (\text{psf})$$
- **Required Minimum Slab Thickness $t_{\min}$:**
  $$t_{\min,1} = \frac{E_c}{k} \left(\frac{w_{LL}}{257.876 F_b}\right)^2, \quad t_{\min,2} = \frac{1}{k} \left(\frac{w_{LL}}{0.123 F_b}\right)^2 \quad (\text{in.})$$

---

## Verification Evidence & Benchmark Parity

All 8 benchmarks in `tests/linkoteq-modules-slab-on-grade-analysis-archive-2.test.ts` pass with 0.000% analytical parity against the baseline workbook `GRDSLAB.xls`:

| Benchmark | Configuration | Governing Parameter | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BM1** | Base Case ($P=12.5\text{ kips}, t=8", f'_c=5\text{ ksi}, k=100\text{ pci}$) | $f_{b1}=267.58\text{ psi}, L_r=36.99", b=5.65", f_d=5299.1\text{ psi}$ | $0.000\%$ parity with `Slab on Grade` R28-R85 | **PASS** |
| **BM2** | Continuous Wall Load ($P=800\text{ plf}, t=8", k=100\text{ pci}$) | $\lambda=0.02008\text{ in.}^{-1}, P_c=1040.3\text{ plf}, P_e=806.7\text{ plf}$ | $0.000\%$ parity with `Wall Load` R31-R44 | **PASS** |
| **BM3** | Uniform Storage Load ($w_{LL}=850\text{ psf}, t=6", k=100\text{ pci}$) | $W_{cr}=5.25\text{ ft}, w_{\text{allow},1}=946.8\text{ psf}, w_{\text{allow},2}=857.5\text{ psf}$ | $0.000\%$ parity with `Unif. Load` R8-R26 | **PASS** |
| **BM4** | AASHTO H-20 Highway Truck ($16\text{ kip wheel}, 160\text{ in.}^2$) | Interior flexure & punching capacity on $9"$ slab | $f_b \le F_b$, Punching $f_v \le F_v$ | **PASS** |
| **BM5** | Corner & Free Edge Wheel Loading | Corner tensile stress & edge bearing limit ($2.1 MR$) | Formula reproduced across all positions | **PASS** |
| **BM6** | Dowel Joint Gap Sensitivity ($z=1.0", s=24"$) | Dowel bearing exceedance on concrete | Correctly triggers FAIL ($f_d > F_d$) | **PASS** |
| **BM7** | Slender $4"$ Slab Geometry Warning | ACI 360R minimum vehicular slab thickness guideline | Flags design disclosure notice | **PASS** |
| **BM8** | Strict Boundary Rejection & Type Coercion | Non-finite values, negative thickness, invalid $k$ | Strict exceptions thrown with zero `@ts-ignore` | **PASS** |

---

## Operational Disclosures & Limitations
1. **Engineering Readiness:** Classified as **BETA** (canonical lifecycle: **Development Preview**).
2. **Geotechnical Sensitivity:** Modulus of subgrade reaction $k$ should be established from plate load tests (ASTM D1196 / D1195) or correlated from CBR / resilient modulus per site geotechnical report.
3. **Joint Detailing:** Dowel alignment, lubrication of one end, and joint sawing depth ($t/4$) must strictly conform to ACI 302.1R and ACI 360R detailing standards.
4. **Professional Stamped Engineering:** This calculation preview serves preliminary structural analysis and education. A licensed Professional Engineer (PE / P.Eng.) must review and seal final contract documents.
