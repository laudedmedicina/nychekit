// Additional disease entries authored after the original Nura.html.
// These are seeded by scripts/migrate-content.mjs so they persist across reseeds.
// Shape mirrors the API payload: tags / alerts / sections(diagItems|drugs).

const GOLD = 'var(--gold)';
const MUTED = 'var(--text-muted)';
const RED = '#F87171';
const PEDS = 'var(--peds)';

export const NEW_DISEASES = [
  // ── 1. Varicose Veins ──────────────────────────────────────────────
  {
    slug: 'varicose-veins',
    name: 'Varicose Veins',
    nameEmphasis: 'Veins',
    summary: 'Chronic venous insufficiency — compression, venoactive drugs (Daflon), endovenous ablation',
    system: 'Vascular',
    category: 'adult',
    tags: [
      { text: 'Chronic Venous Disease', color: GOLD },
      { text: 'ICD-10: I83.9', color: MUTED },
      { text: 'CEAP Classification', color: MUTED },
    ],
    alerts: [
      {
        kind: 'default',
        title: 'Guideline anchor (NICE CG168 / ESVS 2022)',
        body: 'Exclude peripheral arterial disease (ABPI) before compression. Conservative care (compression + venoactive drugs) first; refer for duplex-guided endothermal ablation if symptomatic C2–C6, bleeding, skin changes, or venous ulceration.',
      },
    ],
    sections: [
      {
        title: 'Diagnostic Approach',
        kind: 'diagnostic',
        diagItems: [
          { label: 'Symptoms', text: 'Aching, heaviness, itching, night cramps, ankle swelling — worse on prolonged standing, relieved by elevation.' },
          { label: 'CEAP exam', text: 'Grade C0–C6: visible varicosities, oedema, eczema, pigmentation, lipodermatosclerosis, healed/active venous ulcer.' },
          { label: 'Duplex ultrasound', text: 'First-line investigation (NICE) — confirms venous reflux > 0.5 s and maps sapheno-femoral/popliteal incompetence before any intervention.' },
          { label: 'Red flags', text: 'Bleeding varicosity, venous ulcer, superficial thrombophlebitis — expedite referral.' },
        ],
      },
      {
        title: 'Conservative & Venoactive Therapy',
        kind: 'drugs',
        drugs: [
          { name: 'Graduated Elastic Compression Stockings', drugClass: 'First-line — symptom control', dose: 'Class I–II (18–24 mmHg), knee-high, worn during the day.', note: 'Mainstay where intervention is declined/unsuitable. Check ABPI to exclude PAD before fitting.' },
          { name: 'Daflon 500 mg', drugClass: 'MPFF — Diosmin 450 mg + Hesperidin 50 mg', dose: '2 tablets/day (or 1 tab BID) with meals.', note: 'Venoactive: reduces oedema, heaviness, cramps and aids venous-ulcer healing (ESVS 2022 supports MPFF for symptom relief).' },
          { name: 'Veno-West tab', drugClass: 'Venotonic (diosmin-based)', dose: 'As directed (commonly 1 tab BID).', note: 'Adjunct venotonic for venous symptoms and oedema.' },
          { name: 'Rutin Vasc C tab', drugClass: 'Rutoside + Vitamin C — capillary stabiliser', dose: '1 tab BID–TID.', note: 'Flavonoid + ascorbate: reduces capillary fragility and venous oedema.' },
        ],
      },
      {
        title: 'Topical / Local Therapy',
        kind: 'drugs',
        drugs: [
          { name: 'Hemoclar cream', drugClass: 'Pentosan polysulfate (heparinoid)', dose: 'Apply to affected area BID.', note: 'For superficial thrombophlebitis, bruising and localised venous inflammation.' },
          { name: 'Reparil-N gel', drugClass: 'Aescin + Diethylamine salicylate', dose: 'Apply a thin layer 2–3×/day.', note: 'Anti-oedema / anti-inflammatory — eases heaviness and superficial phlebitis.' },
          { name: 'Extrauma Forte / DNA gel', drugClass: 'Heparinoid / regenerative topical', dose: 'Apply BID over inflamed superficial veins.', note: 'Adjunct for superficial venous inflammation and haematoma resorption.' },
        ],
      },
      {
        title: 'Definitive (refer)',
        kind: 'diagnostic',
        diagItems: [
          { label: 'Endothermal ablation', text: 'Radiofrequency (RFA) or endovenous laser (EVLA) — first-line intervention for truncal reflux (NICE CG168).' },
          { label: 'Then', text: 'Ultrasound-guided foam sclerotherapy → open surgery (ligation/stripping) if endothermal/foam unsuitable.' },
        ],
      },
    ],
  },

  // ── 2. Diabetic Foot Ulcer ────────────────────────────────────────
  {
    slug: 'diabetic-foot',
    name: 'Diabetic Foot',
    nameEmphasis: 'Foot',
    summary: 'Diabetic foot ulcer — offloading, wound care (HayLo4), infection control, neuropathy support',
    system: 'Diabetes — Foot Care',
    category: 'adult',
    tags: [
      { text: 'Diabetic Foot Ulcer', color: GOLD },
      { text: 'ICD-10: E11.621', color: MUTED },
      { text: 'Limb-threatening', color: RED },
    ],
    alerts: [
      {
        kind: 'default',
        title: 'Guideline anchor (IWGDF 2023 / NICE NG19)',
        body: 'Offloading is the cornerstone of healing. Assess perfusion, infection and depth at every visit. Refer limb-threatening infection or ischaemia to the multidisciplinary foot service urgently (same day).',
      },
    ],
    sections: [
      {
        title: 'Diagnostic Approach',
        kind: 'diagnostic',
        diagItems: [
          { label: 'Classify', text: 'Use Wagner / University of Texas / WIfI (Wound, Ischaemia, foot Infection) to grade severity and guide referral.' },
          { label: 'Perfusion', text: 'Palpate pedal pulses; ABPI and toe pressures. Suspect ischaemia → urgent vascular referral.' },
          { label: 'Neuropathy', text: '10 g monofilament at ≥ 3 sites + 128 Hz vibration. Loss of protective sensation = high ulcer risk.' },
          { label: 'Infection / osteomyelitis', text: 'Erythema, warmth, purulence, malodour. Positive probe-to-bone or ulcer > 2 cm² → osteomyelitis likely; X-ray then MRI. Send deep-tissue culture (not superficial swab).' },
        ],
      },
      {
        title: 'Wound Care & Dressings',
        kind: 'drugs',
        drugs: [
          { name: 'HayLo4 Start ointment', drugClass: 'Hyaluronic acid — no infection', dose: 'Apply to clean granulating ulcer at each dressing change.', note: 'Promotes granulation and epithelialisation in clean, non-infected ulcers.' },
          { name: 'HayLo4 Control', drugClass: 'Hyaluronic acid + antimicrobial', dose: 'Apply to critically colonised / infected ulcer.', note: 'Use when local infection is present; step down to Start once clean.' },
          { name: 'Vaseline (paraffin) Gauze — Dermatrol', drugClass: 'Non-adherent contact layer', dose: 'Cover the ulcer bed, then a sterile absorbent secondary gauze.', note: 'Secondary dressing: sterile gauze (e.g. Dura-Med). Prevents the dressing sticking to the wound bed.' },
          { name: 'Vaseline / emollient (daily)', drugClass: 'Skin protection', dose: 'Apply to surrounding skin daily after washing and drying.', note: 'Keeps periwound skin supple; avoid applying between the toes.' },
        ],
      },
      {
        title: 'Offloading (cornerstone)',
        kind: 'drugs',
        drugs: [
          { name: 'Offloading device', drugClass: 'Pressure redistribution — gold standard', dose: 'Total-contact cast or non-removable knee-high walker.', note: 'Single most important factor in plantar-ulcer healing (IWGDF).' },
          { name: 'Felted foam padding', drugClass: 'Adjunct offloading', dose: 'Apply around the ulcer to redistribute plantar pressure.', note: 'Useful interim/adjunct offloading between specialist visits.' },
        ],
      },
      {
        title: 'Neuropathy & Systemic Support',
        kind: 'drugs',
        drugs: [
          { name: 'Betolvex (Vitamin B12 — hydroxocobalamin)', drugClass: 'Neurotropic — IM', dose: 'IM course per regimen.', note: 'Supports diabetic peripheral neuropathy.' },
          { name: 'Becozyme (B-complex)', drugClass: 'Neurotropic — IV/oral', dose: 'IV/oral as directed.', note: 'B-vitamin support adjunct.' },
          { name: 'Glycaemic optimisation + antibiotics if infected', drugClass: 'Core', dose: 'Target individualised glucose; antibiotics by IWGDF/IDSA severity.', note: 'Mild: cover Staph/Strep; moderate–severe: broaden to Gram-negative ± anaerobes. Antibiotics do NOT replace offloading/debridement.' },
        ],
      },
    ],
  },

  // ── 3. Anal Fissure ────────────────────────────────────────────────
  {
    slug: 'anal-fissure',
    name: 'Anal Fissure',
    nameEmphasis: 'Fissure',
    summary: 'Stool softening + topical GTN/diltiazem to relax internal sphincter; lignocaine for pain',
    system: 'Anorectal',
    category: 'adult',
    tags: [
      { text: 'Anal Fissure', color: GOLD },
      { text: 'ICD-10: K60.2', color: MUTED },
    ],
    alerts: [
      {
        kind: 'default',
        title: 'Guideline anchor (ASCRS 2023)',
        body: 'Most acute fissures heal with stool softening + sitz baths. First-line healing agent is a topical sphincter relaxant (GTN or diltiazem). Atypical, lateral, or multiple fissures → exclude Crohn’s, infection (HIV/syphilis/TB) and malignancy.',
      },
    ],
    sections: [
      {
        title: 'Diagnostic Approach',
        kind: 'diagnostic',
        diagItems: [
          { label: 'History', text: 'Severe tearing pain on defecation with bright-red blood on the paper; pain may persist for hours due to sphincter spasm.' },
          { label: 'Examination', text: 'Posterior midline tear in ~90%. Chronic: sentinel skin tag, hypertrophied papilla, visible internal sphincter fibres.' },
          { label: 'Acute vs chronic', text: 'Acute < 6 weeks (superficial); chronic > 6 weeks or with chronicity features.' },
          { label: 'Atypical', text: 'Lateral/multiple fissures → look for secondary cause (IBD, infection, malignancy).' },
        ],
      },
      {
        title: 'Conservative (first-line)',
        kind: 'drugs',
        drugs: [
          { name: 'Fibre supplementation + fluids', drugClass: 'Cornerstone', dose: 'Aim ~25–30 g fibre/day with adequate fluids; warm sitz baths after defecation.', note: 'Softens/bulks stool and relaxes the sphincter — heals most acute fissures.' },
          { name: 'Laxatives (osmotic)', drugClass: 'Stool softener', dose: 'Macrogol or lactulose titrated to soft, comfortable stool.', note: 'Prevents re-injury from hard stool.' },
        ],
      },
      {
        title: 'Topical Therapy',
        kind: 'drugs',
        drugs: [
          { name: 'Lignocaine 2% gel', drugClass: 'Topical anaesthetic', dose: 'Apply to anal verge before defecation and PRN.', note: 'Symptomatic pain relief; does not heal the fissure alone.' },
          { name: 'Procto-Glyvenol cream 15 g', drugClass: 'Tribenoside + Lidocaine', dose: 'Apply BID and after bowel motions.', note: 'Eases pain, itching and inflammation.' },
          { name: 'Nitroglycerine (GTN) 0.2–0.4% ointment', drugClass: 'Sphincter relaxant — first-line healer', dose: 'Apply to anal canal BID × 6–8 weeks.', note: 'Chemical sphincterotomy: relaxes internal sphincter and improves perfusion. SE: headache. Alternative: topical diltiazem 2% (fewer headaches). Refractory → botulinum toxin or lateral internal sphincterotomy.' },
        ],
      },
    ],
  },

  // ── 4. Abscess Drainage ────────────────────────────────────────────
  {
    slug: 'abscess-drainage',
    name: 'Abscess Drainage',
    nameEmphasis: 'Drainage',
    summary: 'Incision & drainage is definitive; antibiotics only for cellulitis/systemic signs (IDSA)',
    system: 'Minor Procedures',
    category: 'adult',
    tags: [
      { text: 'Cutaneous Abscess — I&D', color: GOLD },
      { text: 'ICD-10: L02', color: MUTED },
    ],
    alerts: [
      {
        kind: 'default',
        title: 'Guideline anchor (IDSA 2014)',
        body: 'Incision & drainage is the definitive treatment — antibiotics alone are inadequate for a drainable collection. Add antibiotics for surrounding cellulitis, systemic signs (SIRS), immunocompromise, or high-risk sites (face/hand/perineum).',
      },
    ],
    sections: [
      {
        title: 'Procedure Steps (current evidence)',
        kind: 'diagnostic',
        diagItems: [
          { label: 'Confirm', text: 'Fluctuant, tender, erythematous swelling. Use point-of-care ultrasound if unsure — distinguishes cellulitis from a drainable collection.' },
          { label: 'Anaesthetise & prep', text: 'Aseptic technique; local anaesthetic (lidocaine ± field/regional block).' },
          { label: 'Incise', text: 'Incision over the point of maximal fluctuance, along skin tension (Langer) lines; ensure adequate length for drainage.' },
          { label: 'Drain & explore', text: 'Express pus, break loculations with a blunt instrument/finger, then irrigate the cavity.' },
          { label: 'Packing', text: 'Routine packing of simple abscesses is NO LONGER recommended; loop drainage or primary closure are validated alternatives.' },
          { label: 'Culture & aftercare', text: 'Send pus for culture if recurrent, systemic, or MRSA risk. Dressing + review at 48 h.' },
        ],
      },
      {
        title: 'Antibiotics (only if indicated)',
        kind: 'drugs',
        drugs: [
          { name: 'Septrin DS', drugClass: 'Trimethoprim-Sulfamethoxazole 800/160 — covers CA-MRSA', dose: '1 tab BID × 5–7 days.', note: 'For abscess with cellulitis/systemic signs where MRSA is a concern (IDSA).' },
          { name: 'Ceporex 500 mg', drugClass: 'Cephalexin — Strep / non-purulent cellulitis', dose: '500 mg QID × 5–7 days.', note: 'Good streptococcal cover; does NOT cover MRSA.' },
          { name: 'Dalacin C 300 mg', drugClass: 'Clindamycin — MRSA / penicillin allergy', dose: '300 mg QID.', note: 'Covers MRSA, Strep and anaerobes; option in penicillin allergy. Watch for C. difficile.' },
        ],
      },
      {
        title: 'Anti-oedema Adjunct',
        kind: 'drugs',
        drugs: [
          { name: 'Alphintern tab', drugClass: 'Trypsin + Chymotrypsin — proteolytic enzyme', dose: '1 tab TID before meals (swallow whole).', note: 'Reduces post-procedure oedema and inflammation.' },
          { name: 'Ambezim tab', drugClass: 'Trypsin + Bromelain + Rutoside', dose: '1–2 tab TID before meals.', note: 'Alternative anti-oedema enzyme + flavonoid combination.' },
        ],
      },
    ],
  },

  // ── 5. Osteoarthritis ──────────────────────────────────────────────
  {
    slug: 'osteoarthritis',
    name: 'Osteoarthritis',
    nameEmphasis: 'Osteoarthritis',
    summary: 'Exercise + weight loss core; topical NSAIDs first-line; glucosamine/chondroitin adjuncts',
    system: 'Rheumatology',
    category: 'adult',
    tags: [
      { text: 'Osteoarthritis', color: GOLD },
      { text: 'ICD-10: M19.9', color: MUTED },
      { text: 'NICE NG226 / ACR 2019', color: MUTED },
    ],
    alerts: [
      {
        kind: 'default',
        title: 'Guideline anchor (NICE NG226 2022 / ACR 2019 / OARSI 2019)',
        body: 'Core treatment is non-pharmacological: therapeutic exercise, weight management and education — offered to everyone. Topical NSAIDs are first-line pharmacotherapy for knee/hand OA. Avoid long-term opioids; paracetamol and glucosamine have limited evidence (use as adjuncts).',
      },
    ],
    sections: [
      {
        title: 'Diagnostic Approach',
        kind: 'diagnostic',
        diagItems: [
          { label: 'Clinical diagnosis', text: 'NICE: diagnose without imaging if age ≥ 45, activity-related joint pain, and morning stiffness ≤ 30 min (or none).' },
          { label: 'Examination', text: 'Crepitus, bony enlargement (Heberden/Bouchard nodes), reduced range of motion, ± small effusion.' },
          { label: 'X-ray (only if atypical)', text: '“LOSS”: Loss of joint space, Osteophytes, Subchondral sclerosis, Subchondral cysts. Radiographic severity correlates poorly with symptoms.' },
          { label: 'Red flags', text: 'Hot swollen joint, rest/night pain, systemic symptoms → exclude septic arthritis, inflammatory arthritis or malignancy.' },
        ],
      },
      {
        title: 'Core & Systemic Therapy',
        kind: 'drugs',
        drugs: [
          { name: 'Exercise + Weight management', drugClass: 'First-line — strong recommendation', dose: 'Muscle strengthening + aerobic exercise; 5–10% weight loss if overweight.', note: 'Most effective long-term intervention (NICE/ACR). Offer to every patient.' },
          { name: 'Oral NSAID', drugClass: 'If topical insufficient', dose: 'Lowest effective dose, shortest duration; co-prescribe a PPI.', note: 'Consider GI/renal/CV risk. Duloxetine is an option for chronic OA pain.' },
          { name: 'Genuphil tab', drugClass: 'Glucosamine + Chondroitin (SYSADOA)', dose: '1 tab/day.', note: 'Symptomatic slow-acting agent; evidence modest (OARSI conditional; NICE does not routinely recommend) — trial as adjunct.' },
          { name: 'Dorofen tab', drugClass: 'Glucosamine sulfate 1500 mg', dose: '1 tab (1500 mg) once daily.', note: 'Symptom relief over weeks; adjunct to core therapy.' },
          { name: 'SansoBiflex Plus tab', drugClass: 'Glucosamine + Chondroitin + MSM', dose: 'As directed.', note: 'Nutraceutical adjunct for joint symptoms.' },
        ],
      },
      {
        title: 'Topical / Local Therapy',
        kind: 'drugs',
        drugs: [
          { name: 'Ost-Forte cream', drugClass: 'Topical NSAID / counterirritant — first-line topical', dose: 'Apply to the affected joint TID.', note: 'Topical NSAIDs are first-line for knee and hand OA (NICE) with fewer systemic effects.' },
          { name: 'Ost-Forte gel', drugClass: 'Topical anti-inflammatory', dose: 'Apply to the affected joint BID–TID.', note: 'Gel formulation for localised pain.' },
          { name: 'Cosamine cream', drugClass: 'Glucosamine-containing topical', dose: 'Apply to the affected joint BID.', note: 'Local symptomatic relief adjunct.' },
          { name: 'RX Massage gel', drugClass: 'Topical analgesic (menthol / methyl salicylate)', dose: 'Massage into the joint PRN.', note: 'Counterirritant adjunct for localised pain; not disease-modifying.' },
        ],
      },
      {
        title: 'Injectable / Refractory',
        kind: 'diagnostic',
        diagItems: [
          { label: 'Intra-articular corticosteroid', text: 'Short-term relief of OA flares (NICE/ACR) — limited duration of benefit.' },
          { label: 'Referral', text: 'Consider joint replacement when pain/function are not controlled by optimised non-surgical care.' },
        ],
      },
    ],
  },

  // ═══════════════ PAEDIATRICS ═══════════════

  // 1. Tonsillitis
  {
    slug: 'peds-tonsillitis',
    name: 'Tonsillitis',
    nameEmphasis: 'Tonsillitis',
    summary: 'Mostly viral; treat GABHS with penicillin. Centor/McIsaac guides antibiotics. Avoid aminopenicillins if EBV suspected',
    system: 'ENT — Throat',
    category: 'peds',
    tags: [
      { text: 'Acute Tonsillitis', color: PEDS },
      { text: 'ICD-10: J03.9', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Guideline anchor (NICE NG84 / IDSA)', body: 'Most cases are viral — antibiotics only if bacterial (GABHS) likely. Use FeverPAIN or Centor/McIsaac to guide. Do a penicillin allergy check first and have an anaphylaxis kit (adrenaline, hydrocortisone/dexamethasone, chlorphenamine) ready. NEVER give aminopenicillins (amoxicillin/ampicillin) if infectious mononucleosis/EBV is suspected — causes a florid maculopapular rash.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Bacterial clues (Centor/McIsaac)', text: 'Tonsillar exudate, tender anterior cervical nodes, fever > 38°C, absence of cough, age 3–14. Higher score → higher GABHS probability.' },
        { label: 'Viral clues', text: 'Cough, coryza, conjunctivitis, hoarseness, oral ulcers — favour viral; avoid antibiotics.' },
        { label: 'Suspect EBV', text: 'Marked fatigue, posterior cervical/generalised nodes, splenomegaly, gross tonsillar enlargement → monospot/EBV serology. Avoid amoxicillin.' },
        { label: 'Tonsillectomy indications (Paradise)', text: '≥ 7 episodes in 1 yr, ≥ 5/yr for 2 yrs, or ≥ 3/yr for 3 yrs; or recurrent peritonsillar abscess / OSA.' },
      ]},
      { title: 'Antipyretics / Analgesia', kind: 'drugs', drugs: [
        { name: 'Brufen 100 mg/5 mL (Ibuprofen)', drugClass: 'NSAID antipyretic', dose: '5–10 mg/kg every 6–8 h PRN.', note: 'AVOID under 6 months (and in dehydration). Take with food.' },
        { name: 'Contafever 200 mg (Ibuprofen)', drugClass: 'NSAID antipyretic', dose: 'Weight-based, every 6–8 h.', note: 'Alternative ibuprofen strength for older children.' },
        { name: 'Cetal 120 mg / Temporal (Paracetamol)', drugClass: 'Antipyretic / analgesic', dose: '15 mg/kg every 4–6 h (max 4 doses/day).', note: 'First-line; safe from birth at correct dose. May alternate with ibuprofen if distressed.' },
        { name: 'Dolphin 12.5 mg suppository', drugClass: 'Antipyretic suppository', dose: 'Per product/age.', note: 'Useful when vomiting or refusing oral.' },
        { name: 'Injectamol 100 mL vial (IV Paracetamol)', drugClass: 'IV antipyretic — high fever', dose: '15 mg/kg IV infusion.', note: 'Reserve for high/refractory fever; combine with tepid sponging / cold compress. Avoid over-cooling/shivering.' },
      ]},
      { title: 'Antibiotics — Mild / Catarrhal Bacterial', kind: 'drugs', drugs: [
        { name: 'Unasyn 250 mg/5 mL (Ampicillin/Sulbactam)', drugClass: 'Aminopenicillin + BLI — oral', dose: 'Weight-based BID.', note: 'Do allergy check first. Avoid if EBV suspected.' },
        { name: 'Xithrone 200 mg/5 mL (Azithromycin)', drugClass: 'Macrolide — penicillin allergy', dose: '10 mg/kg OD × 3 days.', note: 'Option in true penicillin allergy.' },
        { name: 'Hibiotic 475 mg/5 mL (Amoxicillin/Clavulanate)', drugClass: 'Aminopenicillin + BLI', dose: 'Dose by amoxicillin component, BID.', note: 'Broader cover for catarrhal/recurrent cases. Avoid if EBV suspected.' },
      ]},
      { title: 'Antibiotics — Follicular / Severe', kind: 'drugs', drugs: [
        { name: 'Unictam / Unasyn 750–1500 mg vial', drugClass: 'Ampicillin/Sulbactam — IM/IV', dose: 'Weight-based IM/IV for follicular/unable to take oral.', note: 'PENICILLIN ALLERGY TEST before giving. Prepare adrenaline, dexamethasone and chlorphenamine (Avil) at the bedside.' },
        { name: 'Penicillin V (first-line for GABHS)', drugClass: 'Narrow-spectrum penicillin', dose: '10-day course for confirmed strep.', note: 'Full 10-day course prevents rheumatic fever (IDSA).' },
      ]},
    ],
  },

  // 2. Viral Parotitis
  {
    slug: 'peds-parotitis',
    name: 'Viral Parotitis',
    nameEmphasis: 'Parotitis',
    summary: 'Self-limiting (often mumps) — supportive care, hydration, analgesia',
    system: 'ENT — Throat',
    category: 'peds',
    tags: [
      { text: 'Mumps / Viral', color: PEDS },
      { text: 'ICD-10: B26 / K11.2', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Self-limiting', body: 'Viral parotitis (commonly mumps) is self-limited over 7–10 days. Supportive care only. Notify mumps and check MMR status; isolate ~5 days from swelling onset. Watch for orchitis, meningitis, pancreatitis.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Tender diffuse parotid swelling lifting the ear lobe, worse with sour foods; may be bilateral. Low-grade fever, malaise.' },
        { label: 'Differentiate', text: 'Bacterial (suppurative) parotitis: hot, very tender, purulent duct discharge, toxic child → needs antibiotics. Recurrent/stone → imaging.' },
        { label: 'Confirm if needed', text: 'Mumps IgM / PCR; check immunisation history.' },
      ]},
      { title: 'Supportive Treatment', kind: 'drugs', drugs: [
        { name: 'Hydration + soft diet', drugClass: 'Cornerstone', dose: 'Avoid sour/acidic foods; encourage fluids.', note: 'Warm/cold compresses for comfort.' },
        { name: 'Paracetamol / Ibuprofen', drugClass: 'Analgesia / antipyretic', dose: 'Weight-based PRN.', note: 'Ibuprofen avoid < 6 months.' },
        { name: 'Maxilase syrup 100 mL (Alpha-amylase)', drugClass: 'Anti-oedema enzyme — adjunct', dose: '5–10 mL TID per age.', note: 'Adjunct to reduce glandular swelling/oedema.' },
      ]},
    ],
  },

  // 3. Common Cold (< 6 months)
  {
    slug: 'peds-cold-infant',
    name: 'Common Cold (under 6 months)',
    nameEmphasis: 'Cold',
    summary: 'Supportive only — saline drops + suction. Avoid OTC cough/cold medicines in infants',
    system: 'Upper Respiratory',
    category: 'peds',
    tags: [
      { text: 'Viral URTI — Infant', color: PEDS },
      { text: 'ICD-10: J00', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Safety first (FDA/MHRA)', body: 'OTC cough-and-cold medicines and decongestants are NOT recommended under 2 years (no benefit, risk of harm). Mainstay is saline + suction, feeding support and safety-netting. Any fever in an infant < 3 months needs urgent assessment.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Nasal congestion/discharge, sneezing, mild cough, low-grade fever; feeding may be reduced by blocked nose.' },
        { label: 'Red flags', text: 'Fever < 3 months, poor feeding, lethargy, grunting, recessions, apnoea, cyanosis, reduced wet nappies → urgent review (sepsis/bronchiolitis).' },
      ]},
      { title: 'Supportive — Nasal Care', kind: 'drugs', drugs: [
        { name: 'Otrivin Baby saline / Physiomer Baby', drugClass: 'Isotonic nasal saline', dose: 'A few drops/sprays per nostril before feeds and as needed.', note: 'Loosen secretions then gentle suction. Safe first-line.' },
      ]},
      { title: 'Cough (per request — use with caution)', kind: 'drugs', drugs: [
        { name: 'Broncho Pro oral drops 30 mL', drugClass: 'Expectorant — productive (wet) cough', dose: 'Per product label/weight.', note: 'Guidelines discourage cough medicines under 2 years; prefer supportive care. Use only on clinician advice.' },
        { name: 'Selgon oral drops 15 mL (Pipazethate)', drugClass: 'Antitussive', dose: 'Per product label.', note: 'Caution under 2 years — supportive care preferred.' },
        { name: 'Ivypront syrup (Ivy leaf extract)', drugClass: 'Herbal expectorant', dose: 'Per age/product.', note: 'For dry/irritant cough; evidence limited in infants.' },
      ]},
    ],
  },

  // 4. Common Cold (> 6 months)
  {
    slug: 'peds-cold',
    name: 'Common Cold (over 6 months)',
    nameEmphasis: 'Cold',
    summary: 'Saline ± short decongestant, antihistamine; mucolytic/antitussive by cough type. Avoid OTC cold meds < 2 yrs',
    system: 'Upper Respiratory',
    category: 'peds',
    tags: [
      { text: 'Viral URTI', color: PEDS },
      { text: 'ICD-10: J00', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Guideline note', body: 'Self-limiting (7–10 days). OTC cough/cold medicines remain not recommended under 2 years and of limited benefit under 6. Antibiotics do not help simple colds. Honey may ease cough in children over 1 year.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Coryza, sneezing, sore throat, cough, low-grade fever; clear → mucoid nasal discharge.' },
        { label: 'When to worry', text: 'High/persistent fever > 3–5 days, ear pain, fast/laboured breathing, poor intake/dehydration → reassess for otitis media, pneumonia, bronchiolitis.' },
      ]},
      { title: 'Nasal / Antihistamine', kind: 'drugs', drugs: [
        { name: 'Otrivin Ped nasal drops 0.05% 15 mL', drugClass: 'Topical decongestant (xylometazoline)', dose: '1 drop/nostril BID — MAX 5 days.', note: 'Short course only to avoid rebound congestion.' },
        { name: 'Phinex Ped nasal drops 10 mL', drugClass: 'Nasal decongestant/saline', dose: 'Per product, short term.', note: 'Alternative nasal preparation.' },
        { name: 'Telfast 30 mg/5 mL (Fexofenadine)', drugClass: 'Non-sedating antihistamine', dose: 'Per age/weight.', note: 'For prominent rhinorrhoea/allergic overlap.' },
        { name: 'Zyrtec 0.1% syrup (Cetirizine)', drugClass: 'Antihistamine', dose: 'Age-based once daily.', note: 'Eases sneezing/rhinorrhoea.' },
      ]},
      { title: 'Cough by type', kind: 'drugs', drugs: [
        { name: 'No Tussil syrup 60 mL', drugClass: 'Antitussive — dry cough', dose: 'Per age/product.', note: 'For dry, irritating cough; not for productive cough.' },
        { name: 'Ultrasolv 120 mL / Mucosol 125 mg/5 mL', drugClass: 'Mucolytic — wet cough', dose: 'Per age/product.', note: 'For productive cough to loosen secretions; ensure good hydration.' },
      ]},
    ],
  },

  // 5. Wheezy Chest
  {
    slug: 'peds-wheeze',
    name: 'Wheezy Chest',
    nameEmphasis: 'Wheezy',
    summary: 'Nebulised salbutamol ± ipratropium for acute wheeze; steroids and montelukast per severity',
    system: 'Lower Respiratory',
    category: 'peds',
    tags: [
      { text: 'Viral-induced Wheeze / Asthma', color: PEDS },
      { text: 'ICD-10: R06.2 / J45', color: MUTED },
    ],
    alerts: [
      { kind: 'emergency', title: 'Assess severity first (BTS/SIGN, GINA)', body: 'Check work of breathing, SpO2, ability to talk/feed. Give controlled O2 to keep SpO2 ≥ 94%. Inhaled SABA via spacer is as effective as nebuliser in mild–moderate. Bronchodilators are LESS useful in true bronchiolitis (< 12 months) — judge clinically.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Severity', text: 'Mild: wheeze, talking/feeding normally. Severe: too breathless to feed, RR/HR high, recessions, SpO2 < 92%. Life-threatening: silent chest, cyanosis, exhaustion.' },
        { label: 'Pattern', text: 'Episodic viral-triggered wheeze vs interval/atopic symptoms (asthma). Exclude foreign body (sudden, focal) and bronchiolitis (< 12 mo, coryzal prodrome, crackles).' },
      ]},
      { title: 'Acute / Emergency Nebulisation', kind: 'drugs', drugs: [
        { name: 'Farcolin (Salbutamol) nebuliser solution', drugClass: 'SABA — bronchodilator', dose: '> 4 yrs: 1 mL + 3 mL saline; < 4 yrs: 0.5 mL + 3 mL saline. Repeat per response.', note: 'First-line for acute wheeze; spacer + MDI preferred in mild–moderate.' },
        { name: 'Atrovent (Ipratropium) 250/500 mcg/2 mL', drugClass: 'SAMA — add-on', dose: '< 5 yrs: 250 mcg (use 2 mL); ≥ 5 yrs: 500 mcg.', note: 'Add to salbutamol in moderate–severe exacerbations.' },
      ]},
      { title: 'Steroids & Controller', kind: 'drugs', drugs: [
        { name: 'Predsol 5 mg/5 mL / Pedicort / Predsol Forte 15 mg/5 mL (Prednisolone)', drugClass: 'Oral corticosteroid', dose: '1–2 mg/kg OD (max 40 mg) × 3 days for exacerbation.', note: 'Early steroids in moderate–severe attacks reduce admission.' },
        { name: 'Westair / Clear Air / Lelipel 4 mg sachet (Montelukast)', drugClass: 'Leukotriene receptor antagonist', dose: '4 mg at night.', note: 'Trial for ~3 months in recurrent viral wheeze/preventive use; review benefit and mood/behaviour side effects.' },
      ]},
      { title: 'Home Cough Care', kind: 'drugs', drugs: [
        { name: 'No Tussil syrup (dry) / Ultrasolv or Mucosol (wet)', drugClass: 'Symptomatic cough care', dose: 'Per age/product.', note: 'Adjunct only; does not replace bronchodilator/steroid in active wheeze.' },
      ]},
    ],
  },

  // 6. Acute Bronchiolitis (overrides original)
  {
    slug: 'peds-bronchiolitis',
    name: 'Acute Bronchiolitis',
    nameEmphasis: 'Bronchiolitis',
    summary: 'Supportive care is the mainstay (O2, feeding, suction). Bronchodilators/steroids not routinely recommended',
    system: 'Lower Respiratory',
    category: 'peds',
    tags: [
      { text: 'RSV — < 12 months', color: PEDS },
      { text: 'ICD-10: J21.9', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Guideline anchor (NICE NG9 / AAP)', body: 'Bronchiolitis is a clinical diagnosis in infants < 1 yr. Management is SUPPORTIVE: oxygen if SpO2 < 90–92%, minimal handling, nasal suction, and feeding support (NG tube/IV if poor intake). Routine salbutamol, ipratropium, steroids, antibiotics and chest physio are NOT recommended.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Coryzal prodrome → cough, tachypnoea, wheeze and fine bibasal crackles, feeding difficulty. Peak day 3–5.' },
        { label: 'Admit if', text: 'Apnoea, SpO2 < 92%, marked respiratory distress, < 50–75% usual feeds, dehydration, or high-risk (ex-prem, congenital heart/lung disease, age < 3 months).' },
        { label: 'Investigations', text: 'Usually none. No routine CXR/bloods/virology — they do not change management.' },
      ]},
      { title: 'Supportive Management', kind: 'drugs', drugs: [
        { name: 'Oxygen', drugClass: 'Supportive', dose: 'Target SpO2 ≥ 92% (humidified; consider high-flow if escalating).', note: 'Cornerstone of care.' },
        { name: 'Feeding / hydration support', drugClass: 'Supportive', dose: 'Small frequent feeds; NG or IV fluids if unable to maintain intake.', note: 'Nasal saline + suction before feeds.' },
        { name: 'Trial bronchodilator (selected only)', drugClass: 'Not routine', dose: 'Farcolin/Atrovent neb only if clinician suspects coexisting reactive airway disease.', note: 'Stop if no objective response. Not recommended routinely.' },
      ]},
    ],
  },

  // 7. Herpangina
  {
    slug: 'peds-herpangina',
    name: 'Herpangina',
    nameEmphasis: 'Herpangina',
    summary: 'Coxsackie — posterior oral ulcers. Supportive: hydration, analgesia, topical oral sprays',
    system: 'Viral Exanthems',
    category: 'peds',
    tags: [
      { text: 'Enteroviral (Coxsackie A)', color: PEDS },
      { text: 'ICD-10: B08.5', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Self-limiting', body: 'Resolves in ~7 days. Priority is hydration and pain control to prevent dehydration. No antivirals/antibiotics. Watch urine output and signs of dehydration.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Sudden fever + painful greyish vesicles/ulcers on the SOFT palate, tonsillar pillars and uvula (posterior mouth). Sore throat, drooling, refusal to eat.' },
        { label: 'Differentiate', text: 'HFMD also has hand/foot/buttock lesions. Herpetic gingivostomatitis affects anterior mouth/gums.' },
      ]},
      { title: 'Supportive Treatment', kind: 'drugs', drugs: [
        { name: 'Brufen 100 mg/5 mL (Ibuprofen)', drugClass: 'Analgesic / antipyretic', dose: '5–10 mg/kg every 6–8 h (avoid < 6 months).', note: 'Alternate with paracetamol if needed; cool fluids/ice lollies soothe.' },
        { name: 'Solvadol 20 mL / OREX 60 mL / Oro-Guard 60 mL spray', drugClass: 'Topical oral anaesthetic/antiseptic spray', dose: 'Spray to affected area before feeds, per product age limits.', note: 'Eases pain to maintain oral intake; mind age restrictions on local anaesthetics.' },
      ]},
    ],
  },

  // 8. Hand-Foot-Mouth Disease
  {
    slug: 'peds-hfmd',
    name: 'Hand-Foot-Mouth Disease',
    nameEmphasis: 'Hand-Foot-Mouth',
    summary: 'Coxsackie A16 — oral ulcers + hand/foot/buttock rash. Supportive care',
    system: 'Viral Exanthems',
    category: 'peds',
    tags: [
      { text: 'Coxsackie A16 / EV71', color: PEDS },
      { text: 'ICD-10: B08.4', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Self-limiting', body: 'Resolves in ~7–10 days. Supportive care; ensure hydration. Highly contagious — hand hygiene, stay off nursery while unwell. EV71 can rarely cause neurological disease — safety-net for lethargy/ataxia.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Fever then oral ulcers + tender vesicles on palms, soles and often buttocks/knees. Diagnosis is clinical.' },
        { label: 'Watch', text: 'Dehydration from painful mouth; nail shedding (onychomadesis) weeks later is benign.' },
      ]},
      { title: 'Supportive Treatment', kind: 'drugs', drugs: [
        { name: 'Brufen 100 mg/5 mL (Ibuprofen)', drugClass: 'Analgesic / antipyretic', dose: '5–10 mg/kg every 6–8 h (avoid < 6 months).', note: 'Cool fluids; soft bland diet.' },
        { name: 'Calamine lotions — Dermo Calm / Bringo / Calamyl', drugClass: 'Topical soothing', dose: 'Apply to skin lesions as needed.', note: 'Relieves itch/discomfort of the rash.' },
        { name: 'Zyrtec 0.1% syrup 100 mL (Cetirizine)', drugClass: 'Antihistamine', dose: 'Age-based once daily.', note: 'For itch if troublesome.' },
      ]},
    ],
  },

  // 9. Roseola Infantum
  {
    slug: 'peds-roseola',
    name: 'Roseola Infantum',
    nameEmphasis: 'Roseola',
    summary: 'HHV-6 — high fever 3–5 days then rash as fever breaks. Reassurance + antipyretics',
    system: 'Viral Exanthems',
    category: 'peds',
    tags: [
      { text: 'HHV-6 / Sixth Disease', color: PEDS },
      { text: 'ICD-10: B08.20', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Classic course', body: 'Typically 6 months–2 years: 3–5 days of HIGH fever in a well-looking child, then defervescence FOLLOWED by a rose-pink maculopapular rash on the trunk. Self-limiting; main risk is a febrile seizure. Reassure parents.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'High fever with a surprisingly well child; rash appears AS the fever resolves (rash + ongoing high fever makes roseola less likely).' },
        { label: 'Differentiate', text: 'Measles (ill child, cough/coryza/conjunctivitis, Koplik spots, rash WITH fever), rubella, scarlet fever, drug rash.' },
      ]},
      { title: 'Supportive Treatment', kind: 'drugs', drugs: [
        { name: 'Paracetamol / Ibuprofen', drugClass: 'Antipyretic / analgesia', dose: 'Weight-based PRN.', note: 'For comfort; antipyretics do NOT prevent febrile seizures. Encourage fluids.' },
      ]},
    ],
  },

  // 10. Gastritis (home)
  {
    slug: 'peds-gastritis',
    name: 'Gastritis',
    nameEmphasis: 'Gastritis',
    summary: 'Home care — antacids/alginate + prokinetic; dietary advice and safety-netting',
    system: 'Gastrointestinal',
    category: 'peds',
    tags: [
      { text: 'Dyspepsia / Gastritis', color: PEDS },
      { text: 'ICD-10: K29.7', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Home management', body: 'Most paediatric dyspepsia is functional. Simple measures + antacids/alginate help. Refer or investigate (H. pylori, endoscopy) for alarm features: persistent vomiting, weight loss, haematemesis/melaena, dysphagia, nocturnal pain.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Epigastric pain/burning, early satiety, nausea, relation to meals.' },
        { label: 'Alarm features', text: 'Bleeding, weight loss, persistent vomiting, dysphagia, anaemia → investigate (consider H. pylori).' },
      ]},
      { title: 'Antacids / Alginate', kind: 'drugs', drugs: [
        { name: 'Gaviscon Advance syrup 150 mL', drugClass: 'Alginate + antacid', dose: 'After meals and at bedtime, per age.', note: 'Forms a raft to reduce reflux/irritation.' },
        { name: 'Mucogel 180 mL (Aluminium/Magnesium hydroxide)', drugClass: 'Antacid', dose: 'After meals/PRN, per age.', note: 'Neutralises acid; separate from other meds by ~2 h.' },
      ]},
      { title: 'Prokinetic (Domperidone)', kind: 'drugs', drugs: [
        { name: 'Motinorm 5 mg/5 mL / Gastromotil 1 mg/mL / Farcotilium 1 mg/mL', drugClass: 'Prokinetic / antiemetic (domperidone)', dose: '0.25 mg/kg up to TID before meals (short course).', note: 'Use lowest dose, shortest time — QT/cardiac caution; avoid in cardiac disease or with QT-prolonging drugs.' },
      ]},
    ],
  },

  // 11. GERD
  {
    slug: 'peds-gerd',
    name: 'GERD',
    nameEmphasis: 'GERD',
    summary: 'Stepwise: positioning/feeding advice → alginate/prokinetic → PPI for proven GORD',
    system: 'Gastrointestinal',
    category: 'peds',
    tags: [
      { text: 'Gastro-oesophageal Reflux', color: PEDS },
      { text: 'ICD-10: K21.9', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Guideline anchor (NICE NG1 / NASPGHAN)', body: 'Effortless reflux in a thriving infant is physiological (no drugs). Treat GORD (with complications) stepwise. Do NOT use acid suppression for uncomplicated regurgitation. Red flags (bilious/projectile vomiting, blood, faltering growth, late onset) → investigate.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'GOR vs GORD', text: 'GORD = reflux + complications: feeding refusal, faltering growth, distress, oesophagitis, recurrent aspiration.' },
        { label: 'Conservative first', text: 'Smaller/more frequent feeds, review overfeeding, upright after feeds, trial thickened feeds; consider cow-milk-protein exclusion if atopy.' },
      ]},
      { title: 'Pharmacological (stepwise)', kind: 'drugs', drugs: [
        { name: 'Tritone 480 mg/100 mL (Trimebutine)', drugClass: 'GI motility regulator', dose: 'Per age/weight.', note: 'Modulates gut motility; adjunct for reflux/dysmotility symptoms.' },
        { name: 'Gast-Reg 24 mg/5 mL', drugClass: 'Motility/antireflux agent', dose: 'Per age/product.', note: 'Adjunct symptomatic therapy.' },
        { name: 'Nexium 10 mg sachet (Esomeprazole)', drugClass: 'Proton pump inhibitor', dose: '4-week trial for proven/ suspected reflux oesophagitis.', note: 'Reserve PPI for GORD with oesophagitis/distress — not for simple regurgitation. Reassess at 4 weeks.' },
      ]},
    ],
  },

  // 12. Gastroenteritis
  {
    slug: 'peds-gastroenteritis',
    name: 'Gastroenteritis',
    nameEmphasis: 'Gastroenteritis',
    summary: 'ORS is the cornerstone. Ondansetron for vomiting; antibiotics only for specific causes',
    system: 'Gastrointestinal',
    category: 'peds',
    tags: [
      { text: 'Acute Diarrhoea ± Vomiting', color: PEDS },
      { text: 'ICD-10: A09', color: MUTED },
    ],
    alerts: [
      { kind: 'emergency', title: 'Guideline anchor (NICE NG84 / WHO)', body: 'ORAL REHYDRATION is the mainstay. Assess dehydration and treat it first. Most cases are viral and self-limiting — antibiotics are NOT routine. Avoid antidiarrhoeals (loperamide) in young children. Continue feeding/breastfeeding.' },
    ],
    sections: [
      { title: 'Diagnostic & Dehydration Assessment', kind: 'diagnostic', diagItems: [
        { label: 'Viral (commonest)', text: 'Rotavirus/norovirus: watery diarrhoea, vomiting, low-grade fever, often coryza. No blood.' },
        { label: 'Bacterial', text: 'High fever, BLOODY/mucoid stool, tenesmus, abdominal pain (Shigella, Salmonella, Campylobacter, E. coli).' },
        { label: 'Parasitic', text: 'Prolonged (> 14 days), bloating, foul greasy stool (Giardia) or bloody (amoebiasis).' },
        { label: 'Dehydration signs', text: 'Sunken eyes/fontanelle, dry mucosa, reduced skin turgor, tachycardia, reduced urine, lethargy. Shock → IV fluids urgently.' },
      ]},
      { title: 'Rehydration (cornerstone)', kind: 'drugs', drugs: [
        { name: 'Lohydran ORS sachets', drugClass: 'Oral rehydration salts', dose: '1 sachet in 200 mL cooled boiled water; replace losses (50–100 mL/kg over 4 h if mild–moderate) + maintenance.', note: 'First-line. Give small frequent sips; continue feeding.' },
      ]},
      { title: 'Antiemetics (Vomiting)', kind: 'drugs', drugs: [
        { name: 'Zofran / Danset / Zofatrone 4 mg (Ondansetron)', drugClass: 'Antiemetic — 5HT3 antagonist', dose: 'Weight-based single dose to enable oral rehydration.', note: 'Reduces vomiting and need for IV fluids (NICE-supported in practice).' },
        { name: 'Domperidone — Motinorm / Motilium / Gastromotil', drugClass: 'Prokinetic antiemetic', dose: '0.25 mg/kg per dose, short course.', note: 'Cardiac/QT caution; lowest dose shortest time.' },
        { name: 'Cortiplex B6 paediatric amp', drugClass: 'Adjunct antiemetic (B6 combination)', dose: 'Per product.', note: 'Adjunct only.' },
      ]},
      { title: 'Antimicrobial / Antidiarrhoeal (selected)', kind: 'drugs', drugs: [
        { name: 'Nanazoxid 100 mg/5 mL (Nitazoxanide)', drugClass: 'Antiparasitic / antiviral diarrhoea', dose: 'Age-based BID × 3 days.', note: 'For viral and parasitic (Giardia/Crypto) diarrhoea.' },
        { name: 'Streptoquin suspension 60 mL', drugClass: 'Intestinal antiseptic (alternative)', dose: 'Per age — if nitazoxanide not used.', note: 'Use selectively; not a substitute for rehydration.' },
        { name: 'Cefixime — Suprax / Ximacef 100 mg/5 mL', drugClass: 'Antibiotic (3rd-gen cephalosporin)', dose: '8 mg/kg/day.', note: 'ONLY for proven/strongly suspected invasive bacterial enteritis or at-risk infants — not routine.' },
      ]},
    ],
  },

  // 13. Neonatal Colic
  {
    slug: 'peds-colic',
    name: 'Neonatal Colic',
    nameEmphasis: 'Colic',
    summary: 'Benign, self-limiting crying; reassurance + soothing. Simethicone/gripe water are adjuncts',
    system: 'Gastrointestinal',
    category: 'peds',
    tags: [
      { text: 'Infantile Colic', color: PEDS },
      { text: 'ICD-10: R10.83', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Reassure first', body: 'Colic (rule of 3s: crying > 3 h/day, > 3 days/week, > 3 weeks in a thriving infant) is benign and resolves by ~3–4 months. Mainstay is parental support and soothing. Exclude red flags (fever, vomiting, poor feeding, blood in stool) before attributing crying to colic.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Paroxysmal inconsolable crying, drawing up of legs, often evening; well between episodes, normal growth.' },
        { label: 'Exclude', text: 'Cow-milk-protein allergy, GORD, infection, hair-tourniquet, hunger/overfeeding. Check growth.' },
      ]},
      { title: 'Antiflatulents / Soothing', kind: 'drugs', drugs: [
        { name: 'Dentinox 21 mg/2.5 mL (Simethicone) drops', drugClass: 'Antiflatulent', dose: 'With/after feeds, up to 6 times/day.', note: 'Breaks down gas bubbles; safe, evidence modest.' },
        { name: 'Simethicone 2% / Baby Rest oral drops', drugClass: 'Antiflatulent', dose: 'Up to 4 times daily.', note: 'Alternative simethicone preparation.' },
        { name: 'Aqua-Colic / Gripe Water / Simedill emulsion 120 mL', drugClass: 'Soothing antiflatulent', dose: 'Per product after feeds.', note: 'Symptomatic; combine with soothing techniques (holding, rhythmic motion, white noise).' },
      ]},
    ],
  },

  // 14. Hepatitis A
  {
    slug: 'peds-hepatitis-a',
    name: 'Hepatitis A',
    nameEmphasis: 'Hepatitis A',
    summary: 'Self-limiting faecal-oral hepatitis; supportive care, hydration, liver support',
    system: 'Hepatobiliary',
    category: 'peds',
    tags: [
      { text: 'Acute Viral Hepatitis', color: PEDS },
      { text: 'ICD-10: B15.9', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Self-limiting, notifiable', body: 'Hepatitis A is usually self-limiting with no chronic carriage. Supportive care only; avoid hepatotoxic drugs (limit paracetamol dose, avoid alcohol). Notify public health, hand hygiene, vaccinate close contacts. Watch for the rare fulminant course (encephalopathy, coagulopathy).' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Prodrome (fever, malaise, anorexia, nausea) then jaundice, dark urine, pale stool, tender hepatomegaly. Younger children often anicteric.' },
        { label: 'Investigations', text: 'Anti-HAV IgM positive; raised ALT/AST/bilirubin. Monitor INR/glucose if severe.' },
        { label: 'Red flags', text: 'Drowsiness/confusion, bleeding, prolonged INR → fulminant hepatic failure, refer urgently.' },
      ]},
      { title: 'Supportive / Liver Support', kind: 'drugs', drugs: [
        { name: 'Rest, hydration, adequate calories', drugClass: 'Cornerstone', dose: 'Maintain fluids and nutrition; avoid hepatotoxins.', note: 'Limit paracetamol to safe weight-based dose; no alcohol.' },
        { name: 'Hepaticum 50 mg/5 mL suspension', drugClass: 'Hepatoprotective adjunct', dose: 'Per age/product.', note: 'Symptomatic liver support (adjunct; not curative).' },
        { name: 'Ursofalk 250 mg (Ursodeoxycholic acid)', drugClass: 'Choleretic — if cholestasis', dose: '10–15 mg/kg/day divided.', note: 'For cholestatic/pruritic phase to improve bile flow.' },
      ]},
    ],
  },

  // 15. Iron Deficiency Anaemia
  {
    slug: 'peds-ida',
    name: 'Iron Deficiency Anaemia',
    nameEmphasis: 'Anaemia',
    summary: 'Oral iron + dietary correction; recheck Hb in 4 weeks. Find the cause',
    system: 'Haematology',
    category: 'peds',
    tags: [
      { text: 'Iron Deficiency Anaemia', color: PEDS },
      { text: 'ICD-10: D50.9', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Guideline anchor', body: 'Commonest childhood anaemia, often from excess cow-milk/low iron intake. Treat with oral elemental iron 3–6 mg/kg/day and correct diet (limit cow-milk to < 500 mL/day). Recheck Hb at 4 weeks (expect rise > 1 g/dL) and continue ~3 months to refill stores.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Pallor, fatigue, poor feeding, irritability, pica; often excess cow-milk intake history.' },
        { label: 'Labs', text: 'Microcytic hypochromic anaemia (low MCV/MCH), low ferritin, high RDW. Exclude blood loss/malabsorption if not dietary.' },
      ]},
      { title: 'Oral Iron — Syrups/Drops', kind: 'drugs', drugs: [
        { name: 'Haematose 50 mg/5 mL / Haemojet 50 mg/5 mL syrup', drugClass: 'Oral iron', dose: '3–6 mg/kg/day elemental iron, 1–2 divided doses.', note: 'Give between meals with vitamin-C source; avoid milk/tea around doses. Expect dark stools.' },
        { name: 'Enrich 10 mg/mL syrup', drugClass: 'Oral iron', dose: 'Weight-based.', note: 'Alternative paediatric iron syrup.' },
      ]},
      { title: 'Oral Iron — Capsules (older children)', kind: 'drugs', drugs: [
        { name: 'Haemojet 100 mg / Ferroduonal 100 mg capsule', drugClass: 'Oral iron (± folic acid)', dose: '1 capsule/day.', note: 'For older children able to swallow capsules; continue ~3 months after Hb normalises.' },
      ]},
    ],
  },

  // 16. Physiologic Anaemia of Infancy
  {
    slug: 'peds-physio-anemia',
    name: 'Physiologic Anaemia of Infancy',
    nameEmphasis: 'Anaemia',
    summary: 'Normal nadir at 6–12 weeks — no treatment in term infants; ensure iron adequacy',
    system: 'Haematology',
    category: 'peds',
    tags: [
      { text: 'Physiologic Nadir', color: PEDS },
      { text: 'ICD-10: P61.4', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Usually no treatment', body: 'A normal Hb fall in healthy TERM infants at ~8–12 weeks (nadir ~9–11 g/dL) due to switch from fetal erythropoiesis — needs NO treatment if well and thriving. Preterm/low-birth-weight infants need iron supplementation; investigate if symptomatic, severe, or outside the expected pattern.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Recognise', text: 'Asymptomatic mild anaemia at 6–12 weeks in a thriving term infant; reticulocytes low then recover.' },
        { label: 'When to act', text: 'Preterm/LBW, symptomatic (poor feeding, tachycardia, faltering growth), or Hb lower/later than expected → supplement and investigate.' },
      ]},
      { title: 'Iron Supplementation (if indicated)', kind: 'drugs', drugs: [
        { name: 'Enrich 50 mg/mL / Hydroferrin 50 mg/mL oral drops', drugClass: 'Oral iron (preterm/at-risk)', dose: '2–4 mg/kg/day elemental iron for preterm/LBW.', note: 'Term, well infants usually need none — ensure iron-rich weaning from 6 months.' },
      ]},
    ],
  },

  // 17. Rickets
  {
    slug: 'peds-rickets',
    name: 'Rickets',
    nameEmphasis: 'Rickets',
    summary: 'Vitamin D ± calcium; correct deficiency then maintenance. Nutritional is commonest',
    system: 'Bone & Nutrition',
    category: 'peds',
    tags: [
      { text: 'Nutritional Rickets', color: PEDS },
      { text: 'ICD-10: E55.0', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Guideline anchor (Global Consensus 2016)', body: 'Treat nutritional rickets with vitamin D AND ensure adequate calcium intake, then lifelong adequate vitamin D. Confirm biochemically (low/normal Ca, low PO4, high ALP, high PTH, low 25-OH-D, radiographic changes) and exclude other causes if not responding.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Delayed fontanelle closure, frontal bossing, rachitic rosary, wrist widening, bowing legs, delayed walking/teeth, hypotonia; risk factors: dark skin, low sun, exclusive breastfeeding without supplement.' },
        { label: 'Investigations', text: 'ALP high, phosphate low, PTH high, 25-OH vitamin D low; wrist X-ray: cupping/fraying/widened physis.' },
      ]},
      { title: 'Vitamin D Therapy', kind: 'drugs', drugs: [
        { name: 'Vidrop oral drops (Cholecalciferol, Vit D3)', drugClass: 'Vitamin D — first-line', dose: 'Treatment per age (e.g. 2000 IU/day < 1 yr, higher for older) for 6–12 weeks, then maintenance 400 IU/day.', note: 'Follow the product strength and local protocol for drops/day; recheck biochemistry after treatment.' },
        { name: 'Alfacareno / Alfacalcidol / One-Alpha 2 mcg/mL drops', drugClass: 'Activated vitamin D (alfacalcidol)', dose: 'Per specialist guidance; commonly titrated by weight.', note: 'Used in renal/refractory or hypocalcaemic rickets — specialist-guided, monitor calcium.' },
        { name: 'Calcium supplementation', drugClass: 'Adjunct — essential', dose: 'Ensure ~500 mg elemental calcium/day during treatment.', note: 'Vitamin D alone may not heal rickets without adequate calcium.' },
      ]},
    ],
  },

  // 18. Teething
  {
    slug: 'peds-teething',
    name: 'Teething',
    nameEmphasis: 'Teething',
    summary: 'Normal process — reassurance, chilled teethers, topical gels. Fever/diarrhoea need another cause',
    system: 'Oral & Dental',
    category: 'peds',
    tags: [
      { text: 'Primary Tooth Eruption', color: PEDS },
      { text: 'ICD-10: K00.7', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Reassure', body: 'Teething causes drooling, gum discomfort, mild irritability and chewing — NOT high fever, vomiting or diarrhoea (look for another cause). Non-drug measures first (chilled teething ring, gum rubbing). Avoid lidocaine/choline-salicylate gels in infants per safety advice; avoid amber necklaces (strangulation/choking).' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Increased drooling, gum swelling, chewing/biting, mild irritability around 6–24 months.' },
        { label: 'Do not blame teething for', text: 'High fever, diarrhoea, vomiting, rash, or being systemically unwell — assess for infection.' },
      ]},
      { title: 'Topical / Soothing', kind: 'drugs', drugs: [
        { name: 'Gengigel teething gel (Hyaluronic acid)', drugClass: 'Soothing gel — lidocaine-free', dose: 'Apply to gums up to 3 times daily.', note: 'Preferred soothing gel; avoids local anaesthetic risks.' },
        { name: 'Dentinox teething gel', drugClass: 'Topical gum gel', dose: 'Apply to affected gums as directed.', note: 'Check formulation/age suitability; chilled teether and paracetamol (if truly distressed) are mainstays.' },
      ]},
    ],
  },

  // 19. Febrile Seizures (overrides original)
  {
    slug: 'peds-seizure',
    name: 'Febrile Seizures',
    nameEmphasis: 'Seizures',
    summary: 'Usually benign; protect airway, treat prolonged fits with a benzodiazepine, find fever source',
    system: 'Neurology',
    category: 'peds',
    tags: [
      { text: 'Simple vs Complex', color: PEDS },
      { text: 'ICD-10: R56.00', color: MUTED },
      { text: 'Emergency if > 5 min', color: RED },
    ],
    alerts: [
      { kind: 'emergency', title: 'Emergency management', body: 'Most febrile seizures (6 months–5 years) are SIMPLE and self-limiting (< 15 min, generalised, no recurrence in 24 h). Protect airway, recovery position, give oxygen, time the seizure. Treat with a benzodiazepine if > 5 minutes. Antipyretics do NOT prevent recurrence. Always identify the source of fever; consider LP if meningism or < 12 months with uncertainty.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Simple', text: 'Generalised tonic-clonic, < 15 min, single episode in 24 h, age 6 months–5 years, no focal/neuro deficit. No routine investigations.' },
        { label: 'Complex', text: 'Focal features, > 15 min, or recurrent within 24 h → needs further evaluation.' },
        { label: 'Exclude CNS infection', text: 'Look for meningism, bulging fontanelle, drowsiness, petechiae; low threshold for LP if < 12 months or atypical.' },
      ]},
      { title: 'Acute / Emergency', kind: 'drugs', drugs: [
        { name: 'Airway, O2, cooling', drugClass: 'First steps', dose: 'Recovery position, oxygen, antipyretics + cold foments for comfort.', note: 'Do not restrain; protect from injury; time the seizure.' },
        { name: 'Dormicum 5 mg/mL (Midazolam)', drugClass: 'Benzodiazepine — if > 5 min', dose: '~0.2 mg/kg (buccal/IM/IV) — i.e. about 1 mL per ... per local protocol; max per age.', note: 'First-line abortive (buccal midazolam). May repeat once after 5–10 min; if still fitting → status epilepticus pathway.' },
      ]},
    ],
  },

  // ═══════════════ ADULT — OPHTHALMOLOGY / ENT / ORAL (batch) ═══════════════

  // Stye (Hordeolum)
  {
    slug: 'stye',
    name: 'Stye (Hordeolum)',
    nameEmphasis: 'Stye',
    summary: 'Warm compresses + lid hygiene; topical antibiotic if purulent. Do NOT squeeze or pull the lash',
    system: 'Ophthalmology',
    category: 'adult',
    tags: [
      { text: 'Hordeolum', color: GOLD },
      { text: 'ICD-10: H00.0', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Key rule', body: 'Most styes drain and resolve with warm compresses. Do NOT burst/incise the stye or pull out the eyelash — risk of spreading infection. Oral antibiotics only if it spreads to preseptal cellulitis.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Acute, tender, red lump at the lid margin. External (lash follicle / glands of Zeis-Moll) points to skin; internal (meibomian) points to conjunctiva.' },
        { label: 'Differentiate', text: 'Chalazion = painless, away from margin. Preseptal/orbital cellulitis = spreading erythema, fever, painful eye movements → urgent referral.' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Warm compress + lid hygiene', drugClass: 'First-line', dose: 'Warm compress 5–10 min, 3–4×/day; gently clean the lid margin.', note: 'Promotes spontaneous drainage; mainstay of care.' },
        { name: 'Tobrin eye ointment (Tobramycin)', drugClass: 'Topical antibiotic', dose: 'Apply to lid margin BID if purulent/persistent.', note: 'Topical cover for the lid.' },
        { name: 'Hibiotic 1 g (Amoxicillin/Clavulanate)', drugClass: 'Oral antibiotic — only if spreading', dose: '1 g BID.', note: 'Reserve for preseptal cellulitis / significant spread.' },
        { name: 'Brufen 400 mg (Ibuprofen)', drugClass: 'Analgesia', dose: '400 mg every 6–8 h PRN with food.', note: 'For pain/swelling. Do NOT squeeze the stye or remove the lash.' },
      ]},
    ],
  },

  // Chalazion
  {
    slug: 'chalazion',
    name: 'Chalazion',
    nameEmphasis: 'Chalazion',
    summary: 'Painless meibomian cyst away from the lid margin — warm compress/massage; refer if persistent',
    system: 'Ophthalmology',
    category: 'adult',
    tags: [
      { text: 'Meibomian Cyst', color: GOLD },
      { text: 'ICD-10: H00.1', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Painless, not at the margin', body: 'A chalazion is a painLESS granulomatous lump from a blocked meibomian gland, sitting away from the lash line (unlike a tender stye at the margin). Most resolve with conservative care. Recurrent at the same site → exclude sebaceous gland carcinoma (biopsy).' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Firm, painless nodule within the tarsal plate, away from the lid margin; may follow a stye.' },
        { label: 'Red flags', text: 'Recurrent same-site lesion, loss of lashes (madarosis), ulceration → refer for biopsy (sebaceous carcinoma).' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Warm compress + lid massage', drugClass: 'First-line', dose: 'Warm compress 10 min then massage toward the lid margin, 2–4×/day for several weeks.', note: 'Most chalazia resolve conservatively.' },
        { name: 'Refer if persistent', drugClass: 'If > 4–6 weeks', dose: 'Incision & curettage or intralesional steroid injection.', note: 'For cosmetically/visually significant or persistent lesions.' },
      ]},
    ],
  },

  // Otitis Externa
  {
    slug: 'otitis-externa',
    name: 'Otitis Externa',
    nameEmphasis: 'Externa',
    summary: 'Topical antibiotic/steroid drops + aural toilet; antifungals for otomycosis. Exclude necrotising OE',
    system: 'ENT',
    category: 'adult',
    tags: [
      { text: 'Swimmer’s Ear', color: GOLD },
      { text: 'ICD-10: H60.9', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (NICE)', body: 'Topical therapy + aural toilet is first-line; keep the ear dry. Reserve systemic antibiotics for spreading cellulitis or immunocompromise. In diabetics/elderly with severe pain and granulation tissue, suspect malignant (necrotising) otitis externa — an emergency, refer urgently.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Ear pain, itch, discharge; tragal tenderness, canal oedema and debris on otoscopy.' },
        { label: 'Identify cause', text: 'Bacterial (Pseudomonas, Staph) vs fungal otomycosis (fluffy white or black spores).' },
        { label: 'Red flags', text: 'Pain out of proportion, granulation in the canal, diabetic/elderly/immunocompromised → necrotising otitis externa — urgent referral.' },
      ]},
      { title: 'Antibiotic + Steroid Drops', kind: 'drugs', drugs: [
        { name: 'Dropiflox / Ciprocort ear drops', drugClass: 'Ciprofloxacin + corticosteroid', dose: 'Per product, usually BID × 7 days.', note: 'First-line topical for bacterial otitis externa.' },
        { name: 'Pepo-Otic ear drops', drugClass: 'Antibiotic + steroid', dose: 'Per product.', note: 'Alternative antibiotic-steroid combination.' },
      ]},
      { title: 'Topical Antifungal (otomycosis)', kind: 'drugs', drugs: [
        { name: 'Candistan ear drops (Clotrimazole)', drugClass: 'Topical antifungal', dose: 'Apply per product after aural toilet.', note: 'For fungal otitis externa; ensure canal cleared of debris.' },
        { name: 'Locastan', drugClass: 'Topical antifungal', dose: 'Per product.', note: 'Alternative antifungal preparation.' },
      ]},
      { title: 'Antifungal + Antibiotic + Steroid', kind: 'drugs', drugs: [
        { name: 'Otal ear drops', drugClass: 'Combination (antifungal + antibiotic + steroid)', dose: 'Per product.', note: 'For mixed/uncertain infection.' },
        { name: 'Viotic ear drops', drugClass: 'Combination drops', dose: 'Per product.', note: 'Alternative broad combination.' },
      ]},
      { title: 'Severe Otitis Externa', kind: 'drugs', drugs: [
        { name: 'Aural toilet + ear wick/packing', drugClass: 'Procedure', dose: 'Microsuction/cleaning; insert a wick if the canal is occluded.', note: 'Allows drops to reach the canal.' },
        { name: 'Ribbon gauze + Glycerine–Ichthammol (Ichthyol) 10%', drugClass: 'Medicated wick', dose: 'Ribbon gauze soaked in glycerine-ichthammol 10% (drops/ointment) as a wick.', note: 'Anti-inflammatory, hygroscopic dressing for the swollen canal.' },
        { name: 'Ciprofloxacin 500 mg tab', drugClass: 'Systemic antibiotic — spreading infection', dose: '500 mg every 12 h.', note: 'Add when infection spreads beyond the canal or for at-risk patients.' },
      ]},
    ],
  },

  // Sore Throat
  {
    slug: 'sore-throat',
    name: 'Sore Throat',
    nameEmphasis: 'Throat',
    summary: 'Mostly viral — lozenges + analgesia. Antibiotics only if bacterial (Centor/FeverPAIN)',
    system: 'ENT',
    category: 'adult',
    tags: [
      { text: 'Acute Pharyngitis', color: GOLD },
      { text: 'ICD-10: J02.9', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (NICE NG84)', body: 'Most sore throats are viral and self-limiting. Use FeverPAIN or Centor to decide on antibiotics. Symptomatic relief (lozenges, analgesia) for all. Red flags: unilateral severe pain, trismus, drooling/stridor → suspect quinsy/epiglottitis, refer urgently.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Score', text: 'FeverPAIN / Centor (exudate, tender nodes, fever, no cough) estimate bacterial (GABHS) likelihood.' },
        { label: 'Viral clues', text: 'Cough, coryza, hoarseness, conjunctivitis → avoid antibiotics.' },
        { label: 'Red flags', text: 'Unilateral severe pain, trismus, muffled voice, drooling/stridor → quinsy/epiglottitis, urgent referral.' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Lary Pro lozenges', drugClass: 'Topical anti-inflammatory / anaesthetic', dose: 'Dissolve in mouth as directed.', note: 'Symptomatic relief; combine with analgesia and fluids.' },
        { name: 'Analgesia (Paracetamol / Ibuprofen)', drugClass: 'Symptomatic', dose: 'Regular paracetamol ± ibuprofen.', note: 'Mainstay for viral sore throat.' },
        { name: 'Hibiotic 1 g (Amoxicillin/Clavulanate)', drugClass: 'Antibiotic — if bacterial', dose: '1 g BID.', note: 'Only when bacterial likely (high score). Avoid aminopenicillins if EBV suspected.' },
        { name: 'Azithromycin 500 mg', drugClass: 'Macrolide — penicillin allergy', dose: '500 mg OD × 3 days.', note: 'Alternative in true penicillin allergy.' },
      ]},
    ],
  },

  // Tinnitus
  {
    slug: 'tinnitus',
    name: 'Tinnitus',
    nameEmphasis: 'Tinnitus',
    summary: 'Treat the cause; sound therapy/CBT for distress. Unilateral/pulsatile = red flag for referral',
    system: 'ENT',
    category: 'adult',
    tags: [
      { text: 'Subjective Tinnitus', color: GOLD },
      { text: 'ICD-10: H93.1', color: MUTED },
      { text: 'Refer if unilateral/pulsatile', color: RED },
    ],
    alerts: [
      { kind: 'emergency', title: 'Red flags (urgent ENT referral)', body: 'Most tinnitus is benign and bilateral. RED FLAGS: UNILATERAL tinnitus, PULSATILE tinnitus, associated sudden/asymmetric hearing loss, vertigo or neurological signs — investigate for acoustic neuroma (MRI) or a vascular cause.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Characterise', text: 'Unilateral vs bilateral; pulsatile vs non-pulsatile; with/without hearing loss; noise exposure or ototoxic drugs (aminoglycosides, loop diuretics, high-dose aspirin, cisplatin).' },
        { label: 'Examine', text: 'Otoscopy (wax, effusion), Weber/Rinne, blood pressure; audiometry. Unilateral/asymmetric → MRI internal acoustic meatus.' },
        { label: 'Red flags', text: 'Unilateral, pulsatile, sudden hearing loss, focal neurology → refer urgently.' },
      ]},
      { title: 'Management', kind: 'drugs', drugs: [
        { name: 'Treat the underlying cause', drugClass: 'First step', dose: 'Remove ear wax, stop/review ototoxic drugs, manage hearing loss (hearing aids) and ear disease.', note: 'No drug reliably cures idiopathic subjective tinnitus.' },
        { name: 'Sound therapy + CBT', drugClass: 'For distress/habituation', dose: 'Sound enrichment/maskers; cognitive behavioural therapy.', note: 'Best evidence for reducing tinnitus-related distress.' },
      ]},
    ],
  },

  // Gingivitis
  {
    slug: 'gingivitis',
    name: 'Gingivitis',
    nameEmphasis: 'Gingivitis',
    summary: 'Reversible plaque-induced gum inflammation — oral hygiene + scaling; antiseptic mouthwash adjunct',
    system: 'Oral',
    category: 'adult',
    tags: [
      { text: 'Plaque-induced', color: GOLD },
      { text: 'ICD-10: K05.1', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Reversible with hygiene', body: 'Plaque-induced gingivitis is reversible with effective oral hygiene and professional scaling. Antiseptic mouthwashes are short-course adjuncts (chlorhexidine stains teeth with prolonged use). Attachment loss/pocketing means periodontitis — refer to a dentist.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Red, swollen gums that bleed on brushing; no loss of attachment (distinguishes from periodontitis).' },
        { label: 'Risk factors', text: 'Poor hygiene, smoking, diabetes, pregnancy, medications. Assess for periodontitis (pocketing, mobility, recession).' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Oral hygiene + professional scaling', drugClass: 'First-line — cornerstone', dose: 'Twice-daily brushing + interdental cleaning; dental scaling/polish.', note: 'Mechanical plaque control is the definitive treatment.' },
        { name: 'Orovex 120 mL / Tantum Verde / Hexitol mouthwash', drugClass: 'Antiseptic / anti-inflammatory mouthwash', dose: 'Rinse BID (short courses).', note: 'Orovex/Hexitol (antiseptic, chlorhexidine — may stain); Tantum Verde (benzydamine, anti-inflammatory).' },
        { name: 'Oracure gel', drugClass: 'Topical gum gel', dose: 'Apply to inflamed gums as directed.', note: 'Soothes localised gingival inflammation.' },
        { name: 'Vitacid C 500 mg sachets', drugClass: 'Vitamin C — adjunct', dose: '1 sachet once daily.', note: 'Supports gingival health; correct any deficiency.' },
      ]},
    ],
  },

  // ── EDIT: Allergic Rhinitis (overrides original) ──
  {
    slug: 'allergic-rhinitis',
    name: 'Allergic Rhinitis',
    nameEmphasis: 'Rhinitis',
    summary: 'Intranasal steroids most effective; add antihistamine ± steroid-antihistamine spray and saline',
    system: 'Respiratory',
    category: 'adult',
    tags: [
      { text: 'Seasonal / Perennial', color: GOLD },
      { text: 'ICD-10: J30.9', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Classic triad', body: 'Sneezing, clear rhinorrhoea, nasal itch. Allergic shiners (dark circles). Nasal polyps common. Intranasal corticosteroids are the most effective single therapy — use regularly, not PRN.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical + History', text: 'Trigger identification (pollen, dust, animals). Skin-prick testing or specific IgE if refractory or for immunotherapy planning.' },
      ]},
      { title: 'Intranasal Corticosteroids (first-line)', kind: 'drugs', drugs: [
        { name: 'Ticanase / Nasonex nasal spray', drugClass: 'Intranasal corticosteroid (triamcinolone / mometasone)', dose: '2 sprays/nostril once daily.', note: 'Most effective therapy. Use consistently; benefit builds over days.' },
        { name: 'Fluticasone / Mometasone', drugClass: 'Intranasal corticosteroid', dose: '2 sprays/nostril OD.', note: 'Correct technique (aim away from septum) improves efficacy.' },
      ]},
      { title: 'Steroid + Antihistamine Spray', kind: 'drugs', drugs: [
        { name: 'Ticanase Plus / Azelast Plus nasal spray', drugClass: 'Azelastine + Fluticasone (combination)', dose: '1 spray/nostril BID.', note: 'For moderate–severe or inadequately controlled symptoms — faster onset than steroid alone.' },
      ]},
      { title: 'Oral Antihistamine & Adjuncts', kind: 'drugs', drugs: [
        { name: 'Telfast 120 mg (Fexofenadine)', drugClass: 'Non-sedating oral antihistamine', dose: '120 mg once daily.', note: 'For sneezing/itch/rhinorrhoea; non-sedating.' },
        { name: 'Cetirizine 10 mg', drugClass: 'Oral antihistamine', dose: '10 mg OD.', note: 'Alternative for mild intermittent symptoms.' },
        { name: 'Physiomer Hypertonic', drugClass: 'Hypertonic saline nasal rinse', dose: 'Per nostril as needed.', note: 'Decongests and clears allergens/mucus; useful adjunct.' },
        { name: 'Brufen 400 mg (Ibuprofen)', drugClass: 'Analgesia — adjunct', dose: '400 mg PRN with food.', note: 'For associated headache/sinus discomfort.' },
      ]},
    ],
  },

  // ── EDIT: Vertigo (BPPV) (overrides original) ──
  {
    slug: 'vertigo',
    name: 'Vertigo (BPPV)',
    nameEmphasis: '(BPPV)',
    summary: 'Differentiate central vs peripheral; Epley for BPPV; betahistine/cinnarizine for symptoms',
    system: 'Neurology — Headache',
    category: 'adult',
    tags: [
      { text: 'Benign Paroxysmal Positional', color: GOLD },
      { text: 'ICD-10: H81.1', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Classic', body: 'Brief (< 1 min) vertigo triggered by head-position changes, no hearing loss. Diagnose with Dix-Hallpike, treat with Epley. Always separate peripheral from central (stroke) causes before attributing to BPPV.' },
    ],
    sections: [
      { title: 'Differential — Dizziness & Vertigo', kind: 'diagnostic', diagItems: [
        { label: 'Is it true vertigo?', text: 'Vertigo (spinning/movement illusion) vs presyncope (cardiovascular/orthostatic) vs disequilibrium (gait/balance) vs psychogenic dizziness — the cause differs.' },
        { label: 'Peripheral causes', text: 'BPPV (positional, seconds–<1 min), Ménière (vertigo + fluctuating hearing loss + tinnitus + aural fullness), vestibular neuritis (acute, prolonged, post-viral, no hearing loss), labyrinthitis (+ hearing loss).' },
        { label: 'Central causes (red flags)', text: 'Brainstem/cerebellar stroke, vestibular migraine, MS — direction-changing nystagmus, normal head-impulse test, other neuro signs (HINTS). New severe headache, diplopia, dysarthria, ataxia → urgent imaging/referral.' },
        { label: 'Dix-Hallpike', text: 'Latent, fatigable, torsional nystagmus confirms posterior-canal BPPV.' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Epley Manoeuvre', drugClass: 'First-line cure (BPPV)', dose: 'Canalith repositioning; repeat 2–3× per session.', note: 'Cure rate > 80%; preferred over drugs for BPPV.' },
        { name: 'Betahistine — Betaserc / Verserc / Microserc 16 mg', drugClass: 'Anti-vertigo (esp. Ménière)', dose: '16 mg three times daily.', note: 'Reduces frequency/severity of vertigo, particularly in Ménière disease.' },
        { name: 'Cinnarizine — Stugeron 25 mg', drugClass: 'Vestibular sedative', dose: '25 mg three times daily.', note: 'Short-term symptomatic relief; avoid prolonged use (delays vestibular compensation).' },
        { name: 'Prochlorperazine', drugClass: 'Symptomatic (≤ 3 days)', dose: '5 mg TDS.', note: 'Acute nausea/vertigo only; do not use long-term.' },
      ]},
    ],
  },

  // ── EDIT: Aphthous Ulcer (overrides original) ──
  {
    slug: 'aphthous',
    name: 'Aphthous Ulcer',
    nameEmphasis: 'Ulcer',
    summary: 'Topical analgesic gels/sprays + topical steroid; antiseptic rinse. Investigate if recurrent/severe',
    system: 'Oral',
    category: 'adult',
    image: '/images/diseases/aphthous.jpg',
    tags: [
      { text: 'Canker sores', color: GOLD },
      { text: 'ICD-10: K12.0', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Benign but painful', body: 'Round/oval yellow-white ulcer with an erythematous halo. Rule out Behçet’s, IBD, coeliac and B12/folate/iron deficiency if recurrent or severe.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Labs if recurrent', text: 'FBC, ferritin, B12, folate, coeliac serology, CRP.' },
        { label: 'Refer', text: 'Any ulcer persisting > 3 weeks → exclude malignancy (urgent referral).' },
      ]},
      { title: 'Topical Soothing / Analgesia', kind: 'drugs', drugs: [
        { name: 'Oracure gel', drugClass: 'Topical analgesic / protective gel', dose: 'Apply to the ulcer 2–3×/day.', note: 'Eases pain and protects the ulcer base.' },
        { name: 'BBC spray', drugClass: 'Topical oral anaesthetic spray', dose: 'Spray to the affected area before meals/PRN.', note: 'Quick numbing to maintain oral intake.' },
        { name: 'Aftamed oral gel / mouthwash', drugClass: 'Hyaluronic acid — barrier/healing', dose: 'Apply gel or rinse as directed.', note: 'Forms a protective film and supports mucosal healing.' },
      ]},
      { title: 'Topical Steroid & Antiseptic', kind: 'drugs', drugs: [
        { name: 'Topical Corticosteroids', drugClass: 'Reduce pain/duration', dose: 'Triamcinolone dental paste 0.1% or hydrocortisone pellets 2.5 mg — apply QID at onset.', note: 'Most effective at first sign of an ulcer.' },
        { name: 'Chlorhexidine Gluconate', drugClass: 'Prevent secondary infection', dose: '0.2% mouthwash BID.', note: 'May stain teeth with prolonged use.' },
      ]},
    ],
  },

  // ═══════════════ ADULT — OBSTETRICS & GYNAECOLOGY ═══════════════

  // Candidal Vaginitis
  {
    slug: 'candidal-vaginitis',
    name: 'Candidal Vaginitis',
    nameEmphasis: 'Vaginitis',
    summary: 'Vulvovaginal candidiasis — single-dose fluconazole or topical azole; treat only if symptomatic',
    system: 'Obstetrics & Gynaecology',
    category: 'adult',
    tags: [
      { text: 'Vulvovaginal Candidiasis', color: GOLD },
      { text: 'ICD-10: B37.3', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CDC STI)', body: 'Diagnose clinically: thick white discharge, itch, NORMAL pH (< 4.5), pseudohyphae on KOH microscopy. Treat only if symptomatic. Uncomplicated → single-dose oral OR a topical azole. Recurrent (≥ 4/yr) needs an induction + maintenance regimen and a glucose check.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Thick, white "cottage-cheese" discharge, vulval itch/soreness, dyspareunia, vulvar erythema/fissuring.' },
        { label: 'Tests', text: 'Vaginal pH NORMAL (< 4.5); KOH wet mount shows budding yeast/pseudohyphae. (pH > 4.5 → think BV/trichomonas.)' },
      ]},
      { title: 'Oral Antifungal', kind: 'drugs', drugs: [
        { name: 'Diflucan / Treflucan / Fungican 150 mg (Fluconazole)', drugClass: 'Oral azole — single dose', dose: '150 mg PO once.', note: 'Do NOT repeat for uncomplicated infection. Avoid in pregnancy (use topical instead).' },
      ]},
      { title: 'Topical / Local', kind: 'drugs', drugs: [
        { name: 'Monicure 400 mg vaginal pessary (Miconazole)', drugClass: 'Topical azole pessary', dose: '400 mg at bedtime for 3 nights.', note: 'Preferred in pregnancy; topical course alternative to oral.' },
        { name: 'Amrizole N vaginal suppository', drugClass: 'Metronidazole + Nystatin', dose: 'One supp daily for 10 days.', note: 'For mixed candidal/anaerobic infection.' },
        { name: 'Gyno-Daktarin cream (Miconazole)', drugClass: 'Vaginal antifungal cream', dose: 'Once daily for 7 days (intravaginal ± vulval).', note: 'Soothes vulval symptoms; weakens latex condoms/diaphragms.' },
      ]},
      { title: 'Vaginal Douching', kind: 'drugs', drugs: [
        { name: 'Bidalkine sachets', drugClass: 'Vaginal wash/douche', dose: 'Twice daily as directed.', note: 'Adjunct hygiene; routine douching is generally discouraged as it disrupts normal flora.' },
      ]},
    ],
  },

  // Bacterial Vaginosis
  {
    slug: 'bacterial-vaginosis',
    name: 'Bacterial Vaginosis',
    nameEmphasis: 'Vaginosis',
    summary: 'Anaerobic overgrowth — thin grey discharge, fishy odour, pH > 4.5. Metronidazole first-line',
    system: 'Obstetrics & Gynaecology',
    category: 'adult',
    tags: [
      { text: 'Anaerobic Overgrowth', color: GOLD },
      { text: 'ICD-10: N76.0', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CDC / Amsel)', body: 'Diagnose with Amsel criteria (≥ 3 of 4): thin grey homogeneous discharge, pH > 4.5, positive whiff (amine) test, clue cells on microscopy. Treat symptomatic women (and before some gynae procedures). Avoid alcohol with metronidazole (disulfiram reaction).' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Amsel criteria', text: 'Thin grey discharge, pH > 4.5, positive whiff test, clue cells on wet mount (≥ 3 of 4).' },
        { label: 'Note', text: 'Not classically an STI; not itchy/inflamed (vs candida/trichomonas).' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Flagyl 500 mg (Metronidazole)', drugClass: 'First-line oral antibiotic', dose: '500 mg every 12 h for 7 days.', note: 'No alcohol during and 48 h after. Topical metronidazole/clindamycin gel are alternatives.' },
        { name: 'Amrizole vaginal suppository (Metronidazole)', drugClass: 'Topical antibiotic', dose: 'One supp once daily for 7 days.', note: 'Intravaginal option.' },
        { name: 'Vaginal douching', drugClass: 'Adjunct', dose: 'As directed.', note: 'Generally discouraged — disrupts protective lactobacilli.' },
      ]},
    ],
  },

  // Trichomoniasis
  {
    slug: 'trichomonas',
    name: 'Trichomoniasis',
    nameEmphasis: 'Trichomoniasis',
    summary: 'STI — frothy green discharge, strawberry cervix. Metronidazole; TREAT THE PARTNER too',
    system: 'Obstetrics & Gynaecology',
    category: 'adult',
    tags: [
      { text: 'Trichomonas vaginalis (STI)', color: GOLD },
      { text: 'ICD-10: A59.0', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CDC STI)', body: 'A sexually transmitted infection: frothy yellow-green discharge, vulvovaginitis, strawberry cervix, pH > 4.5, motile trichomonads on wet mount (NAAT most sensitive). Treat the patient AND the partner(s); abstain until both treated and symptom-free. Screen for other STIs.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Frothy yellow-green malodorous discharge, itch/soreness, dysuria; "strawberry cervix" (punctate haemorrhages).' },
        { label: 'Tests', text: 'Wet mount: motile flagellated protozoa; pH > 4.5. NAAT is most sensitive.' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Flagyl 500 mg (Metronidazole)', drugClass: 'First-line — patient AND partner', dose: '500 mg twice daily for 7 days (treat the husband/partner with the same course).', note: 'Avoid alcohol during and 48 h after. Abstain until both treated.' },
        { name: 'Amrizole (Metronidazole)', drugClass: 'Alternative metronidazole preparation', dose: 'Per course.', note: 'Same nitroimidazole class.' },
        { name: 'Vaginal douching', drugClass: 'Adjunct', dose: 'As directed.', note: 'Adjunct only; systemic metronidazole is essential (topical alone is inadequate for trichomonas).' },
      ]},
    ],
  },

  // Dysmenorrhea
  {
    slug: 'dysmenorrhea',
    name: 'Dysmenorrhea',
    nameEmphasis: 'Dysmenorrhea',
    summary: 'NSAIDs first-line (mefenamic acid) ± antispasmodic; exclude secondary causes',
    system: 'Obstetrics & Gynaecology',
    category: 'adult',
    tags: [
      { text: 'Primary vs Secondary', color: GOLD },
      { text: 'ICD-10: N94.6', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Primary vs secondary', body: 'Primary dysmenorrhea (no pathology, prostaglandin-mediated) starts soon after menarche. NSAIDs are first-line ± hormonal contraception. Suspect SECONDARY causes (endometriosis, adenomyosis, fibroids, PID) if late onset, worsening, deep dyspareunia, or menorrhagia → examine and image.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Cramping lower abdominal/pelvic pain with menses, often with nausea, headache, back pain.' },
        { label: 'Flag secondary', text: 'Late onset, progressive pain, dyspareunia, abnormal bleeding, abnormal exam → pelvic US ± referral (endometriosis/fibroids).' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Ponstan Forte 500 mg (Mefenamic acid)', drugClass: 'NSAID — first-line', dose: '500 mg three times daily, starting at onset of pain/menses.', note: 'Inhibits prostaglandins; take with food. Most effective started early.' },
        { name: 'Viscerlagine (Tiemonium)', drugClass: 'Antispasmodic — adjunct', dose: 'As directed.', note: 'Eases smooth-muscle cramping. Consider hormonal contraception if NSAIDs insufficient; heat helps.' },
      ]},
    ],
  },

  // Premenstrual Syndrome
  {
    slug: 'pms',
    name: 'Premenstrual Syndrome',
    nameEmphasis: 'Premenstrual',
    summary: 'Luteal-phase cyclical symptoms — lifestyle first; symptomatic NSAIDs, agnus-castus; SSRI for PMDD',
    system: 'Obstetrics & Gynaecology',
    category: 'adult',
    tags: [
      { text: 'PMS / PMDD', color: GOLD },
      { text: 'ICD-10: N94.3', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Cyclical, luteal-phase', body: 'Physical and mood symptoms in the luteal phase that resolve with menstruation. Confirm with a prospective symptom diary over ≥ 2 cycles. Lifestyle measures first-line; severe/PMDD → SSRI (continuous or luteal-phase) ± combined hormonal contraception.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Symptom diary', text: 'Prospective diary over ≥ 2 cycles confirms luteal-phase timing and symptom-free follicular phase.' },
        { label: 'Severe (PMDD)', text: 'Marked mood symptoms with functional impairment → consider SSRI ± combined oral contraceptive.' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Ponstan Forte 500 mg (Mefenamic acid)', drugClass: 'NSAID — pain/cramps', dose: '500 mg TID during symptomatic days.', note: 'For pain, headache and cramps.' },
        { name: 'Voltaren Emulgel (Diclofenac topical)', drugClass: 'Topical NSAID — breast pain', dose: 'Apply to the breast for cyclical mastalgia.', note: 'Eases cyclical breast tenderness.' },
        { name: 'Agnucaston (Vitex agnus-castus)', drugClass: 'Herbal — cyclical symptoms', dose: 'One tablet once daily for 3 months.', note: 'Evidence for breast tenderness/PMS symptoms; give a 3-month trial. Avoid in pregnancy.' },
      ]},
    ],
  },

  // Mastitis
  {
    slug: 'mastitis',
    name: 'Mastitis',
    nameEmphasis: 'Mastitis',
    summary: 'Usually lactational (Staph) — continue milk removal; antibiotics if systemic/not improving',
    system: 'Obstetrics & Gynaecology',
    category: 'adult',
    tags: [
      { text: 'Lactational Mastitis', color: GOLD },
      { text: 'ICD-10: O91 / N61', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Keep the milk moving', body: 'Lactational mastitis (usually Staph aureus) — effective milk removal + continued breastfeeding is the cornerstone. Add antibiotics if systemically unwell, a nipple fissure is infected, or no improvement in 12–24 h. Exclude an abscess (fluctuant mass → ultrasound + drainage). Non-lactational/recurrent or non-resolving → exclude inflammatory breast cancer.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Painful, red, warm, wedge-shaped area of the breast with fever/flu-like symptoms in a breastfeeding woman.' },
        { label: 'Exclude', text: 'Abscess (fluctuance → US-guided aspiration/drainage). If not resolving or non-lactational → consider inflammatory breast cancer (refer).' },
      ]},
      { title: 'Treatment', kind: 'drugs', drugs: [
        { name: 'Effective milk removal + analgesia', drugClass: 'Cornerstone', dose: 'Continue breastfeeding/expressing; ibuprofen/paracetamol; warm compress before feeds.', note: 'Do not stop feeding — milk stasis worsens mastitis.' },
        { name: 'Hibiotic 1 g (Amoxicillin/Clavulanate)', drugClass: 'Antibiotic — if indicated', dose: '1 g BID for 10–14 days.', note: 'Cover Staph aureus (flucloxacillin is the classic first-line; co-amoxiclav acceptable). Use if systemic/not improving.' },
        { name: 'Alphintern tab', drugClass: 'Trypsin + Chymotrypsin — anti-oedema enzyme', dose: 'One tab three times daily before meals.', note: 'Adjunct to reduce inflammation/oedema.' },
      ]},
    ],
  },

  // ═══════════════ DERMATOLOGY — EDITS & ADDITIONS ═══════════════
  // Edits reuse existing slugs (eczema, pityriasis, tinea-vers, tinea-body,
  // onychomycosis) and therefore OVERRIDE the HTML-parsed versions.

  // EDIT — Eczema / Dermatitis
  {
    slug: 'eczema',
    name: 'Eczema / Dermatitis',
    nameEmphasis: 'Eczema',
    summary: 'Emollients are the cornerstone; topical steroid for flares; treat secondary infection; antihistamine for itch',
    system: 'Dermatology — Viral / Inflammatory',
    category: 'adult',
    tags: [
      { text: 'Eczema / Dermatitis', color: GOLD },
      { text: 'ICD-10: L30.9', color: MUTED },
      { text: 'Emollient-first', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (NICE CKS / AAD)', body: 'Liberal emollients are the cornerstone — apply generously and frequently, even when the skin looks clear, and use as a soap substitute. Treat flares with a topical corticosteroid of potency matched to site/severity (step up, then step down). Identify and avoid triggers (soaps, heat, allergens). Treat secondary bacterial infection (Staph aureus). Monomorphic punched-out vesicles + systemic upset = eczema herpeticum → urgent aciclovir/referral.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Itchy, ill-defined erythematous dry/scaly patches; flexural distribution in atopic eczema; lichenification with chronic scratching.' },
        { label: 'Secondary infection', text: 'Weeping, honey-coloured crusting, pustules or rapid worsening → bacterial (Staph/Strep) infection. Eczema herpeticum if monomorphic vesicles + unwell.' },
        { label: 'Triggers', text: 'Soaps/detergents, heat and sweat, stress, allergens, low humidity, infection.' },
      ]},
      { title: 'Emollients (First-line / Cornerstone)', kind: 'drugs', drugs: [
        { name: 'Starline Emollient cream', drugClass: 'Emollient / moisturiser', dose: 'Apply liberally several times daily and after bathing.', note: 'Use even when skin is clear; also as a soap substitute. The single most important treatment.' },
        { name: 'Bioderma Atoderm cream', drugClass: 'Emollient — very dry / atopic skin', dose: 'Apply twice daily and as needed.', note: 'Restores the skin barrier; fragrance-free.' },
        { name: 'CeraVe Moisturizing Cream / La Roche-Posay Lipikar', drugClass: 'Ceramide barrier emollient', dose: 'Apply twice daily.', note: 'Maintenance moisturisers for barrier repair.' },
        { name: 'Lipikar Baume AP+ (anti-scratching balm)', drugClass: 'Emollient balm', dose: 'Apply to itchy areas.', note: 'Soothes itch; suitable for children.' },
        { name: 'Bepanthen cream', drugClass: 'Dexpanthenol', dose: 'Apply to delicate areas.', note: 'Can be used on the face.' },
      ]},
      { title: 'Topical Corticosteroid (Flares)', kind: 'drugs', drugs: [
        { name: 'Perderm 0.05% cream', drugClass: 'Topical corticosteroid', dose: 'Thin layer once–twice daily to active areas for ~1–2 weeks, then step down.', note: 'Match potency to site/severity. Avoid potent steroids on the face/flexures long term.' },
        { name: 'Topisonide 0.05% cream', drugClass: 'Topical corticosteroid', dose: 'Once–twice daily to flares.', note: 'Alternative; use the lowest effective potency and taper as it settles.' },
      ]},
      { title: 'Topical Soothing / Barrier Adjuncts', kind: 'drugs', drugs: [
        { name: 'Panthenol cream / Mondo cream', drugClass: 'Soothing / barrier', dose: 'Apply to dry, itchy skin.', note: 'Adjuncts between steroid courses.' },
        { name: 'Carbamide (urea) cream', drugClass: 'Keratolytic-hydrating', dose: 'Apply BID to thickened/lichenified areas.', note: 'Urea hydrates and softens chronically thickened skin.' },
      ]},
      { title: 'If Secondary Bacterial Infection', kind: 'drugs', drugs: [
        { name: 'Fucicort cream', drugClass: 'Fusidic acid + betamethasone', dose: 'Apply twice daily for up to ~1–2 weeks.', note: 'For localised infected/inflamed eczema (Staph). Short courses limit fusidic-acid resistance.' },
        { name: 'Fusi-zon cream / Pandermal cream', drugClass: 'Fusidic acid (± steroid) topical', dose: 'Apply twice daily.', note: 'Alternatives for localised infected eczema. Widespread infection → oral flucloxacillin.' },
      ]},
      { title: 'Oral Antihistamine (Itch)', kind: 'drugs', drugs: [
        { name: 'Zyrtec 10 mg / Claritin / Telfast 120–180 mg / Aerius 5 mg / Levcet 5 mg', drugClass: 'Non-sedating antihistamine (cetirizine / loratadine / fexofenadine / desloratadine / levocetirizine)', dose: 'One tablet once daily.', note: 'Adjunct for itch only — antihistamines do not treat the eczema itself. A sedating agent at night may aid sleep during flares.' },
        { name: 'Fenistil oral drops (dimetindene)', drugClass: 'Antihistamine — young children', dose: 'Per weight/age.', note: 'Option for itch in children under 2 years.' },
      ]},
    ],
  },

  // 1. Napkin (Diaper) Dermatitis
  {
    slug: 'napkin-rash',
    name: 'Napkin (Diaper) Dermatitis',
    nameEmphasis: 'Napkin',
    summary: 'Mostly irritant — barrier creams + frequent changes; add antifungal if candidal (folds + satellites)',
    system: 'Dermatology — Inflammatory & Other',
    category: 'adult',
    tags: [
      { text: 'Napkin / Diaper Dermatitis', color: GOLD },
      { text: 'Irritant ± Candida', color: MUTED },
      { text: 'ICD-10: L22', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS)', body: 'Most napkin rash is irritant contact dermatitis (urine/faeces + friction) that SPARES the skin folds. Mainstay: frequent changes, gentle cleansing, air exposure and a thick barrier cream. Beefy-red rash INVOLVING the folds with satellite pustules suggests Candida → add a topical antifungal. Use only mild (hydrocortisone) steroid briefly if very inflamed; avoid potent steroids under occlusion.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Irritant (commonest)', text: 'Erythema on the convex surfaces in contact with the nappy, SPARING the skin folds.' },
        { label: 'Candidal', text: 'Beefy-red erythema INVOLVING the folds with satellite papules/pustules; consider if not settling in 3 days.' },
      ]},
      { title: 'Barrier / Soothing (First-line)', kind: 'drugs', drugs: [
        { name: 'Zinc oxide cream / Desitin nappy cream / Sudocrem', drugClass: 'Barrier / soothing paste', dose: 'Apply a thick layer at every change.', note: 'Protects skin from urine/faeces. Frequent changes, gentle cleansing and air-drying are key.' },
      ]},
      { title: 'If Candidal (folds + satellites)', kind: 'drugs', drugs: [
        { name: 'Dermatin-cort cream', drugClass: 'Clotrimazole + hydrocortisone', dose: 'Apply twice daily, short term.', note: 'Antifungal + mild steroid for an inflamed candidal rash.' },
        { name: 'Miconaz-H gel', drugClass: 'Miconazole + hydrocortisone', dose: 'Apply twice daily.', note: 'Alternative; stop the steroid once settled and continue the antifungal until clear.' },
      ]},
    ],
  },

  // 3. EDIT — Pityriasis Alba
  {
    slug: 'pityriasis',
    name: 'Pityriasis Alba',
    nameEmphasis: 'Alba',
    summary: 'Benign atopic variant — emollients + sun protection; mild steroid or calcineurin inhibitor for inflammation',
    system: 'Dermatology — Fungal',
    category: 'adult',
    tags: [
      { text: 'Pityriasis Alba', color: GOLD },
      { text: 'ICD-10: L30.5', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Reassurance', body: 'A benign variant of atopic dermatitis — hypopigmented, fine-scaly patches on the face/upper arms, more obvious after sun exposure (tanning of surrounding skin). Self-limiting over months to years. Emollients + sun protection are the mainstays; a mild steroid or a topical calcineurin inhibitor settles inflammation. Repigmentation is gradual — reassure.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Ill-defined hypopigmented, slightly scaly patches on the cheeks/arms in children/young adults.' },
        { label: 'Differentiate', text: 'Tinea (KOH positive, scaly active edge) and vitiligo (sharply demarcated, fully DEpigmented, Wood lamp bright). Pityriasis alba is only HYPOpigmented with fine scale.' },
      ]},
      { title: 'General Measures + Vitamins', kind: 'drugs', drugs: [
        { name: 'Emollients + broad-spectrum sunscreen', drugClass: 'Cornerstone', dose: 'Emollient daily; SPF 30+ to reduce contrast.', note: 'Sun protection lessens the colour contrast while the patch repigments.' },
        { name: 'Vitamount syrup / Hi-Vit caps / A-Viton caps', drugClass: 'Vitamin supplement', dose: 'Once daily.', note: 'Nutritional adjunct (most useful if dietary deficiency).' },
      ]},
      { title: 'Topical Anti-inflammatory', kind: 'drugs', drugs: [
        { name: 'Perderm or Topisonide cream', drugClass: 'Low/mild-potency topical steroid', dose: 'Thin layer once daily in short courses.', note: 'Reduces inflammation/scaling. Avoid prolonged potent steroid on the face.' },
      ]},
      { title: 'Steroid-sparing Alternative', kind: 'drugs', drugs: [
        { name: 'Elidel cream (pimecrolimus) / Tacrolimus ointment', drugClass: 'Topical calcineurin inhibitor', dose: 'Apply twice daily.', note: 'Preferred for facial/long-term use — no skin-atrophy risk. Transient stinging is common.' },
      ]},
    ],
  },

  // 4. Herpes Labialis
  {
    slug: 'herpes-labialis',
    name: 'Herpes Labialis',
    nameEmphasis: 'Labialis',
    summary: 'Recurrent HSV-1 cold sore — start antiviral at prodrome; oral aciclovir for frequent/severe attacks',
    system: 'Dermatology — Viral / Inflammatory',
    category: 'adult',
    tags: [
      { text: 'Herpes Labialis (HSV-1)', color: GOLD },
      { text: 'Cold Sore', color: MUTED },
      { text: 'ICD-10: B00.1', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS)', body: 'Recurrent HSV-1. Antivirals work best when started at the EARLIEST prodrome (tingling/burning). Topical antivirals give modest benefit; oral antivirals are more effective for frequent or severe attacks. Lip sunscreen helps prevent UV-triggered recurrences. Extensive disease, eczema herpeticum or immunocompromise → systemic therapy/referral.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Prodromal tingling/burning → grouped vesicles on an erythematous base at the vermilion border → crusting; heals in ~7–10 days. Clinical diagnosis.' },
      ]},
      { title: 'Topical Antiviral', kind: 'drugs', drugs: [
        { name: 'Acyclovir 5% cream / Zovirax cream', drugClass: 'Topical aciclovir', dose: 'Apply 5 times daily for 4–5 days, starting at the prodrome.', note: 'Modest benefit; most useful if started very early.' },
      ]},
      { title: 'Systemic Antiviral (frequent / severe)', kind: 'drugs', drugs: [
        { name: 'Zovirax 400 mg (aciclovir)', drugClass: 'Oral antiviral', dose: '400 mg three times daily for 5–7 days; start at the prodrome.', note: 'More effective than topical for frequent/severe attacks. Valaciclovir is an alternative. Consider suppressive therapy if very frequent.' },
      ]},
    ],
  },

  // 6. EDIT — Tinea Versicolor
  {
    slug: 'tinea-vers',
    name: 'Tinea Versicolor',
    nameEmphasis: 'Versicolor',
    summary: 'Malassezia — topical antifungal/ketoconazole shampoo for limited disease; oral fluconazole/itraconazole if extensive',
    system: 'Dermatology — Fungal',
    category: 'adult',
    tags: [
      { text: 'Pityriasis Versicolor', color: GOLD },
      { text: 'Malassezia', color: MUTED },
      { text: 'ICD-10: B36.0', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS)', body: 'Malassezia overgrowth — hypo/hyperpigmented finely scaly macules on the trunk/shoulders; KOH shows “spaghetti and meatballs”; Wood lamp yellow-green. Topical antifungals are first-line; oral antifungals for extensive/recurrent disease. WARN the patient that the pigment change persists for weeks–months AFTER cure (not failure), and recurrence is common — intermittent prophylaxis helps. NOTE: oral terbinafine does NOT work for pityriasis versicolor.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical / KOH', text: 'Well-demarcated scaly macules that fail to tan; KOH “spaghetti and meatballs”; Wood lamp yellow-green fluorescence.' },
      ]},
      { title: 'Limited Disease (Topical)', kind: 'drugs', drugs: [
        { name: 'Dermatin cream (clotrimazole) / Miconaz (miconazole) / Lamisil cream (terbinafine)', drugClass: 'Topical antifungal', dose: 'Apply once–twice daily for 2–4 weeks.', note: 'First-line for small areas. Add a ketoconazole shampoo as a body wash.' },
      ]},
      { title: 'Extensive Disease (Shampoo + Systemic)', kind: 'drugs', drugs: [
        { name: 'Nizapex / Nizoral shampoo (ketoconazole)', drugClass: 'Antifungal shampoo / body wash', dose: 'Apply to wet skin, leave 5–10 min, then rinse — daily for 1–2 weeks.', note: 'Use over the whole affected area (selenium sulfide is an alternative). Good for prophylaxis monthly.' },
        { name: 'Diflucan 150 mg (fluconazole)', drugClass: 'Oral antifungal', dose: '150 mg weekly for 2–4 weeks.', note: 'For widespread/recurrent disease.' },
        { name: 'Flucoral / Fungican (oral azole)', drugClass: 'Oral antifungal', dose: 'Two capsules, then repeat after 1 week.', note: 'Alternative systemic course for extensive disease. (Terbinafine is NOT effective here.)' },
      ]},
    ],
  },

  // 7. Erythrasma
  {
    slug: 'erythrasma',
    name: 'Erythrasma',
    nameEmphasis: 'Erythrasma',
    summary: 'Corynebacterium of flexures — coral-red Wood lamp; topical fusidic acid, oral macrolide if extensive',
    system: 'Dermatology — Bacterial',
    category: 'adult',
    tags: [
      { text: 'Erythrasma', color: GOLD },
      { text: 'Corynebacterium minutissimum', color: MUTED },
      { text: 'ICD-10: L08.1', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor', body: 'Superficial Corynebacterium infection of the flexures (groin, axillae, toe webs) — well-demarcated red-brown patches with fine scale. CORAL-RED fluorescence under Wood lamp is diagnostic. Topical antibacterial first-line; oral macrolide for extensive/resistant disease. Keep the area dry and treat any coexisting tinea/candida.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Wood lamp', text: 'Coral-red fluorescence (from porphyrins) — distinguishes it from tinea cruris (KOH positive) and candidal intertrigo.' },
      ]},
      { title: 'Topical Antibiotic (First-line)', kind: 'drugs', drugs: [
        { name: 'Fucidin (fusidic acid) cream', drugClass: 'Topical antibiotic', dose: 'Apply twice daily for ~2 weeks.', note: 'Topical clindamycin/erythromycin or an antibacterial wash are alternatives.' },
      ]},
      { title: 'Systemic Antibiotic (extensive / refractory)', kind: 'drugs', drugs: [
        { name: 'Clarithro 500 mg (clarithromycin)', drugClass: 'Macrolide antibiotic', dose: '500 mg (single dose or BID short course).', note: 'For widespread or refractory disease. Erythromycin is the classic alternative.' },
      ]},
    ],
  },

  // 8. EDIT — Tinea Corporis / Cruris (folds in the cruris regimen)
  {
    slug: 'tinea-body',
    name: 'Tinea Corporis / Cruris',
    nameEmphasis: 'Cruris',
    summary: 'Dermatophyte — topical terbinafine for localised; oral terbinafine for extensive/refractory; treat tinea pedis to prevent groin reinfection',
    system: 'Dermatology — Fungal',
    category: 'adult',
    tags: [
      { text: 'Tinea Corporis / Cruris', color: GOLD },
      { text: 'Dermatophyte', color: MUTED },
      { text: 'ICD-10: B35.4 / B35.6', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS / IDSA)', body: 'Dermatophyte infection — annular scaly plaque with central clearing and an active raised border; in the groin (cruris) it characteristically SPARES the scrotum (unlike candida). Confirm with skin scraping/KOH if unsure. Topical antifungal for localised disease, continuing 1–2 weeks AFTER clearance; oral terbinafine for extensive, recurrent or topical-failure disease. Keep skin cool and dry, and TREAT coexisting tinea pedis to prevent groin reinfection. Do NOT use a combined steroid–antifungal cream (causes tinea incognito).' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Annular plaque, central clearing, active scaly edge. Cruris: upper inner thigh, spares the scrotum; often seeded from the feet.' },
        { label: 'Confirm', text: 'Skin scraping for KOH microscopy/culture if diagnosis unclear or before oral therapy.' },
      ]},
      { title: 'Localised Disease (Topical)', kind: 'drugs', drugs: [
        { name: 'Lamisil cream (terbinafine)', drugClass: 'Topical antifungal — first-line', dose: 'Apply once–twice daily for 2–4 weeks, continuing 1–2 weeks after the rash clears.', note: 'Clotrimazole/miconazole are alternatives. Treat a margin of normal-looking skin too.' },
      ]},
      { title: 'Extensive / Refractory (Systemic)', kind: 'drugs', drugs: [
        { name: 'Lamisil 250 mg or Terbin 250 mg (terbinafine)', drugClass: 'Oral antifungal', dose: '250 mg once daily for 1–4 weeks (typically 2–4 weeks).', note: 'For widespread disease or topical failure. Itraconazole/fluconazole are alternatives.' },
      ]},
      { title: 'Prevention', kind: 'drugs', drugs: [
        { name: 'Hygiene measures', drugClass: 'Adjunct', dose: 'Loose cotton clothing; dry the groin/feet thoroughly; do not share towels.', note: 'Treat tinea pedis and tinea of nails as a reservoir to prevent recurrence.' },
      ]},
    ],
  },

  // 9. Tinea Pedis
  {
    slug: 'tinea-pedis',
    name: 'Tinea Pedis',
    nameEmphasis: 'Pedis',
    summary: 'Athlete’s foot — topical antifungal first-line; oral terbinafine for moccasin/refractory or with nail disease',
    system: 'Dermatology — Fungal',
    category: 'adult',
    tags: [
      { text: 'Tinea Pedis (Athlete’s Foot)', color: GOLD },
      { text: 'Dermatophyte', color: MUTED },
      { text: 'ICD-10: B35.3', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS)', body: 'Interdigital scaling, maceration and itch (classically the 4th web space) or a dry “moccasin” plantar scaling pattern. Topical antifungal is first-line; oral terbinafine for moccasin-type, refractory disease, or when nails are also involved. Foot hygiene, drying between the toes and antifungal powder in shoes prevent recurrence — and treating it prevents cellulitis and tinea cruris.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Pattern', text: 'Interdigital maceration/fissuring vs dry hyperkeratotic “moccasin” soles. KOH confirms if needed.' },
      ]},
      { title: 'Topical Antifungal (First-line)', kind: 'drugs', drugs: [
        { name: 'Miconaz powder (miconazole)', drugClass: 'Topical antifungal powder', dose: 'Apply twice daily to feet, web spaces and into shoes/socks.', note: 'Powder keeps the web spaces dry. Terbinafine/clotrimazole creams are also effective over 1–4 weeks.' },
      ]},
      { title: 'Systemic (refractory / moccasin / with nails)', kind: 'drugs', drugs: [
        { name: 'Lamisil 250 mg (terbinafine)', drugClass: 'Oral antifungal', dose: '250 mg once daily for 1–2 weeks (longer for moccasin type).', note: 'For extensive/resistant disease or coexisting onychomycosis.' },
      ]},
      { title: 'Foot Care', kind: 'drugs', drugs: [
        { name: 'Hygiene measures', drugClass: 'Adjunct', dose: 'Dry between toes, breathable footwear, change socks daily, treat shoes.', note: 'Reduces recurrence and reinfection of the groin.' },
      ]},
    ],
  },

  // 10. EDIT — Onychomycosis
  {
    slug: 'onychomycosis',
    name: 'Onychomycosis',
    nameEmphasis: 'Onychomycosis',
    summary: 'CONFIRM before treating — oral terbinafine first-line (6 wks fingers / 12 wks toes); nail lacquer for superficial/early',
    system: 'Dermatology — Fungal',
    category: 'adult',
    tags: [
      { text: 'Onychomycosis', color: GOLD },
      { text: 'Dermatophyte nail', color: MUTED },
      { text: 'ICD-10: B35.1', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (BAD / CKS)', body: 'CONFIRM the diagnosis (nail clipping for microscopy + culture) BEFORE systemic therapy — only ~50% of dystrophic nails are actually fungal. Oral terbinafine is first-line for dermatophyte nail disease; topical nail lacquers for superficial/early disease or when oral therapy is contraindicated. Clearance is slow (the nail must grow out) — counsel on the long duration. Check baseline LFTs for prolonged oral terbinafine.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Distal/lateral subungual yellow discolouration, thickening, subungual debris and onycholysis.' },
        { label: 'Confirm first', text: 'Nail clipping + subungual debris for microscopy and culture BEFORE oral antifungals.' },
      ]},
      { title: 'Topical (superficial / early / oral contraindicated)', kind: 'drugs', drugs: [
        { name: 'Fungibacid nail solution', drugClass: 'Topical antifungal nail solution', dose: 'Apply to affected nails once daily; continue for months (about a month minimum, longer until grown out).', note: 'For superficial/early disease or as an adjunct; cure rates lower than oral.' },
      ]},
      { title: 'Systemic (confirmed dermatophyte)', kind: 'drugs', drugs: [
        { name: 'Lamisil 250 mg (terbinafine)', drugClass: 'Oral antifungal — first-line', dose: '250 mg once daily — fingernails ~6 weeks, toenails ~12 weeks.', note: 'Confirm the diagnosis first; consider baseline LFTs. (Itraconazole pulses are an alternative.)' },
      ]},
    ],
  },

  // 11. Sunburn
  {
    slug: 'sunburn',
    name: 'Sunburn',
    nameEmphasis: 'Sunburn',
    summary: 'UV burn — cool compresses, emollients, NSAID analgesia; silver sulfadiazine for blistered skin; prevent with SPF 30+',
    system: 'Dermatology — Inflammatory & Other',
    category: 'adult',
    tags: [
      { text: 'Sunburn', color: GOLD },
      { text: 'UV / Thermal', color: MUTED },
      { text: 'ICD-10: L55', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor', body: 'First-degree (epidermal) burn — painful erythema without blisters; superficial partial-thickness if blistering. Supportive care: cool compresses, hydration, emollients and NSAID analgesia. Blistering/extensive, facial, or with systemic upset (heat exhaustion/heatstroke) → assess and manage as a burn / heat illness. Prevent with SPF 30+, reapplication and avoiding peak-UV hours.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Severity', text: 'Erythema only (1st degree) vs blistering (superficial partial-thickness). Look for heat exhaustion: headache, nausea, dizziness, tachycardia.' },
      ]},
      { title: 'Topical Soothing / Anti-burn', kind: 'drugs', drugs: [
        { name: 'Silverburn cream (silver sulfadiazine)', drugClass: 'Topical antimicrobial — broken/blistered skin', dose: 'Apply twice daily to de-roofed blisters/broken skin.', note: 'Prevents infection of broken skin. Avoid on the face and in sulfa allergy; not for large areas long term.' },
        { name: 'Mebo / Biaphine (trolamine) / Peano Balm / Fito cream', drugClass: 'Burn-soothing emollient', dose: 'Apply to intact erythematous skin as needed.', note: 'Soothe and hydrate. Cool compresses and aloe vera also help.' },
      ]},
      { title: 'Systemic Analgesia', kind: 'drugs', drugs: [
        { name: 'Melocam 7.5 mg (meloxicam)', drugClass: 'NSAID', dose: '7.5 mg once daily with food.', note: 'Reduces pain/inflammation; ensure good hydration. Paracetamol is an alternative/adjunct.' },
      ]},
    ],
  },

  // 13. Scabies
  {
    slug: 'scabies',
    name: 'Scabies',
    nameEmphasis: 'Scabies',
    summary: 'Permethrin 5% to whole body + treat all contacts, repeat in 7 days; ivermectin for crusted/refractory; itch persists weeks after cure',
    system: 'Dermatology — Infestations & Warts',
    category: 'adult',
    tags: [
      { text: 'Scabies', color: GOLD },
      { text: 'Sarcoptes scabiei', color: MUTED },
      { text: 'ICD-10: B86', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS / IUSTI)', body: 'Intense NOCTURNAL itch + burrows (finger webs, wrists, genitals). Itch can persist 2–4 weeks AFTER successful treatment (post-scabetic) — this is not failure. Treat the patient AND all household/close contacts at the SAME time. Topical permethrin 5% is first-line (whole body; neck-down in adults, but include the scalp/face in infants/elderly); REPEAT after 7 days. Oral ivermectin for crusted, widespread or treatment-failure cases. Hot-wash clothing and bedding.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Burrows + papules in finger webs, wrists, axillae, periumbilical and genital skin; severe nocturnal itch; affected contacts support the diagnosis.' },
      ]},
      { title: 'Topical Scabicide (First-line)', kind: 'drugs', drugs: [
        { name: 'Ectomethrin (permethrin)', drugClass: 'Topical scabicide', dose: '2.5% for children, 5% for adults — apply to the WHOLE body, leave on 8–12 h (overnight), then wash off; REPEAT after 7 days.', note: 'Treat every household/close contact at the same time. Reapply to hands after washing.' },
        { name: 'Plex anti-scabies soap', drugClass: 'Adjunct cleansing wash', dose: 'Use as a wash.', note: 'Adjunct only — NOT a substitute for permethrin.' },
      ]},
      { title: 'Oral (extensive / crusted / failed topical)', kind: 'drugs', drugs: [
        { name: 'Iverzine 6 mg (ivermectin)', drugClass: 'Oral antiparasitic', dose: 'Single oral dose (~200 mcg/kg), REPEAT after 1–2 weeks.', note: 'For crusted/widespread disease or treatment failure. Take with food.' },
      ]},
      { title: 'Itch, Contacts & Hygiene', kind: 'drugs', drugs: [
        { name: 'Zyrtec syrup 100 mL (children) / Zyrtec 10 mg tab (adults)', drugClass: 'Antihistamine (cetirizine)', dose: 'Age-based once daily.', note: 'For post-scabetic itch (may continue weeks after cure). A mild steroid/emollient also helps.' },
        { name: 'Decontamination', drugClass: 'Adjunct', dose: 'Machine-wash bedding/clothing hot (≥ 60°C) and hot-iron, or seal in a bag for 72 h.', note: 'Treat all contacts the same day to prevent re-infestation.' },
      ]},
    ],
  },

  // 14. Heel Fissures
  {
    slug: 'heel-fissures',
    name: 'Heel Fissures',
    nameEmphasis: 'Fissures',
    summary: 'Dry hyperkeratotic heels — urea/keratolytic emollients, callus reduction, supportive footwear; careful in diabetics',
    system: 'Dermatology — Inflammatory & Other',
    category: 'adult',
    tags: [
      { text: 'Heel Fissures (Cracked Heels)', color: GOLD },
      { text: 'Xerosis / Hyperkeratosis', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Practical approach', body: 'Cracked heels arise from dry, thickened (hyperkeratotic) skin. Mainstays: emollient/keratolytic (urea) creams, regular moisturising, gentle reduction of callus (file/pumice after soaking), and supportive cushioned footwear. Deep, painful or bleeding fissures — or any in a diabetic/neuropathic foot — need assessment for infection and proper foot care (do not ignore in diabetes).' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Dry, callused heels with linear fissures. Check for diabetes/neuropathy and signs of infection (do not debride aggressively in at-risk feet).' },
      ]},
      { title: 'Topical Emollient / Keratolytic', kind: 'drugs', drugs: [
        { name: 'Foot Smart cream / Fitamart cream', drugClass: 'Urea / keratolytic moisturiser', dose: 'Apply twice daily to the heels (best after soaking and filing the callus).', note: 'Softens hyperkeratosis and heals fissures. Occlude overnight with cotton socks for better effect.' },
      ]},
    ],
  },

  // 15. Warts (Verruca)
  {
    slug: 'warts',
    name: 'Warts (Verruca)',
    nameEmphasis: 'Warts',
    summary: 'HPV — topical salicylic acid (Collomak/Callo paint) ± cryotherapy; benign, often self-resolve; be patient',
    system: 'Dermatology — Infestations & Warts',
    category: 'adult',
    tags: [
      { text: 'Cutaneous Warts (Verruca)', color: GOLD },
      { text: 'HPV', color: MUTED },
      { text: 'ICD-10: B07', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (CKS)', body: 'Cutaneous warts (HPV) are benign and frequently self-resolve over months to 2 years. First-line is topical salicylic acid ± cryotherapy; treatment needs persistence over weeks. Avoid aggressive/keratolytic treatment on the FACE and in diabetic/neuropathic feet (refer instead). Genital/anogenital warts are managed differently.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Firm hyperkeratotic papule that disrupts skin lines, with thrombosed capillaries (black dots) on paring; on the sole = verruca (painful on lateral squeeze).' },
      ]},
      { title: 'Topical Keratolytic (First-line)', kind: 'drugs', drugs: [
        { name: 'Collomak solution 10 mL / Callo paint 20%', drugClass: 'Salicylic acid (± lactic acid) — chemical keratolytic', dose: 'Apply once daily to the wart only (see steps); review every few days.', note: 'Be patient — typically 6–12 weeks. Cryotherapy can be combined.' },
      ]},
      { title: 'How to Apply (Chemical Cautery — steps)', kind: 'diagnostic', diagItems: [
        { label: 'Step 1 — Soak', text: 'Soak the wart in warm water for about 5 minutes to soften it.' },
        { label: 'Step 2 — Pare', text: 'Gently file the surface with a pumice stone or emery board (use a dedicated one — do not share, to avoid spread).' },
        { label: 'Step 3 — Protect', text: 'Apply petroleum jelly (Vaseline) to the surrounding NORMAL skin to shield it from the acid.' },
        { label: 'Step 4 — Apply', text: 'Apply a small drop of Collomak/Callo paint to the wart ONLY; allow it to dry.' },
        { label: 'Step 5 — Repeat', text: 'Do this once daily; every few days pare off the dead white skin. Continue for several weeks until the wart clears.' },
        { label: 'Safety', text: 'Stop if there is significant pain, inflammation or infection. Do NOT use on the face, or on diabetic/neuropathic feet, without specialist advice.' },
      ]},
    ],
  },

  // 16. Acne Vulgaris
  {
    slug: 'acne',
    name: 'Acne Vulgaris',
    nameEmphasis: 'Acne',
    summary: 'Topical retinoid ± benzoyl peroxide/antibiotic by severity; never antibiotic monotherapy; isotretinoin for severe/scarring',
    system: 'Dermatology — Inflammatory & Other',
    category: 'adult',
    tags: [
      { text: 'Acne Vulgaris', color: GOLD },
      { text: 'ICD-10: L70.0', color: MUTED },
      { text: 'NICE NG198', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Guideline anchor (NICE NG198 / AAD)', body: 'Choose treatment by severity. Mild–moderate: a topical combination (topical retinoid + benzoyl peroxide, or with a topical antibiotic). Do NOT use topical OR oral antibiotics as MONOTHERAPY (resistance) — always combine with benzoyl peroxide/retinoid and limit antibiotics to ≤ 12 weeks. Moderate–severe, scarring, or failure of therapy → oral isotretinoin via a specialist. Counsel that it takes 6–8 weeks to see benefit. Retinoids are CONTRAINDICATED in pregnancy.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Comedones (non-inflammatory) plus inflammatory papules/pustules/nodules on the face/chest/back. Grade severity and note scarring/post-inflammatory pigmentation.' },
      ]},
      { title: 'Skincare / Cleanser', kind: 'drugs', drugs: [
        { name: 'Avène Cleanance gel', drugClass: 'Non-comedogenic cleanser', dose: 'Twice daily.', note: 'Gentle cleansing; avoid scrubbing. Use an oil-free moisturiser and sunscreen.' },
      ]},
      { title: 'Topical Therapy', kind: 'drugs', drugs: [
        { name: 'Acretin / Tretinoin 0.025%', drugClass: 'Topical retinoid', dose: 'A pea-sized amount at night to dry skin.', note: 'Comedolytic; expect initial dryness/irritation; photosensitises (use sunscreen). AVOID in pregnancy/breastfeeding.' },
        { name: 'Acne-biotic lotion 15 mL / Clinda-sol gel (clindamycin)', drugClass: 'Topical antibiotic', dose: 'Apply twice daily.', note: 'Use WITH benzoyl peroxide/retinoid — never alone — to limit resistance, for ≤ 12 weeks.' },
      ]},
      { title: 'Adjunct', kind: 'drugs', drugs: [
        { name: 'Vita-Zinc caps', drugClass: 'Zinc supplement', dose: 'Once daily.', note: 'Adjunct with modest evidence for inflammatory acne.' },
      ]},
    ],
  },

  // 17. Striae (Stretch Marks)
  {
    slug: 'stretch-marks',
    name: 'Striae (Stretch Marks)',
    nameEmphasis: 'Stretch Marks',
    summary: 'No topical reliably removes them; early red striae respond best to retinoid + massage/emollient (not in pregnancy)',
    system: 'Dermatology — Inflammatory & Other',
    category: 'adult',
    tags: [
      { text: 'Striae Distensae', color: GOLD },
      { text: 'ICD-10: L90.6', color: MUTED },
    ],
    alerts: [
      { kind: 'default', title: 'Realistic counselling', body: 'Striae (red striae rubrae → pale striae albae) result from dermal stretching (puberty, pregnancy, rapid weight/muscle gain, topical/systemic steroids). No topical reliably removes them; EARLY red striae respond best. A topical retinoid (early, NOT in pregnancy) plus consistent massage/emollient may help; energy-based/laser devices are options for established striae. Reassure that red striae fade to pale over time. Widespread unexplained striae → exclude Cushing’s.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Linear atrophic bands perpendicular to skin tension — red/purple when early, pale and atrophic when mature. Identify the cause.' },
      ]},
      { title: 'Topical Therapy', kind: 'drugs', drugs: [
        { name: 'Biobalance stretch-mark cream', drugClass: 'Emollient / centella-type cream', dose: 'Massage in twice daily.', note: 'Hydrates; best used early and consistently. Massage itself may help.' },
        { name: 'Bepanthen cream + Adapalene gel', drugClass: 'Dexpanthenol + topical retinoid', dose: 'Apply at night to early (red) striae.', note: 'The retinoid may improve early striae. Do NOT use in pregnancy/breastfeeding.' },
      ]},
    ],
  },

  // ═══════════════ PAEDIATRICS — DERMATOLOGY ADDITIONS ═══════════════

  // 2. Miliaria (Sweat / Heat Rash)
  {
    slug: 'peds-miliaria',
    name: 'Miliaria (Sweat Rash)',
    nameEmphasis: 'Sweat Rash',
    summary: 'Blocked sweat ducts in heat — cooling is the mainstay; soothing lotion ± antihistamine only if itchy',
    system: 'Dermatology',
    category: 'peds',
    tags: [
      { text: 'Miliaria (Heat / Sweat Rash)', color: PEDS },
      { text: 'ICD-10: L74.3', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Reassure — cooling first', body: 'Blocked sweat ducts in hot/humid conditions — tiny clear vesicles (crystallina) or itchy red papules (rubra) in covered/flexural areas. Self-limiting once the child is cooled. The mainstay is COOLING and avoiding overheating; no specific drug is needed. Keep the child cool, use light cotton clothing, and avoid heavy occlusive creams.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Crops of clear superficial vesicles or itchy red papules in skin folds/covered areas in a hot environment; resolves on cooling.' },
      ]},
      { title: 'Supportive (Cooling first)', kind: 'drugs', drugs: [
        { name: 'Cool baths + light cotton clothing', drugClass: 'Cornerstone', dose: 'Tepid/cool baths; loose breathable clothing; keep the room cool.', note: 'Avoid overheating and thick occlusive creams — these block the ducts further.' },
        { name: 'Calamine / topical soothing lotion', drugClass: 'Topical soothing', dose: 'Apply for itch in miliaria rubra.', note: 'Symptomatic relief.' },
        { name: 'Cetirizine syrup (oral antihistamine)', drugClass: 'Antihistamine', dose: 'Age-based, only if itch is troublesome.', note: 'Adjunct for itch only.' },
      ]},
    ],
  },

  // 5. Chickenpox (Varicella)
  {
    slug: 'peds-chickenpox',
    name: 'Chickenpox (Varicella)',
    nameEmphasis: 'Chickenpox',
    summary: 'Self-limiting — PARACETAMOL only (avoid NSAIDs/aspirin); soothing + antihistamine for itch; aciclovir for at-risk',
    system: 'Viral Exanthems',
    category: 'peds',
    tags: [
      { text: 'Varicella (VZV)', color: PEDS },
      { text: 'ICD-10: B01.9', color: MUTED },
    ],
    alerts: [
      { kind: 'emergency', title: 'Safety (NICE CKS)', body: 'Self-limiting in healthy children. Use PARACETAMOL for fever — AVOID ibuprofen/NSAIDs (linked to severe skin/soft-tissue infection in varicella) and NEVER give aspirin (Reye syndrome). Oral aciclovir is not routine in healthy young children but consider it in adolescents/adults, the immunocompromised, or severe disease (start within 24 h of the rash). Keep nails short; safety-net for secondary bacterial infection (honey-crusting/cellulitis), dehydration, or neurological signs. Infectious until all lesions crust.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Pruritic vesicles in CROPS at different stages (macule → papule → vesicle → crust), starting on the trunk/face/scalp, after a mild prodrome.' },
      ]},
      { title: 'Soothing / Itch', kind: 'drugs', drugs: [
        { name: 'Topical soothing agent (calamine)', drugClass: 'Topical soothing', dose: 'Apply to itchy lesions as needed.', note: 'Keep fingernails short; cool baths help.' },
        { name: 'Anallerga 2 mg/5 mL syrup', drugClass: 'Oral antihistamine', dose: 'Age-based, especially at night.', note: 'Eases itch and aids sleep.' },
      ]},
      { title: 'Antiseptic / Skin care', kind: 'drugs', drugs: [
        { name: 'Potassium permanganate (K permanganate) soaks', drugClass: 'Topical antiseptic', dose: 'Diluted 1:10,000 (pale pink) soaks for weeping/secondarily-infected lesions.', note: 'Do NOT use concentrated (stains and burns). Honey-crusting/cellulitis → add antibiotics.' },
      ]},
      { title: 'Antipyretic', kind: 'drugs', drugs: [
        { name: 'Paracetamol', drugClass: 'Antipyretic / analgesic', dose: '15 mg/kg every 4–6 h (max 4 doses/day).', note: 'AVOID ibuprofen and aspirin in varicella.' },
      ]},
    ],
  },

  // 12. Cradle Cap (Infantile Seborrhoeic Dermatitis)
  {
    slug: 'peds-cradle-cap',
    name: 'Cradle Cap',
    nameEmphasis: 'Cradle Cap',
    summary: 'Benign, self-limiting — usually no treatment; soften with oil + gentle brushing; antifungal only if persistent',
    system: 'Dermatology',
    category: 'peds',
    tags: [
      { text: 'Infantile Seborrhoeic Dermatitis', color: PEDS },
      { text: 'ICD-10: L21.0', color: MUTED },
    ],
    alerts: [
      { kind: 'peds', title: 'Reassure — often nothing needed', body: 'Benign, self-limiting greasy yellow scales on an infant’s scalp; the baby is NOT bothered (non-itchy) and usually clears by ~8–12 months. Often NO treatment is needed. If desired: soften scales with baby/olive oil or emollient, then gently brush and wash with a mild baby shampoo. Persistent/widespread → a mild antifungal (ketoconazole) cream or shampoo. Avoid forceful picking and potent steroids.' },
    ],
    sections: [
      { title: 'Diagnostic Approach', kind: 'diagnostic', diagItems: [
        { label: 'Clinical', text: 'Greasy yellow-brown adherent scales on the scalp (± eyebrows/folds) in an otherwise well, comfortable infant.' },
        { label: 'Differentiate', text: 'Atopic eczema ITCHES and the baby is unsettled; cradle cap does not itch.' },
      ]},
      { title: 'Management (often none needed)', kind: 'drugs', drugs: [
        { name: 'Reassurance', drugClass: 'First-line', dose: 'Usually self-resolves — no treatment required.', note: 'Explain the benign, self-limiting course to parents.' },
        { name: 'Baby oil / emollient + gentle brushing', drugClass: 'Scale softening', dose: 'Apply to soften scales, leave, then gently brush and wash with mild shampoo.', note: 'Do not pick forcefully.' },
        { name: 'Ketoconazole cream/shampoo', drugClass: 'Topical antifungal', dose: 'Short course, only if persistent/extensive.', note: 'Avoid potent steroids.' },
      ]},
    ],
  },
];
