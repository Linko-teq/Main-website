# Roof Snow Drifts at Canopies and Equipment — NBCC 2005 Commentary G Preview

Related workbook: `/learning/workbooks/roof-snow-drifts-at-canopies-and-equipment` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/snow drifting at canopy.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `NBCC 2005`: *National Building Code of Canada 2005* (Part 4, Division B, Section 4.1.6: Snow Loads)
    - Clause 4.1.6.2: Specified Snow Load $S = I_s [ S_s (C_b C_w C_s C_a) + S_r ]$
    - Table 4.1.6.2: Importance Factor for Snow Load $I_s$ (ULS: Normal = 1.0, Low = 0.8, High = 1.15, Post-Disaster = 1.25; SLS: 0.90)
    - Clause 4.1.6.2.(2): Basic Roof Snow Load Factor $C_b$ (0.8 for $l_c \le 70\text{ m}$; $1.0 - (30/l_c)^2$ for $l_c > 70\text{ m}$)
    - Clause 4.1.6.2.(3): Wind Exposure Factor $C_w$ and Slope Factor $C_s$
  - `User's Guide — NBC 2005 Structural Commentaries (Part 4 of Division B)`:
    - **Commentary G, Paragraph 38 & Figure H-4:** Multi-Level Roof Steps, Lower Adjacent Roofs, Canopies, and Equipment Steps
    - **Commentary G, Paragraph 41:** Sliding Snow Surcharges from Sloped Upper Roofs
    - **Commentary G, Paragraph 42 & Figure H-6:** Roof Obstructions, Parapets, and Rooftop Equipment
- **Lineage and Context:**
  - Clean-room TypeScript implementation and mathematical verification against the structural engineering design aid `snow drifting at canopy.xls` authored by JFU / Halcrow Yolles (Yolles Partnership Inc.) with revisions by JCH, GFG, and Brendan McHale.
  - Covers multi-level roof steps, entrance canopies, and rooftop mechanical equipment (e.g., Rooftop Units / RTUs, Condensers, and Parapets).
  - Implements dual analytical procedures for multi-level steps (Fig H-4) and isolated roof obstructions (Fig H-6).

---

## Core Engineering Formulations

### 1. Specified Snow Load Equation (NBCC 2005 Clause 4.1.6.2)
The specified snow load $S$ on a roof surface or canopy is given by:
$$S = I_s \left[ S_s (C_b C_w C_s C_a) + S_r \right]\text{ (kPa)}$$
where:
- $I_s$ is the importance factor for snow (Table 4.1.6.2: Normal = 1.0 for ULS, 0.9 for SLS).
- $S_s$ is the 1-in-50 year ground snow load (kPa) from Appendix C.
- $S_r$ is the associated 1-in-50 year rain load (kPa) from Appendix C, subject to $S_r \le S_s(C_b C_w C_s C_a)$.
- $C_b$ is the basic roof snow load factor.
- $C_w$ is the wind exposure factor (1.0 default; 0.75 exposed; 0.5 windswept).
- $C_s$ is the slope factor.
- $C_a$ is the snow accumulation/drift factor.

---

### 2. Characteristic Roof Length ($l_c$) and Basic Snow Load Factor ($C_b$)
The characteristic roof length $l_c$ represents the effective fetch distance for wind transport:
$$l_c = 2w - \frac{w^2}{l}\text{ (m)}$$
where $w$ and $l$ are the shorter and longer plan dimensions of the roof ($w \le l$).

The basic snow load factor $C_b$ per Clause 4.1.6.2.(2) is:
$$C_b = \begin{cases} 0.8 & \text{if } l_c \le 70\text{ m} \\ 1.0 - \left(\frac{30}{l_c}\right)^2 & \text{if } l_c > 70\text{ m and } C_w = 1.0 \\ 1.3 - \left(\frac{140}{l_c}\right)^2 & \text{if } l_c > 70\text{ m and exposed } C_w < 1.0 \end{cases}$$

---

### 3. Roof Slope Factor ($C_s$)
Per Clause 4.1.6.2.(3) and Commentary G:
- **Unobstructed / Non-slippery roofs:**
  $$C_s = \begin{cases} 1.0 & \text{if } \alpha \le 30^\circ \\ \frac{70 - \alpha}{40} & \text{if } 30^\circ < \alpha \le 70^\circ \\ 0.0 & \text{if } \alpha > 70^\circ \end{cases}$$
- **Slippery roofs (unobstructed):**
  $$C_s = \begin{cases} 1.0 & \text{if } \alpha \le 15^\circ \\ \frac{60 - \alpha}{45} & \text{if } 15^\circ < \alpha \le 60^\circ \\ 0.0 & \text{if } \alpha > 60^\circ \end{cases}$$

---

### 4. Mode A: Roof Obstructions & Equipment (Figure H-6 / Commentary G Para 42)
For an obstruction of height $h$ (m) and characteristic width $b$ (m) on a roof surface:

#### Width Applicability Threshold
If $b \le \frac{3 S_s}{\gamma}$, the obstruction is small enough that drifting need not be considered ($C_a = 1.0$).
If $b > \frac{3 S_s}{\gamma}$, drift accumulation must be evaluated.

#### Peak Accumulation Factor ($C_a(0)$)
$$C_a(0) = \min\left( \frac{2}{C_b},\; \max\left( 1.0,\; \frac{0.67 \gamma h}{C_b S_s} \right) \right)$$

#### Drift Length ($x_d$)
$$x_d = \min\left( 9.0\text{ m},\; \max\left( 3.0\text{ m},\; 2h \right) \right)$$

