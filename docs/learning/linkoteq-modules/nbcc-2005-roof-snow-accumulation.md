# NBCC 2005 Roof Snow Accumulation — Canadian Code Theory & Verification

Related workbook: `/learning/workbooks/nbcc-2005-roof-snow-accumulation` (`Linko-teq/Linkoteq_Excels`: `From Joseph/Accumulated snow load2 9m.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `National Building Code of Canada 2005 (NBCC 2005)`, Part 4: Structural Design, Subsection 4.1.6: Snow and Rain Loads (Articles 4.1.6.1, 4.1.6.2, 4.1.6.3; Table 4.1.6.2.-A).
  - `User's Guide — NBC 2005 Structural Commentaries (Part 4)`, Commentary G: Snow Loads (Paragraphs 30–43; Figures G-1, G-2, G-4, G-5, G-8).
- **Primary Design Concept:** Evaluates Canadian specified snow accumulation and drift load distributions across four primary roof geometries:
  1. Multi-span valley areas (Commentary G, Figure G-4).
  2. Gable, flat, and single-sloped shed roofs with unbalanced ridge drift (Commentary G, Figures G-1 & G-2).
  3. Multi-level stepped lower roofs with elevation difference, parapet relief, and sliding snow surcharge (Commentary G, Figure G-5).
  4. Rooftop obstructions, penthouses, mechanical units, and parapets (Commentary G, Figure G-8).
- **Core Engineering Boundaries:**
  1. **Basic Roof Snow Load ($S$):** Evaluates baseline specified snow load $S = I_s [S_s (C_b C_w C_s C_a) + S_r]$, subject to the requirement that rain surcharge $S_r \le S_s (C_b C_w C_s C_a)$ when $S_s (C_b C_w C_s C_a) > 0$.
  2. **Importance Factor ($I_s$):** Evaluates ULS (Low: 0.80, Normal: 1.00, High: 1.15, Post-Disaster: 1.25) and SLS (0.90 for all categories) per Table 4.1.6.2.-A.
  3. **Characteristic Length ($l_c$) & Scale Effect ($C_b$):** Computes plan characteristic dimension $l_c = 2\min(w, l) - \min(w, l)^2 / \max(w, l)$. For $l_c \le 70\text{ m}$, $C_b = 0.80$. For large roofs ($70\text{ m} < l_c \le 200\text{ m}$), accounts for increased aerodynamic snow entrapment via $C_b = 1 - (30 / l_c)^2$ (or $1.3 - (140 / l_c)^2$ for windswept exposed roofs).
  4. **Valley Areas (Commentary G, Figure G-4):**
     - Case I (Uniform): Evaluates slope shedding relief on left slope ($C_{s1}$) and right slope ($C_{s2}$) independently.
     - Case II (Moderate Slopes, $10^\circ < \alpha \le 90^\circ$): Valley zone ($0 < x \le b/4$) has $C_a = 1.0 / C_b$; mid-to-ridge zone ($b/4 < x \le b/2$) has $C_a = 0.5 / C_b$.
     - Case III (Steep Slopes, $20^\circ < \alpha \le 90^\circ$): Valley peak ($0 < x \le b/8$) has $C_a = 1.5 / C_b$; mid-slope zone ($b/8 < x \le b/2$) has $C_a = 0.5 / C_b$.
  5. **Gable Roof Unbalanced Drift (Commentary G, Figure G-2):**
     - Case I (Uniform): Symmetrical uniform snow on both slopes.
     - Case II (Unbalanced Drift across Ridge for $\alpha > 15^\circ$):
       - For $15^\circ < \alpha \le 20^\circ$: Windward slope $C_a = 0.25$; Leeward slope $C_a = 1.25$.
       - For $20^\circ < \alpha \le 90^\circ$: Windward slope $C_a = 0.00$; Leeward slope $C_a = 1.25$.
       - Case II is not applicable to flat roofs ($\alpha \le 15^\circ$) or single-sloped shed roofs.
  6. **Lower Levels of Adjacent Roofs (Commentary G, Figure G-5):**
     - Computes drift source potential factor $F$, source-governed peak accumulation $C_a(0)_{\max}$, step capacity limit $C_a(0)_{\text{full}}$, governing peak accumulation $C_a(0)$, peak drift load $S(0)$, drift length $x_d$, and transition zone $10 h'$.
     - Evaluates sliding snow surcharge when the upper roof slopes toward the lower roof per Commentary G, paragraph 41 (adding 50% of upper roof Case I load).
  7. **Rooftop Obstructions & Parapets (Commentary G, Figure G-8):**
     - Evaluates aerodynamic drift adjacent to rooftop units, canopies, and parapets with drift extent $x_d = 2h$ (bounded in $[3.0\text{ m}, 9.0\text{ m}]$) and peak accumulation $C_a(0) = 0.67 \gamma_s h / (C_b S_s)$ bounded in $[1.00, 2.0 / C_b]$.

---

## Analytical Benchmark Parity (Accumulated snow load2 9m.xls)

### Benchmark 1: Valley Areas (Stratford Data Center Project, Sheet "Valley Areas")
- **Inputs:** $b_1/2 = 10.0\text{ m}, \alpha_1 = 25^\circ, b_2/2 = 6.0\text{ m}, \alpha_2 = 50^\circ, w = 20\text{ m}, l = 50\text{ m}, S_s = 0.9\text{ kPa}, S_r = 0.4\text{ kPa}, I_s = 1.0\text{ (Normal)}$.

| Parameter / Check | Workbook Value | Engine Result | Discrepancy | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Characteristic Length $l_c$** | $32.0\text{ m}$ | $32.0\text{ m}$ | $0.00$ | **PASS (Exact)** |
| **Basic Snow Factor $C_b$** | $0.800$ | $0.800$ | $0.00$ | **PASS (Exact)** |
| **Left Slope Factor $C_{s1}$** | $1.000$ | $1.000$ | $0.00$ | **PASS (Exact)** |
| **Right Slope Factor $C_{s2}$** | $0.500$ | $0.500$ | $0.00$ | **PASS (Exact)** |
| **Case I Left ULS** | $1.120\text{ kPa}$ | $1.120\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case I Left SLS** | $1.008\text{ kPa}$ | $1.008\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case I Right ULS** | $0.760\text{ kPa}$ | $0.760\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case I Right SLS** | $0.684\text{ kPa}$ | $0.684\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case II Valley Zone ULS ($C_a=1.25$)** | $1.300\text{ kPa}$ | $1.300\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case II Valley Zone SLS** | $1.170\text{ kPa}$ | $1.170\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case II Mid-Slope ULS ($C_a=0.625$)** | $0.850\text{ kPa}$ | $0.850\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case III Valley Peak ULS ($C_a=1.875$)** | $1.750\text{ kPa}$ | $1.750\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case III Valley Peak SLS** | $1.575\text{ kPa}$ | $1.575\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Governing Peak ULS** | $1.750\text{ kPa}$ | $1.750\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |

---

### Benchmark 2: Gable Roof Unbalanced Drift (Sheet "Gable, flat, shed Roofs")
- **Inputs:** $w = 69.0\text{ m}, l = 206.0\text{ m}, \alpha = 18.0^\circ, S_s = 2.3\text{ kPa}, S_r = 0.4\text{ kPa}, I_s = 1.25\text{ (Post-Disaster)}$.

| Parameter / Check | Workbook Value | Engine Result | Discrepancy | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Characteristic Length $l_c$** | $114.89\text{ m}$ | $114.89\text{ m}$ | $< 0.01$ | **PASS (Exact)** |
| **Basic Snow Factor $C_b$** | $0.93181$ | $0.93181$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Case I Uniform ULS** | $3.179\text{ kPa}$ | $3.179\text{ kPa}$ | $< 10^{-3}$ | **PASS (Exact)** |
| **Case I Uniform SLS** | $2.289\text{ kPa}$ | $2.289\text{ kPa}$ | $< 10^{-3}$ | **PASS (Exact)** |
| **Case II Windward ULS ($C_a=0.25$)** | $1.170\text{ kPa}$ | $1.170\text{ kPa}$ | $< 10^{-3}$ | **PASS (Exact)** |
| **Case II Leeward ULS ($C_a=1.25$)** | $3.849\text{ kPa}$ | $3.849\text{ kPa}$ | $< 10^{-3}$ | **PASS (Exact)** |

---

### Benchmark 3: Multi-Level Lower Roof Drift (Sheet "Lower Levels of Adjacent Roofs")
- **Inputs:** Upper $65 \times 207.7\text{ m}$, Lower $3 \times 207.7\text{ m}, h = 0.9\text{ m}, h_p = 0.0\text{ m}, \gamma_s = 3.0\text{ kN/m}^3, S_s = 2.3\text{ kPa}, S_r = 0.4\text{ kPa}, I_s = 1.25$.

| Parameter / Check | Workbook Value | Engine Result | Discrepancy | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Upper Characteristic $l_{cu}$** | $109.66\text{ m}$ | $109.66\text{ m}$ | $< 0.01$ | **PASS (Exact)** |
| **Upper Basic Factor $C_{bh}$** | $0.9252$ | $0.9252$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Lower Characteristic $l_{cl}$** | $5.96\text{ m}$ | $5.96\text{ m}$ | $< 0.01$ | **PASS (Exact)** |
| **Lower Basic Factor $C_{bl}$** | $0.800$ | $0.800$ | $0.00$ | **PASS (Exact)** |
| **Uniform Base Load (UDL)** | $2.800\text{ kPa}$ | $2.800\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Capacity Limit $C_a(0)_{\text{full}}$** | $1.4674$ | $1.4674$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Governing $C_a(0)$** | $1.4674$ | $1.4674$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Total Peak Load ULS** | $3.875\text{ kPa}$ | $3.875\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Total Peak Load SLS** | $2.790\text{ kPa}$ | $2.790\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Additional Snow Load (ASL)** | $1.075\text{ kPa}$ | $1.075\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Drift Length $x_d$** | $1.433\text{ m}$ | $1.433\text{ m}$ | $< 10^{-3}$ | **PASS (Exact)** |
| **Transition Length $10 h'$** | $2.867\text{ m}$ | $2.867\text{ m}$ | $< 10^{-3}$ | **PASS (Exact)** |

---

### Benchmark 4: Rooftop Obstructions (Sheet "Obstructions")
- **Inputs:** $h = 2.9\text{ m}, b = 10.0\text{ m}, w = 33\text{ m}, l = 146\text{ m}, \gamma_s = 3.0\text{ kN/m}^3, S_s = 2.3\text{ kPa}, S_r = 0.4\text{ kPa}, I_s = 1.25$.

| Parameter / Check | Workbook Value | Engine Result | Discrepancy | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Drift Length $x_d$ ($2h$)** | $5.80\text{ m}$ | $5.80\text{ m}$ | $0.00$ | **PASS (Exact)** |
| **Effective Clear Depth $h'$** | $2.287\text{ m}$ | $2.287\text{ m}$ | $< 10^{-3}$ | **PASS (Exact)** |
| **Calculated $C_a(0)$** | $3.168$ | $3.168$ | $< 10^{-3}$ | **PASS (Exact)** |
| **Clamped $C_a(0)$ ($2.0/C_b$)** | $2.500$ | $2.500$ | $0.00$ | **PASS (Exact)** |
| **Peak Load ULS ($x=0$)** | $6.250\text{ kPa}$ | $6.250\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Peak Load SLS ($x=0$)** | $4.500\text{ kPa}$ | $4.500\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |
| **Uniform Base Load ULS** | $2.800\text{ kPa}$ | $2.800\text{ kPa}$ | $< 10^{-4}$ | **PASS (Exact)** |

---

## Assumptions and Limitations
1. **Climatic Parameters:** Ground snow load $S_s$ and rain load $S_r$ must be obtained from NBCC 2005 Appendix C for the specific project municipality.
2. **Standard Density:** Design snow density $\gamma_s$ defaults to $3.0\text{ kN/m}^3$ per NBCC 2005 Commentary G. When local conditions dictate higher densities (e.g. coastal maritime snowpacks), $\gamma_s = 0.43 S_s + 2.2 \le 4.0\text{ kN/m}^3$ may be specified.
3. **Engineering Responsibility Disclaimer:** This tool provides preliminary Canadian code calculation and research evidence. Final structural designs must be reviewed and sealed by a licensed Professional Engineer (P.Eng.) licensed in the project jurisdiction.
