# Steel Beam Web Stiffeners (Archive 1) — CSA S16:19 Theory & Verification

Related workbook: `/learning/workbooks/steel-beam-web-stiffeners-archive-1` (`Linko-teq/Linkoteq_Excels`: `Web Stiffener Plates.xlsx`).

## Engineering Scope and Governing Standards
- **Governing Standards:**
  - `CSA S16:19 Design of Steel Structures` (Clauses 13.1: Resistance Factors; 13.3.1: Axial Compression; 14.3.2: Web Crippling; 14.4: Transverse Bearing Stiffeners).
  - `CISC Handbook of Steel Construction` (12th Edition, Section 5: Properties of CISC W-Shapes).
  - Comparative alignment with `AISC 360-16 / AISC 360-22 Specification for Structural Steel Buildings` (Chapter J Section J10: Flange and Web Local Yielding, Web Crippling, and Transverse Stiffeners).
- **Primary Design Concept:** Evaluates structural steel wide-flange (W-shape) beam web crippling under heavy concentrated reactions or loads at interior and end support locations, and sizes full-depth transverse bearing stiffeners acting as an equivalent cruciform or T-shaped compression column.
- **Core Engineering Boundaries:**
  1. **Web Crippling of Unstiffened Web (CSA S16 Cl 14.3.2):**
     - Evaluates whether the unstiffened beam web has sufficient factored resistance $B_r$ to carry the factored reaction $R_f$ without local yielding or web crippling.
     - Interior Reaction ($B_{ri}$):
       $$B_{ri} = \min\left[ \phi_{bi} w (N + 10 t_f) F_y \times 10^{-3}, \, 1.45 \phi_{bi} w^2 \sqrt{F_y E} \times 10^{-3} \right] \quad [\text{kN}]$$
       where $\phi_{bi} = 0.80$ (CSA S16 Clause 14.3.2 interior bearing resistance factor).
     - End Support Reaction ($B_{re}$):
       $$B_{re} = \min\left[ \phi_{be} w (N + 4 t_f) F_y \times 10^{-3}, \, 0.60 \phi_{be} w^2 \sqrt{F_y E} \times 10^{-3} \right] \quad [\text{kN}]$$
       where $\phi_{be} = 0.75$ (CSA S16 Clause 14.3.2 end bearing resistance factor).
     - Stiffener Requirement Criterion: When factored demand $R_f > B_r$, transverse bearing stiffeners are strictly required to transfer load into the beam web and prevent web crippling.
  2. **Stiffener Plate Slenderness Limits (CSA S16 Cl 14.4.2):**
     - Projecting width of stiffener plate $b_{\text{stiff}} = \frac{b - w}{2}$ (for plates extending to flange tips).
     - Width-to-thickness ratio limit for compact stiffener plates:
       $$\frac{b_{\text{stiff}}}{t} \le \frac{200}{\sqrt{F_{ys}}}$$
       $$t_{\min} = \frac{b_{\text{stiff}} \sqrt{F_{ys}}}{200}$$
  3. **Equivalent Column Cross-Section Properties (CSA S16 Cl 14.4.2):**
     - Effective web width acting with stiffeners:
       - Intermediate Stiffener (Interior): $y = \min(N, 25 w)$
       - End Stiffener (Beam End): $y = \min(N, 12 w)$
     - Column Area:
       $$A = w \cdot y + 2 \cdot b_{\text{stiff}} \cdot t \quad (\text{for stiffener pair})$$
     - Out-of-Plane Moment of Inertia $I_x$ (about beam longitudinal axis):
       - Intermediate Symmetric Cruciform:
         $$I_x = \frac{t \cdot b^3}{12} + \frac{(y - t) \cdot w^3}{12}$$
       - End Support T-Section (accounting for centroid shift of asymmetric web strip):
         $$I_x = \frac{1}{12} \left[ b \cdot t^3 + w \cdot (y - t)^3 + \frac{3 \cdot b \cdot w \cdot t \cdot y^2 \cdot (y - t)}{A} \right]$$
     - In-Plane Moment of Inertia $I_y$ (about transverse stiffener axis):
       - Intermediate:
         $$I_y = \frac{w \cdot y^3}{12} + \frac{(b - w) \cdot t^3}{12}$$
       - End:
         $$I_y = \frac{(y - t) \cdot w^3}{12} + \frac{t \cdot b^3}{12}$$
     - Radius of Gyration:
       $$r_{\min} = \sqrt{\frac{\min(I_x, I_y)}{A}}$$
  4. **Column Compressive Resistance (CSA S16 Cl 13.3.1):**
     - Column length $L = d - 2 t_f$ (clear web depth $h$).
     - Effective length $k L$ ($k = 1.0$ standard; $k = 0.75$ if flanges are restrained against rotation).
     - Euler buckling stress:
       $$F_e = \frac{\pi^2 E}{(k L / r_{\min})^2}$$
     - Non-dimensional column slenderness:
       $$\lambda = \sqrt{\frac{F_{ys}}{F_e}}$$
     - Factored compressive resistance ($n = 1.34$, $\phi_s = 0.90$):
       $$C_r = \phi_s \cdot A \cdot F_{ys} \cdot \left(1 + \lambda^{2n}\right)^{-1/n} \times 10^{-3} \quad [\text{kN}]$$
  5. **Contact Bearing of Stiffeners on Flange (CSA S16 Cl 14.4.1):**
     $$B_{r,\text{contact}} = \phi_{bi} \cdot 2 (b_{\text{stiff}} - \text{clip}) \cdot t \cdot F_{ys} \times 10^{-3} \quad [\text{kN}]$$

