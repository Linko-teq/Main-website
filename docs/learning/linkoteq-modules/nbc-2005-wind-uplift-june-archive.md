# NBC 2005 Wind Uplift (June Archive) — Low-Rise Specified Loading & Cladding Design

Related workbook: `/learning/workbooks/nbc-2005-wind-uplift-june-archive` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/Storage--windUPlift-Tornado Wind--June28.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards & Commentaries:**
  - `National Building Code of Canada 2005 (NBC 2005 / NBCC 2005)`:
    - Division B, Part 4 (Structural Design), Section 4.1.7 (Wind Load).
    - Table 4.1.7.1: Importance factor $I_w$ for Ultimate Limit States (ULS) and Serviceability Limit States (SLS).
    - Sentence 4.1.7.1.(5): Wind exposure factor $C_e$ for Open, Rough, and Intermediate/Mixed terrain.
  - `User's Guide — NBC 2005: Structural Commentaries (Part 4)`:
    - Commentary I: Wind Load and Effects.
    - Sentence 26: Application scope for low-rise buildings ($H \le 20\text{ m}$ and $W \ge 2H$ or $H/W < 1$).
    - Sentence 27 & Figure I-7: External peak pressure coefficients $C_p C_g$ for primary structural actions (Load Case A and Case B).
    - Sentence 28 & Figure I-9: Net peak external pressure coefficients $C_p C_g$ for cladding and secondary structural members on roofs with slope $\le 7^\circ$.
    - Sentence 22: Internal pressure coefficients $C_{pi}$ and dynamic internal gust factor $C_{gi}$.
- **Lineage and Context:**
  - Clean-room TypeScript implementation and mathematical verification against the historical structural engineering calculation workbook `Storage--windUPlift-Tornado Wind--June28.xls` (Joseph Fu / BH / RBC Data Centre T094019).
  - Evaluates both main wind force resisting system (MWFRS) primary actions and high-suction localized cladding zones (eaves, ridges, corners, and overhangs).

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
- $q$ = Reference velocity pressure (kPa) based on the 1-in-50 year hourly wind pressure ($q_{50}$).
- $C_e$ = Wind exposure factor based on reference height $H_{\text{ref}}$ and upwind terrain.
- $C_p C_g$ = External peak pressure-gust coefficient.
- $C_{pi}$ = Internal pressure coefficient.
- $C_{gi}$ = Internal gust factor (standard default $C_{gi} = 2.0$ per Sentence 4.1.7.1.(6)).

---

### 2. Exposure Factor ($C_e$) & Reference Height ($H_{\text{ref}}$)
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

### 3. Primary Structural Actions (Figure I-7)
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

### 4. Cladding & Secondary Roof Uplift (Figure I-9, $\alpha \le 7^\circ$)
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
  - $10.0 < A \le 100.0\text{ m}^2$: $C_p C_g = -1.50$.
- **Downward Pressure (All Roof Zones):**
  - $A \le 1.0\text{ m}^2$: $C_p C_g = +0.50$.
  - $1.0 < A \le 10.0\text{ m}^2$: $C_p C_g = 0.50 + (1/3 - 0.50) \log_{10}(A)$.
  - $A \ge 10.0\text{ m}^2$: $C_p C_g = +0.3333$.

---

## Verification Evidence & Workbook Parity
- **Benchmark 1 (RBC Data Centre T094019):**
  - Baseline: $q = 0.48\text{ kPa}$, $I_w = 1.25$ (Post-disaster), Open terrain $C_e = 0.936411$, $B = 71.08\text{ m}$, $L = 95.465\text{ m}$, $H = 7.2\text{ m}$.
  - Base pressure $q_{\text{eff}} = 0.561847\text{ kPa}$.
  - Primary Case A: Windward End $+0.646124\text{ kPa}$, Roof Edge End $-1.123693\text{ kPa}$, Leeward End $-0.561847\text{ kPa}$.
  - Primary Case B: Roof Corner $-1.123693\text{ kPa}$, Side Edge $-0.561847\text{ kPa}$.
  - **Parity Result:** 100% exact analytical parity with 0.000% error.
- **Benchmark 2 (Storage Structure Tornado Uplift Cladding):**
  - Baseline: $q = 3.35\text{ kPa}$, $I_w = 1.00$, $C_e = 0.900 \to q_{\text{eff}} = 3.015\text{ kPa}$.
  - Zone 2 Edge at $A = 33.28\text{ m}^2$: $C_p C_g = -2.252925 \to P = -6.792568\text{ kPa}$.
  - Zone 3 Corner at $A = 2.56\text{ m}^2$: $C_p C_g = -4.011984 \to P = -12.096132\text{ kPa}$.
  - Zone 3o Overhang at $A = 2.56\text{ m}^2$: $C_p C_g = -3.807864 \to P = -11.480710\text{ kPa}$.
  - Zone 1 Field at $A = 185.12\text{ m}^2$: $C_p C_g = -1.500000 \to P = -4.522500\text{ kPa}$.
  - **Parity Result:** Exact match to all workbook decimal figures.
- **Benchmark 3 (Commercial Warehouse Mixed Terrain SLS):**
  - Verification of logarithmic mixed-fetch interpolation ($C_{ei} = 0.744666$, $I_w = 0.75$) and parapet corner reduction ($C_p C_g = -2.722$).

---

## Limitations and Engineering Disclosures
- Applies specifically to low-rise buildings with reference height $H \le 20\text{ m}$ and building geometry satisfying $W \ge 2H$ or $H/W < 1$.
- For complex architectural roof profiles (sawtooth, multi-span folded, stepped roofs), individual dedicated commentary worksheets or wind tunnel testing apply.
- Development Preview classification: engineering review by a licensed Professional Engineer (P.Eng.) is required prior to final cladding fastener or framing design.
