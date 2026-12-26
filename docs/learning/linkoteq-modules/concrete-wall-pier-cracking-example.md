# Concrete Wall Pier Cracking Example — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/concrete-wall-pier-cracking-example` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/Example pier cracking.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA-A23.3-94` / `CSA A23.3-04` / `CSA A23.3:19` (Design of Concrete Structures):
    - Clause 8.6.2.2: Concrete Modulus of Elasticity:
      $$E_c = (3300 \sqrt{f'_c} + 6900) \left(\frac{\gamma_c}{2300}\right)^{1.5}\text{ (MPa)}$$
    - Clause 8.6.4: Concrete Modulus of Rupture for normal-density concrete ($\lambda = 1.0$):
      $$f_{cr} = 0.6 \lambda \sqrt{f'_c}\text{ (MPa)}$$
    - Clause 10.14, 10.15, 14, 21: In-plane flexural and axial stiffness reduction for concrete shear wall piers subjected to combined axial gravity and lateral seismic/wind overturning moments.
    - Modified Compression Field Theory (MCFT) / Vecchio-Collins tensile strain softening formulation for effective axial and membrane shear stiffness under net axial tension:
      $$\frac{A_e}{A_g} = \frac{1}{1 + \sqrt{500 \varepsilon_{cc}}}$$
  - `NBCC` (National Building Code of Canada) Part 4:
    - Lateral drift limits, P-delta stability, and dynamic response-spectrum seismic force distribution requiring cracked cross-sectional property modifiers in commercial finite element solvers (such as CSI ETABS or SAP2000).
- **Lineage and Context:**
  - Direct reproduction and numerical verification against the Linkoteq benchmark workbook:
    `Example pier cracking.xls` (Sheet `W202`), authored by Agha Hasan, Yolles Partnership Inc. (Toronto, Ontario).
  - Contains rigorous pier cracking evaluations across 45 storeys and 24 load combinations on shear wall Pier 202, defining the exact ETABS shell property modifiers ($m_{22}, f_{22}, f_{12}$) needed for accurate building periods and drift predictions.

---

## Core Engineering Formulations

### 1. Uncracked Gross Section Properties
- Gross cross-sectional area:
  $$A_g = L_w \cdot h\text{ (mm}^2\text{)}$$
- Second moment of area about the in-plane major bending axis:
  $$I_g = \frac{h \cdot L_w^3}{12}\text{ (mm}^4\text{)}$$
- Elastic section modulus:
  $$S_g = \frac{h \cdot L_w^2}{6}\text{ (mm}^3\text{)}$$
- In-plane cracking moment:
  $$M_{cr} = f_{cr} \cdot S_g \cdot 10^{-6}\text{ (kN}\cdot\text{m)}$$

---

### 2. In-Plane Loading Demands & Eccentricity
- Axial load $P$ (kN), where compression is defined as negative ($P \le 0$) and net tension is defined as positive ($P > 0$).
- Applied overturning bending moment $M$ (kN·m).
- In-plane eccentricity:
  $$e = \frac{|M| \cdot 1000}{|P|}\text{ (mm)}$$
- Non-dimensional eccentricity ratio:
  $$\frac{e}{L_w} = \frac{|M| \cdot 1000}{|P| \cdot L_w}$$

---

### 3. In-Plane Stiffness Under Net Compression ($P \le 0$)
- In-plane flexural cracking parameter (CAN/CSA-A23.3 Eqn 3.3):
  $$\text{term1} = 0.27 + 0.63 \left( \frac{1}{6 (e/L_w)} + \frac{M_{cr}}{|M|} \right)^4$$
  where $\frac{1}{6 (e/L_w)} = \frac{P / A_g}{6 |M| / (h L_w^2)}$ represents the axial compression stress relative to extreme-fiber flexural stress.
- Compression interaction boundary:
  $$\text{term2} = 1.20 - 1.40 \left(\frac{e}{L_w}\right)$$
- Cracking and modifier verdict:
  - If $\text{term1} > 1.0$ or $\text{term2} > 1.0$ (or $|M| = 0$):
    Section remains uncracked:
    $$\frac{I_e}{I_g} = 1.0, \quad \frac{A_e}{A_g} = 1.0$$
  - Otherwise:
    Section is cracked in compression:
    $$\frac{I_e}{I_g} = \max(\text{term1}, \text{term2}), \quad \frac{A_e}{A_g} = 1.0$$
    The flexural stiffness reduction is bounded between $0.27$ and $1.00$.

---

### 4. In-Plane Stiffness Under Net Tension ($P > 0$)
Under net axial tension, Eqn 3.3 does not apply. Instead, flexural and axial stiffness are determined from sectional curvature and MCFT tension softening:
- Flexural effective moment of inertia from curvature demand $\phi$ ($10^{-6}\text{ rad/mm}$):
  $$I_e = \frac{|M| \cdot 10^{12}}{E_c \cdot \phi}\text{ (mm}^4\text{)}$$
  $$\frac{I_e}{I_g} = \min\left(1.0, \frac{|M| \cdot 10^{12}}{E_c \cdot \phi \cdot I_g}\right)$$
- Average tensile millistrain:
  $$\varepsilon_{cc} = \frac{|P| \cdot 10^6}{L_w \cdot h \cdot E_c}\text{ (millistrain, } 10^{-3}\text{)}$$
- Effective tension area reduction factor (Vecchio-Collins / MCFT softening):
  $$\frac{A_e}{A_g} = \frac{1}{1 + \sqrt{500 \varepsilon_{cc}}}$$
  $$A_e = \frac{A_e}{A_g} \cdot A_g\text{ (mm}^2\text{)}$$

---

### 5. ETABS Finite Element Property Modifiers
For 2D and 3D plate/shell wall elements in ETABS:
| ETABS Modifier | Coordinate Action | Value Assigned | Structural Role |
| :--- | :--- | :--- | :--- |
| **m22** | In-plane major flexure | $I_e / I_g$ ($0.15$ to $1.00$) | Controls building lateral drift and natural vibration periods |
| **f22** | Vertical membrane axial | $A_e / A_g$ ($0.14$ to $1.00$) | Controls axial column shortening and tension elongation |
| **f12** | In-plane shear membrane | $A_e / A_g$ ($0.14$ to $1.00$) | Transfers story shear across cracked wall web |
| **m11 / m12** | Out-of-plane flexure & twist | $0.25$ | CSA A23.3 standard recommendation for out-of-plane slab action |

---

## Independent Benchmark Parity (Yolles Partnership Workbook)

| Benchmark Case | Storey & Pier | $P$ (kN) | $M$ (kN·m) | $e/L_w$ | Workbook $I_e/I_g$ | Linkoteq $I_e/I_g$ | Workbook $A_e/A_g$ | Linkoteq $A_e/A_g$ | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Row 6 (LC 1)** | 45TH Pier 202 | $-746.0$ | $17,930$ | $18.4883$ | $0.270001$ | $0.270001$ | $1.0000$ | $1.0000$ | **MATCH** |
| **Row 681 (LC 4)** | 17TH Pier 202 | $-1.0$ | $35,380$ | $6317.86$ | $0.276078$ | $0.276078$ | $1.0000$ | $1.0000$ | **MATCH** |
| **Row 682 (LC 5)** | 17TH Pier 202 | $-7,460.0$ | $17,930$ | $0.4292$ | $0.917050$ | $0.917050$ | $1.0000$ | $1.0000$ | **MATCH** |
| **Row 687 (LC 10)**| 17TH Pier 202 | $-1,645.7$ | $18,270$ | $1.9825$ | $0.413579$ | $0.413579$ | $1.0000$ | $1.0000$ | **MATCH** |
| **Row 7 (LC 2)** | 45TH Pier 202 | $-51.5$ | $35.0$ | $0.5236$ | $1.000000$ | $1.000000$ | $1.0000$ | $1.0000$ | **MATCH (Uncracked)** |
| **Row 11 (LC 6)** | 45TH Pier 202 | $+23.0$ | $8.26$ | N/A | $0.157300$ | $0.157300$ | $0.532452$ | $0.532452$ | **MATCH (Tension)** |
| **Row 589 (LC 8)** | 20TH Pier 202 | $+314.8$ | $-34.5$ | N/A | $0.603472$ | $0.603472$ | $0.264226$ | $0.264226$ | **MATCH (Tension)** |
| **Row 599 (LC 18)**| 20TH Pier 202 | $+1,469.0$| $5.0$ | N/A | $0.174919$ | $0.174919$ | $0.142538$ | $0.142538$ | **MATCH (Tension)** |
