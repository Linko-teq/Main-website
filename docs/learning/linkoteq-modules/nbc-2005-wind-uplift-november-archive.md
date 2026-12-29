# NBC 2005 Wind Uplift (November Archive) — Low-Rise Specified Loading, Cavity Dynamics & Stepped Roofs

Related workbook: `/learning/workbooks/nbc-2005-wind-uplift-november-archive` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/windUPlift-Tornado Wind--NOV10 2010.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards & Commentaries:**
  - `National Building Code of Canada 2005 (NBC 2005 / NBCC 2005)`:
    - Division B, Part 4 (Structural Design), Section 4.1.7 (Wind Load).
    - Table 4.1.7.1: Importance factor $I_w$ for Ultimate Limit States (ULS) and Serviceability Limit States (SLS).
    - Sentence 4.1.7.1.(5): Wind exposure factor $C_e$ for Open, Rough, and Intermediate/Mixed terrain.
  - `User's Guide — NBC 2005: Structural Commentaries (Part 4)`:
    - Commentary I: Wind Load and Effects.
    - Sentence 22: Internal pressure coefficients $C_{pi}$ and dynamic Helmholtz acoustic resonator response factor $\tau$.
    - Sentence 26: Application scope for low-rise buildings ($H \le 20\text{ m}$ and $W \ge 2H$ or $H/W < 1$).
    - Sentence 27 & Figure I-7: External peak pressure coefficients $C_p C_g$ for primary structural actions (Load Case A and Case B).
    - Sentence 28 & Figure I-9: Net peak external pressure coefficients $C_p C_g$ for cladding and secondary structural members on roofs with slope $\le 7^\circ$.
    - Sentence 28 & Figure I-10: Stepped roofs and positive localized wall pressure reflection on adjacent lower roof planes.
- **Lineage and Context:**
  - Clean-room TypeScript implementation and mathematical verification against the historical structural engineering calculation workbook `windUPlift-Tornado Wind--NOV10 2010.xls` (Joseph Fu / BH / RBC Data Centre T094019).
  - Evaluates both main wind force resisting system (MWFRS) primary actions, high-suction localized cladding zones (eaves, ridges, corners, and overhangs), internal cavity dynamics, and multi-level roof step discontinuities.

---

## Core Engineering Formulations

### 1. Specified Wind Pressure Equation
Per NBC 2005 Subsection 4.1.7.1, the specified external pressure for primary structural actions is:
$$p = I_w \cdot q \cdot C_e \cdot (C_p C_g)\text{ (kPa)}$$

For cladding and secondary structural members subjected to combined external and internal pressures:
$$p_{\text{net}} = I_w \cdot q \cdot C_e \cdot (C_p C_g) - I_w \cdot q \cdot C_{ei} \cdot C_{gi} \cdot C_{pi}\text{ (kPa)}$$
Where:
- $I_w$ = Wind importance factor (Table 4.1.7.1):
  - Low: $\text{ULS} = 0.80$, $\text{SLS} = 0.75$
  - Normal: $\text{ULS} = 1.00$, $\text{SLS} = 0.75$
  - High: $\text{ULS} = 1.15$, $\text{SLS} = 0.75$
  - Post-disaster: $\text{ULS} = 1.25$, $\text{SLS} = 0.75$
- $q$ = Reference velocity pressure (kPa) based on the 1-in-50 year hourly wind pressure ($q_{50} = 0.52\text{ kPa}$ in November baseline).
- $C_e$ = Wind exposure factor based on reference height $H_{\text{ref}}$ and upwind terrain.
- $C_p C_g$ = External peak pressure-gust coefficient.
- $C_{pi}$ = Internal pressure coefficient (Commentary I, Table I-1).
- $C_{gi}$ = Internal gust factor (standard default $C_{gi} = 2.0$ per Sentence 4.1.7.1.(6)).

---

### 2. Internal Pressure & Cavity Dynamics (Commentary I, Sentence 22)
Internal pressure depends on the size and distribution of building envelope openings:
- **Design Category 1:** Nominally sealed envelopes ($C_{pi} \in [-0.15, 0.0]$).
- **Design Category 2:** Standard low-rise commercial/industrial buildings with shipping doors closed during design windstorms ($C_{pi} \in [-0.45, +0.30]$).
- **Design Category 3:** Buildings with significant openings or open sides transmitting gusts directly to the interior ($C_{pi} \in [-0.70, +0.70]$).

The acoustic dynamic cavity Helmholtz response parameter $\tau$ is calculated as:
$$\tau = \frac{V_0 + K_a \cdot A_s \cdot \delta}{6950 \cdot A}$$
Where:
- $V_0 = B \cdot H \cdot L$ = Internal building volume ($\text{m}^3$).
- $A_s = 2(B + L)H + B \cdot L$ = Interior surface area excluding floor slab on grade ($\text{m}^2$).
- $K_a = 1.42 \times 10^5\text{ Pa}$ = Bulk modulus of air.
- $\delta$ = Flexibility of building envelope ($\text{m}^3/\text{N}$, baseline $0.00005$).
- $A$ = Total area of exterior openings ($\text{m}^2$, baseline $1.0\text{ m}^2$).

