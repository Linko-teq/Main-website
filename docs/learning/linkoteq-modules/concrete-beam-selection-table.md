# Concrete Beam Selection Table — ACI 318 & CSA A23.3 Preliminary Design

Related workbook: `/learning/workbooks/concrete-beam-selection-table` (`Linko-teq/Linkoteq_Excels`: `Concrete Beam Selection Table`).

## Engineering Scope and Standard Provisions
- **Standards & Codes:** `ACI 318-19 Building Code Requirements for Structural Concrete` (Chapters 9, 10, 11, 22, 24) and `CSA A23.3:19 Design of Concrete Structures` (Clauses 9, 10, 11).
- **Primary Design Concept:** In preliminary building scheme design, structural engineers evaluate multiple candidate floor beam spans ($L$), tributary widths ($W_{\text{trib}}$), and cross-section dimensions ($b \times h$) to determine optimal concrete member proportions. This module generates an integrated selection table verifying:
  1. **Factored Flexural Capacity:** Required tension reinforcement area $A_{s,\text{req}}$, minimum reinforcement $A_{s,\text{min}}$, Whitney rectangular stress block depth $a$, neutral axis depth $c$, tension strain $\epsilon_t$, and design moment resistance $\phi M_n$ / $M_r$.
  2. **Single-Layer Rebar Fit:** Longitudinal bar selection ($n_{\text{bars}} - d_b$), bar clear spacing $s_{\text{clear}}$, and clearance check against $\max(d_b, 25\text{ mm}, 4/3\,a_{\text{agg}})$ inside beam web width $b$.
  3. **Tension Ductility:** Tension-controlled failure verification ($\epsilon_t \ge 0.005$ per ACI 318-19, or $c/d \le 700 / (700 + f_y)$ per CSA A23.3:19).
  4. **Concrete Web Shear & Stirrups:** One-way shear demands at support and critical distance $d$, concrete shear capacity $\phi V_c / V_c$, required stirrup spacing $s$, and maximum spacing $s_{\text{max}}$.
  5. **Immediate Serviceability Deflection:** Gross inertia $I_g$, cracking moment $M_{\text{cr}}$, cracked transformed inertia $I_{\text{cr}}$, Bischoff effective moment of inertia $I_e$ (ACI 318-19 §24.2.3.5 / CSA A23.3:19 Cl. 9.8.2.3), and live load deflection comparison against $L/360$.

---

## Analytical Formulations

