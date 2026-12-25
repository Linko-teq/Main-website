# Straight Bar Development Length — ACI 318-19 & CSA A23.3:19 Theory

Related workbook: `/learning/workbooks/straight-bar-development-length` (`Linko-teq/Linkoteq_Excels`: `Straight Bar Development Length`).

## Engineering Scope and Standard Provisions
- **Governing Standards:** `ACI 318-19 Building Code Requirements for Structural Concrete` (Chapter 25: Reinforcement Details, Section 25.4 "Development of Reinforcement" & Section 25.5 "Splices") and `CSA A23.3:19 Design of Concrete Structures` (Clause 12: Development and Splices of Reinforcement).
- **Primary Design Concept:** Calculates the required development length ($l_d$) for deformed reinforcing bars in tension and compression, transverse confinement effects ($K_{tr}$), casting position (top-bar effect), epoxy coating factors, lightweight concrete reduction factors, and lap splice classifications (Class A & Class B tension splices and compression lap splices).
- **Core Detailing Boundaries:**
  1. **Minimum Tension Length:** Absolute code minimum $l_d \ge 300\text{ mm}$ (12 in) across all bar sizes.
  2. **Minimum Compression Length:** Absolute code minimum $l_{dc} \ge 200\text{ mm}$ (8 in).
  3. **Concrete Strength Ceilings:**
     - ACI 318-19 §25.4.1.4: $\sqrt{f'_c} \le 8.3\text{ MPa}$ ($100\text{ psi}$) for development calculations.
     - CSA A23.3:19 Clause 12.2.1: $\sqrt{f'_c} \le 8.0\text{ MPa}$.
  4. **Confinement Term Limit:**
     - $\frac{c_b + K_{tr}}{d_b} \le 2.5$ (ACI 318-19 §25.4.2.4).
     - $\frac{d_{cs} + K_{tr}}{d_b} \le 2.5$ (CSA A23.3:19 Clause 12.2.3).
  5. **Combined Casting & Coating Ceiling:** $\psi_t \cdot \psi_e \le 1.7$ (ACI 318-19 §25.4.2.5) and $k_1 \cdot k_2 \le 1.7$ (CSA A23.3:19 Clause 12.2.4).

---

## Analytical Formulations

### 1. ACI 318-19 Tension Development Length

#### A. Detailed Formulation (Eq. 25.4.2.4a)
$$l_d = \left[ \frac{f_y}{1.1 \lambda \sqrt{f'_c}} \frac{\psi_t \psi_e \psi_s \psi_g}{\left( \frac{c_b + K_{tr}}{d_b} \right)} \right] d_b$$
where:
- $c_b$ is the smaller of:
  - Distance from center of bar to nearest concrete surface: $c_{clear} + \frac{d_b}{2}$.
  - One-half the center-to-center spacing of bars being developed: $\frac{s_{clear} + d_b}{2}$.
- $K_{tr} = \frac{40 A_{tr}}{s \cdot n}$ (transverse reinforcement index, mm).
- $\psi_t$ (casting position factor): 1.3 for horizontal reinforcement placed so that more than 300 mm of fresh concrete is cast below the bar; 1.0 otherwise.
- $\psi_e$ (coating factor): 1.5 for epoxy-coated bars with cover $< 3 d_b$ or clear spacing $< 6 d_b$; 1.2 for epoxy-coated bars with cover $\ge 3 d_b$ and clear spacing $\ge 6 d_b$; 1.0 for uncoated/galvanized. $\psi_t \psi_e \le 1.7$.
- $\psi_s$ (size factor): 0.8 for No. 19 (20M) and smaller bars; 1.0 for No. 22 (25M) and larger bars.
- $\psi_g$ (reinforcement grade factor per §25.4.2.5): 1.0 for Grade 40/60 ($f_y \le 420\text{ MPa}$), 1.15 for Grade 80 ($f_y \le 550\text{ MPa}$), 1.30 for Grade 100 ($f_y \le 690\text{ MPa}$).
- $\lambda$ (lightweight concrete factor): 1.0 for normalweight, 0.85 for sand-lightweight, 0.75 for all-lightweight.

#### B. Simplified Code Table (Table 25.4.2.3)
- For clear spacing $\ge d_b$, clear cover $\ge d_b$, and stirrups not less than code minimum, OR clear spacing $\ge 2 d_b$ and clear cover $\ge d_b$:
  - No. 19 and smaller: $l_d = \left( \frac{f_y \psi_t \psi_e \psi_g}{2.1 \lambda \sqrt{f'_c}} \right) d_b$
  - No. 22 and larger: $l_d = \left( \frac{f_y \psi_t \psi_e \psi_g}{1.7 \lambda \sqrt{f'_c}} \right) d_b$
- Other cases:
  - No. 19 and smaller: $l_d = \left( \frac{f_y \psi_t \psi_e \psi_g}{1.4 \lambda \sqrt{f'_c}} \right) d_b$
  - No. 22 and larger: $l_d = \left( \frac{f_y \psi_t \psi_e \psi_g}{1.1 \lambda \sqrt{f'_c}} \right) d_b$

---

### 2. CSA A23.3:19 Tension Development Length

#### A. Detailed Formulation (Clause 12.2.3)
$$l_d = 1.15 \frac{k_1 k_2 k_3 k_4}{\left( \frac{d_{cs} + K_{tr}}{d_b} \right)} \left( \frac{f_y}{\sqrt{f'_c}} \right) d_b$$
where:
- $d_{cs}$ is the smaller of: clear cover $+ \frac{d_b}{2}$, or $\frac{2}{3}$ the clear spacing between adjacent bars.
- $K_{tr} = \frac{A_{tr} f_{yt}}{10.5 s \cdot n}$.
- $k_1$ (bar location factor): 1.3 for top horizontal reinforcement; 1.0 otherwise.
- $k_2$ (coating factor): 1.5 for epoxy with cover $< 3 d_b$ or clear spacing $< 6 d_b$; 1.2 for cover $\ge 3 d_b$ and clear spacing $\ge 6 d_b$; 1.0 for uncoated. $k_1 k_2 \le 1.7$.
- $k_3$ (concrete density factor): 1.0 for normal-density, 1.2 for semi-low-density, 1.3 for structural low-density.
- $k_4$ (bar size factor): 0.8 for 20M and smaller; 1.0 for 25M and larger.

#### B. Simplified Expressions (Clause 12.2.2)
- Clear cover $\ge d_b$ and clear spacing $\ge 1.4 d_b$ with minimum stirrups; or clear cover $\ge d_b$ and clear spacing $\ge 2 d_b$:
  - 20M and smaller: $l_d = 0.45 k_1 k_2 k_3 k_4 \left( \frac{f_y}{\sqrt{f'_c}} \right) d_b$
  - 25M and larger: $l_d = 0.55 k_1 k_2 k_3 k_4 \left( \frac{f_y}{\sqrt{f'_c}} \right) d_b$
- Other cases:
  - 20M and smaller: $l_d = 0.70 k_1 k_2 k_3 k_4 \left( \frac{f_y}{\sqrt{f'_c}} \right) d_b$
  - 25M and larger: $l_d = 0.85 k_1 k_2 k_3 k_4 \left( \frac{f_y}{\sqrt{f'_c}} \right) d_b$

---

### 3. Compression Development Length & Lap Splices

#### A. Compression Development Length ($l_{dc}$)
- ACI 318-19 §25.4.9:
  $$l_{dc} = \max\left( \frac{0.24 f_y}{\lambda \sqrt{f'_c}} d_b,\; 0.043 f_y d_b \right) \times \psi_r \ge 200\text{ mm}$$
  where $\psi_r = 0.75$ if enclosed by spiral or continuous ties; 1.0 otherwise.
- CSA A23.3:19 Clause 12.3:
  $$l_{dc} = \max\left( \frac{0.24 f_y}{\sqrt{f'_c}} d_b,\; 0.043 f_y d_b \right) \times (\text{enclosed ? } 0.75 : 1.0) \ge 200\text{ mm}$$

#### B. Tension Lap Splices
- **Class A:** $l_{st} = 1.0 l_d \ge 300\text{ mm}$ (when provided steel $\ge 2 \times$ required steel and $\le 50\%$ spliced within lap length).
- **Class B:** $l_{st} = 1.3 l_d \ge 300\text{ mm}$ (all other tension splices).

#### C. Compression Lap Splices
- ACI 318-19 §25.5.5:
  - $f_y \le 420\text{ MPa}$: $l_{sc} = 0.071 f_y d_b \ge 300\text{ mm}$.
  - $f_y > 420\text{ MPa}$: $l_{sc} = (0.13 f_y - 24) d_b \ge 300\text{ mm}$.
  - For $f'_c < 21\text{ MPa}$, length increased by $\frac{1}{3}$. Enclosed tied column factor 0.83.
- CSA A23.3:19 Clause 12.16:
  - $f_y \le 400\text{ MPa}$: $l_{sc} = 0.073 f_y d_b \ge 300\text{ mm}$.
  - $f_y > 400\text{ MPa}$: $l_{sc} = (0.13 f_y - 24) d_b \ge 300\text{ mm}$.
  - For $f'_c < 20\text{ MPa}$, length increased by $\frac{1}{3}$. Enclosed tied column factor 0.83.