---

### 3. Exposure Factor ($C_e$) & Reference Height ($H_{\text{ref}}$)
- **Reference Height ($H_{\text{ref}}$):**
  - Roof slope $\alpha < 7^\circ$: $H_{\text{ref}} = H$ (mid-height of eaves).
  - Roof slope $\alpha \ge 7^\circ$: $H_{\text{ref}} = H + \frac{B \tan(\alpha)}{4}$.

- **Terrain Formulations (Sentence 4.1.7.1.(5)):**
  - **Open Terrain ($C_{eo}$):**
    $$C_{eo} = \max\left(\left(\frac{H_{\text{ref}}}{10}\right)^{0.2},\; 0.90\right)$$
  - **Rough Terrain ($C_{er}$):**
    $$C_{er} = \max\left(0.70 \left(\frac{H_{\text{ref}}}{12}\right)^{0.3},\; 0.70\right)$$
  - **Mixed Terrain ($C_{ei}$):**
    For rough terrain extending a distance $x$ (km) upwind ($x > 0.05\text{ km}$):
    $$C_{ei} = \min\left(C_{er} \left[0.816 + 0.184 \log_{10}\left(\frac{10}{x - 0.05}\right)\right],\; C_{eo}\right)$$

---

### 4. Primary Structural Actions (Figure I-7)
The building is evaluated under two simultaneous loading conditions:
- **Load Case A (Winds generally perpendicular to ridge):**
  - Windward Wall End Zone: $C_p C_g = 1.15$ ($\alpha \le 5^\circ$), interpolating to $1.50$ at $20^\circ$, $1.30$ at $30^\circ+$.
  - Windward Wall Interior Zone: $C_p C_g = 0.75$ ($\alpha \le 5^\circ$), interpolating to $1.00$ at $20^\circ$, $1.05$ at $30^\circ+$.
  - Leeward Wall End Zone: $C_p C_g = -1.00$ ($\alpha \le 5^\circ$), $-1.30$ at $20^\circ$, $-1.00$ at $30^\circ$, $-0.90$ at $90^\circ$.
  - Leeward Wall Interior Zone: $C_p C_g = -0.55$ ($\alpha \le 5^\circ$), $-0.80$ at $20^\circ$, $-0.70$ at $30^\circ+$.
  - Roof Windward Edge End Zone: $C_p C_g = -2.00$ ($\alpha \le 20^\circ$), interpolating to $+0.50$ at $30^\circ$.
  - Roof Windward Interior Zone: $C_p C_g = -0.80$ ($\alpha \le 5^\circ$), $-1.20$ at $20^\circ$, $-0.90$ at $30^\circ+$.
  - Roof Leeward Ridge End Zone: $C_p C_g = -1.30$ ($\alpha \le 20^\circ$), $+0.40$ at $30^\circ$.
  - Roof Leeward Interior Zone: $C_p C_g = -0.70$ ($\alpha \le 5^\circ$), $-0.90$ at $20^\circ$, $-0.80$ at $30^\circ+$.
- **Load Case B (Winds generally parallel to ridge):**
  - Roof Corner Zone: $C_p C_g = -2.00$.
  - Roof Windward Edge: $C_p C_g = -1.30$; Side Edge: $C_p C_g = -1.00$.
  - Roof Interior: Windward $-0.80$, Mid $-0.70$, Leeward $-0.55$.
  - Windward Wall: $+1.15$ (End), $+0.75$ (Int); Leeward / Side Walls: $-0.90$ (End), $-0.85$ (Int).

- **Geometry Scale and End Zones:**
  $$z = \max\left(0.04 \min(B, L),\; 1.0\text{ m},\; \min(0.1 \min(B, L),\; 0.4 H)\right)$$
  $$y = \max(6.0\text{ m},\; 2z)$$

---

### 5. Cladding & Secondary Roof Uplift (Figure I-9, $\alpha \le 7^\circ$)
External pressure coefficients $C_p C_g$ vary with tributary area $A$ ($\text{m}^2$):
- **Zone 3 (Roof Corner):**
  - $A \le 1.0\text{ m}^2$: $C_p C_g = -5.40$ (or $-4.40$ if parapet height $\ge 1.0\text{ m}$).
  - $1.0 < A \le 10.0\text{ m}^2$: $C_p C_g = -5.40 + 3.40 \log_{10}(A)$ (or $-4.40 + 2.40 \log_{10}(A)$).
  - $A > 10.0\text{ m}^2$: $C_p C_g = -2.00$.