---

## Analytical Benchmark Parity (Brendan Web Stiffener Plates.xlsx)

| Check Parameter | Brendan Workbook Value | Linkoteq Engine Result | Discrepancy | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Intermediate $B_{ri}$ (Yield)** | $1483.328\text{ kN}$ | $1483.328\text{ kN}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Intermediate $t_{\min}$** | $14.5738\text{ mm}$ | $14.5738\text{ mm}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Intermediate Column Area $A$** | $4656\text{ mm}^2$ | $4656\text{ mm}^2$ | $0.00$ | **PASS (Exact)** |
| **Intermediate $I_x$** | $29\,165\,544.48\text{ mm}^4$ | $29\,165\,544.48\text{ mm}^4$ | $< 0.01$ | **PASS (Exact)** |
| **Intermediate $I_y$** | $1\,309\,300\text{ mm}^4$ | $1\,309\,300\text{ mm}^4$ | $0.00$ | **PASS (Exact)** |
| **Intermediate $r_{\min}$** | $16.7692\text{ mm}$ | $16.7692\text{ mm}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Intermediate $F_e$** | $1689.4431\text{ MPa}$ | $1689.4431\text{ MPa}$ | $< 0.01$ | **PASS (Exact)** |
| **Intermediate $\lambda$** | $0.455158$ | $0.455158$ | $< 10^{-5}$ | **PASS (Exact)** |
| **Intermediate $C_r$** | $1346.5316\text{ kN}$ | $1346.5316\text{ kN}$ | $< 0.01$ | **PASS (Exact)** |
| **End $B_{re}$ (Yield)** | $798.798\text{ kN}$ | $798.798\text{ kN}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **End Column Area $A$** | $7772\text{ mm}^2$ | $7772\text{ mm}^2$ | $0.00$ | **PASS (Exact)** |
| **End $I_x$ (T-Section)** | $3\,466\,831.98\text{ mm}^4$ | $3\,466\,831.98\text{ mm}^4$ | $< 0.01$ | **PASS (Exact)** |
| **End $I_y$** | $58\,300\,653.43\text{ mm}^4$ | $58\,300\,653.43\text{ mm}^4$ | $< 0.01$ | **PASS (Exact)** |
| **End $r_{\min}$** | $21.1203\text{ mm}$ | $21.1203\text{ mm}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **End $F_e$** | $2679.8925\text{ MPa}$ | $2679.8925\text{ MPa}$ | $< 0.01$ | **PASS (Exact)** |
| **End $\lambda$** | $0.361389$ | $0.361389$ | $< 10^{-5}$ | **PASS (Exact)** |
| **End $C_r$** | $2335.1825\text{ kN}$ | $2335.1825\text{ kN}$ | $< 0.01$ | **PASS (Exact)** |

---

## Technical Assumptions & Limitations
1. **Governing Code:** Designed per Canadian Standard `CSA S16:19` (Design of Steel Structures).
2. **Member Type:** Hot-rolled standard W-shapes or welded three-plate wide-flange girders.
3. **Stiffener Arrangement:** Stiffener plates are welded to both sides of the web (pair) or one side (single) and fitted tightly against the loaded flange.
4. **Development Preview Notice:** This module is an engineering calculation preview under Linkoteq Stage 2 development. A licensed Professional Engineer (P.Eng.) must verify all member dimensions, stiffener welds, and bearing connections prior to fabrication and construction.
