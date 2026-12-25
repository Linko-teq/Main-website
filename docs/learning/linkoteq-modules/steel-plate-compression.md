# Steel Plate Compression — CSA S16:19 & AISC 360-22 Theory

Related workbook: `/learning/workbooks/steel-plate-compression` (`Linko-teq/Linkoteq_Excels`: `Steel Plate Compression`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CSA S16:19 Design of Steel Structures` (Clauses 10.4.2, 11.2, 13.1, 13.3.1, 13.3.3).
  - `AISC 360-22 Specification for Structural Steel Buildings` (Chapters B and E).
- **Primary Design Concept:** Calculates factored axial compressive resistance for rectangular steel plates, flat bars, base stiffeners, gusset plates, and compression struts under pure axial compression.
- **Core Engineering Boundaries:**
  1. **Cross-Sectional Properties:**
     - Gross Area: $A_g = b \cdot t$.
     - Strong-axis Moment of Inertia: $I_x = \frac{t b^3}{12}$, radius of gyration $r_x = \frac{b}{\sqrt{12}} \approx 0.2887 b$.
     - Weak-axis Moment of Inertia: $I_y = \frac{b t^3}{12}$, radius of gyration $r_y = \frac{t}{\sqrt{12}} \approx 0.2887 t$.
  2. **Slenderness Limits:** Preferred maximum slenderness ratio $KL/r \le 200$ for compression members per CSA S16 Clause 10.4.2.1 and AISC 360-22 Section E2.
  3. **Local Plate Buckling:** Evaluates width-to-thickness ratio ($b/t$) against non-slender limits for stiffened and unstiffened plate elements.

---

## Analytical Formulations

### 1. Member Slenderness and Euler Elastic Buckling
The effective length factor $K$ accounts for rotational and translational end restraints:
- Strong-axis slenderness: $\frac{K_x L_x}{r_x} = \frac{\sqrt{12} K_x L_x}{b}$
- Weak-axis slenderness: $\frac{K_y L_y}{r_y} = \frac{\sqrt{12} K_y L_y}{t}$
- Governing slenderness: $\frac{KL}{r} = \max\left(\frac{K_x L_x}{r_x}, \frac{K_y L_y}{r_y}\right)$

The governing Euler elastic buckling stress $F_e$:
$$F_e = \frac{\pi^2 E}{\left(\frac{KL}{r}\right)^2}$$

---

### 2. CSA S16:19 Axial Compressive Resistance (Clause 13.3.1)
The non-dimensional slenderness parameter $\lambda$ is defined as:
$$\lambda = \frac{KL}{r} \sqrt{\frac{F_y}{\pi^2 E}} = \sqrt{\frac{F_y}{F_e}}$$

The compressive resistance factor $\chi$ (column curve reduction):
$$\chi = \left(1 + \lambda^{2n}\right)^{-1/n}$$
where $n = 1.34$ for structural steel plate and fabricated members.

The critical buckling stress:
$$F_{cr} = F_y \cdot \chi = F_y \left(1 + \lambda^{2.68}\right)^{-0.746}$$

The factored axial compressive resistance $C_r$:
$$C_r = \phi \cdot A_g \cdot F_{cr}$$
with material resistance factor $\phi = 0.90$.

---

### 3. AISC 360-22 Compressive Strength (Chapter E)

#### A. Nominal Critical Stress $F_{cr}$ (Section E3)
1. **Inelastic Buckling Regime** when $\frac{KL}{r} \le 4.71 \sqrt{\frac{E}{F_y}}$ (or $\frac{F_y}{F_e} \le 2.25$):
   $$F_{cr} = \left[ 0.658^{\frac{F_y}{F_e}} \right] F_y$$

2. **Elastic Buckling Regime** when $\frac{KL}{r} > 4.71 \sqrt{\frac{E}{F_y}}$ (or $\frac{F_y}{F_e} > 2.25$):
   $$F_{cr} = 0.877 F_e$$

#### B. Factored Compressive Strength
- **LRFD:** Design compressive strength $\phi P_n = \phi \cdot F_{cr} \cdot A_g$ with $\phi = 0.90$.
- **ASD:** Allowable compressive strength $P_n / \Omega = \frac{F_{cr} \cdot A_g}{1.67}$ with $\Omega = 1.67$.

---

### 4. Local Plate Buckling & Slenderness (CSA S16 Cl. 11 / AISC 360 Table B4.1a)

1. **Unstiffened Plate Element** (one longitudinal edge supported):
   - CSA S16 Class 3 limit: $\frac{b}{t} \le \frac{200}{\sqrt{F_y}}$
   - AISC 360 Table B4.1a Case 3: $\frac{b}{t} \le 0.56 \sqrt{\frac{E}{F_y}}$

2. **Stiffened Plate Element** (both longitudinal edges supported):
   - CSA S16 Class 3 limit: $\frac{b}{t} \le \frac{670}{\sqrt{F_y}}$
   - AISC 360 Table B4.1a Case 5: $\frac{b}{t} \le 1.49 \sqrt{\frac{E}{F_y}}$

3. **Slender Element Reduction:**
   When $b/t$ exceeds the non-slender limit, a reduction factor $Q \le 1.0$ is computed to penalize the effective yield strength $F_y$ and gross area $A_g$ under AISC 360 Section E7 and CSA S16 Clause 13.3.3.
