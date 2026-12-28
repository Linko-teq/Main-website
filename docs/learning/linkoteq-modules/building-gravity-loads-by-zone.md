# Building Gravity Loads by Zone — Theory, Standard Provisions & Verification

Related workbook: `Excell Spreadsheets/Structural Loading and Calculations(shatha).xlsm` (`Linko-teq/Linkoteq_Excels`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `NBCC 2015 / NBCC 2020` (*National Building Code of Canada*, Part 4: Structural Design):
    - **Cl. 4.1.3 (Limit States Design):** Load combinations for ultimate limit states (ULS):
      $$\text{Case 1: } 1.4 D$$
      $$\text{Case 2: } 1.25 D + 1.5 L + 0.5 S$$
      $$\text{Case 3: } 1.25 D + 1.5 S + 0.5 L$$
    - **Cl. 4.1.4 (Dead Loads):** Specified dead loads from structural framing, deck, roofing assemblies, mechanical/electrical services, and demountable partitions.
    - **Cl. 4.1.5 (Live Loads Due to Use and Occupancy):** Specified uniform live loads across building zones (office areas, heavy transit bus garages, maintenance bays, assembly mezzanines, and parking structures).
    - **Cl. 4.1.5.3 (Roof Live Loads):** Specified non-coexistent minimum roof maintenance live load ($1.0\text{ kPa}$), which does not act simultaneously with roof snow load $S$.
    - **Cl. 4.1.6 (Snow Loads):** Specified roof snow loads $S = I_s [S_s (C_b C_w C_s C_a) + S_r]$, including base snow and localized drift pileup at roof elevation steps.
  - `CSA S16:19 / S16-14 / S16-01` (*Design of Steel Structures*, Canadian Standards Association):
    - Gravity line load distribution, open-web steel joist (OWSJ) and joist girder panel loading, tributary width framing mechanics, simple-span end shear reactions, and maximum bending moments.
  - `CSA A23.3:19 / A23.3-14` (*Design of Concrete Structures*):
    - Composite concrete slab-on-steel-deck dead weights and heavy vehicle slab-on-grade bearing considerations.
- **Lineage and Context:**
  - Clean-room TypeScript implementation of the multi-zone building gravity load takeoff workbook `Structural Loading and Calculations(shatha).xlsm`.
  - Organizes unfactored surface dead, live, and snow loads across complex building zones and structural levels, maps tributary widths to individual framing members to derive governing line loads ($w_f$), and aggregates 2D tributary areas to determine factored axial gravity demands ($P_f$) for column takedowns.

---

## Core Engineering Formulations

### 1. Multi-Zone Surface Pressures & Material Buildup
- **Total Dead Load ($D$):**
  $$D = \sum_{i=1}^n D_{\text{component}, i} \quad (\text{kPa})$$
  Example (Office Suspended Floor):
  $$D = 3.36\text{ (159mm Composite Slab)} + 0.30\text{ (Steel SW)} + 1.00\text{ (Partitions)} + 0.15\text{ (M&E)} = 4.81\text{ kPa}$$
  Example (Office Green Roof):
  $$D = 3.96\text{ (159mm Composite Deck)} + 0.05\text{ (Rigid Insulation)} + 0.30\text{ (Steel Framing)} + 0.15\text{ (M&E)} + 3.00\text{ (Green Roof Media)} = 7.46\text{ kPa}$$
- **Specified Live Load ($L$):**
  Unfactored minimum specified live loads per NBCC 4.1.5:
  - Bus Garage SOG / Maintenance bays: $12.0\text{ kPa}$ (heavy transit vehicle storage and repair)
  - Bus Drive Aisle / Mezzanines / Ramps: $4.8\text{ kPa}$
  - Parking Garage Decks: $2.4\text{ kPa}$
  - Administration Office Floors: $2.4\text{ kPa}$ (with $1.0\text{ kPa}$ demountable partition allowance)
  - Roof Maintenance Live Load: $1.0\text{ kPa}$
  - Mechanical Yard / Tank Farm: $3.6\text{ kPa}$
- **Specified Roof Snow Load ($S$):**
  Unfactored roof snow pressures based on ground snow $S_s = 1.1\text{ kPa}$, importance factor $I_s = 1.0$, wind factor $C_w = 1.0$, and basic roof factor $C_b = 0.80$ to $0.94$:
  - Base roof snow: $S = 1.28\text{ kPa}$ to $1.44\text{ kPa}$
  - Drift step accumulation (Low roof adjacent to high roof step): $S_{\text{drift}} = 4.14\text{ kPa}$

---

### 2. Limit States Load Combinations (NBCC 4.1.3)
For each zone and structural member, the governing factored gravity demand is the upper envelope of:
- **Case 1 (Dead Load Only):**
  $$w_{f,1} = 1.4 D$$
- **Case 2 (Live Load Principal):**
  $$w_{f,2} = 1.25 D + 1.5 L + 0.5 S$$
- **Case 3 (Snow Load Principal):**
  $$w_{f,3} = 1.25 D + 1.5 S + 0.5 L$$
*(Note: Per NBCC 4.1.5.3, for roof structures subject to snow load $S$, roof maintenance live load $L$ does not act simultaneously, yielding $w_f = 1.25 D + 1.5 S$).*

---

### 3. Framing Member Mechanics (Joists & Beams)
- **Tributary Area Supported:**
  $$A_{\text{trib}} = L_{\text{span}} \cdot W_{\text{trib}} \quad (\text{m}^2)$$
- **Unfactored Line Loads:**
  $$w_D = D \cdot W_{\text{trib}} \quad (\text{kN/m})$$
  $$w_L = L \cdot W_{\text{trib}} \quad (\text{kN/m})$$
  $$w_S = S \cdot W_{\text{trib}} \quad (\text{kN/m})$$
- **Factored Line Load ($w_f$):**
  $$w_f = \max(1.4 w_D, \, 1.25 w_D + 1.5 w_L + 0.5 w_S, \, 1.25 w_D + 1.5 w_S + 0.5 w_L) \quad (\text{kN/m})$$
- **Simple-Span End Shear Reactions:**
  $$V_f = \frac{w_f \cdot L_{\text{span}}}{2} \quad (\text{kN})$$
- **Maximum Midspan Bending Moment:**
  $$M_f = \frac{w_f \cdot L_{\text{span}}^2}{8} \quad (\text{kN}\cdot\text{m})$$

---

### 4. Column Gravity Axial Load Takedowns
- **Tributary Column Dimensions:**
  $$W_{\text{eff}} = \frac{W_{\text{left}} + W_{\text{right}}}{2} \quad (\text{m})$$
  $$L_{\text{eff}} = \frac{L_{\text{top}} + L_{\text{bottom}}}{2} \quad (\text{m})$$
  $$A_{\text{trib}} = W_{\text{eff}} \cdot L_{\text{eff}} \quad (\text{m}^2)$$
- **Column Axial Dead Load ($P_D$):**
  $$P_D = (D \cdot A_{\text{trib}} \cdot f_{\text{sw}}) + P_{\text{mech}, D} \quad (\text{kN})$$
  where $f_{\text{sw}} = 1.15$ is the standard Canadian structural engineering allowance for column and framing self-weight.
- **Column Axial Live & Snow Loads ($P_L, P_S$):**
  $$P_L = L \cdot A_{\text{trib}} \quad (\text{kN})$$
  $$P_S = (S \cdot A_{\text{trib}}) + P_{\text{mech}} \quad (\text{kN})$$
- **Factored Column Axial Demand ($P_f$):**
  $$P_f = \max(1.4 P_D, \, 1.25 P_D + 1.5 P_L + 0.5 P_S, \, 1.25 P_D + 1.5 P_S + 0.5 P_L) \quad (\text{kN})$$

---

## Verification Evidence & Parity Benchmarks

Analytical parity was verified against workbook `Structural Loading and Calculations(shatha).xlsm` across 8 automated regression test benchmarks:
1. **Benchmark 1 (Summary Sheet Parity):** Unfactored DL, LL, and SL across Bus Garage, Maintenance, Drive Aisle, Mezzanine, Parking, and Office zones matching workbook cells to $0.000\%$ relative tolerance.
2. **Benchmark 2 (Drive Aisle Joist Line Loads):** Joist 1 ($L=33\text{ m}, W_{\text{trib}}=9.75\text{ m}$) yielding $w_D = 17.55\text{ kN/m}$, $w_L = 9.75\text{ kN/m}$, $w_S = 13.37\text{ kN/m}$, and $w_f = 46.86\text{ kN/m}$; Joist 2 ($W_{\text{trib}}=18.75\text{ m}$) yielding $w_D = 33.75\text{ kN/m}$, $w_f = 90.12\text{ kN/m}$.
3. **Benchmark 3 (Joist Sections Limit States):** Maintenance Joist J-K under drift snow ($S=4.14\text{ kPa}, \text{spacing}=1.8233\text{ m}$) yielding exact factored load $w_f = 15.425118\text{ kN/m}$; Joist K-L under base snow ($S=1.28\text{ kPa}$) yielding $w_f = 7.603161\text{ kN/m}$.
4. **Benchmark 4 (Column Takedowns A-7 & A-9):** Edge Column A-7 ($A_{\text{trib}}=60.9\text{ m}^2$) yielding $P_D = 126.063\text{ kN}$, $P_S = 77.952\text{ kN}$, $P_f = 304.96\text{ kN}$; Interior Column A-9 ($A_{\text{trib}}=121.8\text{ m}^2$) yielding $P_D = 252.126\text{ kN}$, $P_S = 155.904\text{ kN}$.
5. **Benchmark 5 (Step Column D-10 with Mechanical Load):** Step column with concentrated rooftop unit $P_{\text{mech}}=25\text{ kN}$ and $S=4.14\text{ kPa}$ drift snow on $A_{\text{trib}}=138.9\text{ m}^2$ yielding $P_D = 287.52\text{ kN}$, $P_S = 600.05\text{ kN}$, and governing $P_f = 1259.5\text{ kN}$.
6. **Benchmark 6 (Heavy Vehicular & Snow Drift Warnings):** Automated advisory alerts triggered for vehicular live loads $> 10\text{ kPa}$ and roof drift accumulation $> 3.5\text{ kPa}$.
7. **Benchmark 7 (Long-Span Advisory):** Long-span framing warning triggered when joist span exceeds $25\text{ m}$ ($L=33\text{ m}$) for vibration and deflection control per CSA S16.
8. **Benchmark 8 (Strict Input Boundaries):** Boundary rejection for negative spans, negative pressures, empty zone sets, and non-object inputs.

---

## Engineering Assumptions & Limitations
1. **Unfactored Loads Basis:** Input surface loads represent nominal specified loads per NBCC Part 4. Factored combinations strictly follow the principal and companion load matrix of NBCC 4.1.3.
2. **Simple-Span Beam Framing:** Shear reactions and bending moments assume simply supported beam and open-web steel joist conditions with uniform tributary line loads. Continuous beams, cantilevers, or concentrated point loads require specialized line element analysis.
3. **Column Tributary Area:** Axial load takedown assumes tributary area methodology without frame interaction, two-way slab pattern loading redistribution, or lateral moment transfer.
4. **Professional Engineer Review:** This module is an engineering calculation tool released under **BETA** development preview. Final construction documents, foundation designs, and framing layouts require review and stamping by a licensed Canadian Professional Engineer (P.Eng.).
