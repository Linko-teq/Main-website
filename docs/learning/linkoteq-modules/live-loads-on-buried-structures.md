# Live Loads on Buried Structures — AASHTO LRFD & CSA S6 Engineering Analysis

Related workbook: `/learning/workbooks/live-loads-on-buried-structures` (`Linko-teq/Linkoteq_Excels`: `Live Loads on Buried Structures`).

## Engineering Scope and Standard Provisions
- **Governing Standards & Design Specifications:**
  - `AASHTO LRFD Bridge Design Specifications, 9th Edition (2020)`:
    - §3.6.1.2.5: Tire Contact Area ($w_0 = 510\text{ mm} \times l_0 = 250\text{ mm}$).
    - §3.6.1.2.6: Distribution of Wheel Loads Through Earth Fills ($k = 1.15$ for select granular fill, $1.00$ for other soils).
    - §3.6.2.2: Dynamic Load Allowance for Buried Structures ($IM = 33\% \times (1.0 - 0.41 \cdot H) \ge 0\%$).
  - `CSA S6:19 Canadian Highway Bridge Design Code (CHBDC)`:
    - Clause 3.8.3.2: CL-625 Wheel and Axle Configurations.
    - Clause 3.8.4.5: Dynamic Load Allowance ($DLA = 40\% \times (1.0 - 0.41 \cdot H) \ge 10\%$).
    - Clause 3.8.7: Distribution of Wheel Loads through Soil Cover.
  - `Classical Geotechnical Mechanics`:
    - 2:1 Pyramidal spread formulation ($1\text{H}:2\text{V}$ slope on each side, yielding spread factor $k = 1.00$).
    - Boussinesq elastic half-space point/patch stress distribution.

- **Primary Structural Objective:**
  When design engineers evaluate buried concrete box culverts, precast arches, corrugated metal pipes, underground vaults, and tunnel crowns, traffic live loads at the roadway surface attenuate and spread laterally through the intervening soil fill. This module calculates:
  1. **Dynamic Load Allowance ($IM / DLA$):** Depth-attenuated impact factor applied to surface wheel loads.
  2. **Single Wheel Dispersion:** Effective rectangular footprint ($W_1 \times L_1$) and uniform vertical pressure ($q_1$).
  3. **Side-by-Side Dual Wheel Axle Overlap:** Transverse spacing check against clear wheel spacing $S_x$, identifying the threshold fill depth where individual wheel stress bulbs merge into a continuous transverse pressure band.
  4. **Four-Load Tandem Axle Overlap:** Biaxial 2D overlap evaluation across transverse spacing $S_x$ and longitudinal tandem axle spacing $S_y$, computing the unified 4-wheel merged footprint ($W_4 \times L_4$).
  5. **Combined Soil & Live Load Pressures:** Superposition of live load vertical pressure with soil overburden dead load $\sigma_v = \gamma_{\text{soil}} \cdot H$ and lateral earth pressure surcharge $p_h = K \cdot q_v$.
  6. **Depth Attenuation Sweep:** Quantitative profile from shallow fill ($0.30\text{ m}$) to deep cover ($5.00\text{ m}$), determining the transition depth where live load diminishes below $10\%$ of soil dead load.

---

## Analytical Formulations

### 1. Dynamic Load Allowance (Impact)
Surface vehicular live loads induce impact vibrations that dissipate through compacted earth fill:
- **AASHTO LRFD §3.6.2.2:**
  $$IM = \max\left(0\%,\, 33\% \times (1.0 - 0.41 \cdot H)\right) \quad (H \text{ in meters})$$
  *(At fill depth $H \ge 2.44\text{ m}$ / $8.0\text{ ft}$, $IM = 0\%$.)*
- **CSA S6:19 Clause 3.8.4.5.3:**
  $$DLA = \max\left(10\%,\, 40\% \times (1.0 - 0.41 \cdot H)\right) \quad (H \text{ in meters})$$
- **Factored Wheel Design Load:**
  $$P_{\text{des}} = P \times (1 + IM)$$

---