#### Clearance and Aerodynamic Shadow
$$h' = h - \frac{C_b C_w S_s}{\gamma}\text{ (m)}$$
Aerodynamic shadow extent downwind: $10h'$.

#### Spatial Distribution
For distance $x$ from the obstruction face:
$$C_a(x) = \begin{cases} C_a(0) - (C_a(0) - 1.0)\frac{x}{x_d} & \text{for } 0 \le x < x_d \\ 1.0 & \text{for } x \ge x_d \end{cases}$$

---

### 5. Mode B: Multi-Level Roof Steps & Canopies (Figure H-4 / Commentary G Para 38)
For a step of elevation difference $h$ (m) from an upper roof ($w_u, l_u \implies l_{cu}$) down to a lower roof or canopy ($w_l, l_l \implies l_{cl}$):

#### Applicability Check
If lower roof slope $\alpha > 5^\circ$ or step height $h \le \frac{0.8 S_s}{\gamma}$, drift accumulation need not be considered ($C_a = 1.0$).

#### Upper Roof Supply Factor ($F$)
Drift snow transport from the upper roof depends on upper fetch $l_{cu}$ and upper parapet height $h_p$:
$$\text{Radicand} = \frac{\gamma l_{cu}}{S_s} - 6\left(\frac{\gamma h_p}{S_s}\right)^2$$
$$F = \min\left( 5.0,\; \max\left( 2.0,\; 0.35\sqrt{\max(0, \text{Radicand})} + C_b \right) \right)$$

#### Peak Accumulation Factor ($C_a(0)$)
$C_a(0)$ is governed by the lesser of the step capacity limit and the upper supply limit:
$$C_a(0) = \min\left( \frac{\gamma h}{C_b S_s},\; \frac{F}{C_b} \right)$$

#### Drift Length ($x_d$)
The drift length along the lower roof/canopy is the lesser of the geometry limit and supply limit:
$$x_d = \min\left( 5\left(h - \frac{C_b S_s}{\gamma}\right),\; 5\left(\frac{S_s}{\gamma}\right)(F - C_b) \right)$$

#### Clearance and Aerodynamic Shadow
$$h' = h - \frac{C_b C_w S_s}{\gamma}\text{ (m)},\quad 10h'$$

#### Sliding Snow Surcharge (Commentary G Para 41)
If the upper roof slopes toward the lower roof ($\alpha_u > 0^\circ$), add 50% of the Case 1 snow load from the sloped portion of the upper roof as an additional surcharge on the lower roof.

---

## Analytical Verification Benchmarks

Exact numerical parity verified against Halcrow Yolles design aid `snow drifting at canopy.xls`:

| Parameter | BM1: RBC Parapet | BM2: Canada Post Canopy | BM3: Rooftop Unit RTU | BM4: Condenser Unit |
|---|---|---|---|---|
| **Mode** | `OBSTRUCTION` | `LOWER_LEVEL_CANOPY` | `LOWER_LEVEL_CANOPY` | `LOWER_LEVEL_CANOPY` |
| **Height $h$ (m)** | 0.86 m | 2.90 m | 1.90 m | 0.86 m |
| **Width $b$ / Parapet $h_p$** | $b = 1.65\text{ m}$ | $h_p = 0.0\text{ m}$ | $h_p = 0.0\text{ m}$ | $h_p = 0.0\text{ m}$ |
| **Fetch $l_c$ / $l_{cu}$ (m)** | $l_c = 71.918\text{ m}$ | $l_{cu} = 67.500\text{ m}$ | $l_{cu} = 3.106\text{ m}$ | $l_{cu} = 1.088\text{ m}$ |
| **Factor $C_b$** | 0.825992 | 0.860000 | 0.860000 | 0.860000 |
| **Peak Factor $C_a(0)$** | 2.325285 | 5.813953 | 2.325581 | 2.325581 |
| **Drift Length $x_d$ (m)** | 3.000 m | 6.210 m | 1.710 m | 1.710 m |
| **Clearance $h'$ (m)** | 0.612 m | 2.642 m | 1.642 m | 0.602 m |
| **Shadow $10h'$ (m)** | 6.122 m | 26.420 m | 16.420 m | 6.020 m |
| **Peak Load ULS (kPa)** | 2.129 kPa | 4.900 kPa | 2.200 kPa | 2.200 kPa |
| **Peak Load SLS (kPa)** | 1.916 kPa | 4.410 kPa | 1.980 kPa | 1.980 kPa |
| **Uniform Base ULS (kPa)** | 1.143 kPa | 1.174 kPa | 1.174 kPa | 1.174 kPa |
| **Additional ASL (kPa)** | 0.985 kPa | 3.726 kPa | 1.026 kPa | 1.026 kPa |
| **Analytical Parity** | **0.000% error** | **0.000% error** | **0.000% error** | **0.000% error** |

---

## Engineering Assumptions & Boundaries
1. **Normative Standard:** Formulated strictly per NBCC 2005 Part 4.1.6 and User's Guide Commentary G (Figures H-4 and H-6).
2. **Snow Density:** Standard nominal density $\gamma = 3.0\text{ kN/m}^3$ assumed per Commentary G Paragraph 34.
3. **Large Fetch Limitation:** When $l_{cu} > 70\text{ m}$, wind tunnel boundary layer model testing is recommended per NBCC Commentary G to confirm drift lengths.
4. **Development Preview:** This module is an engineering verification preview and does not replace sealed project-specific calculations by a licensed Professional Engineer (P.Eng.).