- **Zone 2 (Roof Edge / Perimeter Band of width $y$):**
  - $A \le 1.0\text{ m}^2$: $C_p C_g = -3.20$.
  - $1.0 < A \le 10.0\text{ m}^2$: $C_p C_g = -3.20 + 0.20 \log_{10}(A)$.
  - $10.0 < A \le 50.0\text{ m}^2$: $C_p C_g = -3.00 + \frac{\log_{10}(A / 10)}{\log_{10}(5)} \cdot 1.00$.
  - $A \ge 50.0\text{ m}^2$: $C_p C_g = -2.00$.
- **Zone 1 (Roof Interior / Field):**
  - $A \le 1.0\text{ m}^2$: $C_p C_g = -1.80$.
  - $1.0 < A \le 10.0\text{ m}^2$: $C_p C_g = -1.80 + 0.30 \log_{10}(A)$.
  - $A > 10.0\text{ m}^2$: $C_p C_g = -1.50$.
- **Overhang Zone 3o (Corner with Overhang):**
  - $A \le 1.0\text{ m}^2$: $C_p C_g = -5.40$.
  - $1.0 < A \le 10.0\text{ m}^2$: $C_p C_g = -5.40 + 3.90 \log_{10}(A)$.
  - $A > 10.0\text{ m}^2$: $C_p C_g = -1.50$.
- **Downward / Positive Roof Loading:**
  - $A \le 1.0\text{ m}^2$: $C_p C_g = +0.50$.
  - $1.0 < A \le 10.0\text{ m}^2$: $C_p C_g = 0.50 - \frac{1}{6} \log_{10}(A)$.
  - $A > 10.0\text{ m}^2$: $C_p C_g = +1/3 \approx +0.3333$.

---

### 6. Stepped Roof Provisions (Figure I-10)
For flat stepped roofs with upper and lower elevations separated by step height $h_1$:
- Positive wall pressure-gust coefficients apply across lower roof level for a distance $b = 1.5 h_1$ (capped at $30\text{ m}$).
- Applicability criteria:
  - $h_1 \ge 0.3 H$
  - $h_1 \ge 3.0\text{ m}$
  - $0.25 W \le W_1 \le 0.75 W$

---

## Analytical Verification Benchmarks

| Parameter | BM1: Nov 10 Workbook Baseline | BM2: Open Shed Category 3 | BM3: Mixed SLS Gabled |
| :--- | :--- | :--- | :--- |
| **Dimensions ($B \times L \times H$)** | $66.0 \times 128.0 \times 5.6\text{ m}$ | $40.0 \times 80.0 \times 8.0\text{ m}$ | $25.0 \times 50.0 \times 7.0\text{ m}$ |
| **Roof Slope ($\alpha$)** | $0^\circ$ (Flat) | $4^\circ$ | $18^\circ$ (Gabled) |
| **Reference Pressure ($q$)** | $0.52\text{ kPa}$ | $0.65\text{ kPa}$ | $0.45\text{ kPa}$ |
| **Importance Category** | Normal (ULS: $I_w = 1.00$) | High (ULS: $I_w = 1.15$) | Post-disaster (SLS: $I_w = 0.75$) |
| **Terrain / Exposure** | Open ($C_e = 0.90$) | Rough ($C_e = 0.70$) | Mixed ($x = 0.8\text{ km}$) |
| **Internal Category** | Cat 2 ($C_{pi} = -0.45$ to $+0.30$) | Cat 3 ($C_{pi} = \pm 0.70$) | Cat 1 ($C_{pi} = -0.15$ to $0.00$) |
| **Cavity Resonator ($\tau$)** | $17.657$ | N/A (Standard $C_{gi}=2.0$) | N/A (Standard $C_{gi}=2.0$) |
| **Net Uplift Zone 2 Edge** | $-1.2168\text{ kPa}$ (Governing) | $-1.6215\text{ kPa}$ | $-0.5421\text{ kPa}$ |
| **Net Uplift Zone 3 Corner** | $-1.4663\text{ kPa}$ (Governing) | $-2.1150\text{ kPa}$ | $-0.7125\text{ kPa}$ |
| **Net Downward Zone 3** | $+0.5894\text{ kPa}$ (Governing) | $+0.8415\text{ kPa}$ | $+0.2642\text{ kPa}$ |

---

## Limitations & Professional Engineering Guard
- **Low-Rise Building Scope:** Applies to buildings with reference height $H \le 20\text{ m}$ and building length/width ratios conforming to NBC 2005 Commentary I low-rise provisions. Taller, slender, or aeroelastically sensitive structures require the comprehensive dynamic procedure (Commentary I Sentence 29) or boundary layer wind tunnel testing.
- **Engineering Classification:** Classified as **`BETA`** (`Development Preview`). Professional structural engineers (P.Eng.) must independently verify wind design pressures and building envelope anchorage prior to construction.