### 2. Arrangement 1: Single Wheel Patch
For a single wheel load $P$ acting on surface tire patch width $w_0$ and length $l_0$ through soil fill depth $H$ with distribution factor $k$:
- **Spread Dimensions at Depth $H$:**
  $$W_1 = w_0 + k \cdot H \quad (\text{m})$$
  $$L_1 = l_0 + k \cdot H \quad (\text{m})$$
- **Footprint Area:**
  $$A_1 = W_1 \times L_1 \quad (\text{m}^2)$$
- **Uniform Vertical Pressure:**
  $$q_{v,1} = \frac{P_{\text{des}}}{A_1} \quad (\text{kPa})$$
- **Boussinesq Elastic Half-Space Centerline Peak Stress:**
  $$\sigma_{z,\text{Boussinesq}} = \frac{3 P_{\text{des}}}{2 \pi H^2} \quad (\text{kPa})$$

---

### 3. Arrangement 2: Side-by-Side Dual Wheels (Axle)
For two wheels on an axle separated transversely by center-to-center spacing $S_x$ (typically $1.80\text{ m}$):
- **Transverse Clear Gap:**
  $$g_x = S_x - W_1 \quad (\text{m})$$
- **Overlap Criterion:**
  - If $W_1 \le S_x$ ($g_x \ge 0$): Footprints remain separate.
    $$A_2 = 2 \times A_1, \quad q_{v,2} = \frac{2 P_{\text{des}}}{2 A_1} = q_{v,1}$$
  - If $W_1 > S_x$ ($g_x < 0$): Footprints overlap transversely into a merged rectangle.
    $$W_2 = S_x + W_1 = S_x + w_0 + k \cdot H \quad (\text{m})$$
    $$L_2 = L_1 = l_0 + k \cdot H \quad (\text{m})$$
    $$A_2 = W_2 \times L_2 \quad (\text{m}^2)$$
    $$q_{v,2} = \frac{2 P_{\text{des}}}{A_2} \quad (\text{kPa})$$
- **Transverse Overlap Depth:**
  $$H_{\text{trans,crit}} = \frac{S_x - w_0}{k} \quad (\text{m})$$

---

### 4. Arrangement 3: Four-Load Arrangement (Tandem Axle)
For a tandem axle group consisting of 4 wheels with transverse spacing $S_x$ and longitudinal axle spacing $S_y$ (e.g. $1.20\text{ m}$ for AASHTO tandem):
- **Longitudinal Clear Gap:**
  $$g_y = S_y - L_1 \quad (\text{m})$$
- **Longitudinal Overlap Depth:**
  $$H_{\text{long,crit}} = \frac{S_y - l_0}{k} \quad (\text{m})$$
- **Biaxial Overlap Cases:**
  1. **Both Overlap ($W_1 > S_x$ and $L_1 > S_y$):** Fully merged 2D rectangular footprint.
     $$W_4 = S_x + W_1, \quad L_4 = S_y + L_1, \quad A_4 = W_4 \times L_4, \quad q_{v,4} = \frac{4 P_{\text{des}}}{A_4}$$
  2. **Transverse Overlap Only ($W_1 > S_x$, $L_1 \le S_y$):** Two separate transverse strips.
     $$A_4 = 2 \times (S_x + W_1) \times L_1, \quad q_{v,4} = \frac{4 P_{\text{des}}}{A_4} = q_{v,2}$$
  3. **Longitudinal Overlap Only ($W_1 \le S_x$, $L_1 > S_y$):** Two separate longitudinal strips.
     $$A_4 = 2 \times W_1 \times (S_y + L_1), \quad q_{v,4} = \frac{4 P_{\text{des}}}{A_4}$$
  4. **Neither Overlaps ($W_1 \le S_x$, $L_1 \le S_y$):** Four separate patches.
     $$A_4 = 4 \times A_1, \quad q_{v,4} = q_{v,1}$$

---

### 5. Soil Overburden & Earth Pressure Surcharge
- **Soil Vertical Dead Load Pressure at Crown ($H$):**
  $$\sigma_{v,\text{soil}} = \gamma_{\text{soil}} \cdot H \quad (\text{kPa})$$
