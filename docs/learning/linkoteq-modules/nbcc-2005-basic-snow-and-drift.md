# NBCC 2005 Basic Snow and Drift — Canadian Code Theory

Related workbook: `/learning/workbooks/nbcc-2005-basic-snow-and-drift` (`Linko-teq/Linkoteq_Excels`: `Brendan/Snow Loads.xlsx`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `National Building Code of Canada 2005 (NBCC 2005)`, Part 4: Structural Design, Subsection 4.1.6: Snow and Rain Loads (Articles 4.1.6.1, 4.1.6.2).
  - `User's Guide — NBC 2005 Structural Commentaries (Part 4)`, Commentary G: Snow Loads (paragraphs 38, 42; Figures G-5, G-8).
- **Primary Design Concept:** Calculates specified Canadian roof snow and drift load distributions across flat, sloped, multi-level stepped roofs, and roofs with rooftop obstructions/units per NBCC 2005.
- **Core Engineering Boundaries:**
  1. **Basic Uniform Snow Load ($S$):** Evaluates the baseline specified roof snow load $S = I_s [S_s (C_b C_w C_s C_a) + S_r]$, incorporating 1-in-50 ground snow $S_s$, associated 1-in-50 rain surcharge $S_r$, basic roof factor $C_b$, wind exposure factor $C_w$, slope factor $C_s$, and uniform accumulation factor $C_a = 1.0$.
  2. **Importance Factor ($I_s$):** Applies Table 4.1.6.2.-A factors across ULS (Low: 0.80, Normal: 1.00, High: 1.15, Post-Disaster: 1.25) and SLS (0.90 for all building classes).
  3. **Characteristic Roof Length ($l_c$) & Scale Effect ($C_b$):** Computes plan aspect characteristic length $l_c = 2 \min(w, l) - \min(w, l)^2 / \max(w, l)$. For $l_c \le 70\text{ m}$, $C_b = 0.80$. For large roofs with $l_c > 70\text{ m}$, accounts for increased snow accumulation using $C_b = 1 - (30 / l_c)^2$ (or $1.3 - (140 / l_c)^2$ for wind-exposed roofs).
  4. **Multi-Level Stepped Roof Drift (Commentary G.38 & Figure G-5):** Evaluates snow drifting from higher upper roofs onto adjacent lower roofs, determining drift source potential factor $F$, source-governed peak accumulation $C_a(0)_{\max}$, step capacity limit $C_a(0)_{\text{full}}$, governing peak accumulation $C_a(0)$, peak drift load $S(0)$, drift length $x_d$, and extended transition zone $2 x_d$.
  5. **Rooftop Obstruction Drift (Commentary G.42 & Figure G-8):** Evaluates local aerodynamic snow entrapment adjacent to rooftop units, canopies, penthouses, and parapets, applying minimum ($0.8 / C_b$) and maximum ($2.0 / C_b$) accumulation caps and drift extent $x_d = 2 h$.
  6. **Parapet Relief ($h_p$):** Evaluates the reduction in drift mobilization from lower roof parapets via the term $-6 (\gamma_s h_p / S_s)^2$ inside the drift potential radical.
  7. **Roof Slope Relief ($C_s$):** Evaluates roof pitch shedding relief for non-slippery surfaces ($\alpha \le 30^\circ \implies 1.0$; $30^\circ < \alpha \le 70^\circ \implies (70 - \alpha)/40$; $\alpha > 70^\circ \implies 0.0$) and unobstructed slippery surfaces ($\alpha \le 15^\circ \implies 1.0$; $15^\circ < \alpha \le 60^\circ \implies (60 - \alpha)/45$; $\alpha > 60^\circ \implies 0.0$).

---

## Analytical Formulations

### 1. Basic Roof Snow Load (Article 4.1.6.2.(1))
The specified snow load $S$ on a roof surface subject to snow accumulation is calculated as:
$$S = I_s \cdot [S_s \cdot (C_b \cdot C_w \cdot C_s \cdot C_a) + S_r]$$
where:
- $I_s$ is the importance factor for snow load from Table 4.1.6.2.-A.
- $S_s$ is the 1-in-50-year ground snow load ($\text{kPa}$).
- $S_r$ is the 1-in-50-year associated rain load ($\text{kPa}$).
- $C_b$ is the basic snow load factor:
  $$C_b = 0.80 \quad \text{for } l_c \le 70\text{ m}$$
  $$C_b = 1.0 - \left(\frac{30}{l_c}\right)^2 \quad \text{for } 70\text{ m} < l_c \le 200\text{ m (normal exposure)}$$
  $$C_b = 1.3 - \left(\frac{140}{l_c}\right)^2 \quad \text{for } 70\text{ m} < l_c \le 200\text{ m (exposed, } C_w < 1.0\text{)}$$
  where $l_c = 2 \min(w, l) - \frac{\min(w, l)^2}{\max(w, l)}$.
- $C_w$ is the wind exposure factor ($1.00$ standard, $0.75$ fully exposed, $0.50$ exposed windswept plains).
- $C_s$ is the slope factor based on surface traction and slope $\alpha$.
- $C_a$ is the shape factor ($1.00$ for uniform roof load).

---

### 2. Multi-Level Roof Drift (Commentary G.38 & Figure G-5)
For a lower roof situated below a higher roof with step height $h$, upper roof length $L$ parallel to the wind, lower roof dimension $d$ perpendicular to the step, and step width $w$:
- Specific weight of snow:
  $$\gamma_s = 3.0\text{ kN/m}^3 \quad (\text{or } 0.43 S_s + 2.2 \le 4.0\text{ kN/m}^3)$$
- Upper and lower characteristic lengths $l_{ch}$ and $l_{cl}$, and corresponding basic factors $C_{bh}$ and $C_{bl}$.
- Drift source potential factor $F$:
  $$F = \max\left(0.35 \sqrt{\max\left(0, \frac{\gamma_s l_{ch}}{S_s} - 6 \left(\frac{\gamma_s h_p}{S_s}\right)^2\right)} + C_{bh}, 2.0\right)$$
- Peak accumulation factors:
  - Source-governed maximum:
    $$C_a(0)_{\max} = \frac{F}{C_{bh}}$$
  - Step height capacity limit:
    $$C_a(0)_{\text{full}} = \frac{\gamma_s \cdot h}{C_{bh} \cdot S_s}$$
  - Governing peak accumulation at the step ($x = 0$):
    $$C_a(0) = \min(C_a(0)_{\max}, C_a(0)_{\text{full}})$$
- Peak specified snow load at the step:
  $$S(0) = I_s \cdot [S_s \cdot (C_{bh} \cdot C_w \cdot C_s \cdot C_a(0)) + S_r]$$
- Drift extent / length $x_d$:
  $$x_{d,\max} = 5 \cdot \left(\frac{S_s}{\gamma_s}\right) \cdot (F - C_{bh})$$
  $$x_{d,\text{full}} = 5 \cdot \left(h - \frac{C_{bh} \cdot S_s}{\gamma_s}\right)$$
  $$x_d = \max(0.1, \min(x_{d,\max}, x_{d,\text{full}}))$$
- Load distribution $S(x)$ along lower roof:
  $$S(x) = S + (S(0) - S) \left(1 - \frac{x}{x_d}\right) \quad \text{for } 0 \le x \le x_d$$
  $$S(x) = S \quad \text{for } x > x_d$$
- Total triangular drift surcharge force per unit width:
  $$W_{\text{drift}} = \frac{1}{2} (S(0) - S) \cdot x_d \quad (\text{kN/m})$$

---

### 3. Rooftop Obstruction Drift (Commentary G.42 & Figure G-8)
For rooftop equipment, penthouses, canopies, or obstructions of height $h$ and width $b$:
- Obstruction shape factor bounds:
  $$C_a(0)_{\min} = \frac{0.80}{C_b}$$
  $$C_a(0)_{\text{calc}} = \frac{0.67 \cdot \gamma_s \cdot h}{C_b \cdot S_s}$$
  $$C_a(0)_{\max} = \frac{2.00}{C_b}$$
  $$C_a(0) = \max(C_a(0)_{\min}, \min(C_a(0)_{\text{calc}}, C_a(0)_{\max}))$$
- Peak load at obstruction face:
  $$S(0) = I_s \cdot [S_s \cdot (C_b \cdot C_w \cdot C_s \cdot C_a(0)) + S_r]$$
- Drift extent:
  $$x_d = 2 \cdot h$$
- Transition distance:
  $$x_{\text{trans}} = 4 \cdot h$$

---

## Benchmark Parity Evidence

| Benchmark Test Scenario | Source Reference | Expected Analytical Value | Engine Result | Status |
|:---|:---|:---|:---|:---|
| Multi-Level Lower Roof Drift | Brendan `Snow Loads.xlsx` Sheet 2 | $S = 1.36\text{ kPa}$, $S(0) = 2.80\text{ kPa}$, $x_d = 2.40\text{ m}$ | $S = 1.36\text{ kPa}$, $S(0) = 2.80\text{ kPa}$, $x_d = 2.40\text{ m}$ | **PASS** |
| Multi-Level Roof Factors | Brendan `Snow Loads.xlsx` Sheet 2 | $l_{ch} = 4.306\text{ m}$, $l_{cl} = 14.625\text{ m}$, $F = 2.00$, $C_a(0) = 2.50$ | $l_{ch} = 4.306\text{ m}$, $l_{cl} = 14.625\text{ m}$, $F = 2.00$, $C_a(0) = 2.50$ | **PASS** |
| Rooftop Obstruction Drift | Brendan `Snow Loads.xlsx` Sheet 1 | $C_b = 0.80$, $C_a(0) = 2.50$, $S(0) = 2.80\text{ kPa}$, $x_d = 7.00\text{ m}$ | $C_b = 0.80$, $C_a(0) = 2.50$, $S(0) = 2.80\text{ kPa}$, $x_d = 7.00\text{ m}$ | **PASS** |
| Shallow Step Height Capacity | NBC Commentary G.38 Cap | $h = 0.6\text{ m} \implies C_a(0)_{\text{full}} = 1.875$, $x_d = 1.40\text{ m}$ | $C_a(0) = 1.875$, $S(0) = 2.20\text{ kPa}$, $x_d = 1.40\text{ m}$ | **PASS** |
| Large Roof Length Transition | NBCC 2005 Article 4.1.6.2.(2) | $l_c = 106.67\text{ m} \implies C_b = 0.9209$ | $l_c = 106.67\text{ m}$, $C_b = 0.9209$ | **PASS** |
| Table 4.1.6.2.-A Importance | NBCC 2005 Table 4.1.6.2.-A | Low: $0.80$, Normal: $1.00$, High: $1.15$, Post-Disaster: $1.25$ | $0.80, 1.00, 1.15, 1.25$ | **PASS** |
| Roof Slope Factor Reduction | NBCC 2005 Article 4.1.6.2.(4) | Standard $\alpha = 50^\circ \implies 0.50$; Slippery $\alpha = 30^\circ \implies 0.667$ | $C_s = 0.50$ (Std), $C_s = 0.667$ (Slip) | **PASS** |

---

## Assumptions and Limitations
1. **Governing Code Edition:** National Building Code of Canada 2005 (NBCC 2005) Part 4 and Structural Commentaries (Commentary G). Subsequent editions (NBCC 2010, 2015, 2020) updated certain drift formulations and climate table values.
2. **Specific Weight of Snow:** Standard density $\gamma_s = 3.0\text{ kN/m}^3$ assumed in accordance with the source workbook; field densities may vary depending on regional moisture and compaction.
3. **Drift Geometry:** Assumes orthogonal wind vectors normal to the step/obstruction face. Three-dimensional oblique drift corners and valley drifts require project-specific snow load analysis.
4. **Development Preview Notice:** This module is an engineering calculation preview. All structural drawings and calculations must be verified and stamped by a licensed Professional Engineer (P.Eng.) licensed in the governing Canadian provincial jurisdiction prior to construction.
