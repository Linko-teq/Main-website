# Concrete Pile in Cohesive Soil — Technical Specification & Verification Contract

**Module Route:** `/knowledge/linkoteq-modules/concrete-pile-in-cohesive-soil`  
**Slug:** `concrete-pile-in-cohesive-soil`  
**Classification:** `BETA` (Development Preview)  
**Category:** `Foundation`  
**Source Type:** `Excel` (`Linkoteq_Excels/Excell Spreadsheets/Mike/Concrete Pile Design.xlsx`)  
**Engine File:** `lib/linkoteq-modules/concrete-pile-in-cohesive-soil.ts` (`af4e64bf55bebe83d14939a499fc6b236981a442`)  
**Test Suite:** `tests/linkoteq-modules-concrete-pile-in-cohesive-soil.test.ts` (`3ff6e35ba9939ff3d2dce2f26596e432f0519173`)  
**Application Image:** `/images/linkoteq-modules/concrete-pile-in-cohesive-soil-application.svg` (1200×675)  

---

## 1. Executive Summary & Scope

The **Concrete Pile in Cohesive Soil** module executes comprehensive geotechnical lateral stability and structural flexural/shear design checks for single cast-in-place drilled concrete shafts and bored piles embedded in homogeneous cohesive soils supporting overhead structures (e.g. cantilever highway sign bridges, high-mast lighting poles, traffic signals, and utility canopies).

The calculation engine implements:
1. **Unfactored to SLS / ULS Lateral Load Derivation:** Scaling of unfactored shear demand $P_{un}$ and overturning moment demand $M_{un}$ by the regional hourly wind pressure ratio $(q_{50} / q_{\text{ref}})$ per Canadian Highway Bridge Design Code (CHBDC / CSA S6 Table A.3.1.1):
   $$P_{\text{sls}} = \gamma_{\text{SLS}} \cdot P_{un} \cdot \left(\frac{q_{50}}{q_{\text{ref}}}\right), \quad P_{\text{uls}} = \gamma_{\text{ULS}} \cdot P_{un} \cdot \left(\frac{q_{50}}{q_{\text{ref}}}\right)$$
2. **Superstructure Lever Arm & Eccentricity:** Determination of the equivalent force eccentricity $e = 1.05 \cdot (M_{un} / P_{un})$ incorporating an eccentricity allowance, plus base grout/levelling pad thickness $h_{\text{level}}$ and drainage reveal $h_{\text{drain}}$, yielding total lever arm:
   $$E = e + h_{\text{level}} + h_{\text{drain}}$$
3. **Inactive Resisting Soil Depth ($V$):**
   - For Serviceability (Rotation): $V_{\text{rot}} = F$ (regional frost penetration depth per Canadian municipal guidelines).
   - For Ultimate Lateral Resistance: $V_{\text{uls}} = \max(F, 1.5 D)$ per Broms (1964) cohesive soil boundary, neglecting the upper $1.5 D$ of soil due to seasonal shrinkage, cracking, and loss of contact.
4. **Serviceability Embedment & Allowable Rotation Criteria:**
   - Semi-empirical fixed-point formula for required embedment length:
     $$L = \left[ \left(\frac{23.3 \cdot P_{\text{sls}}}{Q_u \cdot \sqrt{D}}\right) \cdot \left(\frac{L_{\text{init}}}{2} + E + V_{\text{rot}}\right) \right]^{0.4}$$
   - Pile-head rotation verification against allowable rotation $\theta_{\text{allow}} = 0.005\text{ rad}$ (5 mrad):
     $$\theta = \left[ \frac{6 \cdot P_{\text{sls}}}{103 \cdot Q_u \cdot \sqrt{D} \cdot L^{1.5}} \right] \cdot \left[ 1 + 2 \cdot \left(\frac{E}{L} + \frac{V_{\text{rot}}}{L}\right) \right] \le \theta_{\text{allow}}$$
   - Exact numerical solution solved iteratively to machine precision.
5. **Broms (1964) Ultimate Lateral Load Capacity ($H_u$):**
   - Cohesive soil passive resistance below the inactive zone: $p_u = 9 \cdot c_u \cdot D = 4.5 \cdot Q_u \cdot D$.
   - Limit equilibrium of short rigid free-head pile in clay, with geotechnical resistance factor $\phi_g = 0.5$.
6. **Short Rigid Pile Slenderness Boundary:**
   - Verification of rigid-body rotation mechanism vs. flexible pile p-y behavior:
     $$L_{\text{embed}} < \frac{55 \cdot D}{Q_u^{2/7}}$$
7. **Structural Concrete Flexure and Shear Demands (CSA A23.3):**
   - Factored bending moment with 1.1 dynamic amplification:
     $$M_f = 1.1 \cdot P_{\text{uls}} \cdot \left(E + \max(V_{\text{rot}}, V_{\text{uls}})\right)$$
   - Verification against circular section factored moment resistance $M_r$ and concrete shear resistance $V_c$.