### 1. Material Mechanics & Standards Alignment
- **Concrete Modulus of Elasticity ($E_c$):**
  - ACI 318-19: $E_c = 4700 \sqrt{f'_c} \quad (\text{MPa})$
  - CSA A23.3:19: $E_c = 4500 \sqrt{f'_c} \quad (\text{MPa})$
- **Modulus of Rupture ($f_r$):**
  - ACI 318-19: $f_r = 0.62 \sqrt{f'_c} \quad (\text{MPa})$
  - CSA A23.3:19: $f_r = 0.60 \sqrt{f'_c} \quad (\text{MPa})$
- **Modular Ratio ($n$):**
  $$n = \frac{E_s}{E_c} \quad (E_s = 200\,000\text{ MPa})$$

### 2. Factored Loading Combinations
For superimposed dead load $w_{\text{SDL}}$, floor live load $w_{\text{LL}}$, and reinforced concrete self-weight $w_{\text{sw}} = \gamma_c \cdot (b/1000) \cdot (h/1000)$:
- **Service Loads:**
  $$w_D = w_{\text{SDL}} \cdot W_{\text{trib}} + w_{\text{sw}} \quad (\text{kN/m})$$
  $$w_L = w_{\text{LL}} \cdot W_{\text{trib}} \quad (\text{kN/m})$$
  $$w_s = w_D + w_L \quad (\text{kN/m})$$
- **Factored Loads:**
  - ACI 318-19: $w_u = 1.2 w_D + 1.6 w_L \quad (\text{kN/m})$
  - CSA A23.3:19: $w_u = 1.25 w_D + 1.50 w_L \quad (\text{kN/m})$
- **Demands:**
  $$M_u = \frac{w_u L^2}{8} \quad (\text{kN}\cdot\text{m})$$
  $$V_u = \frac{w_u L}{2} \quad (\text{kN at support})$$
  $$V_{u,d} = w_u \left(\frac{L}{2} - \frac{d}{1000}\right) \quad (\text{kN at critical section } d)$$

### 3. Singly Reinforced Section Flexure
Effective depth: $d = h - \text{cover} - d_s - d_b / 2$.
Whitney equivalent rectangular stress block:
- **ACI 318-19:**
  $\alpha_1 = 0.85$, $\beta_1 = \max\left(0.65, 0.85 - \frac{0.05 (f'_c - 28)}{7}\right)$.
  $$A_{s,\text{req}} = \frac{0.85 f'_c b}{f_y} \left( d - \sqrt{d^2 - \frac{2 M_u \cdot 10^6}{0.9 \cdot 0.85 f'_c b}} \right) \quad (\text{mm}^2)$$
  $$A_{s,\text{min}} = \max\left( \frac{0.25 \sqrt{f'_c}}{f_y}, \frac{1.4}{f_y} \right) b \cdot d$$
- **CSA A23.3:19:**
  $\phi_c = 0.65$, $\phi_s = 0.85$, $\alpha_1 = \max(0.67, 0.85 - 0.0015 f'_c)$, $\beta_1 = \max(0.67, 0.97 - 0.0025 f'_c)$.
  $$A_{s,\text{req}} = \frac{\alpha_1 \phi_c f'_c b}{\phi_s f_y} \left( d - \sqrt{d^2 - \frac{2 M_u \cdot 10^6}{\alpha_1 \phi_c f'_c b}} \right) \quad (\text{mm}^2)$$
  $$A_{s,\text{min}} = \frac{0.2 \sqrt{f'_c}}{f_y} b \cdot h$$

### 4. Bar Fit & Detailing
For bar diameter $d_b$ and required area $A_{s,\text{des}} = \max(A_{s,\text{req}}, A_{s,\text{min}})$:
$$n_{\text{bars}} = \max\left(2, \left\lceil \frac{A_{s,\text{des}}}{\pi d_b^2 / 4} \right\rceil\right)$$
$$s_{\text{clear}} = \frac{b - 2(\text{cover} + d_s) - n_{\text{bars}} d_b}{n_{\text{bars}} - 1} \ge \max(d_b, 25\text{ mm}, 4/3\,a_{\text{agg}})$$

### 5. Shear Capacity & Stirrup Spacing
For 2-leg stirrups ($A_v = 2 \cdot \pi d_s^2 / 4$):
- **Concrete Shear Resistance:**
  - ACI 318-19: $V_c = 0.17 \sqrt{f'_c} b d \cdot 10^{-3}$, $\phi V_c = 0.75 V_c$.
  - CSA A23.3:19: $V_c = \phi_c \cdot 0.18 \sqrt{f'_c} b d_v \cdot 10^{-3}$, where $d_v = \max(0.9 d, 0.72 h)$.
- **Stirrup Spacing:**
  If $V_{u,d} > \phi V_c$, required spacing $s_{\text{req}}$ is sized to resist excess shear $V_s$.

### 6. Cracked Transformed Section Deflection (Bischoff Formulation)
Cracked neutral axis depth $kd$:
$$kd = \frac{-n A_{s,\text{prov}} + \sqrt{(n A_{s,\text{prov}})^2 + 2 b (n A_{s,\text{prov}}) d}}{b}$$
$$I_{\text{cr}} = \frac{b (kd)^3}{3} + n A_{s,\text{prov}} (d - kd)^2$$
For service moment $M_a = w_s L^2 / 8 > M_{\text{cr}}$:
$$I_e = \min\left(I_g, \frac{I_{\text{cr}}}{1 - (M_{\text{cr}} / M_a)^2 (1 - I_{\text{cr}} / I_g)}\right)$$
$$\Delta_{\text{LL}} = \frac{5 w_L (L \cdot 1000)^4}{384 E_c I_e} \le \frac{L \cdot 1000}{360}$$

---

## Worked Numerical Benchmark

**Geometry & Materials (CSA A23.3:19):**
- Span $L = 6.0 \text{ m}$, Tributary width $W_{\text{trib}} = 4.0 \text{ m}$.
- Section: $b = 350 \text{ mm}$, $h = 600 \text{ mm}$.
- Materials: $f'_c = 30 \text{ MPa}$, $f_y = 400 \text{ MPa}$, $f_{yt} = 400 \text{ MPa}$, $\gamma_c = 24.0 \text{ kN/m}^3$.
- Detailing: Cover $= 40 \text{ mm}$, $d_s = 10 \text{ mm}$, $d_b = 25 \text{ mm}$. Effective depth $d = 537.5 \text{ mm}$.
- Loading: $w_{\text{SDL}} = 1.5 \text{ kPa}$, $w_{\text{LL}} = 2.4 \text{ kPa}$.

**Step-by-Step Numerical Results:**
1. Self-weight $w_{\text{sw}} = 24.0 \cdot 0.35 \cdot 0.60 = 5.04 \text{ kN/m}$.
2. Service Dead load $w_D = 1.5 \cdot 4.0 + 5.04 = 11.04 \text{ kN/m}$.
3. Service Live load $w_L = 2.4 \cdot 4.0 = 9.60 \text{ kN/m}$.
4. Factored UDL $w_u = 1.25(11.04) + 1.50(9.60) = 28.20 \text{ kN/m}$.
5. Factored moment demand $M_u = \frac{28.20 \cdot 6.0^2}{8} = 126.90 \text{ kN}\cdot\text{m}$.
6. Critical shear demand $V_{u,d} = 28.20 \cdot (3.0 - 0.5375) = 69.44 \text{ kN}$.
7. Design reinforcement: $A_{s,\text{req}} = 744 \text{ mm}^2$, provided 2-#25 ($A_{s,\text{prov}} = 981.7 \text{ mm}^2$).
8. Clear bar spacing $s_{\text{clear}} = 350 - 2(40+10) - 2(25) = 200 \text{ mm} \ge 25 \text{ mm}$ (PASS).
9. Moment capacity $M_r = 171.8 \text{ kN}\cdot\text{m} > 126.9 \text{ kN}\cdot\text{m}$ (D/C = 0.74, PASS).
10. Live load deflection $\Delta_{\text{LL}} = 5.6 \text{ mm} \le \text{Limit } (6000/360 = 16.7 \text{ mm})$ (D/C = 0.34, PASS).
11. Overall Status: **PASS**.
