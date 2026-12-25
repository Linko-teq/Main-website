# Shelf Angle Support Checks — CSA S16:19, CSA S304:14 & AISC 360-22 Theory

Related workbook: `/learning/workbooks/shelf-angle-support-checks` (`Linko-teq/Linkoteq_Excels`: `Shelf Angle Support Checks`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CSA S16:19 Design of Steel Structures` (Clauses 11.2, 13.1, 13.4.1, 13.5).
  - `CSA S304:14 / S304-20 Design of Masonry Structures` (Clause 6.1.4: Support of masonry veneer and serviceability deflection limits).
  - `AISC 360-22 Specification for Structural Steel Buildings` (Chapter F Section F10 for Single Angles, Chapter G for Shear).
  - `TMS 402/602-22 Building Code Requirements and Specification for Masonry Structures` (Serviceability deflection criteria).
  - `BIA Technical Note 28A` (Brick Veneer / Steel Stud Walls: Shelf Angles and Lintel Design).
- **Primary Design Concept:** Evaluates structural steel shelf angles (relief angles or lintels) supporting exterior brick veneer cladding across spans between bracket attachments or column supports.
- **Core Engineering Boundaries:**
  1. **Cross-Sectional Properties:** Evaluates equal and unequal leg angles, computing gross area $A_g$, centroid offsets $\bar{x}, \bar{y}$, moments of inertia $I_x, I_y$, elastic section moduli $S_x, S_{xt}, S_{xb}$, plastic section modulus $Z_x$, and radii of gyration $r_x, r_y$.
  2. **Longitudinal Flexural Resistance ($M_r$):** Calculates moment capacity about the geometric horizontal axis with continuous or intermittent lateral restraint provided by masonry ties and bed joints.
  3. **Vertical Leg Shear Resistance ($V_r$):** Verifies shear capacity of the vertical leg web area $A_w = d \cdot t$.
  4. **Outstanding Leg Transverse Cantilever Bending ($M_{r,toe}$):** Verifies local bending of the horizontal leg under eccentric veneer bearing.
  5. **Serviceability Deflection Limits ($\Delta_s$):** Enforces strict masonry cracking prevention limits: span ratio limit $L / 600$ and absolute deflection ceiling of $3.2\text{ mm}$ ($1/8\text{ in}$) per CSA S304:14 Clause 6.1.4.3 and TMS 402. Also checks outstanding leg tip deflection against $1.6\text{ mm}$ ($1/16\text{ in}$).
  6. **Support Bracket & Connection Demand:** Calculates factored vertical reaction $R_f$, overturning moment $M_{f,bracket}$, and anchor bolt tension and shear demands.

---

## Analytical Formulations

### 1. Cross-Sectional Geometry
For an angle with vertical leg depth $d$, horizontal leg width $b$, and thickness $t$:
- Gross Area:
  $$A_g = (d + b - t) \cdot t$$
- Centroidal Coordinates:
  $$\bar{y} = \frac{b t (t/2) + (d - t) t [t + (d - t)/2]}{A_g}$$
  $$\bar{x} = \frac{d t (t/2) + (b - t) t [t + (b - t)/2]}{A_g}$$
- Strong-Axis Moment of Inertia $I_x$:
  $$I_x = \frac{b t^3}{12} + b t \left(\bar{y} - \frac{t}{2}\right)^2 + \frac{t (d - t)^3}{12} + (d - t) t \left(t + \frac{d - t}{2} - \bar{y}\right)^2$$
- Elastic Section Moduli:
  $$S_{xt} = \frac{I_x}{d - \bar{y}}, \quad S_{xb} = \frac{I_x}{\bar{y}}, \quad S_x = \min(S_{xt}, S_{xb})$$
- Plastic Section Modulus $Z_x$: Computed by exact piecewise integration about the equal area plastic neutral axis $y_{pna}$.

---

### 2. Loading & Design Actions
- Veneer Dead Load:
  $$w_{veneer} = \gamma_{brick} \cdot t_{brick} \cdot H_{wall} \quad (\text{kN/m})$$
- Total Service Dead Load:
  $$w_D = w_{veneer} + w_{self} + w_{add,D}$$
- Factored Uniform Load $w_f$:
  - CSA S16 / NBCC: $w_f = \max(1.4 w_D, 1.25 w_D + 1.5 w_L)$
  - AISC 360 / ASCE 7 LRFD: $w_f = \max(1.4 w_D, 1.2 w_D + 1.6 w_L)$
  - AISC 360 ASD: $w_a = w_D + w_L$
- Factored Bending Moment $M_f$:
  - Simple Span: $M_f = \frac{w_f L^2}{8}$
  - Continuous Span: $M_f = \frac{w_f L^2}{10}$
- Factored Shear Demand $V_f$:
  - Simple Span: $V_f = \frac{w_f L}{2}$
  - Continuous Span: $V_f = 0.60 w_f L$

---

### 3. CSA S16:19 Longitudinal Flexure & Shear

#### A. Section Classification (Clause 11.2, Table 2)
- Width-to-thickness ratio: $\lambda = \max(d/t, b/t)$
- Limits: Class 1 $\le \frac{145}{\sqrt{F_y}}$, Class 2 $\le \frac{170}{\sqrt{F_y}}$, Class 3 $\le \frac{200}{\sqrt{F_y}}$.
- Factored Moment Resistance $M_r$ (Clause 13.5):
  - Class 1 & 2: $M_r = \phi \min(Z_x, 1.5 S_x) F_y$ ($\phi = 0.90$)
  - Class 3: $M_r = \phi S_x F_y$
  - Class 4 (Slender): $M_r = \phi S_{eff} F_y$ with $S_{eff} = S_x \cdot \frac{200 / \sqrt{F_y}}{\lambda}$

#### B. Vertical Leg Shear Resistance (Clause 13.4.1.1)
- Shear Area: $A_w = d \cdot t$
- For $d/t \le \frac{440}{\sqrt{F_y}}$:
  $$V_r = 0.66 \phi A_w F_y$$

---

### 4. AISC 360-22 Section F10 Single Angle Flexure
- Yield Moment: $M_y = F_y S_x$
- Local Leg Slenderness Limits:
  $$\lambda_p = 0.54 \sqrt{\frac{E}{F_y}}, \quad \lambda_r = 0.91 \sqrt{\frac{E}{F_y}}$$
- Nominal Moment $M_n$:
  - When $b/t \le \lambda_p$: $M_n = 1.5 M_y$
  - When $\lambda_p < b/t \le \lambda_r$: $M_n = M_y \left[1.5 - 0.93 \left(\frac{b/t}{\lambda_p} - 1\right)\right]$
  - When $b/t > \lambda_r$: $M_n = \frac{0.71 E}{(b/t)^2} S_x$
- LRFD: $\phi M_n = 0.90 M_n$; ASD: $M_n / \Omega = M_n / 1.67$.

---

### 5. Outstanding Leg Transverse Cantilever Bending
- Bearing eccentricity on horizontal leg: $e_{bearing} = t + b_{bearing} / 2$
- Cantilever moment per meter: $M_{f,toe} = w_f \cdot e_{bearing}$
- Transverse resistance per meter:
  $$M_{r,toe} = \phi \cdot \frac{1000 \cdot t^2}{4} \cdot F_y \le 1.5 \phi \cdot \frac{1000 \cdot t^2}{6} \cdot F_y$$

---

### 6. Serviceability Deflections (CSA S304:14 & TMS 402)
- Total service load midspan deflection $\Delta_s$:
  - Simple span: $\Delta_s = \frac{5 w_s L^4}{384 E I_x}$
  - Continuous span: $\Delta_s = \frac{1.5 w_s L^4}{384 E I_x}$
- Allowable limits:
  $$\Delta_{allow} = \min\left(\frac{L}{600}, 3.2\text{ mm}\right)$$
- Horizontal leg tip deflection under service load:
  $$\Delta_{tip} = \frac{q_s \cdot e_{bearing}^3}{3 E (t^3 / 12)} \le 1.6\text{ mm}$$