---

## 2. Normative Standards & References

- **Canadian Highway Bridge Design Code (CHBDC / CSA S6:19 & CSA S6:14):**
  - Section 6: Structural Loads & Load Combinations.
  - Annex A.3.1.1: Climatic and Environmental Information (Reference Wind Pressure $q_{50}$).
  - Section 10: Deep Foundations (Bored Piles and Drilled Shafts in Cohesive Soils).
- **Canadian Foundation Engineering Manual (CFEM 4th Edition, 2006):**
  - Chapter 18: Deep Foundations (Laterally Loaded Piles in Clay).
  - Chapter 24: Lateral Soil Resistance and Frost Penetration.
- **CSA A23.3-19 / CSA A23.3-14: Design of Concrete Structures:**
  - Section 10: Flexure and Axial Loads for Circular Members.
  - Section 11: Shear and Torsion.
  - Section 15: Foundation Design for Drilled Shafts and Caissons.
- **Broms, B. B. (1964):** "Lateral Resistance of Piles in Cohesive Soils", *Journal of the Soil Mechanics and Foundations Division*, ASCE, 90(SM2), pp. 27–63.
- **Alberta Transportation / Municipal Bridge & Sign Foundations Guidelines:** Design guidelines for drilled shafts supporting high-mast lighting and cantilevers in cohesive soils.

---

## 3. Mathematical Formulations & Verification Evidence

### 3.1 Benchmark 1: Workbook Parity (Mike Sheinin / Alireza Dehghani)
- Input: $P_{un} = 19.7\text{ kN}, M_{un} = 140.2\text{ kN}\cdot\text{m}, q_{50} = 495\text{ Pa}, q_{\text{ref}} = 595\text{ Pa}, D = 0.6\text{ m}, Q_u = 250\text{ kPa}, F = 0.6\text{ m}$.
- Service Lateral Load: $P_{\text{sls}} = 0.7 \times 19.7 \times (495/595) = 11.47235\text{ kN}$ (0.000% error).
- Factored Lateral Load: $P_{\text{uls}} = 1.3 \times 19.7 \times (495/595) = 21.30580\text{ kN}$ (0.000% error).
- Superstructure Lever Arm: $e = 1.05 \times (140.2 / 19.7) = 7.47259\text{ m}$, $E = 7.47259 + 0.1 + 0.2 = 7.77259\text{ m}$.
- Inactive Resisting Depths: $V_{\text{rot}} = 0.60\text{ m}$, $V_{\text{uls}} = \max(0.6, 1.5 \times 0.6) = 0.90\text{ m}$.
- Formula Length: $L_{\text{rot}} = 2.78446\text{ m} \to 2.79\text{ m}$; Total embedment $3.39\text{ m}$.
- Allowable Rotation Check: at $L_{\text{init}} = 2.0\text{ m}$, $\theta = 0.011436\text{ rad} > 0.005$ (`NOT OK!`).
- Short Pile Check: $L_{\text{limit}} = 55 \times 0.6 / (250)^{2/7} = 6.8138\text{ m} > 3.39\text{ m}$ (`OK!`).
- Factored Moment Demand: $M_f = 1.1 \times 21.3058 \times (7.77259 + 0.90) = 203.254\text{ kN}\cdot\text{m}$ (0.000% error).
- Provided Resistance: $M_r = 1080\text{ kN}\cdot\text{m} > M_f$ (`OK!`).

### 3.2 Benchmark 2: Convergence & Sensitivity
- Converged shaft embedment length for $\theta = 0.005\text{ rad}$ is $L = 2.833\text{ m}$ ($2.84\text{ m}$).
- Monotonic decrease in pile-head rotation with increasing embedment depth $L$ and soil unconfined compressive strength $Q_u$.

### 3.3 Benchmark 3: Diameter Sensitivity
- Increasing shaft diameter from $0.6\text{ m}$ to $0.9\text{ m}$ stiffens lateral response, reduces required embedment depth, and expands short pile limit proportionally.

---

## 4. Engineering Assumptions & Limitations

1. **Soil Homogeneity:** Cohesive soil is assumed homogeneous with undrained shear strength $c_u = Q_u / 2$. Layered strata or cohesionless soil requires layered limit equilibrium or p-y analysis.
2. **Short Rigid Pile Mechanism:** The pile rotates as a rigid body without forming an in-ground plastic hinge ($L < 55 D / Q_u^{2/7}$).
3. **Inactive Surface Zone:** Top soil depth $V_{\text{uls}} = \max(F, 1.5 D)$ is conservatively assumed to provide zero lateral resistance due to seasonal cracking and frost.
4. **Development Preview:** Output is provided for engineering review and educational comparison; professional engineering (P.Eng.) review and stamping required prior to construction.
