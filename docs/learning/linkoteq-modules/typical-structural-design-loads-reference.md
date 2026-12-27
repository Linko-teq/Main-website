# Typical Structural Design Loads Reference — OBC & NBCC Part 4 Takeoff Engine

Related workbook: `/learning/workbooks/typical-structural-design-loads-reference` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/Loading_sheet.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards & Canadian Design Handbooks:**
  - `OBC 2006 / 2012 / 2024`: *Ontario Building Code* (Division B, Part 4: Structural Design)
    - Section 4.1.2: Specified Loads and Effects
    - Section 4.1.3: Limit States Design and Factored Load Combinations
    - Section 4.1.4: Dead Loads ($D$) and component weights
    - Section 4.1.5: Live Loads ($L$) due to use and occupancy (Table 4.1.5.3)
    - Section 4.1.6: Snow and Rain Loads ($S$, $R$)
  - `NBCC 2005 / 2010 / 2015 / 2020`: *National Building Code of Canada* (Part 4, Section 4.1)
  - `CPCA`: *Concrete Design Handbook* (Canadian Portland Cement Association, 3rd & 4th Editions)
  - `OCBA`: *Ontario Concrete Block Association* Technical Manual (Unit weights of normal weight and lightweight hollow CMU masonry walls)
  - `Vicwest`: *Composite Metal Deck and Cladding Engineering Guide* (Profiles, slab depths, and steel deck gauges)
  - `Coreslab Structures`: *Precast Prestressed Hollow Core Concrete Plank Technical Catalog* (8", 10", and 12" planks)
- **Lineage and Context:**
  - Clean-room TypeScript implementation and mathematical verification against the comprehensive building design reference workbook `Loading_sheet.xls` authored by Alireza Dehghani (Giffels Associates / GEI Design Build).
  - Establishes unified unit parity between Imperial practice ($\text{psf}$, $\text{plf}$, $\text{kips}$) and Canadian SI practice ($\text{kPa}$, $\text{kN/m}$, $\text{kN}$) with exact historical workbook conversion factor $1\text{ psf} = 0.048\text{ kPa}$.
  - Supports multi-layer takeoff scheduling for roofs, composite suspended floors, hollow masonry cavity walls, and occupancy live loads.

---

## Authoritative Material Catalog & Component Schedules

### 1. Roof Dead Load Components
| Item ID | Component Description | Imperial ($\text{psf}$) | Metric ($\text{kPa}$) | Source / Reference |
| :--- | :--- | :--- | :--- | :--- |
| `roof-4ply-gravel` | 4-Ply Felt & Gravel (Built-up membrane with stone) | 6.70 | 0.3216 | OBC / CPCA Handbook |
| `roof-4ply-no-gravel` | 4-Ply Felt (Smooth or cap sheet, no gravel) | 4.20 | 0.2016 | OBC / CPCA Handbook |
| `roof-epdm-045` | 0.045" Thick Single Ply EPDM Membrane | 0.28 | 0.01344 | OBC / Vicwest |
| `roof-epdm-060` | 0.060" Thick Single Ply EPDM Membrane | 0.38 | 0.01824 | OBC / Vicwest |
| `roof-ballast` | River-washed Gravel Ballast for loose-laid EPDM | 12.00 | 0.5760 | SPRI / OBC |
| `roof-fibre-board-13mm` | 13mm (0.5") High-Density Wood Fibre Cover Board | 0.85 | 0.0408 | OBC / CPCA |
| `roof-rigid-foam-64mm` | 64mm (2.5") Rigid Foam Thermal Insulation (XPS/EPS) | 0.50 | 0.0240 | OBC / CPCA |
| `roof-rigid-foam-76mm` | 76mm (3.0") Rigid Foam Thermal Insulation | 0.612 | 0.029376 | OBC / CPCA |
| `roof-metal-deck-22ga` | 38mm x 0.76mm (22 GA) Corrugated Steel Roof Deck | 1.76 | 0.08448 | Vicwest Catalogue |
| `roof-metal-deck-20ga` | 38mm x 0.91mm (20 GA) Heavy Steel Roof Deck | 2.08 | 0.09984 | Vicwest Catalogue |
| `roof-me-joists-beams` | M & E Allowance: For Secondary Joists & Beams | 2.00 | 0.0960 | GEI Design Build |
| `roof-me-columns-footings`| M & E Allowance: For Columns & Footings Design | 3.00 | 0.1440 | GEI Design Build |
| `roof-ceiling-office` | Acoustic Suspended Tile Ceiling (Office Areas) | 2.00 | 0.0960 | CISCA / OBC |
| `roof-steel-joists` | Structural Steel Framing: Open Web Steel Joists | 3.00 | 0.1440 | CISC / Canam |
| `roof-steel-columns-footings`| Structural Steel Allowance on Columns & Foundations | 5.00 | 0.2400 | CISC / GEI Design Build |

### 2. Suspended Floors Dead Load Components
| Item ID | Component Description | Imperial ($\text{psf}$) | Metric ($\text{kPa}$) | Source / Reference |
| :--- | :--- | :--- | :--- | :--- |
| `floor-slab-64mm-deck` | 64mm Slab + 38mm x 0.76mm (22 GA) Deck (Total 102mm) | 39.70 | 1.9056 | Vicwest / CPCA |
| `floor-slab-74mm-deck` | 74mm Slab + 38mm x 0.76mm (22 GA) Deck (Total 112mm) | 45.70 | 2.1936 | Vicwest / CPCA |
| `floor-slab-89mm-deck` | 89mm Slab + 38mm x 0.76mm (22 GA) Deck (Total 127mm) | 51.60 | 2.4768 | Vicwest / CPCA |
| `floor-slab-inv-64mm-deck`| 64mm Slab + INV 38mm x 0.76mm (22 GA) Deck | 44.30 | 2.1264 | Vicwest / CPCA |
| `floor-slab-inv-74mm-deck`| 74mm Slab + INV 38mm x 0.76mm (22 GA) Deck | 50.30 | 2.4144 | Vicwest / CPCA |
| `floor-slab-inv-89mm-deck`| 89mm Slab + INV 38mm x 0.76mm (22 GA) Deck | 56.20 | 2.6976 | Vicwest / CPCA |
| `floor-coreslab-200mm` | 200mm (8") Precast Hollow Core Plank | 62.00 | 2.9760 | Coreslab Structures |
| `floor-coreslab-250mm` | 250mm (10") Precast Hollow Core Plank | 72.00 | 3.4560 | Coreslab Structures |
| `floor-coreslab-300mm` | 300mm (12") Precast Hollow Core Plank | 86.00 | 4.1280 | Coreslab Structures |
| `floor-topping-normal-10mm`| Normal Density Concrete Topping ($\gamma \approx 24\text{ kN/m}^3$) | 5.00 / 10mm | 0.2400 / 10mm | CPCA Handbook |
| `floor-topping-semi-low-10mm`| Semi-Low Density Concrete Topping | 3.96 / 10mm | 0.19008 / 10mm| CPCA Handbook |
| `floor-topping-low-10mm` | Low Density Insulating Concrete Topping | 3.125 / 10mm| 0.1500 / 10mm | CPCA Handbook |
| `floor-superimposed-partition`| Superimposed Dead Load (Partitions Allowance) | 20.00 | 0.9600 | OBC 4.1.5.1 / NBCC |
| `floor-me-below` | Mechanical & Electrical Services (Below Floor) | 3.00 | 0.1440 | GEI Design Build |
| `floor-ceiling-below` | Suspended Drywall or Tile Ceiling (Below Floor) | 2.00 | 0.0960 | CISCA / OBC |
| `floor-structural-steel` | Floor Structural Steel Framing Allowance (Beams/Girders)| 8.00 | 0.3840 | CISC / GEI Design Build |

### 3. Walls, Cladding & Masonry Components
| Item ID | Component Description | Imperial ($\text{psf}$) | Metric ($\text{kPa}$) | Source / Reference |
| :--- | :--- | :--- | :--- | :--- |
| `wall-precast-panel-200mm`| 200mm (8") Insulated Precast Architectural Panel | 75.00 | 3.6000 | CPCA / CPCI |
| `wall-flexwall-200mm` | 200mm (8") Prestressed Flexwall Panel | 75.00 | 3.6000 | Coreslab Structures |
| `wall-flexwall-225mm` | 225mm (9") Prestressed Flexwall Panel | 82.00 | 3.9360 | Coreslab Structures |
| `wall-insulated-metal-siding`| Insulated Metal Architectural Siding | 6.25 | 0.3000 | Vicwest Catalogue |
| `wall-block-90mm-normal` | 90mm Hollow Normal Weight Concrete Block Wall | 28.20 | 1.3536 | OCBA / OBC Part 4 |
| `wall-block-90mm-light` | 90mm Hollow Lightweight Concrete Block Wall | 22.90 | 1.0992 | OCBA / OBC Part 4 |
| `wall-block-190mm-normal` | 190mm Hollow Normal Weight Concrete Block Wall | 45.60 | 2.1888 | OCBA / OBC Part 4 |
| `wall-block-190mm-light` | 190mm Hollow Lightweight Concrete Block Wall | 37.00 | 1.7760 | OCBA / OBC Part 4 |
| `wall-block-240mm-normal` | 240mm (10") Hollow Normal Weight Block Wall | 55.00 | 2.6400 | OCBA / OBC Part 4 |
| `wall-block-240mm-light` | 240mm (10") Hollow Lightweight Block Wall | 44.00 | 2.1120 | OCBA / OBC Part 4 |

### 4. Code-Specified Live Loads (OBC Table 4.1.5.3)
| Item ID | Use and Occupancy Description | Imperial ($\text{psf}$) | Metric ($\text{kPa}$) | Standard Provision |
| :--- | :--- | :--- | :--- | :--- |
| `live-office-standard` | Office Area (Basic general office space) | 50.00 | 2.4000 | OBC Table 4.1.5.3 |
| `live-office-partitions`| Office Area with Demountable / Drywall Partitions | 70.00 | 3.3600 | OBC Table 4.1.5.3 |
| `live-mezzanine-assembly`| Mezzanine & Assembly Areas (corridors, storage) | 100.00 | 4.8000 | OBC Table 4.1.5.3 |

---

## Core Engineering Formulations

### 1. Multi-Layer Takeoff Aggregation
For an assembly of $N$ layers with unit weights $q_{D,i}$ ($\text{kPa}$) or $w_{D,i}$ ($\text{psf}$) and multipliers $m_i$:
$$q_D = \sum_{i=1}^N m_i \cdot q_{D,i}\text{ (kPa)}$$
$$w_D = \sum_{i=1}^N m_i \cdot w_{D,i}\text{ (psf)}$$
where $q_D = 0.048 \cdot w_D$ analytically.

### 2. Tributary Action Mechanics
Given a tributary width $s$ ($\text{m}$) for beams, joists, or wall foundations:
$$w_D = q_D \cdot s\text{ (kN/m)}$$
$$w_L = q_L \cdot s\text{ (kN/m)}$$
$$w_S = q_S \cdot s\text{ (kN/m)}$$
In Imperial units ($1\text{ kN/m} = 68.5218\text{ plf}$):
$$w_{\text{plf}} = w_D \cdot 68.5218\text{ (plf)}$$

Given a tributary area $A_t = s \times L$ ($\text{m}^2$) for columns and isolated footings:
$$P_D = q_D \cdot A_t\text{ (kN)}$$
$$P_L = q_L \cdot A_t\text{ (kN)}$$
$$P_S = q_S \cdot A_t\text{ (kN)}$$
In Imperial units ($1\text{ kN} = 0.224809\text{ kips}$):
$$P_{\text{kips}} = P \cdot 0.224809\text{ (kips)}$$

### 3. Limit States Load Combinations (NBCC / OBC 4.1.3)
The engine evaluates the governing factored ultimate limit states (ULS) and serviceability (SLS) combinations:
- **ULS Case 1 (Dead Load Principal):**
  $$q_{f,1} = 1.4 D$$
- **ULS Case 2 (Live Load Principal):**
  $$q_{f,2} = 1.25 D + 1.5 L + 0.5 S$$
- **ULS Case 3 (Snow Load Principal):**
  $$q_{f,3} = 1.25 D + 1.5 S + 0.5 L$$
- **SLS Service Case:**
  $$q_s = 1.0 D + 1.0 (L\text{ or }S)$$

Governing factored line load and point load:
$$w_{f,\max} = \max(q_{f,1}, q_{f,2}, q_{f,3}) \cdot s\text{ (kN/m)}$$
$$P_{f,\max} = \max(q_{f,1}, q_{f,2}, q_{f,3}) \cdot A_t\text{ (kN)}$$

---

## Calibration Benchmarks

| Parameter | BM1: Built-up Roof 1 | BM2: Ballasted Roof 2 | BM3: Composite Office Floor | BM4: Cavity Wall 1 |
| :--- | :--- | :--- | :--- | :--- |
| **Preset Assembly** | 4-Ply Felt + Gravel + Fibre + 64mm XPS + Deck | EPDM + Ballast + 64mm XPS + Deck | 64mm Slab/Deck + 50mm Topping + Partitions + M&E + Steel | 90mm CMU + 75mm Cavity + 190mm CMU |
| **Dead Load ($q_D$)** | **0.47088 kPa** ($9.81\text{ psf}$) | **0.69792 kPa** ($14.54\text{ psf}$) | **4.6896 kPa** ($97.70\text{ psf}$) | **3.5424 kPa** ($73.80\text{ psf}$) |
| **Specified Variable Load** | Snow $S = 1.80\text{ kPa}$ | Snow $S = 2.20\text{ kPa}$ | Live $L = 3.36\text{ kPa}$ (Office+Partitions) | Dead Load Only ($1.4 D$) |
| **Tributary Geometry** | $s = 6.0\text{ m}, L = 10.0\text{ m}$ | $s = 7.5\text{ m}, L = 12.0\text{ m}$ | $s = 6.0\text{ m}, L = 9.0\text{ m}$ ($A_t = 54.0\text{ m}^2$) | Height $h = 4.2\text{ m}$ ($s = 4.2\text{ m}$) |
| **Dead Line Load ($w_D$)** | **2.82528 kN/m** ($193.59\text{ plf}$) | **5.23440 kN/m** ($358.67\text{ plf}$) | — | **14.87808 kN/m** ($1,019.47\text{ plf}$) |
| **Governing ULS Combination**| $1.25D + 1.5S + 0.5L$ | $1.25D + 1.5S + 0.5L$ | $1.25D + 1.5L + 0.5S$ | $1.4D$ |
| **Governing ULS Pressure** | **3.28860 kPa** | **4.17240 kPa** | **10.90200 kPa** | **4.95936 kPa** |
| **Governing Member Action** | $w_f = 19.7316\text{ kN/m}$ | $w_f = 31.2930\text{ kN/m}$ | $P_f = 588.708\text{ kN}$ ($132.35\text{ kips}$) | $w_f = 20.82931\text{ kN/m}$ |
| **Parity with Loading_sheet.xls** | **0.000% error** | **0.000% error** | **0.000% error** | **0.000% error** |

---

## Limitations and Normative Caveats
1. **Live Load Reductions:** Occupancy live load reduction factors ($\text{LLRF}$) per OBC 4.1.5.8 and NBCC 4.1.5.8 based on large tributary areas ($B \ge 20\text{ m}^2$) are calculated during final structural frame analysis; values herein represent unreduced specified intensities.
2. **Dynamic / Vibration Effects:** Floor vibrations from walking and rhythmic human activities must be independently checked per NBCC Part 4 Commentary D for lightweight composite floor slabs.
3. **Partition Relocation:** Superimposed partition dead load of $0.96\text{ kPa}$ ($20\text{ psf}$) provides allowance for demountable or drywall partitions; masonry interior partitions must be modeled as discrete line loads.
4. **Engineering Review Notice:** Development Preview module for design takeoff and comparison only. Professional Engineer (P.Eng.) review required prior to structural construction.
