# Primary Building Wind Loads (NBCC Part 4 Cl. 4.1.7)

## Scope & Jurisdiction
- **Jurisdiction:** Canada
- **Governing Standard:** NBCC 2015 / NBCC 2020 Part 4, Subsection 4.1.7 (Wind Load — Static Procedure for Primary Structural Systems / MWFRS)
- **Route:** `/knowledge/linkoteq-modules/primary-building-wind-loads`
- **Engineering Readiness:** `BETA` (Canonical Lifecycle: `Development Preview`)
- **Units:** SI Metric (`kPa`, `m`, `m²`, `kN`, `kN·m`)

## Provenance & Licensing
- **Queue Reference:** `primary-building-wind-loads` (`/learning/workbooks/primary-building-wind-loads`)
- **Implementation:** Independent Linkoteq TypeScript implementation of NBCC Part 4 Cl. 4.1.7 Static Procedure equations. The private source workbook is not redistributed and its rights remain unverified; official licensed NBCC commentary text and figures are not reproduced.

## Governing Equations
1. **External Specified Wind Pressure (Cl. 4.1.7.3):**
   $$p = I_w \cdot q \cdot C_e \cdot C_t \cdot C_g \cdot C_p$$
2. **Internal Specified Wind Pressure (Cl. 4.1.7.7):**
   $$p_i = I_w \cdot q \cdot C_{e,i} \cdot C_t \cdot C_{g,i} \cdot C_{pi}$$
3. **Exposure Factor $C_e$ (Cl. 4.1.7.3(5)):**
   - Open terrain: $C_e = (h / 10)^{0.2} \ge 0.9$
   - Rough terrain: $C_e = 0.7 (h / 12)^{0.3} \ge 0.7$
4. **Net Design Pressures & Global Forces:**
   - $p_{\text{net}} = p - p_i$ evaluated for both $+C_{pi}$ and $-C_{pi}$
   - Along-wind drag pressure: $p_{\text{total}} = p_{\text{windward}}(H) - p_{\text{leeward}}(H/2)$
   - Unfactored base shear: $V_W = p_{\text{total}} \cdot B \cdot H$; factored $V_{f,W} = \alpha_W \cdot V_W$ ($\alpha_W = 1.4$ for ULS)
   - Overturning moment: $M_{OT} = V_W \cdot (H / 2)$; factored $M_{f,OT} = \alpha_W \cdot M_{OT}$
   - Static procedure eligibility check (Cl. 4.1.7.2): $H \le 60\text{ m}$ and $H / \min(B, D) \le 4.0$.

## Assumptions & Limitations
- Applies to rectangular flat- or low-slope-roof buildings under the NBCC Static Procedure.
- Does not perform NBCC Dynamic Procedure (Cl. 4.1.7.8), torsional/partial wind loading cases (Cl. 4.1.7.9), or cladding/component (C&C) local corner/edge zone pressures.
- Does not conflate Canadian NBCC wind provisions with US ASCE 7 provisions.
- Development Preview only; licensed Canadian Professional Engineer (P.Eng.) review is required prior to construction.
