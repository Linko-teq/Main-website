# Plated I-Section Properties and Flexural Capacity — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/plated-i-section-properties-and-flexural-capacity` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/PLATED-I-SECTION.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01 / S16-14 / S16:19` (Limit States Design of Steel Structures):
    - Clause 11: Width-to-thickness ratio limits for base I-beam elements in compression & section classification (Class 1, 2, 3, or 4).
    - Clause 13.5 & 13.6: Factored flexural resistance $M_{rx}$, multi-material plastic moment $M_p$, yield moment $M_y$, and elastic lateral-torsional buckling moment $M_u$ with warping constant $C_w$ and St. Venant torsional constant $J$.
    - Clause 13.4.1: Factored web shear resistance for unstiffened and stiffened web panels without tension field action ($V_{r,end}$) and with tension field action post-buckling reserve ($V_{r,int}$).
    - Clause 13.13: Fillet weld shear resistance under longitudinal shear flow at the flange-reinforcing plate interfaces (E480XX / E49XX electrodes).
    - Clause 19: Built-up member detailing, maximum fastener and intermittent weld pitch spacing ($s = 300\text{ mm}$ pitch).
  - `CSA S16.1-94` (Limit States Design of Steel Structures — SI Metric Units).
- **Lineage and Context:**
  - Direct clean-room analytical implementation and normative verification against the Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu / CEU / KAT (`PLATED-I-SECTION.xls`, Project T02N600).
  - Specifically designed for retrofitting existing wide-flange shapes (W, S, M) or fabricated welded wide-flange girders (WWF) when headroom is restricted. By affixing four reinforcing plates to the inside faces of the top and bottom flanges (two on either side of the web), the total member depth $D_{tot} = d$ remains completely unchanged, avoiding interference with architectural ceilings, mechanical ductwork, or composite concrete slabs above.
  - Accounts for differing steel yield strengths between the base beam ($F_{yb}$, e.g. 350 MPa) and reinforcing plates ($F_{yp}$, e.g. 300 MPa).

---

## Core Engineering Formulations

### 1. Cross-Sectional Geometry & Doubly Symmetric Axes
- **Base Dimensions:**
  - Base I-beam: flange width $b$, flange thickness $t$, total depth $d$, web thickness $w$, clear web height $h = d - 2t$, base area $A_s$, base inertia $I_{xb}$, plastic modulus $Z_{xb}$, weak-axis inertia $I_{yb}$, weak-axis plastic modulus $Z_{yb}$.
  - Four internal reinforcing plates: width $b_1$, thickness $t_1$, individual area $A_p = b_1 t_1$.
  - Total composite cross-sectional area:
    $$A_{tot} = A_s + 4 A_p\text{ (mm}^2\text{)}$$
  - Total section depth:
    $$D_{tot} = d\text{ (mm, unchanged)}$$
  - Nominal linear mass:
    $$m = A_{tot} \times 7.85 \times 10^{-3}\text{ (kg/m)}$$

- **Neutral Axis Alignment:**
  - Because four identical plates are positioned symmetrically about both the horizontal X-axis and vertical Y-axis, both the Centroidal Neutral Axis (CNA) and Plastic Neutral Axis (PNA) remain at exact mid-depth:
    $$y_1 = y_2 = YP_1 = YP_2 = \frac{d}{2}\text{ (mm)}$$
  - Vertical lever arm from CNA to reinforcing plate centroid:
    $$y_{bar} = \frac{d}{2} - t - \frac{t_1}{2}\text{ (mm)}$$
  - Horizontal lever arm from minor Y-axis to reinforcing plate centroid:
    - Default edge distance (plate flush against web stem):
      $$\text{edge\_dist}_{default} = \frac{b - w}{2} - b_1\text{ (mm)}$$
    - Lever arm for custom edge distance:
      $$x_{bar} = \frac{b}{2} - \text{edgeDistanceMm} - \frac{b_1}{2}\text{ (mm)}$$

