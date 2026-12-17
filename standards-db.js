/* =========================================================
   EEEGPT STANDARDS DATABASE (BNBC 2020 • RSC V1.0 FULL • NFPA • IEC)
========================================================= */

const DEFAULT_STANDARDS_DB = [
  // ================= BNBC 2020 =================
  {
    id: 'bnbc_sub_area',
    standard: 'BNBC',
    topic: 'Substation',
    title: 'Substation & Transformer Room Minimum Area',
    clause: 'BNBC 2020 • Part VIII, Ch 1, Table 8.1.23 (Interim: BNBC 2006 Table 8.2.8)',
    limits: 'BNBC 2020: 1×150 kVA: 45 m² | 1×250/400: 48 m² | 2×250/400: 100 m² | 3×400: 135 m²',
    summary: 'ট্রান্সফরমার, HT ও LT প্যানেলসহ সাবস্টেশন রুমের ক্যাপাসিটি অনুযায়ী ন্যূনতম এরিয়া নিশ্চিত করতে হবে। নতুন ভবনে BNBC 2020 Table 8.1.23 (জানালা ও আলাদা এক্সেস ডোরসহ) এবং অন্তর্বর্তী ভবনে BNBC 2006 Table 8.2.8 (যেমন 1×400 kVA-তে 45 m²) প্রযোজ্য।',
    auditCheck: 'সাবস্টেশনের মাপ Table 8.1.23 / 8.2.8 অনুযায়ী আছে কি না এবং ডাবল-লিফ/সরাসরি গেট আছে কি না যাচাই করুন।',
    keywords: 'substation transformer room area size space ht lt panel সাবস্টেশন ট্রান্সফরমার'
  },
  {
    id: 'bnbc_gen_area',
    standard: 'BNBC',
    topic: 'Generator',
    title: 'Standby Generator Room Minimum Area',
    clause: 'BNBC 2020 • Part VIII, Ch 1, Table 8.1.24 (BNBC 2006 Table 8.2.9)',
    limits: '25 kW: 20 m² | 48 kW: 24 m² | 100 kW: 30 m² | 150 kW: 36 m² | 300 kW: 48 m² | 500 kW: 56 m²',
    summary: 'স্ট্যান্ডবাই ডিজেল বা গ্যাস জেনারেটর রুমের জন্য ক্যাপাসিটি অনুসারে পর্যাপ্ত বাতাস চলাচল, এক্সহস্ট এবং মেইনটেন্যান্স স্পেসসহ ন্যূনতম রুম এরিয়া নিশ্চিত করতে হবে।',
    auditCheck: 'জেনারেটর রুমের ভেন্টিলেশন, অ্যাকোস্টিক ট্রিটমেন্ট এবং ডেইলি ফুয়েল ট্যাংকের নিরাপত্তা দেখুন।',
    keywords: 'generator standby room area ventilation exhaust জেনারেটর'
  },
  {
    id: 'bnbc_ecc_size',
    standard: 'BNBC',
    topic: 'Earthing',
    title: 'Minimum Cross-Sectional Area of Copper ECC',
    clause: 'BNBC 2020 • Part VIII, Chapter 1, Table 8.1.26',
    limits: 'Phase < 16 mm² → ECC = Phase | 16 ≤ Phase < 35 mm² → 16 mm² | Phase ≥ 35 mm² → Phase / 2',
    summary: 'সার্কিটের ফেজ কন্ডাক্টরের সাইজ অনুযায়ী কপার আর্থ কন্টিনিউটি কন্ডাক্টর (ECC)-এর ন্যূনতম সাইজ নির্ধারণ করতে হবে।',
    auditCheck: 'প্রতিটি প্যানেল, মেশিন ও DB-তে ফেজ ক্যাবলের তুলনায় ECC সাইজ Table 8.1.26 অনুযায়ী সঠিক আছে কি না মাপুন।',
    keywords: 'earthing ecc earth continuity conductor ground cable size আর্থিং'
  },
  {
    id: 'bnbc_earth_electrode',
    standard: 'BNBC',
    topic: 'Earthing',
    title: 'Earth Electrode Specifications & Pit Construction',
    clause: 'BNBC 2020 • Part VIII, Chapter 1, Sec 1.3.15 & Sec 1.3.32',
    limits: 'Cu Rod: ≥ 12.5 mm dia × 3.33 m | Cu Plate: ≥ 600×600×6 mm | GI Pipe: ≥ 38 mm dia × 6.5 m',
    summary: 'আর্থিং সিস্টেমে আর্থ ইলেকট্রোড, আর্থ লিড, আর্থ বাসবার এবং ক্লাম্প থাকতে হবে। একাধিক ইলেকট্রোড থাকলে আর্থ লিড দিয়ে ইন্টারকানেক্ট করতে হবে।',
    auditCheck: 'আর্থ পিট ইনস্পেকশন চেম্বার (600×600×600 mm), টেস্ট লিংক ও আর্থ রেজিস্ট্যান্স রেকর্ড দেখুন।',
    keywords: 'earthing electrode copper rod plate gi pipe pit আর্থিং পিট'
  },
  {
    id: 'bnbc_color_code',
    standard: 'BNBC',
    topic: 'Cable',
    title: 'Standard Wiring & Cable Color Code',
    clause: 'BNBC 2020 • Part VIII, Chapter 1 (Cable Color Identification)',
    limits: '3-Phase: L1 Red, L2 Yellow, L3 Blue | Neutral: Black | ECC/Earth: Green + Yellow Bi-colour',
    summary: 'সিঙ্গেল ফেজে লাল (Live), কালো (Neutral) এবং সবুজ-হলুদ (ECC); থ্রি-ফেজে লাল, হলুদ, নীল (L1, L2, L3), কালো (Neutral) ও সবুজ-হলুদ (ECC) ব্যবহার করতে হবে।',
    auditCheck: 'DB ও মেইন প্যানেলের ভেতর ইনকামিং ও আউটগোয়িং ফেজ, নিউট্রাল ও ECC কালার কোড বা স্লিভিং ঠিক আছে কি না দেখুন।',
    keywords: 'cable color code red yellow blue black green phase neutral panel ক্যাবল কালার'
  },
  {
    id: 'bnbc_cable_segregation',
    standard: 'BNBC',
    topic: 'Cable',
    title: 'Segregation of Power & Communication (ELV) Cables',
    clause: 'BNBC 2020 • Part VIII, Chapter 1, Sec 1.3.14 (f)',
    limits: 'Power & ELV/Communication cables must run in separate conduits/trays',
    summary: 'পাওয়ার ক্যাবল এবং কমিউনিকেশন/ডেটা/ফায়ার অ্যালার্ম (ELV) ক্যাবল একসাথে একই কনডুইট বা ট্রেতে নেওয়া যাবে না—আলাদাভাবে রাউটিং করতে হবে।',
    auditCheck: 'রাইজার, ট্রে বা ফলস সিলিংয়ে পাওয়ার ক্যাবলের সাথে ইন্টারনেট/সিসিটিভি/ফায়ার ক্যাবল মিশে আছে কি না দেখুন।',
    keywords: 'cable segregation power communication elv tray conduit ক্যাবল'
  },
  {
    id: 'bnbc_circuit_sep',
    standard: 'BNBC',
    topic: 'Panel',
    title: 'Separation of Light/Fan & Power Socket Circuits',
    clause: 'BNBC 2020 • Part VIII, Chapter 1, Sec 1.3.10 & 1.3.6',
    limits: 'Light/Fan circuits must NOT be mixed with Socket circuits • Load Schedule mandatory',
    summary: 'লাইট ও ফ্যানের ব্রাঞ্চ সার্কিট কখনোই পাওয়ার সকেট সার্কিটের সাথে মেশানো যাবে না। প্রতিটি প্যানেল/DB-তে লেআউট ও লোড শিডিউল থাকতে হবে।',
    auditCheck: 'SDB/DB-এর ভেতর লাইট এবং সকেটের জন্য আলাদা MCB আছে কি না এবং ডোরের ভেতর আপডেটেড লোড শিডিউল আছে কি না দেখুন।',
    keywords: 'panel db sdb mdb light fan socket circuit load schedule প্যানেল সার্কিট'
  },
  {
    id: 'bnbc_al_ban_diversity',
    standard: 'BNBC',
    topic: 'Cable',
    title: 'Aluminium Cable Restriction & Residential Diversity',
    clause: 'BNBC 2020 • Part VIII, Sec 2.6.2 & Sec 2.7.1.1',
    limits: 'Aluminium prohibited in internal branch wiring • Residential Max Demand Diversity: 75%',
    summary: 'ভবনের অভ্যন্তরীণ ফাইনাল ব্রাঞ্চ সার্কিটে অ্যালুমিনিয়াম তার ব্যবহার সম্পূর্ণ নিষিদ্ধ (কপার বাধ্যতামূলক)। আবাসিক ম্যাক্সিমাম ডিমান্ডে 75% ডাইভার্সিটি ফ্যাক্টর প্রযোজ্য।',
    auditCheck: 'অভ্যন্তরীণ সাব-সার্কিটে অ্যালুমিনিয়াম তার বা কপার-অ্যালুমিনিয়াম জয়েন্টে বাই-মেটালিক লাগ ছাড়া টার্মিনেশন আছে কি না দেখুন।',
    keywords: 'aluminium copper branch wiring diversity demand load অ্যালুমিনিয়াম'
  },

  // ================= RSC V1.0: PART 1 & 2 (SCOPE, CLASSIFICATION & LAWS) =================
  {
    id: 'rsc_p1_building_class',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Scope, Existing/Interim/New Cut-Off Dates & Administration',
    clause: 'RSC Technical Guidelines V1.0 • Part 1 (Sec 1.1–1.6.2) & Part 2 (Sec 2.1)',
    limits: 'Existing: < 24 Nov 2013 | Interim: 24 Nov 2013–10 Feb 2021 | New: ≥ 11 Feb 2021 | BNBC 2006 / 2020',
    summary: 'সিগনেটরি ব্র্যান্ডের সব RMG ফ্যাক্টরিতে অগ্নি, স্ট্রাকচারাল ও ইলেকট্রিক্যাল জীবনরক্ষার ন্যূনতম মানদণ্ড প্রযোজ্য। ২৪ নভে ২০১৩-এর আগের ভবন Existing, ২৪ নভে ২০১৩–১০ ফেব্রু ২০২১ Interim এবং ১১ ফেব্রু ২০২১ থেকে অনুমোদিত ভবন New (BNBC 2020 প্রযোজ্য)। RSC-এর Chief Safety Officer (CSO) ও ইন্সপেকশন টিম কমপ্লায়েন্স তদারকি করে।',
    auditCheck: 'ভবনের নির্মাণ, অনুমোদন ও অকুপেন্সির তারিখ অনুযায়ী Existing, Interim বা New কোন ক্যাটাগরির কোড প্রযোজ্য তা যাচাই করুন।',
    keywords: 'existing interim new building 2013 2021 bnbc 2006 2020 cso scope admin বিল্ডিং'
  },
  {
    id: 'rsc_p1_laws_standards',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Referenced Bangladesh Laws & International Standards',
    clause: 'RSC Technical Guidelines V1.0 • Part 1, Sec 1.6.3–1.6.12',
    limits: 'Electricity Act 1910 & Rules 1937 | Factories Rules 1979 | Labour Act 2006/2013 | NFPA / ICC / ASTM / NETA',
    summary: 'RSC স্ট্যান্ডার্ডের সাথে বাংলাদেশের প্রযোজ্য আইন—Electricity Act 1910, Electricity Rules 1937, Boiler Act 1923, Petroleum Act 1934, Building Construction Act 1952, Fire Service Rules 1961, Factories Rules 1979 (Sec 3,4,41,43,51,52), Fire Resist Act 2003, Labour Act 2006/2013 এবং IBC/IFC/IEBC, NFPA, ACI, ASTM, FM, ANSI/NETA প্রযোজ্য।',
    auditCheck: 'ফ্যাক্টরি লাইসেন্স, বয়লার/পেট্রোলিয়াম লাইসেন্স, ফায়ার লাইসেন্স ও ছাদের অস্থায়ী টিন-শেড অপসারণ সার্কুলার (২০১১) মানা হয়েছে কি না দেখুন।',
    keywords: 'laws electricity act rules factories labour act petroleum boiler tin shade nfpa astm আইন'
  },

  // ================= RSC V1.0: PART 3 (GENERAL BUILDING REQUIREMENTS) =================
  {
    id: 'rsc_p3_occupancy_types',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Occupancy Classifications (G2, H2, E3/E4, B2, J, K) & Mixed Use',
    clause: 'RSC Technical Guidelines V1.0 • Part 3, Sec 3.2–3.4.4',
    limits: 'G2: RMG Factory | H2: Storage | E3/E4: Prayer/Dining | B2: Daycare | Non-Separated = Most Restrictive',
    summary: 'ফ্যাক্টরির মূল অকুপেন্সি G2 (Moderate Hazard Industrial) ও গুদাম H2 (Moderate Risk Storage); নামাজ/ডাইনিং হল E3/E4, ডে-কেয়ার B2, অফিস F1, হ্যাজার্ডাস J এবং জেনারেটর/ইলেকট্রিক্যাল/ETP ইউটিলিটি K। একাধিক অকুপেন্সি ফায়ার ব্যারিয়ারে আলাদা না থাকলে সবচেয়ে কঠোর (Most Restrictive) নিয়ম প্রযোজ্য হবে।',
    auditCheck: 'ফ্লোরগুলোর ব্যবহার অনুযায়ী অকুপেন্সি ক্লাসিফিকেশন ও মিক্সড-ইউজ ফায়ার সেপারেশন (BNBC Sec 2.3/3.1.5) ঠিক আছে কি না দেখুন।',
    keywords: 'occupancy g2 h2 e3 e4 b2 f1 j k mixed use non-separated অকুপেন্সি'
  },
  {
    id: 'rsc_p3_accessory_separations',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Accessory Occupancies (≤10%) & Fire Separation Rules',
    clause: 'RSC Technical Guidelines V1.0 • Part 3, Sec 3.4.2.1.1–3.4.2.1.6',
    limits: 'Accessory ≤ 10% Story Area | Boiler 1-hr/3m | Gen & Oil Xfmr 2-hr/3m | Combustible Storage 1-hr/Sprinkler',
    summary: 'কোনো ফ্লোরের ≤১০% জায়গায় আনুষঙ্গিক ব্যবহার হলে: ডে-কেয়ার নিচতলায় (সর্বোচ্চ 9 m ট্রাভেল) বা ১ম তলায় সরাসরি এক্সিট এনক্লোজারে থাকতে হবে; বয়লার/ফার্নেস রুম ১-ঘণ্টা (বা বাইরে 3 m); জেনারেটর ও নন-হাই-রাইজ অয়েল ট্রান্সফরমার ২-ঘণ্টা (বা বাইরে 3 m); দাহ্য স্টোরেজ ১-ঘণ্টা। মিসেলেনিয়াস স্টোরেজ ≤2.45 m উচ্চতা, ≤23 m² ও 3 m দূরে হতে হবে।',
    auditCheck: 'বয়লার, জেনারেটর, ট্রান্সফরমার, ডে-কেয়ার ও স্টোরেজ রুমের ফায়ার-রেটিং, গেট ও মিসেলেনিয়াস স্টোরেজ সীমা (২.৪৫ মি. / ২৩ m²) দেখুন।',
    keywords: 'accessory 10% daycare boiler furnace generator transformer storage 1hr 2hr 3m 23m2 সেপারেশন'
  },
  {
    id: 'rsc_p3_hazards_parking_sleep',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Parking, Sleeping Areas, Flammable Liquids & Gas Cylinder Ban',
    clause: 'RSC Technical Guidelines V1.0 • Part 3, Sec 3.4.2.1.7–3.4.2.1.11',
    limits: 'Class I Liquid > 25L / Class II > 1000L(2000L) License | LPG / Flammable Gas Cylinders BANNED Inside',
    summary: 'বিদ্যমান ভবনে পার্কিং অনুমোদিত হতে হবে, ১-ঘণ্টা রেটেড বা স্প্রিংকলারযুক্ত এবং CO ডিটেকশন/রিমুভাল থাকতে হবে। স্লিপিং এরিয়া নিচতলায় (9 m) বা সরাসরি এক্সিটসহ ও অটো স্মোক ডিটেকশনযুক্ত হতে হবে। Class I পেট্রোলিয়াম >25 L এবং Class II >1000 L (মোট 2000 L) হলে পেট্রোলিয়াম লাইসেন্স লাগবে। ফ্যাক্টরি ভবনে LPG/দাহ্য গ্যাস সিলিন্ডার সম্পূর্ণ নিষিদ্ধ।',
    auditCheck: 'ফ্যাক্টরি ভবনের ভেতর কোনো LPG/গ্যাস সিলিন্ডার আছে কি না, কেমিক্যাল ও পেট্রোলিয়াম লাইসেন্স টাঙানো আছে কি না যাচাই করুন।',
    keywords: 'parking co sleeping area smoke flammable liquid 25l 1000l license lpg gas cylinder ban সিলিন্ডার'
  },
  {
    id: 'rsc_p3_height_area_types',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Building Height, Area Limits & Construction Types',
    clause: 'RSC Technical Guidelines V1.0 • Part 3, Sec 3.5 & 3.8–3.9',
    limits: 'Interim G/H2: Type 1/2 | J: Type 1 | Existing >2 Stories Nonrated ≤ 2000 m²/floor (unless sprinklered)',
    summary: 'অন্তর্বর্তী নন-হাই-রাইজ G/H2 ফ্যাক্টরি Type 1 বা Type 2 এবং J অকুপেন্সি Type 1 হতে হবে (কোনো Non-rated কনস্ট্রাকশন অনুমোদিত নয়)। ২ তলার বেশি বিদ্যমান Non-rated ভবনে ফ্লোর এরিয়া 2000 m² (22,000 sq ft)-এর বেশি হলে পুরো ভবনে স্প্রিংকলার লাগবে। নতুন Type I-E Group I সাধারণত ১ তলা (8 m), শর্তসাপেক্ষে ৩ তলা (11 m)। ছাদে আনপ্রোটেক্টেড স্টিল ফ্রেমের বিশেষ ছাড় রয়েছে।',
    auditCheck: 'ভবনের কনস্ট্রাকশন টাইপ, ফ্লোর এরিয়া (>২০০০ m² হলে স্প্রিংকলার), ফায়ার ওয়াল সেপারেশন (IBC 706) ও পার্শ্ববর্তী ভবনের দূরত্ব দেখুন।',
    keywords: 'construction type 1 2 3 nonrated 2000m2 interim existing new type i-e fire wall ibc 706 উচ্চতা'
  },
  {
    id: 'rsc_p3_highrise_reqs',
    standard: 'RSC',
    topic: 'Generator',
    title: 'High-Rise Building (>20m): Sprinklers, Alarm & 60-Min Emergency Power',
    clause: 'RSC Technical Guidelines V1.0 • Part 3, Sec 3.2.1 & 3.6',
    limits: 'High-Rise > 20 m (65 ft) | Sprinklers > 23 m (75 ft) | Emergency Power ≥ 60 min (6 Loads)',
    summary: 'গ্রেড থেকে সর্বোচ্চ অকিউপায়েবল ফ্লোর >20 m (65 ft) হলে তা হাই-রাইজ ভবন (বিদ্যমান ভবনে Type 3/Nonrated নিষিদ্ধ; অন্তর্বর্তী Type 1; নতুন Type I-A/I-B)। ফ্লোর >23 m (75 ft) হলে পুরো ভবনে স্প্রিংকলার ও অটো ফায়ার অ্যালার্ম বাধ্যতামূলক। ন্যূনতম ৬০ মিনিটের ইমার্জেন্সি পাওয়ারে এক্সিট/ইগ্রেস লাইট, ফায়ার ডিটেকশন, অ্যালার্ম, ইলেকট্রিক ফায়ার পাম্প, স্মোক কন্ট্রোল ও লিফট চালাতে হবে।',
    auditCheck: '২০ মি./২৩ মি. উচ্চতা পরিমাপ করে স্প্রিংকলার, অটো অ্যালার্ম, ৬টি ইমার্জেন্সি লোড ও মাসিক ব্যাটারি/UPS টেস্ট রেকর্ড দেখুন।',
    keywords: 'high rise 20m 65ft 23m 75ft emergency power 60 min sprinkler fire pump lift হাইরাইজ ইমার্জেন্সি'
  },
  {
    id: 'rsc_p3_atriums',
    standard: 'RSC',
    topic: 'Fire Construction',
    title: 'Atrium Separation, Sprinklered Glass Walls & Smoke Control',
    clause: 'RSC Technical Guidelines V1.0 • Part 3, Sec 3.7',
    limits: '1-hr Barrier (or 0.75-hr Window ≤25% Wall) | Glass Sprinklers: ≤1.83m Spacing, ≤305mm from Glass | 20-min Smoke',
    summary: '২ বা ততোধিক তলা সংযুক্ত অ্যাট্রিয়াম থাকলে পুরো ভবনে অটো ফায়ার অ্যালার্ম লাগবে ও ১-ঘণ্টার ফায়ার ব্যারিয়ার থাকবে। বিকল্প হিসেবে উভয় পাশে ১.৮৩ মি. (6 ft) দূরত্বে ও গ্লাস থেকে ≤305 mm (12 in.) দূরে অটো স্প্রিংকলার দিয়ে ওয়্যার্ড/টেম্পার্ড/ল্যামিনেটেড গ্লাস ওয়াল দেওয়া যাবে। ২০ মিনিটের স্মোক-লেয়ার ইঞ্জিনিয়ারিং অ্যানালাইসিস ও NFPA 92 স্মোক কন্ট্রোল লাগবে (বিদ্যমান ভবনে ২-ঘণ্টা রেটেড পৃথক অ্যাট্রিয়ামে ছাড় আছে)।',
    auditCheck: 'ভবনে অ্যাট্রিয়াম ওপেনিং থাকলে ১-ঘণ্টা/২-ঘণ্টা সেপারেশন, গ্লাস স্প্রিংকলার স্পেসিং ও NFPA 92 স্মোক কন্ট্রোল রিপোর্ট দেখুন।',
    keywords: 'atrium glass wall sprinkler 1.83m 305mm smoke control nfpa 92 20 min অ্যাট্রিয়াম'
  },

  // ================= RSC V1.0: PART 4 (FIRE PROTECTION CONSTRUCTION) =================
  {
    id: 'rsc_p4_structural_fire_ratings',
    standard: 'RSC',
    topic: 'Fire Construction',
    title: 'Fire Resistance Ratings of Building Elements & Common Walls/RC',
    clause: 'RSC Technical Guidelines V1.0 • Part 4, Sec 4.2–4.4 (BNBC Table 3.3.1 & Table 4.1.1)',
    limits: 'Exits/Shafts: 2 hr | Corridors/Smoke Barriers: 1 hr | Brick 125mm: 1.5 hr, 250mm: 5 hr | RC Wall 150mm: 3 hr',
    summary: 'ফায়ার রেটিং ASTM E119 বা UL 263 অনুযায়ী নির্ধারিত হবে। Type 1 ভবনে এক্সটেরিয়র বিয়ারিং ওয়াল ও মাল্টি-ফ্লোর কলাম ৪ ঘণ্টা, ফ্লোর ৩ ঘণ্টা, ফায়ার এক্সিট এনক্লোজার ও শ্যাফট ২ ঘণ্টা, এক্সেস করিডোর ও স্মোক ব্যারিয়ার ১ ঘণ্টা রেটেড হবে। কমন ইলিমেন্ট: 75mm ইট 0.75hr, 125mm ইট 1.5hr, 250mm ওয়াল 5hr; 150mm RC ওয়াল 3hr; 100mm RC স্ল্যাব (13mm কভার) 1hr; 250×250mm কলাম (25mm কভার) 3hr।',
    auditCheck: 'সিঁড়ি ও শ্যাফটের দেয়াল অন্তত ১২৫–২৫০ mm ইট বা ১৫০ mm RC কি না এবং প্যারাপেটের রেটিং বাইরের দেয়ালের সমান কি না দেখুন।',
    keywords: 'fire resistance table 3.3.1 4.1.1 brick wall rc slab column exit enclosure shaft astm e119 ফায়ার রেটিং'
  },
  {
    id: 'rsc_p4_barriers_doors_dampers',
    standard: 'RSC',
    topic: 'Fire Construction',
    title: 'Fire Barriers, Fire Doors, Fire Windows & Fire Dampers',
    clause: 'RSC Technical Guidelines V1.0 • Part 4, Sec 4.5.1–4.5.6',
    limits: 'Doors: NFPA 252 / BS 476-22 / EN 1634-1 (Self-Closing + Latching) | Dampers: 1.5 hr (≤2hr) / 3 hr (≥3hr)',
    summary: '১, ২ বা ৩-ঘণ্টার ফায়ার ব্যারিয়ার বাইরের দেয়াল থেকে দেয়াল এবং সিলিংয়ের উপরের লুকানো স্থান (concealed space) জুড়ে অবিচ্ছিন্ন হতে হবে। সব ফায়ার ডোর NFPA 252 / BS 476 Pt 22 / EN 1634-1 / GB 12955 / IS 3614 Pt II অনুযায়ী হতে হবে এবং সেলফ-ক্লোজিং ও পজিটিভ ল্যাচিংযুক্ত হবে। ফায়ার-রেটেড ওয়ালে ডাক্ট ঢুকলে ≤2hr ওয়ালে 1.5hr এবং ≥3hr ওয়ালে 3hr ফায়ার ড্যাম্পার লাগবে।',
    auditCheck: 'ফায়ার ব্যারিয়ার স্ল্যাব-টু-স্ল্যাব পূর্ণ কি না, ফায়ার ডোর নিজে বন্ধ হয়ে ল্যাচ হয় কি না এবং AC ডাক্টে ফায়ার ড্যাম্পার আছে কি না দেখুন।',
    keywords: 'fire barrier door nfpa 252 bs 476 en 1634 self closing latching window 257 damper 1.5hr ফায়ার ডোর ড্যাম্পার'
  },
  {
    id: 'rsc_p4_shafts_openings_penetrations',
    standard: 'RSC',
    topic: 'Fire Construction',
    title: 'Shafts, Opening Protectives & Through-Penetration Firestops',
    clause: 'RSC Technical Guidelines V1.0 • Part 4, Sec 4.5.7, 4.6 & 4.7',
    limits: 'Shaft ≥4 Stories: 2 hr, ≤3 Stories: 1 hr | Door Rating: 3→3, 2→1.5, 1→0.75, Exit 1→1 hr | Pipe ≤150mm Mortar OK',
    summary: '৪+ তলা সংযুক্ত শ্যাফট ≥২ ঘণ্টা এবং ≤৩ তলা ≥১ ঘণ্টা ফায়ার-রেটেড হবে। ওপেনিং প্রোটেক্টিভ: ৩ ঘণ্টা ব্যারিয়ারে ৩ ঘণ্টা, ২ ঘণ্টায় ১.৫ ঘণ্টা, ১ ঘণ্টায় ¾ ঘণ্টা এবং ১ ঘণ্টা এক্সিট/শ্যাফটে ১ ঘণ্টা দরজা লাগবে। সব পেনিট্রেশন ASTM E814 লিস্টেড ফায়ারস্টপ দিয়ে সিল করতে হবে (তবে কংক্রিট/ম্যাসনরি দেয়াল বা ফ্লোরে ≤150 mm ব্যাসের ও ≤0.0929 m² এরিয়ার ধাতব পাইপ/কনডুইটে পূর্ণ পুরুত্বে কংক্রিট/গ্রাউট/মর্টার দেওয়া যাবে)।',
    auditCheck: 'পাইপ/কেবল ওয়াল ও ফ্লোর ক্রসিংয়ে ASTM E814 ফায়ারস্টপ বা পূর্ণ পুরুত্বের মর্টার/কংক্রিট সিলিং ও ফায়ার ডোরের রেটিং প্লেট দেখুন।',
    keywords: 'shaft 2hr 1hr opening protective firestop astm e814 penetration 150mm 0.0929 m2 শ্যাফট ফায়ারস্টপ'
  },

  // ================= RSC V1.0: PART 5 (FIRE PROTECTION SYSTEMS) =================
  {
    id: 'rsc_p5_sprinklers',
    standard: 'RSC',
    topic: 'Fire Systems',
    title: 'Automatic Sprinklers: NFPA 13, Storage Clearance & Solid Shelves',
    clause: 'RSC Technical Guidelines V1.0 • Part 5, Sec 5.3',
    limits: 'Required > 23 m (75 ft) | Storage Clearance ≥ 460 mm (18 in.) | Solid Shelf ≤ 760 mm (30 in.) or ≥50% Open',
    summary: 'অকুপাইড ফ্লোর >23 m (75 ft) হলে পুরো ভবনে NFPA 13 অনুযায়ী হাইড্রোলিক্যালি ক্যালকুলেটেড স্প্রিংকলার বসাতে হবে (পাইপ শিডিউল নিষিদ্ধ); ডিজাইন CSO রিভিউ ও অ্যাক্সেপ্ট্যান্স টেস্ট RSC সাক্ষী থাকবে। সব ভালভ ফায়ার অ্যালার্ম প্যানেলে ইলেকট্রিক্যালি সুপারভাইজড হতে হবে ও NFPA 25 অনুযায়ী ITM চলবে। স্প্রিংকলার ডিফ্লেক্টর থেকে স্টোরেজের টপ ≥460 mm (18 in.) ফাঁকা রাখতে হবে; র‍্যাকে সলিড শেল্ফ (>760 mm) থাকলে ইন-র‍্যাক স্প্রিংকলার বা ≥৫০% ওপেনিং লাগবে।',
    auditCheck: 'স্প্রিংকলার হেড থেকে মালামালের উচ্চতা ≥১৮ ইঞ্চি ফাঁকা আছে কি না, ভালভ সুপারভাইজড কি না এবং সলিড শেল্ফ র‍্যাকিং নিয়ম মানছে কি না দেখুন।',
    keywords: 'sprinkler nfpa 13 25 23m 75ft 460mm 18in clearance solid shelf rack 760mm valve স্প্রিংকলার'
  },
  {
    id: 'rsc_p5_standpipes',
    standard: 'RSC',
    topic: 'Fire Systems',
    title: 'Standpipe Systems: Class III / Class I & 450 kPa (65 psi) Pressure',
    clause: 'RSC Technical Guidelines V1.0 • Part 5, Sec 5.4',
    limits: 'Required > 10 m (33 ft) | Class III (40mm + 65mm) or Class I (if Sprinklered) | Min 450 kPa (65 psi) Remote',
    summary: 'সর্বোচ্চ অকুপাইড ফ্লোর গ্রেডের >10 m (33 ft) উপরে বা নিচে হলে Class III স্ট্যান্ডপাইপ (হোজসহ 40 mm + 65 mm কানেকশন) বসাতে হবে। পুরো ভবন স্প্রিংকলারযুক্ত হলে কেবল Class I (65 mm) যথেষ্ট। NFPA 14 অনুযায়ী হাইড্রোলিক্যালি সবচেয়ে দূরবর্তী হোজ কানেকশনে ন্যূনতম 450 kPa (65 psi) চাপ থাকতে হবে। সব সিঁড়িঘরের প্রতিটি ফ্লোর ও অকুপ্যায়েবল ছাদে হোজ কানেকশন রাখতে হবে।',
    auditCheck: 'সব সিঁড়িতে ও ছাদে স্ট্যান্ডপাইপ ল্যান্ডিং ভালভ, চাপ (≥65 psi) ও CSO অনুমোদিত শপ ড্রয়িং/হাইড্রোলিক ক্যালকুলেশন দেখুন।',
    keywords: 'standpipe class iii i 10m 33ft 450 kpa 65 psi nfpa 14 hose connection stairwell স্ট্যান্ডপাইপ'
  },
  {
    id: 'rsc_p5_water_supply',
    standard: 'RSC',
    topic: 'Fire Systems',
    title: 'Fire Water Supply, Pumps, Tanks & FSCD Siamese Connections',
    clause: 'RSC Technical Guidelines V1.0 • Part 5, Sec 5.5',
    limits: 'NFPA 20 (Pumps), NFPA 22 (Tanks), NFPA 24 (Mains) | Roof Tank Part 8 Check | FSCD Siamese Inlet & Outlet',
    summary: 'ফায়ার ওয়াটার সাপ্লাই BNBC-এর বদলে NFPA 20 (ফায়ার পাম্প), NFPA 22 (ওয়াটার ট্যাংক) ও NFPA 24 (আন্ডারগ্রাউন্ড মেইন) অনুযায়ী হতে হবে। ছাদে নতুন ওয়াটার ট্যাংক বসাতে হলে Part 8 স্ট্রাকচারাল কমপ্লায়েন্স লাগবে। ফায়ার ব্রিগেডের পাম্পার সাপোর্টের জন্য সায়ামিজ (Siamese) ইনলেট ও গ্রাউন্ড/আন্ডারগ্রাউন্ড ট্যাংক থেকে পানি টানার আউটলেট কানেকশন বাংলাদেশ ফায়ার সার্ভিস (FSCD) থ্রেড স্ট্যান্ডার্ডে হতে হবে।',
    auditCheck: 'ফায়ার পাম্প রুম, রিজার্ভ ট্যাংক ডিউরেশন, FSCD সায়ামিজ কানেকশন ও CSO/RSC টেস্ট ডকুমেন্ট যাচাই করুন।',
    keywords: 'water supply fire pump nfpa 20 22 24 siamese fscd roof tank পাম্প ট্যাংক'
  },
  {
    id: 'rsc_p5_extinguishers',
    standard: 'RSC',
    topic: 'Fire Systems',
    title: 'Portable Fire Extinguishers: Spacing & Mounting Height',
    clause: 'RSC Technical Guidelines V1.0 • Part 5, Sec 5.6 (NFPA 10 Sec 6.1.3.8)',
    limits: 'Max Travel Distance ≤ 30 m (100 ft) | Top ≤ 1.53 m (5 ft) for ≤18.14 kg | Top ≤ 1.07 m (3.5 ft) for >18.14 kg',
    summary: 'BNBC 2020 ও NFPA 10 অনুযায়ী সব ফ্লোরে পোর্টেবল ফায়ার এক্সটিংগুইশার বসাতে হবে যাতে যেকোনো স্থান থেকে নিকটতম ইউনিটের ট্রাভেল ডিস্ট্যান্স ≤30 m (100 ft) হয়। মোট ওজন ≤18.14 kg (40 lb) হলে এক্সটিংগুইশারের উপরিভাগ ফ্লোর থেকে ≤1.53 m (5 ft) এবং >18.14 kg হলে (চাকাযুক্ত ছাড়া) ≤1.07 m (3.5 ft) উচ্চতায় স্থাপন করতে হবে।',
    auditCheck: 'এক্সটিংগুইশারের মধ্যবর্তী দূরত্ব (≤30 m), মাউন্টিং উচ্চতা (5 ft / 3.5 ft), প্রেসার গেজ ও মাসিক/বাৎসরিক ট্যাগ দেখুন।',
    keywords: 'portable fire extinguisher nfpa 10 30m 100ft 1.53m 5ft 1.07m 18.14kg এক্সটিংগুইশার'
  },
  {
    id: 'rsc_p5_fire_alarm',
    standard: 'RSC',
    topic: 'Fire Alarm',
    title: 'Fire Alarm & Detection Systems, Evacuation & Air Handling',
    clause: 'RSC Technical Guidelines V1.0 • Part 5, Sec 5.7 & Part 13, Sec 13.10.2',
    limits: 'G2 / Assembly / Hazardous / High-Rise: Auto Alarm | NFPA 72 ITM | Total Evacuation | AHU Smoke: NFPA 90A',
    summary: 'আরএমজি ফ্যাক্টরি (G2), অ্যাসেম্বলি (E), হ্যাজার্ডাস (J) ও হাই-রাইজে অটোমেটিক ফায়ার অ্যালার্ম ও ডিটেকশন বাধ্যতামূলক; B2 (>২ তলা), অফিস (≥৩ তলা), লো-হ্যাজার্ড, স্টোরেজ ও মিসেলেনিয়াসে অন্তত ম্যানুয়াল অ্যালার্ম লাগবে (পুরো ফ্লোরে স্প্রিংকলার ওয়াটার ফ্লো থাকলে স্মোক/হিট ডিটেক্টর বাদ দেওয়া যায়)। ম্যানুয়াল বক্স, ওয়াটার ফ্লো বা ২টি ডিটেক্টর সক্রিয় হলে পুরো ভবনে টোটাল ইভাকুয়েশন হবে। অ্যানানসিয়েটর সার্বক্ষণিক লোকযুক্ত স্থানে থাকবে এবং AHU-তে NFPA 90A ডাক্ট স্মোক ডিটেক্টর বসবে।',
    auditCheck: 'সব অকুপেন্সি অনুযায়ী অ্যালার্ম টাইপ, টোটাল ইভাকুয়েশন সাউন্ডার, ২৪/৭ মনিটরিং অ্যানানসিয়েটর ও NFPA 72 টেস্ট লগ দেখুন।',
    keywords: 'fire alarm detection nfpa 72 90a smoke heat sprinkler water flow evacuation g2 annunciator ফায়ার অ্যালার্ম'
  },
  {
    id: 'rsc_p5_vents_lifts_cooking',
    standard: 'RSC',
    topic: 'Fire Systems',
    title: 'Smoke/Heat Vents, Fire Lifts (ASME A17.1) & Cooking (NFPA 96)',
    clause: 'RSC Technical Guidelines V1.0 • Part 5, Sec 5.8–5.10',
    limits: 'Vents NOT Linked to Fire Alarm | Fire Lift Phase 1 & 2 Recall (ASME A17.1) | Grease Cooking: NFPA 96',
    summary: 'নতুন/অন্তর্বর্তী ভবনে BNBC Pt 4 Sec B2 অনুযায়ী স্মোক ও হিট ভেন্ট বসাতে হবে, তবে এগুলো অটো ফায়ার অ্যালার্মের সাথে ইন্টারকানেক্ট করা যাবে না (স্প্রিংকলারযুক্ত বিদ্যমান ভবনে ভেন্ট ম্যানুয়াল-অনলি করতে হবে)। হাই-রাইজ ও FSCD নির্ধারিত ভবনে ফায়ার লিফট (Part 4.5.7 শ্যাফটে) ও নতুন/অন্তর্বর্তীতে ASME A17.1 Phase 1 ও Phase 2 রিকল থাকতে হবে। গ্রিজ-বাষ্প সৃষ্টিকারী রান্নায় NFPA 96 হুড ভেন্টিলেশন ও সাপ্রেশন বাধ্যতামূলক।',
    auditCheck: 'স্প্রিংকলারযুক্ত ভবনে ভেন্ট ম্যানুয়াল করা হয়েছে কি না, ফায়ার লিফট Phase 1/2 রিকল ও রান্নাঘরে NFPA 96 সিস্টেম দেখুন।',
    keywords: 'smoke heat vent fire lift elevator asme a17.1 phase 1 2 recall cooking nfpa 96 লিফট ভেন্ট'
  },

  // ================= RSC V1.0: PART 6 (MEANS OF EGRESS) =================
  {
    id: 'rsc_p6_egress_separation_finish',
    standard: 'RSC',
    topic: 'Egress',
    title: 'Egress Separation, Interior Finish, Headroom & Walking Surfaces',
    clause: 'RSC Technical Guidelines V1.0 • Part 6, Sec 6.3.1–6.3.7',
    limits: 'Corridor >30 occ: 1 hr | Exits: 1 hr (≤3 fl), 2 hr (≥4 fl) | FSI ≤ 75, SDI ≤ 450 | Headroom ≥ 2.3m (2.03m proj)',
    summary: '>৩০ জনের এক্সিট এক্সেস করিডোর ১-ঘণ্টা রেটেড (স্প্রিংকলার থাকলে ব্যতিক্রম); ≤৩ তলা এক্সিট ১-ঘণ্টা এবং ≥৪ তলা ২-ঘণ্টা রেটেড হবে। এক্সটেরিয়র সিঁড়ির ওয়াল রেটিং সিঁড়ির উভয় প্রান্তে 3.05 m (10 ft) বাড়াতে হবে। এক্সিট ইন্টেরিয়র ফিনিশ ASTM E84 অনুযায়ী FSI ≤75 ও Smoke ≤450। হেডরুম ≥2.3 m (প্রজেকশন ও সিঁড়িতে ≥2.03 m); হাঁটার ঢাল ≤1:20, হঠাৎ লেভেল পরিবর্তন ≤¼ ইঞ্চি (বেভেল ≤½ ইঞ্চি), >535 mm পরিবর্তন সিঁড়ি/র‍্যাম্প ও >760 mm খোলা পাশে গার্ড লাগবে।',
    auditCheck: 'সিঁড়ি ও করিডোরের ফায়ার-রেটিং, হেডরুম (≥২.০৩–২.৩ মি.), স্লিপ রেজিস্ট্যান্স ও এক্সটেরিয়র সিঁড়ির ১০ ফিট দেয়াল রেটিং দেখুন।',
    keywords: 'corridor exit enclosure exterior stair 3.05m 10ft headroom 2.3m 2.03m astm e84 75 450 সিঁড়ি করিডোর'
  },
  {
    id: 'rsc_p6_occupant_load_widths',
    standard: 'RSC',
    topic: 'Egress',
    title: 'RMG Occupant Load (2.3 m²/person) & Minimum Egress Widths',
    clause: 'RSC Technical Guidelines V1.0 • Part 6, Sec 6.4–6.5 (BNBC Table 4.3.2)',
    limits: 'RMG Load: 2.3 m² (25 ft²)/occ | Aisle ≥ 0.9 m | Door ≥ 0.8m (Ex) / 1.0m (Int/New) | Stair ≥ 0.9m (Ex) / 1.5m (Int/New)',
    summary: 'RMG ফ্যাক্টরিতে অকুপ্যান্ট লোড ২.৩ m² (২৫ sq ft) প্রতি জন (বাস্তব সংখ্যা অনুযায়ী কমবেশি হতে পারে) এবং প্রতিটি প্রোডাকশন/অ্যাসেম্বলি ফ্লোরের মেইন এক্সিটের কাছে অকুপ্যান্ট লোড সাইন টাঙাতে হবে। আইলের ক্লিয়ার প্রস্থ ≥0.9 m (36 in.); দরজা ≥0.8 m (বিদ্যমান) / ≥1.0 m (অন্তর্বর্তী ও নতুন); সিঁড়ি ≥0.9 m (বিদ্যমান) / ≥1.5 m (অন্তর্বর্তী/নতুন ইন্ডাস্ট্রিয়াল) / ≥2.0 m (অ্যাসেম্বলি)। অন্তর্বর্তী ভবনে একটি এক্সিট বন্ধ হলে ≥৫০% ক্যাপাসিটি থাকতে হবে।',
    auditCheck: 'ফ্লোরে অকুপ্যান্ট লোড পোস্ট করা আছে কি না, আইল ≥৩৬ ইঞ্চি ফাঁকা কি না এবং BNBC Table 4.3.2 অনুযায়ী প্রস্থ পর্যাপ্ত কি না মাপুন।',
    keywords: 'occupant load 2.3 m2 25 ft2 aisle 0.9m 36in door 0.8m 1m stair 1.5m 2m table 4.3.2 অকুপ্যান্ট আইল'
  },
  {
    id: 'rsc_p6_exit_count_arrangement',
    standard: 'RSC',
    topic: 'Egress',
    title: 'Number of Exits, Single-Exit Table & Diagonal Separation',
    clause: 'RSC Technical Guidelines V1.0 • Part 6, Sec 6.6',
    limits: 'Min 2 Exits (≥3 if >500 occ, ≥4 if >1000 occ) | Separation ≥ 1/2 Diagonal (1/3 if Fully Sprinklered)',
    summary: 'প্রতি ফ্লোরে ও অকুপাইড ছাদে কমপক্ষে ২টি এক্সিট থাকবে; অকুপ্যান্ট লোড >৫০০ হলে ≥৩টি ও >১০০০ হলে ≥৪টি এক্সিট লাগবে। কেবল বিদ্যমান ভবনে Table 6.6.2 (যেমন নিচতলা B/E/F/G/K ≤50 জন & 23 m; ২য় তলা F/G/H ≤30 জন & 23 m) বা ≤৪৯ জনের স্পেস (কমন পাথ সীমার মধ্যে) ১টি এক্সিটে চলতে পারে। ২+ এক্সিট হলে পরস্পরের সরলরৈখিক দূরত্ব ভবনের সর্বোচ্চ কর্ণের (diagonal) ≥½ (সম্পূর্ণ স্প্রিংকলারযুক্ত হলে ≥⅓) হতে হবে।',
    auditCheck: 'প্রতিটি ফ্লোর ও ব্যবহৃত ছাদে এক্সিট সংখ্যা, এক্সিটগুলোর মধ্যবর্তী দূরত্ব (½ বা ⅓ ডায়াগোনাল) ও জনসংখ্যার সীমা যাচাই করুন।',
    keywords: 'number of exits 500 1000 single exit table 6.6.2 diagonal 1/2 1/3 occupied roof এক্সিট দূরত্ব'
  },
  {
    id: 'rsc_p6_doors_locking_reentry',
    standard: 'RSC',
    topic: 'Egress',
    title: 'Doors, Swing, Panic Bars & Stair Re-Entry (>5 Stories)',
    clause: 'RSC Technical Guidelines V1.0 • Part 6, Sec 6.8',
    limits: 'Side-Hinged Only | >50 occ: Swing Out | Panic Bar >49 occ | Re-Entry >5 Stories: Max 4 Intervening Floors',
    summary: 'ইগ্রেস পথে কেবল সাইড-হিঞ্জড সুইং ডোর চলবে (রোল-ডাউন/স্লাইডিং গেট ও শাটার নিষিদ্ধ); >৫০ জন হলে এক্সিট দিকে খুলবে ও সিঁড়ির উপর ঝুলবে না। পালানোর দিকে কোনো তালা/হ্যাস্প/স্লাইড বোল্ট রাখা যাবে না; >৪৯ জনে ইনগ্রেস লক থাকলে প্যানিক বার বাধ্যতামূলক। >৫ তলা ভবনে সিঁড়ির ভেতর থেকে ফ্লোরে পুনঃপ্রবেশ (Re-entry) থাকতে হবে (সর্বোচ্চ ৪টি মধ্যবর্তী ফ্লোর লক রাখা যাবে, টপ বা তার আগের ফ্লোরে খোলা থাকবে ও উভয় পাশে সাইন থাকতে হবে)।',
    auditCheck: 'রোলিং শাটার/তালা খোলা আছে কি না, >৪৯ জনে প্যানিক বার ও >৫ তলায় প্রতি ৪ তলার মধ্যে রি-এন্ট্রি সাইন ও খোলা দরজা চেক করুন।',
    keywords: 'door swing sliding gate shutter lock panic bar 49 50 re-entry 5 stories 4 intervening দরজা প্যানিক বার'
  },
  {
    id: 'rsc_p6_stairs_ramps_guards',
    standard: 'RSC',
    topic: 'Egress',
    title: 'Stair Treads, Bilingual Signs, Ramps, Handrails & Guards',
    clause: 'RSC Technical Guidelines V1.0 • Part 6, Sec 6.9–6.12',
    limits: 'Riser ≤ 215mm (51mm/25mm tol) | Handrail 865–965mm | Guard 1067mm (New/Int/Roof) / 760mm (Ex) | Ramp 1:12/1:8',
    summary: 'বিদ্যমান সিঁড়ি অদাহ্য হতে হবে; সর্বোচ্চ রাইজার 215 mm (8.5 in.), টপ/বটম ধাপের পার্থক্য ≤51 mm ও মাঝের ধাপ ≤25 mm হতে হবে। >2.2 m চওড়া সিঁড়িতে মাঝখানেও হ্যান্ড্রেইল লাগবে। প্রতিটি সিঁড়ির দরজার পাশে বাংলা ও ইংরেজিতে ফ্লোর ও সিঁড়ির নাম (Stair Designation Sign) লাগাতে হবে। র‍্যাম্প ≥1.1 m চওড়া (নতুন ঢাল ≤1:12, বিদ্যমান ≤1:8)। হ্যান্ড্রেইল 865–965 mm (বিদ্যমানে <760 বা >1100 mm হলে বদলাতে হবে)। গার্ড 1067 mm (42 in.) ও ফ্লোর ছাদে ≥1067 mm প্যারাপেট/গার্ড (200 mm গোলক ঢুকবে না)।',
    auditCheck: 'রাইজারের সমতা, বাংলা+ইংরেজি সিঁড়ি সাইন, হ্যান্ড্রেইল উচ্চতা (34–38 in.) ও খোলা পাশ/ছাদের গার্ড উচ্চতা (42 in.) মাপুন।',
    keywords: 'stair riser 215mm bilingual sign ramp 1:12 1:8 handrail 865 965 guard 1067mm 42in 200mm হ্যান্ড্রেইল গার্ড'
  },
  {
    id: 'rsc_p6_travel_distance_enclosures',
    standard: 'RSC',
    topic: 'Egress',
    title: 'Travel Distance (60m/122m), Common Path, Dead End & Discharge',
    clause: 'RSC Technical Guidelines V1.0 • Part 6, Sec 6.13–6.17 (Table 6.13.3)',
    limits: 'G2 Travel: 60m (Detect+Standpipe+Ext) / 122m (Sprinkler+Alarm+Ext) | Common Path 23m / 30m | Discharge ≤50%',
    summary: 'G2 ফ্যাক্টরিতে অটো ফায়ার ডিটেকশন+এক্সটিংগুইশার+স্ট্যান্ডপাইপ থাকলে ট্রাভেল ডিস্ট্যান্স ৬০ m (200 ft) এবং স্প্রিংকলার+অটো অ্যালার্ম+এক্সটিংগুইশার থাকলে ১২২ m (400 ft) পর্যন্ত অনুমোদিত। কমন পাথ ≤23 m (স্প্রিংকলার/H≤30-এ ≤30 m; J-তে ≤8 m)। ডেড-এন্ড করিডোর Table 6.13.3 (G: 50 ft, B/F/K: 20/50 ft, E: 20 ft, H: 50/100 ft, J: নিষিদ্ধ)। সিঁড়ি ও লিফট একসাথে ঘেরা যাবে না (স্মোকপ্রুফ ছাড়া); স্টোরেজ/বেজমেন্ট/সাবস্টেশন/জেনারেটর থেকে এক্সিট এনক্লোজারে ভেস্টিবিউল লাগবে। ইন্টেরিয়র ডিসচার্জ ≤50%।',
    auditCheck: 'সর্বোচ্চ ট্রাভেল ডিস্ট্যান্স, কমন পাথ, ডেড-এন্ড করিডোর, ইউটিলিটি রুমে ভেস্টিবিউল ও এক্সিট ডিসচার্জ সরাসরি বাইরে গিয়েছে কি না দেখুন।',
    keywords: 'travel distance 60m 122m 200ft 400ft common path 23m 30m dead end table 6.13.3 vestibule discharge ট্রাভেল'
  },

  // ================= RSC V1.0: PART 7 & 8 (STRUCTURAL & MATERIALS) =================
  {
    id: 'rsc_p7_mcac_concrete',
    standard: 'RSC',
    topic: 'Structural',
    title: 'Masonry-Chip Aggregate Concrete (MCAC) Rules & Prohibitions',
    clause: 'RSC Technical Guidelines V1.0 • Part 7, Sec 7.1–7.2',
    limits: 'Existing: Core/In-Situ Test (or Calc Waiver) + ≥2% Roof Slope/Seal | New: BANNED in Foundation, Wet & >20m Frame',
    summary: 'বিদ্যমান ফ্যাক্টরিতে ইটের খোয়া (MCAC) ব্যবহৃত হলে কলাম, স্ল্যাব ও শিয়ার ওয়ালের শক্তি ইন-সিটু ও কোর টেস্টে নিশ্চিত করতে হবে (সমস্যা না থাকলে ও সেফটি ফ্যাক্টর ভালো হলে ডিস্ট্রাক্টিভ কোর মওকুফযোগ্য)। খোলা ছাদ/বিম সম্পূর্ণ ওয়াটারপ্রুফ সিল বা ≥২% ড্রেনেজ ঢালযুক্ত হতে হবে। নতুন নির্মাণে ফাউন্ডেশন, গ্রেড বিম, মাটি/পানি/বৃষ্টির সংস্পর্শে থাকা মেম্বার এবং হাই-রাইজ (>20 m) RCC ফ্রেমে MCAC সম্পূর্ণ নিষিদ্ধ।',
    auditCheck: 'ভবনে MCAC থাকলে ড্যাম্পনেস/পানি জমা রোধ ও কোর টেস্ট বা সেফটি ক্যালকুলেশন এবং নতুন হাই-রাইজে স্টোন-চিপ নিশ্চিত করুন।',
    keywords: 'mcac masonry chip aggregate concrete core test 2% slope waterproofing high rise কংক্রিট খোয়া'
  },
  {
    id: 'rsc_p7_material_properties',
    standard: 'RSC',
    topic: 'Structural',
    title: 'Minimum Assumed Material Strengths (Preliminary Analysis)',
    clause: 'RSC Technical Guidelines V1.0 • Part 7, Sec 7.3–7.4',
    limits: 'Stone RC: 16.5 MPa | MCAC: 14.5 MPa | Rebar <2004: 275 MPa (40 ksi), ≥2004: 415 MPa (60 ksi) | Density 23.6 kN/m³',
    summary: 'বিদ্যমান স্ট্রাকচারের প্রিলিমিনারি অ্যানালাইসিসে ASTM টেস্ট করা না হলে এবং স্ট্রাকচারাল ডিস্ট্রেস না থাকলে ন্যূনতম ধরা যায়: স্টোন-চিপ কংক্রিট 16.5 MPa (2370 psi), ম্যাসনরি-চিপ 14.5 MPa (2045 psi), ২০০৪-এর আগের রিবার 275 MPa (40 ksi), ২০০৪ থেকে বর্তমান রিবার 415 MPa (60 ksi), A36 স্ট্রাকচারাল স্টিল 248 MPa (36 ksi) এবং রিইনফোর্সড কংক্রিটের ডেনসিটি 23.6 kN/m³ (150 pcf)।',
    auditCheck: 'প্রিলিমিনারি বা QSEC স্ট্রাকচারাল রিপোর্টে অনুমিত ম্যাটেরিয়াল প্রপার্টিগুলো Sec 7.3 বা ASTM টেস্ট অনুযায়ী সঠিক কি না দেখুন।',
    keywords: 'material strength 16.5 mpa 14.5 mpa 275 415 mpa 40 ksi 60 ksi rebar density 23.6 স্ট্রাকচারাল'
  },
  {
    id: 'rsc_p8_psa_dsa_assessment',
    standard: 'RSC',
    topic: 'Structural',
    title: 'Preliminary & Detailed Structural Assessment (PSA/DSA) & QSEC',
    clause: 'RSC Technical Guidelines V1.0 • Part 8, Sec 8.1–8.5 & 8.31',
    limits: '7 PSA Questions | Pile FoS ≥ 1.5, Shallow FoS ≥ 2.0 | Default Rebar 1% | QSEC: Civil Eng, ≥10 yrs, IEB',
    summary: 'প্রতিটি বিদ্যমান ফ্যাক্টরিতে অরিজিনাল ডকুমেন্ট বা PSA দ্বারা ৭টি প্রশ্নে (ভার্টিক্যাল/ল্যাটারাল লোড পাথ, কলাম/ফ্ল্যাট প্লেট, সেটেলমেন্ট, ফাটল, এক্সটেনশন, ডকুমেন্ট) স্ট্রাকচারাল সেফটি নিশ্চিত করতে হবে। ৫+ বছর পারফর্ম করা পাইল ফাউন্ডেশনে FoS ≥1.5 এবং শ্যালোতে ≥2.0; স্ক্যান ছাড়া কলামে ১% রিবার ধরা যায়। ডিস্ট্রেস থাকলে QSEC (সিভিল ইঞ্জিনিয়ার, ≥১০ বছর অভিজ্ঞতা, IEB সদস্য) দ্বারা ACI 437 / মিনিমাম ৪টি কোর (ACI 562) / UPV / ফেরোস্ক্যান ও ছাদের মোবাইল টাওয়ার উইন্ড চেক করতে হবে।',
    auditCheck: 'PSA-র ৭টি পয়েন্ট, ছাদের টাওয়ার উইন্ড চেক, আস-বিল্ট ড্রয়িং (Sec 8.20) ও QSEC-এর স্বাক্ষরিত সার্টিফিকেশন যাচাই করুন।',
    keywords: 'psa dsa structural assessment 7 questions qsec ieb 10 years fos 1.5 2.0 4 cores aci 562 টাওয়ার'
  },
  {
    id: 'rsc_p8_load_plans_factors',
    standard: 'RSC',
    topic: 'Structural',
    title: 'Factory Load Manager, Floor Load Plans & Alternate Load Factors',
    clause: 'RSC Technical Guidelines V1.0 • Part 8, Sec 8.8–8.17 (Table 8.1)',
    limits: 'Onsite Load Manager | Sewing Floor ≥ 2.0 kN/m² (42 psf) | Table 8.1: 1.2D+1.6L, 1.05D+1.25L+1.0W/E',
    summary: 'প্রতিটি ফ্যাক্টরিতে সার্বক্ষণিক প্রশিক্ষিত Factory Load Manager ও প্রতিটি ফ্লোরে অনুমোদিত Floor Load Plan টাঙানো এবং স্টোরেজ দেয়াল/কলামে লোড মার্কিং থাকা বাধ্যতামূলক। সেলাই ফ্লোরের ন্যূনতম লাইভ লোড 2.0 kN/m² (42 psf); এর বেশি হলে QSEC সার্টিফিকেশন লাগবে। স্ল্যাব/বিম/কলাম মেজারমেন্ট ও মালামাল ওজন নিশ্চিত করলে বিদ্যমান RC ভবনে Table 8.1-এর অল্টারনেট লোড ফ্যাক্টর (1.2D+1.6L; 1.05D+1.25L+1.0W/E) ব্যবহার করা যাবে।',
    auditCheck: 'প্রতি ফ্লোরে দৃশ্যমান Load Plan, স্টোরেজ মার্কিং, Load Manager নিয়োগ ও ৪২ psf-এর বেশি লোড এলাকায় QSEC লেটার দেখুন।',
    keywords: 'load manager floor load plan 2.0 kn/m2 42 psf table 8.1 1.2d 1.6l dead live load লোড প্ল্যান'
  },
  {
    id: 'rsc_p8_seismic_retrofit_docs',
    standard: 'RSC',
    topic: 'Structural',
    title: 'Seismic Bracing (>1.8 kN), Retrofitting, Lab & Roof Drainage',
    clause: 'RSC Technical Guidelines V1.0 • Part 8, Sec 8.18–8.30',
    limits: 'Bracing: Pipes/Racks/Tanks/>1.8 kN (BNBC 2.5.8.1) | Retrofit Firm ≥ 5 yrs | Roof Slope ≥ 1% | CSO 60-Day Notice',
    summary: 'স্টিম, গ্যাস, কেমিক্যাল/প্রসেস পাইপ, স্টোরেজ র‍্যাক, ওয়াটার ট্যাংক ও >1.8 kN ঝুলন্ত ইকুইপমেন্টে BNBC 2.5.8.1 অনুযায়ী সিসমিক ব্রেসিং (ভূমিকম্প রোধী অ্যাংকরিং) বাধ্যতামূলক। যেকোনো বড় সম্প্রসারণ/রেট্রোফিটের আগে CSO-কে নোটিশ ও QSEC ডিজাইন/কনস্ট্রাকশন অবজারভেশন লাগবে; রেট্রোফিট ঠিকাদারের ≥৫ বছরের অভিজ্ঞতা ও টেস্টিং ল্যাবের ASTM E329 অ্যাক্রেডিটেশন থাকতে হবে। ছাদে পানি জমতে পারবে না (≥১% ঢাল ও লো পয়েন্টে ড্রেন, খোলা রিবার সুরক্ষিত)।',
    auditCheck: 'ঝুলন্ত পাইপ/ট্যাংক/র‍্যাকের সিসমিক ব্রেসিং, ছাদের ১% ড্রেনেজ, রেট্রোফিটের CSO অনুমোদন ও ওয়েল্ডিং ইন্সপেক্টর (AWS D1.1) দেখুন।',
    keywords: 'seismic bracing 1.8 kn retrofit 5 years astm e329 aws d1.1 roof slope 1% 60 day সিসমিক রেট্রোফিট'
  },

  // ================= RSC V1.0: PART 9 (CONSTRUCTION PRACTICES & SAFETY) =================
  {
    id: 'rsc_p9_construction_safety',
    standard: 'RSC',
    topic: 'Construction',
    title: 'Fire-Safe Construction (NFPA 241), Hot Work & Standpipes',
    clause: 'RSC Technical Guidelines V1.0 • Part 9, Sec 9.1–9.2',
    limits: 'NFPA 241 | Daily Waste Removal | No Material in Egress | Hot Work Permit (NFPA 51B) + Dedicated Fire Watch',
    summary: 'সকল নির্মাণ/সম্প্রসারণ কাজে NFPA 241 মেনে চলতে হবে: পর্যাপ্ত এস্কেপ ফ্যাসিলিটি, প্রতি শিফট শেষে দাহ্য আবর্জনা ও ধুলো অপসারণ এবং চলমান ভবনের ইগ্রেস বা সিঁড়িতে নির্মাণসামগ্রী রাখা বা পরিবহন নিষিদ্ধ। স্প্রিংকলার সম্পন্ন না হওয়া পর্যন্ত ভবন ব্যবহার নিষিদ্ধ; নির্মাণের সাথে স্ট্যান্ডপাইপ (সর্বোচ্চ ফর্মওয়ার্কের ≤১ ফ্লোর নিচে) তুলতে হবে। হট-ওয়ার্কে NFPA 51B পারমিট ও আলাদা ফায়ার ওয়াচ থাকবে; ফায়ার সেফটি ডিরেক্টরের কাজ বন্ধ করার ক্ষমতা থাকবে।',
    auditCheck: 'চলমান নির্মাণ এলাকায় হট-ওয়ার্ক পারমিট, ফায়ার ওয়াচ, পরিষ্কার এক্সিট পথ এবং স্প্রিংকলার/স্ট্যান্ডপাইপ স্ট্যাটাস দেখুন।',
    keywords: 'construction safety nfpa 241 51b hot work permit fire watch egress waste standpipe কনস্ট্রাকশন'
  },
  {
    id: 'rsc_p9_storage_formwork',
    standard: 'RSC',
    topic: 'Construction',
    title: 'BNBC 2020 Part 7: Material Stacking, 2.5× Test & Formwork',
    clause: 'RSC Technical Guidelines V1.0 • Part 9, Sec 9.3–9.12 (BNBC 2020 Part 7)',
    limits: '60-Day CSO Notice | Stack ≤ 4.5 m, 800mm Passage | 2 DCP + 5kg DCP/Sand | Scaffold 2×/2.5× Load',
    summary: 'BNBC 2020 Part 7 সম্পূর্ণ প্রযোজ্য; সম্প্রসারণের ≥৬০ দিন আগে ডিজাইন রিপোর্টসহ CSO-কে জানাতে হবে। স্ক্যাফোল্ড/সাপোর্ট সন্দেহজনক হলে ২.৫× লাইভ লোড টেস্ট বা বদলাতে হবে। সাইটে মালামালের স্তূপ ≤4.5 m (14.8 ft) উচ্চতা, মাঝে ≥800 mm প্যাসেজ এবং ২টি DCP এক্সটিংগুইশার থাকতে হবে; দাহ্য ম্যাটেরিয়ালে ৫ কেজি DCP ও বালির বালতি লাগবে। ফর্মওয়ার্ক/স্ক্যাফোল্ড সর্বোচ্চ লোডের ২× বহনক্ষম (ওয়েট কংক্রিট 20 kN/m³, লাইভ 1.5–4.0 kPa) হবে এবং এর নিচে কাজ/বসবাস/আশ্রয় নিষিদ্ধ।',
    auditCheck: '৬০ দিনের CSO নোটিশ, সাইটে ৮০০ mm গলি ও ≤৪.৫ মি. স্ট্যাক, DCP/বালির বালতি এবং ফর্মওয়ার্কের নিচে আশ্রয় না নেওয়া যাচাই করুন।',
    keywords: 'bnbc 2020 part 7 60 days 800mm 4.5m dcp sand formwork scaffold 20 kn/m3 2.5x ফর্মওয়ার্ক স্ক্যাফোল্ড'
  },

  // ================= RSC V1.0: PART 10 (BUILDING SERVICES — ELECTRICAL) =================
  {
    id: 'rsc_p10_branch_circuits',
    standard: 'RSC',
    topic: 'Cable',
    title: 'IPS/UPS, Branch Circuits, Long-Run Sizing & 50% Limit',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.1–10.3.1',
    limits: '≥500W Individual Circuit | >15m: +1 Size | >30m (15A): ≥4mm (7/0.036) | No Common Neutral | ≤50% Multi-Outlet',
    summary: 'বিদ্যমান/অন্তর্বর্তীতে BNBC 2006 Part 8 (এবং Part 10 সংশোধনী) প্রযোজ্য। ≥500 W ফিক্সড অ্যাপ্লায়েন্সের জন্য আলাদা সার্কিট লাগবে। OCPD থেকে প্রথম আউটলেট >15 m হলে ন্যূনতম ১ সাইজ বড় তার এবং 15A রিসেপ্ট্যাকল সার্কিট >30 m হলে মিনিমাম 4 mm (7/0.036) তার লাগবে। একাধিক সার্কিটে কমন নিউট্রাল নিষিদ্ধ এবং মাল্টি-আউটলেট সার্কিটে ≤৫০% লোড সীমা মানতে হবে।',
    auditCheck: 'হাই-লোড মেশিনের আলাদা MCB সার্কিট, >15m/>30m রান সাইজিং, নিউট্রাল শেয়ারিং না থাকা ও ≤50% সকেট লোডিং চেক করুন।',
    keywords: 'ips ups branch circuit 500w 15m 30m 4mm 7/0.036 common neutral 50% multi outlet ব্রাঞ্চ সার্কিট'
  },
  {
    id: 'rsc_p10_wiring_conduits_heat',
    standard: 'RSC',
    topic: 'Cable',
    title: 'Horizontal/Vertical Wiring, 600mm Trench & 900mm Heat Rule',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.3.2–10.3.5',
    limits: 'No Diagonal Wiring | Trench 600 mm (24 in) | Heat Clearance 900 mm (36 in) | Floor Conduit Slope 1:1000',
    summary: 'সারফেস বা কনসিল্ড ওয়্যারিং কেবল অনুভূমিক বা উল্লম্ব হবে (কখনোই কোনাকুনি নয়); মেশিন কানেকশন স্টিল পাইপ বা কেবল ট্রেতে থাকবে। গ্রাউন্ড/কম্পাউন্ডে আন্ডারগ্রাউন্ড কেবল GI/PVC পাইপে 600 mm (24 in.) গভীর ট্রেঞ্চে বসাতে হবে (রাস্তা/ফ্লোর ক্রসিং ছাড়া আর্মার্ডে কনডুইট ঐচ্ছিক)। হিট সোর্স থেকে ৯০০ mm (36 in.) দূরে বা শিল্ডেড রাখতে হবে। হেভি-ওয়াল ওয়াটার-গ্রেড PVC পাইপ লার্জ-রেডিয়াস বেন্ড ও সলভেন্ট সিমেন্টে সিল এবং ফ্লোর কনডুইট ১:১০০০ ঢালু হতে হবে।',
    auditCheck: 'কোনাকুনি তার, খোলা ঝুলন্ত মেশিন কেবল, হিট সোর্স থেকে ৯০০ mm দূরত্ব, ৬০০ mm ট্রেঞ্চ ও ফ্লোর কনডুইটের বেন্ড/সিলিং দেখুন।',
    keywords: 'wiring horizontal vertical trench 600mm 24in 900mm 36in heat pvc conduit 1:1000 ট্রেঞ্চ কনডুইট'
  },
  {
    id: 'rsc_p10_sockets_lighting_fittings',
    standard: 'RSC',
    topic: 'Lighting',
    title: 'Socket/Plug Rules, Independent Light Support & >240V Notice',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.3.5.6–10.3.7.5',
    limits: '15/20A Socket: Individual Fuse | 5A Cu Earth ≥ 14 SWG | No False-Ceiling Grid Support | >240V Notice / ≥2m',
    summary: 'AC/ওয়াটার কুলারের প্রতিটি 15/20A সকেটে DB/SDB-তে আলাদা ফিউজ/MCB ও সংলগ্ন সুইচ লাগবে; 5A সকেটের কপার আর্থ ≥14 SWG ও ফেজ তার সুইচ হয়ে যাবে। ইন্ডাস্ট্রিয়াল লাইট পাইপ/স্টিল ব্র্যাকেট/চেইনে ঝুলবে; সেলুলয়েড বা অরক্ষিত দাহ্য শেড সম্পূর্ণ নিষিদ্ধ; লাইট ফিক্সচার কখনোই ফলস সিলিং গ্রিডে নয়, সরাসরি স্ট্রাকচারে সিসমিক ব্রেসিংসহ বসবে। >240V লাইভ অংশ ≥2 m দূরে বা ডেঞ্জার নোটিশযুক্ত হবে ও ৩-ফেজ লোড ব্যালান্সড থাকবে।',
    auditCheck: 'ফলস সিলিং গ্রিডের ওপর লাইট ভর দিয়ে আছে কি না, সকেটের সুইচ/আর্থিং ও >240V এনক্লোজার ওয়ার্নিং নোটিশ দেখুন।',
    keywords: 'socket 15a 20a 5a 14 swg celluloid false ceiling grid seismic >240v 2m balanced সকেট লাইট'
  },
  {
    id: 'rsc_p10_conductors_sld_joints',
    standard: 'RSC',
    topic: 'Cable',
    title: 'Updated SLD, Conductor Sizing, Color ID, Lugs & Joints',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.3.7.6–10.3.8',
    limits: 'Updated As-Built SLD | NFPA 70 / BS 7671 | Phase = Neutral | Cable Lugs ≥ 6 mm² | PIB Tape Connectors',
    summary: 'সকল ভবনে As-Built সিঙ্গেল লাইন ডায়াগ্রাম (SLD) আপডেটেড রাখতে হবে (সব মেইন/সাবমেইন ক্যাবল সাইজ, টাইপ, উৎস, ব্রেকার, ATS ও স্পেশালিস্ট ইকুইপমেন্টসহ)। কপার/অ্যালুমিনিয়াম কন্ডাক্টর NFPA 70 (2011+) বা BS 7671 অনুযায়ী হবে ও ফেজ-নিউট্রাল সমান সাইজের হবে। রঙিন ইনসুলেশন/টেপে লাইন-নিউট্রাল-আর্থ চিহ্নিত করতে হবে। ≥6 mm² স্ট্র্যান্ডেড তারে কেবল সকেট (<6 mm² সোল্ডার্ড/ফেরুল), পোরসেলিন/PVC কানেক্টর + PIB টেপ জয়েন্ট ও এক্সপ্যানশন জয়েন্টে স্ট্রেন সুরক্ষা লাগবে।',
    auditCheck: 'সাইটে আপডেটেড SLD, কালার কোড, ≥6 mm² তারে সকেট/লাগ এবং জংশন বক্সে PIB টেপযুক্ত কানেক্টর আছে কি না দেখুন।',
    keywords: 'sld single line diagram nfpa 70 bs 7671 lug socket 6mm2 pib tape expansion joint এসএলডি'
  },
  {
    id: 'rsc_p10_sub_distribution_boards',
    standard: 'RSC',
    topic: 'Panel',
    title: 'Sub-Distribution Boards (SDB), Mat, Sizes & Service Entry',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.3.9–10.3.10 (BNBC Table 8.1.22)',
    limits: '≥20 SWG Sheet Steel | Mat ≥ Width or 30 in. | Table 8.1.22 Sizes | GI Gooseneck Mast | Separate Telecom',
    summary: 'ইনডোর SDB লোড সেন্টারের কাছে, ≥20 SWG শিট স্টিলের ডাস্ট ও ভার্মিন-প্রুফ হবে এবং সব লাইভ অংশ অদাহ্য কভারে ঢাকা থাকবে। সামনে অদাহ্য ইনসুলেটিং ম্যাট (≥৩০ ইঞ্চি বা বোর্ডের প্রস্থ) রাখতে হবে। দরজায়/ভেতরে সার্কিট ডিরেক্টরি (স্পেয়ার ও লোকেশনসহ), সমান লোড ডিস্ট্রিবিউশন এবং সোল্ডার্ড/ওয়েল্ডেড লাগ থাকবে। এনক্লোজার সাইজ BNBC 2020 Table 8.1.22 (12–48 MCB)। ওভারহেড সার্ভিস এন্ট্রিতে কভার্ড কন্ডাক্টর, GI গুজনেক মাস্ট ও আলাদা টেলিকম এন্ট্রি লাগবে।',
    auditCheck: 'SDB-র ২০ SWG বডি, ৩০ ইঞ্চি ম্যাট, সার্কিট ডিরেক্টরি, সোল্ডার্ড লাগ এবং সার্ভিস এন্ট্রি গুজনেক বেন্ড দেখুন।',
    keywords: 'sdb distribution board 20 swg insulating mat 30 in table 8.1.22 circuit directory gooseneck সার্ভিস এন্ট্রি'
  },
  {
    id: 'rsc_p10_shafts_busduct_firestop',
    standard: 'RSC',
    topic: 'Panel',
    title: 'Electrical Service Shafts, Bus Ducts (BBT) & Fire Sealing',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.4',
    limits: '>6 Stories / >20 m: Shaft ≥ 200×400 mm per 1500 m² | BBT: 200–3000 A | RCC/Fireproof Sealing',
    summary: '৬ তলা বা 20 m (65 ft)-এর বেশি ভবনে প্রতি 1500 m² ফ্লোর এরিয়ার জন্য অন্তত একটি 200×400 mm ভার্টিক্যাল ইলেকট্রিক্যাল শ্যাফট (প্রতি ফ্লোরে সহজ এক্সেসসহ) থাকতে হবে এবং এটি স্যানিটারি শ্যাফট থেকে দূরে শুকনো অবস্থায় ও ইট/নন-ইলেকট্রিক্যাল দেয়ালে আলাদা থাকবে। ফিডার বাস ডাক্ট (200–3000A) ভার্মিন ও ড্যাম্প-প্রুফ হবে; ফ্লোর অতিক্রমের ফাঁকা জায়গা RCC স্ল্যাব বা অদাহ্য ফায়ার-রেটেড সিলিং (ভেতর ও বাইরে) দিয়ে বন্ধ করতে হবে যাতে আগুন বা গলিত PVC নিচে না পড়ে।',
    auditCheck: 'ইলেকট্রিক্যাল শ্যাফট শুকনো ও এক্সেসযোগ্য কি না, স্যানিটারি পাইপ আলাদা কি না এবং BBT/শ্যাফটে ফায়ার সিলিং আছে কি না দেখুন।',
    keywords: 'service shaft 200x400 1500m2 sanitary bus duct bbt 200 3000a rcc fire sealing শ্যাফট বাস ডাক্ট'
  },
  {
    id: 'rsc_p10_substation_loc_area',
    standard: 'RSC',
    topic: 'Substation',
    title: 'Substation Capacity (70%), Location, Soak Pit & Ventilation',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.5.1–10.5.3 & Part 3, Sec 3.4.2.1.4',
    limits: 'Load Factor 70% | No Basement (New 11/0.4 kV) | >2000L Oil: Soak Pit | Height 3.0–3.6m | Table 8.2.8 / 8.1.23',
    summary: 'নতুন ও অন্তর্বর্তীতে ৭০% লোড ফ্যাক্টরে সাবস্টেশন সাইজ করতে হবে। ফ্লোর বন্যার লেভেলের উপরে ও রাস্তা থেকে সরাসরি প্রবেশযোগ্য হবে; নতুন 11kV/0.4kV সাবস্টেশন বেজমেন্টে বসানো যাবে না। >2000 L তেলের ট্রান্সফরমারে সোক পিট (বৃষ্টির পানি রোধসহ) এবং নন-হাই-রাইজে ২-ঘণ্টা ফায়ার রেটিং বা ৩ মিটার দূরত্ব লাগবে। উচ্চতা 3.0–3.6 m ও এরিয়া BNBC 2006 Table 8.2.8 (1×400: 45 m²) / BNBC 2020 Table 8.1.23। পাওয়ার ফ্লো লেআউট (HT→Xfmr→LT), গেটের কাছে HT মিটারিং ও নিচে লুভার + উপরে এক্সহস্ট ফ্যান দিয়ে ক্রস-ভেন্টিলেশন থাকবে।',
    auditCheck: 'বেজমেন্ট অবস্থান, বন্যা লেভেল, সোক পিট, ২-ঘণ্টা রেটিং, HT মিটারিং অবস্থান ও ক্রস-ভেন্টিলেশন পরীক্ষা করুন।',
    keywords: 'substation 70% basement 11kv 2000l soak pit 3.6m table 8.2.8 8.1.23 ventilation ht lt সাবস্টেশন'
  },
  {
    id: 'rsc_p10_substation_clearance_ip21',
    standard: 'RSC',
    topic: 'Substation',
    title: 'Substation Working Clearance (1.07m), IP21 & No-Storage Rule',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.5.2.7 & 10.5.3',
    limits: 'Min Clearance: 1.07 m (3 ft 6 in) | Dry-Type Min IP21 | Obstructions Counted | Zero Storage',
    summary: 'বিদ্যমান ও অন্তর্বর্তী ভবনে সাবস্টেশনের ভেতরে অপারেশন ও মেইনটেন্যান্সের জন্য ≥1.07 m (3 ft 6 in) অবাধ জায়গা থাকতে হবে (নতুন ভবনে BNBC 2020 Sec 1.3.18.3(b))। ড্রাই-টাইপ ট্রান্সফরমারে মিনিমাম IP21 এনক্লোজার লাগবে এবং ক্লিয়ারেন্স পরিমাপে কনজারভেটর ট্যাংক, ইনলেট নজল, বেস, ভার্টিক্যাল কেবল ল্যাডার ও ফ্লোর কেবলকে বাধা হিসেবে গণ্য করে তার বাইরের প্রান্ত থেকে মাপতে হবে। সাবস্টেশনে কোনো মালামাল রাখা যাবে না।',
    auditCheck: 'কনজারভেটর/নজল/কেবল ল্যাডারসহ চারপাশে ≥১.০৭ মিটার ক্লিয়ারেন্স, IP21 কভারিং ও জিরো স্টোরেজ নিশ্চিত করুন।',
    keywords: 'substation clearance 1.07m 3ft 6in ip21 dry oil conservator ladder zero storage ক্লিয়ারেন্স'
  },
  {
    id: 'rsc_p10_switchgear_xfmr_motors',
    standard: 'RSC',
    topic: 'Substation',
    title: 'HV/LV Switchgear, Transformers & Motors (>0.376 kW)',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.6',
    limits: 'HV Barrier & Ring Interlock | Dry Xfmr in Fire Risk | Motors >0.376 kW: OCPD + No-Volt Restart Prevention',
    summary: 'HV সুইচগিয়ার ব্যাংক ও ৩-বাস-সেকশন ফায়ার ব্যারিয়ারে আলাদা ও রিং-মেইনে ইন্টারলকিং সুইচ থাকবে। LV সুইচগিয়ারে ট্রান্সফরমার অনুযায়ী ব্রেকিং ক্যাপাসিটি ও PFI ক্যাপাসিটার সুইচগিয়ার লাগবে। আগুন ছড়ানোর ঝুঁকি/দাহ্য বস্তু থাকলে ড্রাই-টাইপ ট্রান্সফরমার ও স্টেপ-আপে নিউট্রালসহ লিংকড সুইচ বসাতে হবে। >0.376 kW প্রতিটি মোটরে ওভারকারেন্ট প্রোটেকশন, ভোল্টেজ ড্রপ/ফেইলিওরের পর অটো-রিস্টার্ট প্রতিরোধক ব্যবস্থা ও স্টেশনারি মোটর ফ্রেমে আর্থিং বাধ্যতামূলক।',
    auditCheck: 'HV সুইচগিয়ার ইন্টারলক/ব্যারিয়ার, PFI ব্রেকার, মোটরের নো-ভোল্ট রিলিজ ও মোটর ফ্রেম আর্থিং যাচাই করুন।',
    keywords: 'hv lv switchgear interlock transformer bus coupler motor 0.376 kw restart frame earth সুইচগিয়ার মোটর'
  },
  {
    id: 'rsc_p10_main_switchboards_dbs',
    standard: 'RSC',
    topic: 'Panel',
    title: 'Main Switchboards, Metal-Clad Gear & Distribution Boards',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.7',
    limits: '1m (39in) Front Clear | No Open Boards | Max Height 2m (6.5ft) | ≥2.5m from Wash Unit | "Danger 400 Volts"',
    summary: 'সাপ্লাই এন্ট্রির কাছে মেটাল-ক্লাড/ইনসুলেটেড মেইন সুইচ ও ফায়ারম্যানদের সহজ এক্সেসে মেইন বোর্ড থাকবে; ওপেন সুইচবোর্ড ও নিউট্রাল তারে কোনো ব্রেক (সুইচ/ফিউজ) নিষিদ্ধ। ভেজা/ধুলো-গ্যাস স্থানে টোটালি এনক্লোজড/ফ্লেমপ্রুফ হবে এবং গ্যাস স্টোভ/সিঙ্ক/ওয়াশিং ইউনিট থেকে ≥2.5 m (8 ft) দূরে বসাতে হবে। সব সুইচবোর্ড/সুইচগিয়ার/DB-এর সামনে ≥1 m (39 in.) ক্লিয়ারেন্স ও DB-র উচ্চতা ≤2 m (6.5 ft) হবে; ২+ মিডিয়াম-ভোল্টেজ DB ≥2 m দূরে বা ইন্টারলকড + "Danger 400 Volts" মার্কিংযুক্ত হবে।',
    auditCheck: 'প্যানেলের সামনে ১ মি. ক্লিয়ারেন্স, ২ মি. উচ্চতা, ওপেন বোর্ড ও ওয়াশ এরিয়া (২.৫ মি.) থেকে দূরত্ব এবং "Lighting/Power" লেবেল দেখুন।',
    keywords: 'main switchboard metal clad 1m 39in 2m 6.5ft 2.5m 8ft danger 400 volts neutral break সুইচবোর্ড'
  },
  {
    id: 'rsc_p10_standby_gen_changeover',
    standard: 'RSC',
    topic: 'Generator',
    title: 'Standby Generator Room, Fuel, Exhaust & Changeover (1.25×)',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.8 (BNBC Table 8.2.9) & Sec 3.4.2.1.3',
    limits: 'Fuel ≤ 2500 L | 1.07m Access | Changeover ≥ 1.25× Main CB | Lift ≤ 60s | 2-hr Room | Non-Flammable Exhaust',
    summary: 'জেনারেটর ক্যাপাসিটি সব এসেনশিয়াল লোডের স্টার্টিং কারেন্ট একসাথে নিতে সক্ষম হবে ও ফ্রেমে ডুপ্লিকেট আর্থিং থাকবে। লিফট ৬০ সেকেন্ডে স্ট্যান্ডবাই পাওয়ারে যাবে। জেনারেটর রুম ২-ঘণ্টা রেটেড (বা বাইরে ৩ মি.), ইনডোর ফুয়েল ট্যাংক ≤2500 L (কন্ট্রোল প্যানেল থেকে দূরে), এক্সহস্ট দক্ষিণ ছাড়া অন্য দিকে ও অদাহ্য ইনসুলেটিং ব্ল্যাংকেটে মোড়ানো, চারপাশে ≥1.07 m (হিট এক্সচেঞ্জার সাইড ছাড়া) ও এরিয়া Table 8.2.9 (25–500 kW: 20–56 m²)। চেঞ্জওভার সুইচ মেইন ব্রেকারের ≥১.২৫× ও ইন্টারলকড হতে হবে।',
    auditCheck: 'ডাবল বডি আর্থিং, এক্সহস্ট ব্ল্যাংকেট, ২৫০০ লি. ট্যাংক, ১.০৭ মি. স্পেস, ৬০ সে. লিফট ও ১.২৫× চেঞ্জওভার রেটিং দেখুন।',
    keywords: 'generator standby 2500l 1.07m 1.25 changeover table 8.2.9 exhaust blanket lift 60s জেনারেটর চেঞ্জওভার'
  },
  {
    id: 'rsc_p10_circuit_protection',
    standard: 'RSC',
    topic: 'Panel',
    title: 'Circuit Protection, Discrimination & Fire Pump Overload Rule',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.9',
    limits: 'Short-Circuit & Overload Protection | Breaker Discrimination | Fuse ≤ Smallest Cable | Fire Pump: No Overload Trip',
    summary: 'সুইচবোর্ড ও DB-তে NFPA 70 / BS 7671 অনুযায়ী শর্ট-সার্কিট ও ওভারকারেন্ট প্রোটেকশন থাকবে। মেইন ও সাব-সার্কিট ব্রেকারে ডিসক্রিমিনেশন (সাব-ব্রেকার আগে ট্রিপ) রাখতে হবে; ফিউজ ক্যারিয়ারে বড় ফিউজ বসানো যাবে না এবং ফিউজ রেটিং সার্কিটের সবচেয়ে চিকন ক্যাবলের ক্যাপাসিটির বেশি হবে না। ফায়ার পাম্পের মতো জরুরি সার্কিটে ওভারলোড ট্রিপ ডিভাইস বাদ দিয়ে কেবল শর্ট-সার্কিট প্রোটেকশন রাখা সুপারিশকৃত।',
    auditCheck: 'ব্রেকার সিলেক্টিভিটি, ফিউজের সাইজ ক্যাবলের সাথে সামঞ্জস্যপূর্ণ কি না এবং ফায়ার পাম্প ফিডার অপ্রয়োজনীয় ওভারলোডে ট্রিপ করে না তা দেখুন।',
    keywords: 'circuit protection discrimination selectivity fuse smallest cable fire pump overload under voltage ব্রেকার ফিউজ'
  },
  {
    id: 'rsc_p10_earthing_system',
    standard: 'RSC',
    topic: 'Earthing',
    title: 'Earthing System: Table 8.1.26, Duplicate 8 SWG Lead & ≤1 Ω',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.10',
    limits: 'Duplicate Cu Lead ≥ 8 SWG (12 mm²) | Electrode ≤ 1 Ω | Cu Rod ≥ 12.7mm | GI Pipe ≥ 50mm | Plate ≥ 600×600×6mm',
    summary: 'ইকুইপমেন্ট ও নন-কারেন্ট ক্যারিং মেটাল আর্থ পটেনশিয়ালে থাকবে। BNBC 2020 Table 8.1.26 অনুযায়ী কপার ECC (অথবা BS 7671 Ch 54 এডিয়াবেটিক সমীকরণ) হবে; কপার আর্থ কন্ডাক্টর সর্বোচ্চ কারেন্ট ক্যারিং কন্ডাক্টরের ≥৫০% হবে। ফাইনাল আর্থ ইলেকট্রোড কানেকশনে অ্যালুমিনিয়াম বা CCA নিষিদ্ধ। ডুপ্লিকেট কপার আর্থিং লিড (≥8 SWG / 12 mm²) দিয়ে ইলেকট্রোডে যাবে; আর্থ রেজিস্ট্যান্স ≤1 Ω। ইলেকট্রোড: ≥12.7mm কপার রড, ≥50mm GI পাইপ বা ≥600×600×6mm কপার প্লেট।',
    auditCheck: 'ডুপ্লিকেট ≥12 mm² কপার লিড, আর্থ ইলেকট্রোড মাপ, ব্রাস নাট-বোল্ট ও ≤১ ওহম রেজিস্ট্যান্স রেকর্ড দেখুন।',
    keywords: 'earthing table 8.1.26 duplicate 8 swg 12mm2 1 ohm copper rod 12.7mm gi 50mm plate 600x600 আর্থিং'
  },
  {
    id: 'rsc_p10_lightning_protection',
    standard: 'RSC',
    topic: 'LPS',
    title: 'Lightning Protection (LPS): Risk Index ≥40, >53m & ≤10 Ω',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.11 (BNBC Table 8.1.2.9)',
    limits: 'Risk ≥ 40 or Height > 53 m (174 ft) | Earth ≤ 10 Ω | New: Copper Only | Down Cond: 1/100m² + 1/300m² (or 30m)',
    summary: 'BNBC Risk Index ≥40 অথবা উচ্চতা >53 m (174 ft) হলে LPS বাধ্যতামূলক (নতুন ভবনে BNBC 2020 Sec 1.3.33)। ছাদের কোনো অংশ এয়ার টার্মিনাল থেকে ≤9 m (30 ft) দূরে থাকবে না। ডাউন কন্ডাক্টর: প্রথম 100 m²-এ ১টি + প্রতি অতিরিক্ত 300 m²-এ ১টি (অথবা প্রতি 30 m পেরিমিটারে ১টি—যেটি কম)। নতুন ভবনে কেবল কপার চলবে (বিদ্যমান/অন্তর্বর্তীতে Cu/Al)। LPS আর্থ রেজিস্ট্যান্স ≤10 Ω ও বিল্ডিং আর্থ+ছাদের সব মেটাল বন্ডেড থাকবে। NFPA 780 / IEC 62305 মিক্স করা যাবে না।',
    auditCheck: 'Risk Index / উচ্চতা, Table 8.1.2.9 অনুযায়ী কন্ডাক্টর (যেমন 20×3mm কপার স্ট্রিপ/12mm রড), বন্ডিং ও ≤১০ ওহম আর্থিং যাচাই করুন।',
    keywords: 'lps lightning risk index 40 53m 174ft 9m 100m2 300m2 10 ohm table 8.1.2.9 nfpa 780 iec 62305 বজ্রপাত'
  },
  {
    id: 'rsc_p10_exit_egress_illumination',
    standard: 'RSC',
    topic: 'Lighting',
    title: 'Exit Signs & Egress Illumination (50 / 10 / 2.5 Lux) & Tests',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.12 & Part 13, Sec 13.12.1',
    limits: 'Exit ≥ 50 lux (0.2 cd/m²) • 90 min/yr | Egress ≥ 10 lux, Aisles ≥ 2.5 lux • 30 min | Battery: Monthly Test',
    summary: 'সকল এক্সিট সাইন সার্বক্ষণিক জ্বলবে (≥50 lux, কন্ট্রাস্ট ≥0.5 অথবা সেলফ-লুমিনাস ≥0.2 cd/m²)। করিডোর, এক্সিট ডোর ও সিঁড়িতে ন্যূনতম 10 lux এবং আইলে 2.5 lux আলো রাখতে হবে। পাওয়ার গেলে এক্সিট সাইনে ≥৯০ মিনিট এবং ইগ্রেস লাইটে ≥৩০ মিনিট (১০ lux) ব্যাকআপ থাকতে হবে। ব্যাটারি চালিত এক্সিট/ইমার্জেন্সি লাইট প্রতি মাসে টেস্ট এবং বছরে ১ বার ফুল ডিউরেশন (৯০/৩০ মিনিট) ফাংশনাল টেস্ট (NFPA 111/110) করতে হবে।',
    auditCheck: 'লাক্স-মিটারে সিঁড়ি/করিডোর (≥১০ lux) ও আইল (≥২.৫ lux) মাপুন এবং মাসিক ও বাৎসরিক ইমার্জেন্সি লাইট টেস্ট লগবুক দেখুন।',
    keywords: 'exit sign egress lighting 50 lux 10 lux 2.5 lux 0.2 cd/m2 90 min 30 min monthly nfpa 110 111 এক্সিট লাইট'
  },
  {
    id: 'rsc_p10_thermography_neta',
    standard: 'RSC',
    topic: 'Testing',
    title: 'Tri-Annual Thermography (ASTM E1934) & NETA ΔT Action Table',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.13.2.2 & 10.13.6.1 (ANSI/NETA MTS-2007 Table 100.18)',
    limits: 'Tri-Annual (3 Yrs) | Load ≥ 40% | ΔT >15°C (Similar) or >40°C (Ambient): Repair Immediately',
    summary: 'প্রতি ৩ বছরে একবার ASTM E1934-99a অনুযায়ী থার্মোগ্রাফিক ইন্সপেকশন করতে হবে (≥৪০% লোডে, প্লাস্টিক/গ্লাস কভার খুলে)। ANSI/NETA MTS-2007 Table 100.18 অনুযায়ী অনুরূপ কম্পোনেন্টে ΔT 1–3°C (তদন্ত), 4–15°C (সময়মতো মেরামত), >15°C (তাৎক্ষণিক মেরামত); অ্যাম্বিয়েন্টের তুলনায় 1–10°C (তদন্ত), 11–20°C (সময়মতো মেরামত), 21–40°C (মনিটর), >40°C হলে অবিলম্বে মেরামত করতে হবে।',
    auditCheck: '৩ বছরের মধ্যে থার্মোগ্রাফি রিপোর্ট, টেস্টের সময় লোড ≥৪০% ছিল কি না, ক্ল্যাম্প-অন লোড টেস্ট ও হট-স্পট রেক্টিফিকেশন দেখুন।',
    keywords: 'thermography infrared astm e1934 neta mts 2007 table 100.18 delta t 40% 15c 40c tri-annual থার্মোগ্রাফি'
  },
  {
    id: 'rsc_p10_megger_earth_tests',
    standard: 'RSC',
    topic: 'Testing',
    title: '2-Year Insulation Resistance (Megger ≥5 MΩ) & Earth Test (≤1 Ω)',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.13.4–10.13.5 & 10.13.8',
    limits: 'Cycle: 2 Years | LT Insulation ≥ 5 MΩ (500V <230V, 1000V 230–400V) | Earth Continuity & Pit-to-Pit ≤ 1 Ω',
    summary: 'নতুন ইন্সটলেশনে চালু করার আগে এবং বিদ্যমান ভবনে প্রতি ২ বছরে একবার মেগার ইনসুলেশন টেস্ট করতে হবে (<230V-এ 500V, 230–400V-এ 1000V DC মেগার)। LT লাইনে ন্যূনতম 5 MΩ হতে হবে (যেকোনো কোরে কম পেলে পুরো ক্যাবল বদলাতে হবে); ট্রান্সফরমার ও সুইচগিয়ারও টেস্ট করতে হবে। সকল ভবনে প্রতি ২ বছরে আর্থ রেজিস্ট্যান্স টেস্ট (কন্টিনিউটি+লিড ≤1 Ω এবং দুই আর্থ সেটের মাঝে ≤1 Ω) করে রেকর্ড সাইটে রাখতে হবে।',
    auditCheck: '২-বছর মেয়াদী মেগার (≥5 MΩ) ও আর্থ রেজিস্ট্যান্স (≤1 Ω) টেস্ট রিপোর্ট, BDS মানদণ্ড ও সাইট রেকর্ডবুক যাচাই করুন।',
    keywords: 'megger insulation 5 mega ohm 500v 1000v earth resistance 1 ohm 2 year cycle bds মেগার ইনসুলেশন'
  },
  {
    id: 'rsc_p10_inspection_checklists',
    standard: 'RSC',
    topic: 'Testing',
    title: 'Substation (33-Pt), MV (15-Pt), Overhead (12-Pt) & Lighting (8-Pt) Checklists',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.13.7.1–10.13.7.4 & 10.14',
    limits: 'Zero Un-terminated Cables | Buchholz/Breather OK | Dual Motor Earth | 3-Pin Earthed Plugs | No Wooden Boxes',
    summary: 'ইন্সপেকশন চেকলিস্ট: (১) সাবস্টেশন/প্যানেলবোর্ডে অ-টার্মিনেটেড ক্যাবল নিষিদ্ধ, ক্লিয়ারেন্স, ফায়ার-ফাইটিং ও রাবার ম্যাট, ট্রান্সফরমার লিক না থাকা, বুখোলজ রিলে/ব্রিদার ও সার্কিট ডিরেক্টরি; (২) MV-তে মোটরে ডুয়েল আর্থ, ক্রেন রেল বন্ডিং, ৪-কোর পোর্টেবল ক্যাবল, বেল্ট গার্ড; (৩) ওভারহেড লাইনে রোড-ক্রসিং গার্ড ও অ্যান্টি-ক্লাইম্বিং ডিভাইস; (৪) লাইটিংয়ে কাঠের বক্স নিষিদ্ধ, ৩-পিন আর্থযুক্ত সকেট, নিউট্রালে ফিউজ না থাকা ও কার্টিজ ফিউজ ব্যবহার। লিফট BNBC Pt 8 Ch 5 ও Sec 5.9 অনুযায়ী।',
    auditCheck: 'প্যানেলের ভেতর খোলা/অ-টার্মিনেটেড তার, কাঠের সুইচবোর্ড, নিউট্রাল ফিউজ, মোটর ডাবল আর্থ ও বেল্ট গার্ড আছে কি না চেক করুন।',
    keywords: 'inspection checklist 33 15 12 8 unterminated cable buchholz wooden box 3-pin cartridge fuse লিফট চেকলিস্ট'
  },
  {
    id: 'rsc_p10_naked_lights_warehouse',
    standard: 'RSC',
    topic: 'Lighting',
    title: 'Naked Lights Ban, Warehouse Luminaires (≤165°C) & NFPA 70E',
    clause: 'RSC Technical Guidelines V1.0 • Part 10, Sec 10.15–10.16',
    limits: 'No Naked Lights in Storage | BN+EN Signs | Enclosed Luminaires ≤ 165°C (329°F) | Stem >300mm Braced | NFPA 70E',
    summary: 'স্টোরেজ ও ফ্যাক্টরিজ রুলস Part 53 এলাকায় কভারবিহীন লাইট (Naked light) নিষিদ্ধ এবং প্রবেশপথে বাংলা ও ইংরেজিতে সাইন রাখতে হবে (স্টোরেজ লাইট খোলা যাবে না)। ওয়্যারহাউসে কেবল NEC 500/503/504/506/510 অনুযায়ী এবং ফিক্সড লুমিনেয়ার ফাইবার/স্ফুলিঙ্গ রোধী এনক্লোজার ও সর্বোচ্চ সারফেস তাপমাত্রা 165°C (329°F) ওয়াটেজ মার্কিংযুক্ত হবে। ক্ষতিগ্রস্ত হওয়ার ঝুঁকি থাকলে গার্ড, >300 mm পেন্ডেন্ট স্টেমে ল্যাটারাল ব্রেসিং, আনসুইচড ও গ্রাউন্ডেড পোর্টেবল লাইট এবং কর্মীদের জন্য NFPA 70E সেফটি প্রোগ্রাম থাকবে।',
    auditCheck: 'গুদামে প্রোটেক্টিভ লাইট কভার, বাংলা+ইংরেজি সাইন, ১৬৫°C মার্কিং, পেন্ডেন্ট ব্রেসিং ও NFPA 70E ট্রেনিং রেকর্ড দেখুন।',
    keywords: 'naked lights warehouse storage 165c 329f nec 503 pendant 300mm portable nfpa 70e নেকেড লাইট গুদাম'
  },

  // ================= RSC V1.0: PART 11 & 12 (ALTERATIONS & EXISTING BUILDINGS) =================
  {
    id: 'rsc_p11_12_alterations_existing',
    standard: 'RSC',
    topic: 'Building Code',
    title: 'Alterations, Change of Use (BNBC 2020 Pt 9) & Existing Buildings',
    clause: 'RSC Technical Guidelines V1.0 • Part 11 (Sec 11.1–11.12) & Part 12 (Sec 12.1)',
    limits: 'Prior CSO Notice for Any Change of Use | Remove Unapproved Structures First | QSEC Structural Analysis',
    summary: 'যেকোনো অল্টারেশন, সম্প্রসারণ বা চেঞ্জ অব ইউজে BNBC 2006 Part 9 বাতিল হয়ে BNBC 2020 Part 9 প্রযোজ্য (বিদ্যমান ভবনের সাধারণ ক্ষেত্রে Part 12 অনুযায়ী BNBC 2006 Part 9)। যেকোনো অংশ বা পুরো ফ্যাক্টরির ব্যবহার (Change of Use) বদলানোর আগে CSO-কে নোটিশ দিতে হবে। সাইটে অনুমোদনহীন নির্মাণ থাকলে নতুন কাজের আগেই তা অপসারণ করতে হবে এবং কোয়ালিফাইড স্ট্রাকচারাল ইঞ্জিনিয়ারের মাধ্যমে অ্যানালাইসিস করাতে হবে; কোনো পরিবর্তন ভবনকে আগের চেয়ে অনিরাপদ করতে পারবে না।',
    auditCheck: 'ফ্লোরের ব্যবহার পরিবর্তনে CSO নোটিফিকেশন, অনুমোদনহীন শেড/কাঠামো অপসারণ এবং QSEC স্ট্রাকচারাল অ্যানালাইসিস দেখুন।',
    keywords: 'alteration change of use bnbc 2020 part 9 existing cso notice unapproved removal পরিবর্তন'
  },

  // ================= RSC V1.0: PART 13 (HUMAN ELEMENT PROGRAMMES) =================
  {
    id: 'rsc_p13_fire_safety_drills_evac',
    standard: 'RSC',
    topic: 'Safety Mgmt',
    title: 'Fire Safety Director, Quarterly Drills, Evacuation & Smoking Ban',
    clause: 'RSC Technical Guidelines V1.0 • Part 13, Sec 13.1–13.5',
    limits: 'Quarterly Fire Drills (BNBC 2020 App A) | Evacuation Maps at Stairs | NFPA 51B Hot Work | BN+EN Smoking Signs',
    summary: 'ফায়ার সেফটি ডিরেক্টর অভ্যন্তরীণ/বাহ্যিক র‍্যালি পয়েন্ট নির্ধারণ, ফায়ার সার্ভিস প্রি-প্ল্যানিং, ত্রৈমাসিক ইন্সপেকশন ও ইকুইপমেন্ট টেস্টিং নিশ্চিত করবেন। সব গার্মেন্টসে ত্রৈমাসিক (৩ মাস অন্তর) ফায়ার ড্রিল করতে হবে। প্রতি ভবনের ইভাকুয়েশন প্ল্যান, সিঁড়ির প্রবেশমুখে ইভাকুয়েশন ম্যাপ ও শারীরিক প্রতিবন্ধী কর্মীদের তালিকা রাখতে হবে। NFPA 51B হট-ওয়ার্ক পারমিট চালু ও ভবনে ধূমপান নিষিদ্ধ (প্রবেশপথে বাংলা ও ইংরেজি সাইন)।',
    auditCheck: 'ত্রৈমাসিক ফায়ার ড্রিল রেকর্ড, সিঁড়িতে ইভাকুয়েশন ম্যাপ, প্রতিবন্ধী সহায়তা তালিকা ও বাংলা-ইংরেজি নো-স্মোকিং সাইন দেখুন।',
    keywords: 'fire safety director quarterly drill evacuation map disabled hot work 51b smoking sign ফায়ার ড্রিল'
  },
  {
    id: 'rsc_p13_housekeeping_storage_itm',
    standard: 'RSC',
    topic: 'Safety Mgmt',
    title: 'Lint Housekeeping, Cutting Tables, Quarterly Inspections & ITM',
    clause: 'RSC Technical Guidelines V1.0 • Part 13, Sec 13.6–13.12',
    limits: 'Lint ≤13mm (46.5m²) / 6mm Dense / 3.2mm Oil | Sprinklers Under >4ft Cutting Tables | Quarterly Doors & Audit',
    summary: 'লিখিত হাউসকিপিং নীতিমালায় লুজ ফ্লাফি লিন্ট ≤13 mm (সর্বোচ্চ 46.5 m²), ডেন্স ≤6 mm ও অয়েল-স্যাচুরেটেড ≤3.2 mm সীমাবদ্ধ থাকবে এবং জাংশন বক্স, বাসবার, কেবল ট্রে ও টানেল লিন্টমুক্ত রাখতে হবে। কাটিং টেবিলের নিচে দাহ্য বস্তু নিষিদ্ধ (স্প্রিংকলারযুক্ত ভবনে >4 ft চওড়া কাটিং টেবিলের নিচেও স্প্রিংকলার লাগবে)। ত্রৈমাসিক সেফটি ইন্সপেকশন ও ফায়ার ডোর (ক্লোজিং/ল্যাচিং/লেবেল) টেস্ট, NFPA 25/72/10/110 অনুযায়ী ITM ও মাসিক ইমার্জেন্সি লাইট টেস্ট বাধ্যতামূলক।',
    auditCheck: 'প্যানেল/ট্রে লিন্টমুক্ত কি না, কাটিং টেবিলের নিচের অবস্থা, ত্রৈমাসিক ফায়ার ডোর টেস্ট লগ ও NFPA 25/72/10/110 ITM রেকর্ড দেখুন।',
    keywords: 'housekeeping lint 13mm 6mm 3.2mm junction box cutting table 4ft quarterly door itm nfpa 25 72 10 110 লিন্ট'
  },

  // ================= NFPA =================
  {
    id: 'nfpa_110_26',
    standard: 'NFPA',
    topic: 'Panel',
    title: 'Working Clearance & Dedicated Electrical Space Around Panels',
    clause: 'NFPA 70 (NEC) • Article 110.26',
    limits: 'Min Depth: 3 ft to 4 ft (by voltage) • Width: ≥ 30 in • Height: 6.5 ft • Dedicated Space: 6 ft above',
    summary: 'প্যানেল বোর্ডের সামনে কমপক্ষে ৩–৪ ফিট ক্লিয়ার ওয়ার্কিং স্পেস রাখতে হবে (কোনো মালামাল রাখা যাবে না)। প্যানেলের ঠিক উপরে ৬ ফিট বা স্ট্রাকচারাল সিলিং পর্যন্ত পানির পাইপ বা এসি ডাক্ট নেওয়া নিষিদ্ধ। 1200 A+ রুমে ২টি এক্সিট বা ডাবল স্পেস লাগবে।',
    auditCheck: 'প্যানেলের ঠিক ওপরে ফায়ার স্প্রিংকলার বা পানির পাইপ আছে কি না (থাকলে ড্রিপ শিল্ড আছে কি না) এবং সামনে ৩ ফিট ফাঁকা আছে কি না দেখুন।',
    keywords: 'panel clearance working space dedicated 110.26 pipe exit প্যানেল ক্লিয়ারেন্স'
  },
  {
    id: 'nfpa_125_rule',
    standard: 'NFPA',
    topic: 'Cable',
    title: '125% Continuous Load & Motor Conductor Sizing Rule',
    clause: 'NFPA 70 (NEC) • Article 210.20 & Article 430.22',
    limits: 'Minimum Conductor & OCPD Rating ≥ 125% of Continuous Load / Motor FLC',
    summary: 'টানা ৩ ঘণ্টা বা তার বেশি সময় চলা কন্টিনিউয়াস লোড এবং সিঙ্গেল মোটরের জন্য ক্যাবল ও প্রোটেকশন ডিভাইস লোডের ফুল-লোড কারেন্টের (FLC) কমপক্ষে ১২৫% ধরে সাইজ করতে হবে।',
    auditCheck: 'মেশিন ও মোটর ফিডারের ক্যাবল কারেন্ট ক্যারিং ক্যাপাসিটি মোটরের 1.25×FLC-এর সমান বা বেশি কি না হিসাব করুন।',
    keywords: 'motor 125% continuous load cable breaker nec মোটর ক্যাবল'
  },
  {
    id: 'nfpa_70e_arcflash',
    standard: 'NFPA',
    topic: 'Substation',
    title: 'Arc Flash Hazard Categories, Boundary & PPE Labeling',
    clause: 'NFPA 70E • Electrical Safety in the Workplace',
    limits: 'Arc Flash Boundary: 1.2 cal/cm² • PPE Cat 1: 4 | Cat 2: 8 | Cat 3: 25 | Cat 4: 40 cal/cm²',
    summary: 'সাবস্টেশন, LT/HT প্যানেল ও MCC-তে আর্ক ফ্ল্যাশ অ্যানালাইসিস অনুযায়ী ইনসিডেন্ট এনার্জি, ওয়ার্কিং ডিস্ট্যান্স এবং প্রয়োজনীয় PPE ক্যাটাগরির লেবেল লাগাতে হবে।',
    auditCheck: 'মেইন প্যানেলে আর্ক-ফ্ল্যাশ ওয়ার্নিং স্টিকার এবং অপারেটরের জন্য রেটেড গ্লাভস/স্যুট ও ইনসুলেটিং টুলস আছে কি না দেখুন।',
    keywords: 'substation panel arc flash ppe boundary nfpa 70e সাবস্টেশন প্যানেল'
  },
  {
    id: 'nfpa_780_lps',
    standard: 'NFPA',
    topic: 'LPS',
    title: 'Lightning Down Conductors & Perimeter Spacing',
    clause: 'NFPA 780 • Standard for Installation of Lightning Protection Systems',
    limits: 'Minimum 2 Down Conductors • Average Perimeter Spacing ≤ 30 m (100 ft)',
    summary: 'যেকোনো ভবনে কমপক্ষে ২টি ডাউন কন্ডাক্টর থাকতে হবে এবং ভবনের চারপাশের পেরিমিটার বরাবর ডাউন কন্ডাক্টরগুলোর গড় দূরত্ব ৩০ মিটারের বেশি হওয়া যাবে না।',
    auditCheck: 'ডাউন কন্ডাক্টরের সংখ্যা, দূরত্ব এবং প্রতিটি ডাউন কন্ডাক্টরের নিচে ডেডিকেটেড আর্থ পিট আছে কি না দেখুন।',
    keywords: 'lps lightning down conductor spacing nfpa 780 বজ্রপাত'
  },

  // ================= IEC =================
  {
    id: 'iec_62305_lps',
    standard: 'IEC',
    topic: 'LPS',
    title: 'LPS Classes (I–IV), Rolling Sphere Radius & Mesh Size',
    clause: 'IEC 62305-2 & IEC 62305-3',
    limits: 'Rolling Sphere: I=20m, II=30m, III=45m, IV=60m | Mesh: I=5×5m, II=10×10m, III=15×15m, IV=20×20m',
    summary: 'রিস্ক অ্যাসেসমেন্ট (IEC 62305-2) করে বিল্ডিংয়ের LPS ক্লাস নির্ধারণ করতে হয়। রোলিং স্ফিয়ার ও মেশ সাইজ ক্লাস অনুযায়ী নির্ধারিত হয় (ফ্যাক্টরিতে সাধারণত Class I বা II)।',
    auditCheck: 'ছাদের এয়ার টার্মিনাল/মেশ গ্রিড নির্ধারিত রোলিং স্ফিয়ার ব্যাসার্ধ অনুযায়ী পুরো ভবন কভার করছে কি না দেখুন।',
    keywords: 'lps lightning rolling sphere mesh class iec 62305 বজ্রপাত'
  },
  {
    id: 'iec_rcd_30ma',
    standard: 'IEC',
    topic: 'Panel',
    title: 'RCD / RCCB / RCBO Protection (30 mA Life Safety)',
    clause: 'IEC 60364-4-41 & IEC 60755',
    limits: 'Rated Residual Operating Current IΔn ≤ 30 mA for Sockets & Wet/Portable Loads',
    summary: 'মানুষের প্রাণরক্ষার (Direct/Indirect Contact) জন্য সকেট আউটলেট, বাথরুম, পোর্টেবল মেশিন ও ভেজা পরিবেশের সার্কিটে সর্বোচ্চ ৩০ মিলি-অ্যাম্পিয়ার (30 mA) সংবেদনশীল RCD/RCCB/RCBO ব্যবহার বাধ্যতামূলক।',
    auditCheck: 'সকেট, ড্রিঙ্কিং ওয়াটার কুলার এবং পোর্টেবল ইকুইপমেন্টের DB-তে 30 mA RCCB আছে কি না এবং টেস্ট বাটনে কাজ করে কি না দেখুন।',
    keywords: 'rcd rccb rcbo elcb 30ma shock protection panel প্যানেল ব্রেকার'
  },
  {
    id: 'iec_coordination',
    standard: 'IEC',
    topic: 'Cable',
    title: 'Overcurrent & Cable Thermal Coordination Rule',
    clause: 'IEC 60364-4-43',
    limits: 'Coordination Formula: Ib ≤ In ≤ Iz (Load Current ≤ Breaker Rating ≤ Cable Ampacity)',
    summary: 'সার্কিটের নিরাপত্তা নিশ্চিত করতে ব্রেকারের নমিনাল রেটিং (In) অবশ্যই ডিজাইন লোড কারেন্ট (Ib)-এর চেয়ে বেশি বা সমান এবং ডিরেটেড ক্যাবলের কারেন্ট ক্যারিং ক্যাপাসিটি (Iz)-এর চেয়ে কম বা সমান হতে হবে।',
    auditCheck: 'প্যানেলের ভেতর বড় ব্রেকারের নিচে চিকন তার লাগানো আছে কি না (In > Iz ভায়োলেশন) তা পরীক্ষা করুন।',
    keywords: 'breaker cable coordination ib in iz overcurrent প্যানেল ক্যাবল ব্রেকার'
  },
  {
    id: 'iec_61439_panel',
    standard: 'IEC',
    topic: 'Panel',
    title: 'Low-Voltage Switchgear & Controlgear Assembly',
    clause: 'IEC 61439-1 & IEC 61439-2',
    limits: 'IP Protection • Short-Circuit Withstand • Busbar Clearance & Creepage • Neutral/Earth Terminals',
    summary: 'মেইন LT ও সাব-ডিস্ট্রিবিউশন প্যানেল টাইপ-টেস্টেড বা ডিজাইন ভেরিফায়েড হতে হবে। বাসবার ক্লিয়ারেন্স, IP রেটিং (ধুলো/পানি রোধ), শর্ট-সার্কিট ক্ষমতা (Icu) এবং অভ্যন্তরীণ কভারিং/শ্রাউডিং থাকতে হবে।',
    auditCheck: 'লাইভ বাসবারের সামনে পলিকার্্বনেট (Acrylic/Perspex) প্রোটেক্টিভ শিল্ড আছে কি না এবং অব্যবহৃত হোলগুলো ব্লাঙ্কিং প্লেট দিয়ে বন্ধ কি না দেখুন।',
    keywords: 'panel switchgear lt mdb busbar ip shroud iec 61439 substation প্যানেল সাবস্টেশন'
  }
];