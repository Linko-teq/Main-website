# Steel and Aluminum Member Capacity — CSA S16, AISC 360 & CSA S157

Related workbook: `/learning/workbooks/steel-and-aluminum-member-capacity-archive-1` (`Linko-teq/Linkoteq_Excels`: `Steel and Aluminum Member Capacity (Archive 1)`).

---

## Engineering Scope and Code Edition

- **Governing Standards:**
  - `CSA S16:19: Design of Steel Structures` (Canadian Institute of Steel Construction / Standards Council of Canada):
    - Clause 11: Cross-Section Classification (Class 1 plastic, Class 2 compact, Class 3 non-compact, Class 4 slender).
    - Clause 13.2: Factored Axial Tensile Resistance ($T_r$).
    - Clause 13.3: Factored Axial Compressive Resistance ($C_r$) and column curves ($n = 1.34$).
    - Clause 13.5: Factored Flexural Resistance — Bending about Minor Axis ($M_{ry}$).
    - Clause 13.6: Factored Flexural Resistance — Lateral-Torsional Buckling ($M_{rx}, M_{u}$).
    - Clause 13.4: Factored Shear Resistance ($V_{r}$).
    - Clause 13.8: Combined Axial Compression and Biaxial Bending Interaction Equations (Cross-section strength Cl. 13.8.3 and Overall member stability Cl. 13.8.2).
  - `AISC 360-22: Specification for Structural Steel Buildings` (American Institute of Steel Construction, SI Edition):
    - Chapter B: Design Requirements and Section Slenderness (Table B4.1b).
    - Chapter E: Design of Members for Compression (Euler elastic buckling $F_e$, column curves).
    - Chapter F: Design of Members for Flexure (Yielding, Lateral-Torsional Buckling LTB, Flange Local Buckling FLB).
    - Chapter G: Design of Members for Shear.
    - Chapter H: Design of Members for Combined Forces and Torsion (H1-1 interaction equations).
  - `CSA S157:17: Strength Design in Aluminum` & `The Aluminum Association: Aluminum Design Manual (AA ADM 2020)`:
    - Clauses 8 & 9: Cross-Section Slenderness, Buckling Constants, and Factored Flexural Resistance ($M_{rx}, M_{ry}$).
    - Clause 10: Column Axial Compressive Resistance ($C_{r}$).
    - Clause 11: Shear Resistance ($V_{r}$).
    - Table 3 / Section 8.4: Heat-Affected Zone (HAZ) Strength Reductions for Welded Structural Aluminum Alloys (e.g. 6061-T6 reduced from $F_{ty} = 240\text{ MPa}$ to $F_{ty,\text{haz}} = 110\text{ MPa}$).

- **Primary Structural Objective:**
  Structural engineers selecting and verifying steel or aluminum framing members under combined compression, shear, and biaxial bending must verify cross-section slenderness (local buckling of flanges and webs), overall lateral-torsional buckling (LTB) under unbraced length $L_b$, flexural-torsional and flexural column buckling ($KL/r$), and combined second-order amplification interactions ($U_1$). This module calculates:
  1. **Analytical Section Properties:** Evaluates area $A$, self-weight, moments of inertia $I_x, I_y$, elastic moduli $S_x, S_y$, plastic moduli $Z_x, Z_y$, radii of gyration $r_x, r_y$, St. Venant torsional constant $J$, and warping constant $C_w$ for Wide-Flange (W-shape), Rectangular Hollow Structural Sections (HSS), Channels (C-shape), and Pipes/Round HSS.
  2. **Section Classification:** Computes element slenderness ratios ($b/t$ for flanges and $h/w$ for webs) and assigns cross-section class: Class 1 (Plastic), Class 2 (Compact), Class 3 (Non-compact), or Class 4 (Slender) per CSA S16:19 Cl. 11, AISC 360-22 Table B4.1b, and CSA S157:17.
  3. **Major-Axis Flexural Resistance ($M_{rx}$):**
     - Plastic moment capacity $M_{px} = Z_x F_y$.
     - Yield moment capacity $M_{yx} = S_x F_y$.
     - Lateral-Torsional Buckling (LTB) critical elastic moment:
       $$M_u = \frac{\omega_2 \pi}{L_b} \sqrt{E I_y G J + \left(\frac{\pi E}{L_b}\right)^2 I_y C_w}$$
     - Factored resistance $M_{rx}$ incorporating CSA S16 Cl. 13.6 inelastic transition curve ($M_u > 0.67 M_{px}$). For closed HSS boxes, LTB does not govern.
  4. **Minor-Axis Flexural Resistance ($M_{ry}$):** Evaluates $M_{ry} = \min(\phi Z_y F_y, 1.5 \phi S_y F_y)$ for Class 1 & 2 sections, and $\phi S_y F_y$ for Class 3.
  5. **Column Compressive Resistance ($C_r$):** Calculates governing slenderness $\lambda = \max(K_x L_x / r_x, K_y L_y / r_y)$, Euler elastic buckling stress $F_e = \pi^2 E / \lambda^2$, column slenderness parameter $\lambda_c = \sqrt{F_y / F_e}$, and factored resistance $C_r$ via the CSA S16 non-dimensional column curve ($n = 1.34$) or AISC 360 Chapter E.
  6. **Shear Resistance ($V_{rx}, V_{ry}$):** Evaluates shear yielding on effective shear web area $A_w$ and flange area $A_f$.
  7. **Combined Interaction Checks:**
     - Cross-Section Strength: $C_f / C_r + 0.85 M_{fx} / M_{rx} + 0.60 M_{fy} / M_{ry} \le 1.00$.
     - Overall Member Stability: $C_f / C_r + \frac{U_{1x} M_{fx}}{M_{rx,\text{ltb}}} + \frac{U_{1y} M_{fy}}{M_{ry}} \le 1.00$ with moment amplification $U_1 = 1 / (1 - C_f / C_e)$.
     - Biaxial Bending: $M_{fx} / M_{rx} + M_{fy} / M_{ry} \le 1.00$.
  8. **Serviceability Deflections:** Evaluates midspan elastic deflection $\Delta_x$ under service moments and compares against $L / 360$ (floor live load) or $L / 240$ (total load) criteria.