- **Composite Moments of Inertia & Section Moduli:**
  - Major-Axis Inertia ($I_x$):
    $$I_x = I_{xb} + 4 \left( \frac{b_1 t_1^3}{12} + A_p y_{bar}^2 \right) \times 10^{-6}\text{ (10}^6\text{ mm}^4\text{)}$$
  - Major-Axis Section Modulus ($S_x$):
    $$S_x = \frac{I_x \cdot 10^3}{d / 2}\text{ (10}^3\text{ mm}^3\text{)}$$
  - Minor-Axis Inertia ($I_y$):
    $$I_y = I_{yb} + 4 \left( \frac{t_1 b_1^3}{12} + A_p x_{bar}^2 \right) \times 10^{-6}\text{ (10}^6\text{ mm}^4\text{)}$$
  - Minor-Axis Section Modulus ($S_y$):
    $$S_y = \frac{I_y \cdot 10^3}{b / 2}\text{ (10}^3\text{ mm}^3\text{)}$$
  - Radii of Gyration ($r_x, r_y$):
    $$r_x = \sqrt{\frac{I_x \cdot 10^6}{A_{tot}}},\quad r_y = \sqrt{\frac{I_y \cdot 10^6}{A_{tot}}}\text{ (mm)}$$

---

### 2. Plastic Moduli & Multi-Material Flexural Capacities
- **Plastic Section Moduli ($Z_x, Z_y$):**
  $$Z_x = Z_{xb} + \frac{4 A_p y_{bar}}{1000}\text{ (10}^3\text{ mm}^3\text{)}$$
  $$Z_y = Z_{yb} + \frac{4 A_p x_{bar}}{1000}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Multi-Material Plastic Moment ($M_p$) & Yield Moment ($M_y$):**
  - Accounts for base beam yield strength $F_{yb}$ and reinforcing plate yield strength $F_{yp}$:
    $$M_p = \frac{Z_{xb} \cdot 10^3 \cdot F_{yb} + (Z_x - Z_{xb}) \cdot 10^3 \cdot F_{yp}}{10^6}\text{ (kN}\cdot\text{m)}$$
    $$M_y = \frac{S_{xb} \cdot 10^3 \cdot F_{yb} + (S_x - S_{xb}) \cdot 10^3 \cdot F_{yp}}{10^6}\text{ (kN}\cdot\text{m)}$$

- **Torsional Constant ($J$) & Warping Constant ($C_w$):**
  $$J_{base} = \frac{2 b t^3 + h w^3}{3}\text{ (mm}^4\text{)}$$
  $$J = \frac{J_{base} + 4 \cdot \frac{b_1 t_1^3}{3}}{1000}\text{ (10}^3\text{ mm}^4\text{)}$$
  $$C_w = \frac{I_y \cdot 10^6 (d - t)^2}{4 \times 10^9}\text{ (10}^9\text{ mm}^6\text{)}$$

---

### 3. Lateral-Torsional Buckling & Factored Moment Resistance ($M_{rx}$)
- **Elastic Buckling Moment ($M_u$ per CAN/CSA S16 Clause 13.6):**
  $$M_u = \frac{\omega_2 \pi}{L_u} \sqrt{E I_y \cdot 10^6 G J \cdot 10^3 + \left(\frac{\pi E}{L_u}\right)^2 I_y \cdot 10^6 C_w \cdot 10^9} \times 10^{-6}\text{ (kN}\cdot\text{m)}$$
- **Factored Moment Resistance ($M_{rx}$):**
  - Class 1 & 2 sections:
    - If braced ($L_u = 0$) or $M_u > 0.67 M_p$:
      $$M_{rx} = 1.15 \phi_s M_p \left(1 - \frac{0.28 M_p}{M_u}\right) \le \phi_s M_p$$
    - If $M_u \le 0.67 M_p$:
      $$M_{rx} = \phi_s M_u$$
  - Class 3 sections:
    - If braced ($L_u = 0$) or $M_u > 0.67 M_y$:
      $$M_{rx} = 1.15 \phi_s M_y \left(1 - \frac{0.28 M_y}{M_u}\right) \le \phi_s M_y$$
    - If $M_u \le 0.67 M_y$:
      $$M_{rx} = \phi_s M_u$$