- **Total Combined Vertical Pressure:**
  $$q_{v,\text{total}} = \sigma_{v,\text{soil}} + q_{v,\text{gov}} \quad (\text{where } q_{v,\text{gov}} = \max(q_{v,1}, q_{v,2}, q_{v,4}))$$
- **Lateral Earth Surcharge Pressure on Buried Walls:**
  $$p_{h,\text{soil}} = K \cdot \sigma_{v,\text{soil}} \quad (\text{kPa})$$
  $$p_{h,\text{LL}} = K \cdot q_{v,\text{gov}} \quad (\text{kPa})$$
  $$p_{h,\text{total}} = p_{h,\text{soil}} + p_{h,\text{LL}} \quad (\text{kPa})$$

---

## Worked Engineering Verification Examples

### Example 1: AASHTO HL-93 Truck Drive Wheel
- **Parameters:** $P = 72.5\text{ kN}$, $w_0 = 0.51\text{ m}$, $l_0 = 0.25\text{ m}$, $S_x = 1.80\text{ m}$, $H = 1.20\text{ m}$, $k = 1.15$, $\gamma = 19.0\text{ kN/m}^3$.
- **Dynamic Load Allowance:**
  $$IM = 33\% \times (1.0 - 0.41 \times 1.20) = 33\% \times 0.508 = 16.76\% \approx 16.8\%$$
  $$P_{\text{des}} = 72.5 \times (1 + 0.1676) = 84.65\text{ kN}$$
- **Spread Dimensions:**
  $$W_1 = 0.51 + 1.15 \times 1.20 = 1.89\text{ m}$$
  $$L_1 = 0.25 + 1.15 \times 1.20 = 1.63\text{ m}$$
  $$A_1 = 1.89 \times 1.63 = 3.081\text{ m}^2$$
  $$q_{v,1} = \frac{84.65}{3.081} = 27.48\text{ kPa}$$
- **Transverse Overlap Check:**
  $$W_1 = 1.89\text{ m} > S_x = 1.80\text{ m} \implies \text{Overlapped!}$$
  $$W_2 = 1.80 + 1.89 = 3.69\text{ m}$$
  $$A_2 = 3.69 \times 1.63 = 6.015\text{ m}^2$$
  $$q_{v,2} = \frac{2 \times 84.65}{6.015} = 28.15\text{ kPa}$$

### Example 2: AASHTO HL-93 Design Tandem (Biaxial 2D Overlap)
- **Parameters:** $P = 55.0\text{ kN}$, $S_x = 1.80\text{ m}$, $S_y = 1.20\text{ m}$, $H = 1.50\text{ m}$, $k = 1.15$.
- **Spread Dimensions:**
  $$W_1 = 0.51 + 1.15 \times 1.50 = 2.235\text{ m} > S_x (1.80\text{ m}) \implies \text{Transverse Overlap}$$
  $$L_1 = 0.25 + 1.15 \times 1.50 = 1.975\text{ m} > S_y (1.20\text{ m}) \implies \text{Longitudinal Overlap}$$
- **Merged Footprint:**
  $$W_4 = 1.80 + 2.235 = 4.035\text{ m}$$
  $$L_4 = 1.20 + 1.975 = 3.175\text{ m}$$
  $$A_4 = 4.035 \times 3.175 = 12.811\text{ m}^2$$
  $$P_{4,\text{tot}} = 4 \times 55.0 \times (1 + 0.127) = 247.94\text{ kN}$$
  $$q_{v,4} = \frac{247.94}{12.811} = 19.35\text{ kPa}$$

---

## Normative Safeguards & Assumptions
1. **Shallow Cover Boundary:** For fill depths $H < 0.60\text{ m}$ ($2.0\text{ ft}$), AASHTO §3.6.1.2.6 explicitly requires wheel loads to be distributed directly through concrete top slab flexural strip widths rather than pyramidal soil projection.
2. **Backfill Compaction Quality:** The $k = 1.15$ factor is normative for select granular material compacted per AASHTO standards; uncompacted or cohesive backfill must use $k = 1.00$ or lower.
3. **Engineering Responsibility:** This module is an engineering scheme design tool for preliminary sizing and load estimation. All final structural culvert and buried pipe designs must be reviewed and sealed by a licensed Professional Engineer.