---

## Verification Benchmarks and Parity Evidence

1. **W310×38.7 (CSA G40.21 350W Steel) Geometric Parity:**
   - Depth $d = 310\text{ mm}$, flange width $b_f = 165\text{ mm}$, flange thickness $t_f = 9.7\text{ mm}$, web thickness $t_w = 5.8\text{ mm}$.
   - Area $A = 4886\text{ mm}^2$, self-weight $= 38.4\text{ kg/m}$, $I_x = 84.8 \times 10^6\text{ mm}^4$, $I_y = 7.27 \times 10^6\text{ mm}^4$.
   - Flange slenderness $b/t = (165/2) / 9.7 = 8.51 \le 9.09$ (Class 2 Compact); Web slenderness $h/w = 290.6 / 5.8 = 50.1 \le 58.8$ (Class 1 Plastic). Overall Class = **Class 2 (Compact)**.
2. **Braced vs Unbraced Lateral-Torsional Buckling:**
   - Continuously braced ($L_b = 0.5\text{ m}$): $M_{rx} = \phi M_{px} = 0.90 \times (600.8 \times 10^3\text{ mm}^3 \times 350\text{ MPa}) / 10^6 = 189.2\text{ kN}\cdot\text{m}$.
   - Unbraced ($L_b = 6.0\text{ m}$): $M_u = 126.4\text{ kN}\cdot\text{m}$, inelastic LTB reduces $M_{rx}$ to $104.8\text{ kN}\cdot\text{m}$.
3. **CSA S16 Column Curve ($n = 1.34$):**
   - Short column ($KL = 1.0\text{ m}$, $KL/r = 25.8$): $C_r = 1445\text{ kN}$ (approaching squash load $\phi A F_y = 1539\text{ kN}$).
   - Medium column ($KL = 3.5\text{ m}$, $KL/r = 90.3$): $C_r = 780\text{ kN}$.
4. **Structural Aluminum Extruded 6061-T6 vs Welded HAZ (CSA S157:17):**
   - Extruded tube $150 \times 75 \times 5.0\text{ mm}$ ($F_y = 240\text{ MPa}$): $M_{px} = 26.8\text{ kN}\cdot\text{m}$, $C_r = 103.2\text{ kN}$.
   - Welded HAZ active ($F_{y,\text{haz}} = 110\text{ MPa}$, CSA S157 Table 3): $M_{px,\text{haz}} = 12.3\text{ kN}\cdot\text{m}$ (54% reduction), $C_{r,\text{haz}} = 80.8\text{ kN}$.
5. **Closed Rectangular HSS Box:**
   - $152 \times 152 \times 6.35\text{ mm}$ closed tube with high torsional rigidity $J$: LTB does not penalize flexure; $M_{rx} = \phi M_{px}$ verified across all unbraced lengths.

---

## Limitations and Operational Bounds

1. Concentrated local web crippling, flange local yielding, and web compression buckling under point loads at bearings are not modeled; dedicated bearing stiffener checks per CSA S16 Cl. 14 / AISC J10 are required.
2. Torsional buckling and flexural-torsional buckling of mono-symmetric or un-symmetric open sections (e.g. tees, angles) require dedicated Warping-Torsion analysis.
3. Beta engineering preview only; licensed CSA S16, AISC 360, and CSA S157 normative text verification pending. Not approved for stamped professional engineering construction.