---

### 4. Interface Shear Flow & Longitudinal Weld Detailing
- **First Moment of Reinforcing Plate ($Q$):**
  $$Q_1 = A_p y_{bar}\text{ (mm}^3\text{, per individual plate)}$$
- **Interface Horizontal Shear Flow ($q$):**
  $$q = \frac{V_f Q_1}{I_x \cdot 10^6}\text{ (kN/mm)}$$
- **Factored Fillet Weld Unit Resistance ($v_r$ per weld):**
  $$v_r = 0.153 \times D\text{ (kN/mm for E480XX electrode)}$$
- **Intermittent Stitch Weld Sizing ($L_{stitch,300}$ at 300 mm pitch):**
  $$L_{stitch,exact} = \frac{q \times 300}{2 v_r}\text{ (mm)}$$
  $$L_{stitch,300} = \max(40, \text{CEIL25}(L_{stitch,exact}))\text{ (mm)}$$
- **End Development Weld Sizing ($L_{end}$):**
  To develop full plate tensile capacity $T_r = \phi_s A_p F_{yp}$:
  $$L_{end,exact} = \frac{\phi_s A_p F_{yp}}{2000 v_r}\text{ (mm)}$$
  $$L_{end} = \max(50, \text{CEIL25}(L_{end,exact}))\text{ (mm)}$$

---

## Benchmark Parity & Verification Evidence

All 5 published Halcrow Yolles benchmarks from `PLATED-I-SECTION.xls` (Project T02N600) were verified with 100% exact numerical agreement:

| Benchmark ID | Section Mark & Plates | $A_{tot}\text{ (mm}^2\text{)}$ | $I_x\text{ (10}^6\text{ mm}^4\text{)}$ | $Z_x\text{ (10}^3\text{ mm}^3\text{)}$ | $I_y\text{ (10}^6\text{ mm}^4\text{)}$ | $M_{rx}\text{ (kNm)}$ | $q\text{ (kN/mm)}$ | $L_{end}\text{ (mm)}$ | $L_{stitch}\text{ (mm)}$ |
|---|---|---|---|---|---|---|---|---|---|
| **BM1** | W610X341 + 4x 80x30 | 53,039.5 | 3,880.00 | 13,632.8 | 286.76 | 4,294.32 | 0.1848 | 425 | 50 |
| **BM2** | W840X527 + 4x 150x25 | 82,133.8 | 11,332.14 | 28,928.8 | 756.15 | 8,852.11 | 0.6385 | 575 | 125 |
| **BM3** | W310X129 + 4x 100x20 ($L_u=8\text{m}$) | 24,433.1 | 436.35 | 3,165.07 | 132.62 | 813.63 | 0.4708 | 300 | 100 |
| **BM4** | W310X129 + 4x 100x20 ($L_u=12\text{m}$) | 24,433.1 | 436.35 | 3,165.07 | 132.62 | 637.22 | 0.4120 | 300 | 75 |
| **BM5** | WWF1200x263 + 4x 70x15 | 37,703.2 | 8,558.67 | 16,486.0 | 122.37 | 4,305.29 | 0.2089 | 175 | 50 |

---

## Practical Engineering Guidance & Limitations
1. **Fit and Clearances:**
   Ensure reinforcing plates do not foul the internal flange-to-web fillets ($k$-distance / root radii of hot-rolled shapes). The default edge distance places plates against the web stem, which may require beveling or backing offset if heavy fillet welds or curved fillets are present.
2. **Stress Compatibility:**
   In existing structures, the base beam carries dead load prior to plate installation. To achieve the calculated full composite capacity $M_{rx}$, stresses in the original member should ideally be relieved through shoring or jacking prior to weld completion, as highlighted in Joseph Fu's original calculation notes.
3. **Fatigue Detailing:**
   Cover plate terminations represent Fatigue Category E or E' stress raisers under cyclic live loads. For bridge or crane runway applications, end welds should wrap around plate tips and fatigue cyclic ranges must be verified.
