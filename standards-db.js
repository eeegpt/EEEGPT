/* =========================================================
   EEEGPT STANDARDS DATABASE (BNBC 2020 • RSC V1.0 COMPLETE • NFPA • IEC)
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
    summary: 'ট্রান্সফরমার, HT ও LT প্যানেলসহ সাবস্টেশন রুমের ক্যাপাসিটি অনুযায়ী ন্যূনতম এরিয়া নিশ্চিত করতে হবে। নতুন ভবনে BNBC 2020 Table 8.1.23 এবং অন্তর্বর্তী ভবনে BNBC 2006 Table 8.2.8 প্রযোজ্য।',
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

  // ================= RSC V1.0: PART 1 — SCOPE & DEFINITIONS =================
  {
    id: 'rsc_1_1',
    standard: 'RSC',
    topic: 'Part 1: Scope',
    title: 'Title & Three Core Life-Safety Hazards',
    clause: 'RSC V1.0 • Sec 1.1.1 – 1.1.4',
    limits: 'Covers Life Safety from Fire, Structural Collapse & Electrical Hazards',
    summary: 'এই স্ট্যান্ডার্ডের নাম RSC Technical Guidelines (Standard)। এটি অগ্নিকাণ্ডের ধোঁয়া/তাপ/বিষাক্ত গ্যাস, স্ট্রাকচারাল ধস এবং ইলেকট্রিক্যাল ঝুঁকি থেকে জীবন রক্ষার ন্যূনতম মানদণ্ড নির্ধারণ করে।',
    auditCheck: 'ফ্যাক্টরি অডিটে ফায়ার, স্ট্রাকচারাল ও ইলেকট্রিক্যাল—তিনটি দিকই সমানভাবে যাচাই করুন।',
    keywords: 'scope title fire structural collapse electrical hazard life safety 1.1'
  },
  {
    id: 'rsc_1_2',
    standard: 'RSC',
    topic: 'Part 1: Scope',
    title: 'Application to All RMG Factory Works & Buildings',
    clause: 'RSC V1.0 • Sec 1.2.1.1 – 1.2.1.2',
    limits: 'Applies to Existing, Interim & New RMG Buildings | BNBC 2006 Pt 2 Ch 1 Sec 1.4 & BNBC 2020 Pt 2 Ch 1 Sec 9',
    summary: 'সিগনেটরি ব্র্যান্ডের গার্মেন্টস উৎপাদনকারী সব Existing, Interim ও New ভবনের নির্মাণ, সংযোজন, পরিবর্তন, মেরামত, বড় যন্ত্রপাতি স্থাপন, ব্যবহার, রক্ষণাবেক্ষণ ও অপসারণে এটি প্রযোজ্য।',
    auditCheck: 'ভবনে কোনো সংযোজন, বড় মেশিন স্থাপন বা পরিবর্তন হলে এই স্ট্যান্ডার্ড ও BNBC মানা হয়েছে কি না দেখুন।',
    keywords: 'application existing interim new addition alteration equipment maintenance 1.2'
  },
  {
    id: 'rsc_1_3_4',
    standard: 'RSC',
    topic: 'Part 1: Scope',
    title: 'Purpose, Legal Conformity & Engineering Disclaimer',
    clause: 'RSC V1.0 • Sec 1.3 – 1.4.5',
    limits: 'Intended for Competent Structural, Fire & Electrical Engineers | Does Not Waive Local Law',
    summary: 'এটি বিদ্যমান, অন্তর্বর্তী ও নতুন RMG ফ্যাক্টরিতে অভিন্ন ফায়ার ও বিল্ডিং সেফটি মূল্যায়নের জন্য। এটি দেশের প্রচলিত কোনো আইন বা আন্তর্জাতিক বাধ্যবাধকতা মওকুফ করে না এবং দক্ষ প্রকৌশলীদের ব্যবহারের জন্য প্রণীত।',
    auditCheck: 'ডিজাইন ও মূল্যায়ন অনুমোদিত ও যোগ্য ইঞ্জিনিয়ার দ্বারা স্বাক্ষরিত কি না এবং স্থানীয় আইন মানা হয়েছে কি না দেখুন।',
    keywords: 'purpose disclaimer legal law engineer obligation 1.3 1.4'
  },
  {
    id: 'rsc_1_5',
    standard: 'RSC',
    topic: 'Part 1: Scope',
    title: 'Key Definitions: Supplier, CSO, Existing, Interim & New Buildings',
    clause: 'RSC V1.0 • Sec 1.5.1 – 1.5.6',
    limits: 'Existing: < 24 Nov 2013 | Interim: 24 Nov 2013–10 Feb 2021 | New: ≥ 11 Feb 2021',
    summary: '২৪ নভেম্বর ২০১৩-এর আগে নির্মিত ও ব্যবহৃত ভবন Existing; ২৪ নভেম্বর ২০১৩ থেকে ১০ ফেব্রুয়ারি ২০২১-এর আগে নির্মিত ও ব্যবহৃত ভবন Interim; এবং ১১ ফেব্রুয়ারি ২০২১ থেকে অনুমোদিত ডিজাইনে নির্মিত ভবন New। CSO হলেন RSC-এর Chief Safety Officer।',
    auditCheck: 'ভবনের নির্মাণ ও অকুপেন্সির প্রমাণপত্র অনুযায়ী সঠিক শ্রেণি (Existing/Interim/New) নির্ধারণ করুন।',
    keywords: 'definition supplier factory rsc cso existing interim new 2013 2021 1.5 বিল্ডিং'
  },
  {
    id: 'rsc_1_6_2_3',
    standard: 'RSC',
    topic: 'Part 1: Scope',
    title: 'BNBC Enactment Dates & Bangladesh Laws/Circulars',
    clause: 'RSC V1.0 • Sec 1.6.1 – 1.6.3.15',
    limits: 'BNBC 2006 (16 Nov 2006) | BNBC 2020 (11 Feb 2021) | 15 Bangladesh Acts, Rules & Circulars',
    summary: '২০০৬ BNBC ১৬ নভে ২০০৬ ও ২০২০ BNBC ১১ ফেব্রু ২০২১ আইনে পরিণত হয়। প্রযোজ্য আইন: Electricity Act 1910, Electricity Rules 1937, Boiler Act 1923, Petroleum Act 1934, Building Construction Act 1952, Fire Service Rules 1961, Factories Rules 1979 (Sec 3,4,41,43,51,52), SRO 109 (1999), Fire Resist Act 2003, Labour Act 2006/2013, Dhaka/Chittagong Bidhimala 2008, ছাদের টিন-শেড অপসারণ সার্কুলার (২০১১) ও RAJUK DAP সার্কুলার (২০১৩)।',
    auditCheck: 'ফ্যাক্টরি, বয়লার, ইলেকট্রিক্যাল ও ফায়ার লাইসেন্স এবং ছাদের অস্থায়ী টিন-শেড অপসারণ সার্কুলার মানা হয়েছে কি না দেখুন।',
    keywords: 'bnbc 2006 2020 electricity act factories rules labour petroleum boiler tin shade rajuk 1.6 আইন'
  },
  {
    id: 'rsc_1_6_4_12',
    standard: 'RSC',
    topic: 'Part 1: Scope',
    title: 'Referenced International Codes (ICC, NFPA, ACI, ASTM, FM, NETA)',
    clause: 'RSC V1.0 • Sec 1.6.4 – 1.6.12',
    limits: 'IBC/IFC/IEBC 2012 | 23 NFPA Codes | ACI 228.1R/318 | ASCE 7 | ASME A17.1 | 11 ASTM | FM 7-1/8-7 | NETA MTS-2007',
    summary: 'রেফারেন্সড কোড: ICC (IBC, IFC, IEBC 2012); NFPA (10, 13, 14, 20, 22, 25, 30, 30B, 37, 51B, 70, 70B, 70E, 72, 80, 90A, 92, 101, 110, 111, 241, 252, 257); ACI (228.1R, 318); AISC; ASCE 7; ASME A17.1; ASTM (A370, C42, C823, C39, C856, C295, C457, E84, E119, E136, E814); FM Data Sheet 7-1 ও 8-7; এবং ANSI/NETA MTS-2007।',
    auditCheck: 'টেস্টিং, মেটেরিয়াল ও সিস্টেম ডিজাইনে সঠিক সংস্করণের আন্তর্জাতিক স্ট্যান্ডার্ড অনুসৃত হয়েছে কি না দেখুন।',
    keywords: 'icc ibc nfpa aci aisc asce asme astm fm neta mts 2007 reference 1.6'
  },

  // ================= RSC V1.0: PART 2 — ADMINISTRATION =================
  {
    id: 'rsc_2_1',
    standard: 'RSC',
    topic: 'Part 2: Admin',
    title: 'Administration, Inspection Protocols & Compliance Enforcement',
    clause: 'RSC V1.0 • Sec 2.1',
    limits: 'Administered by RMG Sustainability Council (RSC) in Bangladesh',
    summary: 'ইন্সপেকশন প্রোটোকল প্রণয়ন এবং ফ্যাক্টরি কমপ্লায়েন্স ইন্সপেকশন পরিচালনাসহ RSC Technical Guidelines (Standard)-এর সম্পূর্ণ প্রশাসনিক কার্যক্রম বাংলাদেশে RMG Sustainability Council (RSC) কর্তৃক পরিচালিত হবে।',
    auditCheck: 'RSC ইন্সপেকশন প্রোটোকল অনুযায়ী CAP (Corrective Action Plan) ও কমপ্লায়েন্স রেকর্ড হালনাগাদ রাখুন।',
    keywords: 'administration enforcement inspection protocol compliance rsc 2.1'
  },

  // ================= RSC V1.0: PART 3 — GENERAL BUILDING REQUIREMENTS =================
  {
    id: 'rsc_3_2',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Definitions: High-Rise Building (>20m) & Occupiable Roof',
    clause: 'RSC V1.0 • Sec 3.2.1 – 3.2.2',
    limits: 'High-Rise: Highest Occupiable Floor > 20 m (65 ft) Above Grade | Occupiable Roof: Access Beyond Mech Equip',
    summary: 'ভবনের চারপাশের গ্রেড লেভেল থেকে সর্বোচ্চ অকিউপায়েবল ফ্লোর ২০ মিটার (৬৫ ফিট)-এর বেশি উপরে হলে তা হাই-রাইজ ভবন। ছাদে যাওয়ার পথ কেবল মেকানিক্যাল ইকুইপমেন্টের জন্য সীমাবদ্ধ না থাকলে সেই ছাদ Occupiable Roof হিসেবে গণ্য হবে।',
    auditCheck: 'ভবনের উচ্চতা ২০ মিটারের বেশি কি না এবং ছাদে কর্মী/মানুষের এক্সেস থাকলে ছাদকে ফ্লোর হিসেবে ইগ্রেস দেওয়া হয়েছে কি না দেখুন।',
    keywords: 'high rise 20m 65ft occupiable roof grade level 3.2 হাইরাইজ ছাদ'
  },
  {
    id: 'rsc_3_3',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Occupancy Classifications (A, B2, E3/E4, F1, G2, H2, J, K)',
    clause: 'RSC V1.0 • Sec 3.3.1 – 3.3.9',
    limits: 'G2: RMG Factory | H2: Storage | E3/E4: Prayer/Dining (<300) | B2: Daycare | F1: Office | J: Hazardous | K: Utility',
    summary: 'A (আবাসিক), B2 (ডে-কেয়ার), E3/E4 (নামাজ/ডাইনিং হল; E4 <৩০০ জন), F1 (অফিস), G2 (মডারেট হ্যাজার্ড ইন্ডাস্ট্রিয়াল—RMG ফ্যাক্টরি), H2 (মডারেট রিস্ক স্টোরেজ), J (হ্যাজার্ডাস), K (জেনারেটর/ইলেকট্রিক্যাল/ওয়াটার ট্রিটমেন্ট)। একাধিক অকুপেন্সিতে সবগুলোর নিয়ম মানতে হবে (Existing/Interim: BNBC 2006; New: BNBC 2020)।',
    auditCheck: 'ফ্যাক্টরির প্রতিটি জোন (প্রোডাকশন, স্টোর, ডাইনিং, ডে-কেয়ার, ইউটিলিটি) সঠিকভাবে চিহ্নিত আছে কি না দেখুন।',
    keywords: 'occupancy a b2 e3 e4 f1 g2 h2 j k industrial storage assembly daycare utility 3.3 অকুপেন্সি'
  },
  {
    id: 'rsc_3_4_1_2',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Accessory Occupancies (≤10%) & Separation Rule',
    clause: 'RSC V1.0 • Sec 3.4.1 – 3.4.2.1',
    limits: 'Accessory ≤ 10% of Story Area | No Separation Needed Except Sec 3.4.2.1.1 – 3.4.2.1.10',
    summary: 'মূল অকুপেন্সির সাথে আনুষঙ্গিক ব্যবহার কোনো ফ্লোরের এরিয়ার ১০%-এর বেশি না হলে তা Accessory Occupancy। Sec 3.4.2.1.1 থেকে 3.4.2.1.10-এ উল্লিখিত বিশেষ ক্ষেত্র ছাড়া মূল ও আনুষঙ্গিক অকুপেন্সির মাঝে আলাদা ফায়ার সেপারেশন লাগবে না।',
    auditCheck: 'কোনো ফ্লোরে আনুষঙ্গিক স্পেস ১০%-এর বেশি হয়ে গেলে সেটিকে পূর্ণ সেপারেশন দেওয়া হয়েছে কি না দেখুন।',
    keywords: 'mixed use accessory occupancy 10 percent separation 3.4.1 3.4.2'
  },
  {
    id: 'rsc_3_4_2_1_1',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Accessory Daycare Location & Travel Limit',
    clause: 'RSC V1.0 • Sec 3.4.2.1.1',
    limits: 'Ground Floor (Max Travel 9 m / 30 ft) OR 1 Story Above Exit Discharge with Direct Exit Enclosure',
    summary: 'অন্য অকুপেন্সির অধীন ডে-কেয়ার নিচতলায় (সর্বোচ্চ ৯ মি./৩০ ফিট ট্রাভেল ডিস্ট্যান্স) অবস্থিত হতে হবে, অথবা এক্সিট ডিসচার্জ লেভেলের এক তলা উপরে থাকলে সরাসরি এক্সিট এনক্লোজারে প্রবেশের ব্যবস্থা থাকতে হবে।',
    auditCheck: 'ফ্যাক্টরির চাইল্ড/ডে-কেয়ার সেন্টারের অবস্থান নিচতলায় বা ১ম তলায় সরাসরি সিঁড়ির সাথে যুক্ত কি না দেখুন।',
    keywords: 'daycare b2 ground floor 9m 30ft exit enclosure 3.4.2.1.1 ডে-কেয়ার'
  },
  {
    id: 'rsc_3_4_2_1_2',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Boiler & Furnace Room Fire Separation',
    clause: 'RSC V1.0 • Sec 3.4.2.1.2',
    limits: 'Min 1-Hour Fire-Resistive Construction OR Min 3 m (10 ft) Spatial Separation Outside',
    summary: 'বয়লার বা তাপ উৎপাদনকারী যন্ত্রপাতি থাকা কক্ষকে অন্য সব অকুপেন্সি থেকে কমপক্ষে ১-ঘণ্টার ফায়ার-রেজিস্টিভ কনস্ট্রাকশনে আলাদা করতে হবে, অথবা ভবনের বাইরে ন্যূনতম ৩ মিটার (১০ ফিট) দূরত্বে স্থাপন করতে হবে।',
    auditCheck: 'বয়লার রুম ১-ঘণ্টা ফায়ার-রেটেড দেয়াল/দরজা দিয়ে ঘেরা কি না অথবা ভবন থেকে ৩ মিটার দূরে কি না মাপুন।',
    keywords: 'boiler furnace room 1 hour 3m 10ft separation 3.4.2.1.2 বয়লার'
  },
  {
    id: 'rsc_3_4_2_1_3',
    standard: 'RSC',
    topic: 'Generator',
    title: 'Generator Set Separation, 2500L Fuel Limit & NFPA 37 Exhaust',
    clause: 'RSC V1.0 • Sec 3.4.2.1.3',
    limits: 'Min 2-Hour Separation OR 3 m (10 ft) Exterior | Indoor Fuel Tank ≤ 2500 L (660 gal) | NFPA 37 Exhaust',
    summary: 'জেনারেটর সেটকে অন্য সব অকুপেন্সি থেকে কমপক্ষে ২-ঘণ্টা ফায়ার-রেটেড কনস্ট্রাকশন দিয়ে বা বাইরে ৩ মিটার (১০ ফিট) দূরত্বে আলাদা রাখতে হবে। ভবনের ভেতরে ফুয়েল ট্যাংক সর্বোচ্চ ২৫০০ লিটার (৬৬০ গ্যালন) হতে পারবে। এক্সহস্ট NFPA 37 অনুযায়ী নিরাপদে বাইরে নির্গত করতে হবে।',
    auditCheck: 'জেনারেটর রুমের ২-ঘণ্টা ফায়ার-রেটিং, ফুয়েল ট্যাংকের ধারণক্ষমতা (≤২৫০০ লি.) ও এক্সহস্ট পাইপের নিরাপদ বহির্গমন দেখুন।',
    keywords: 'generator 2 hour 3m 10ft fuel tank 2500l 660 gal nfpa 37 exhaust 3.4.2.1.3 জেনারেটর'
  },
  {
    id: 'rsc_3_4_2_1_4',
    standard: 'RSC',
    topic: 'Substation',
    title: 'Oil-Filled Transformer Separation Rules',
    clause: 'RSC V1.0 • Sec 3.4.2.1.4',
    limits: 'High-Rise: BNBC 2006 Pt 4 Sec D15 | Non-High-Rise: Min 2-Hour Fire Rating OR 3 m (10 ft) Exterior',
    summary: 'হাই-রাইজ ভবনে অয়েল-ফিল্ড ট্রান্সফরমার কক্ষ BNBC 2006 Part 4 Section D15 অনুযায়ী হতে হবে। নন-হাই-রাইজ ভবনে অয়েল-ফিল্ড ট্রান্সফরমার কমপক্ষে ২-ঘণ্টা ফায়ার-রেজিস্টিভ কনস্ট্রাকশনে বা ভবনের বাইরে ৩ মিটার (১০ ফিট) দূরত্বে আলাদা রাখতে হবে।',
    auditCheck: 'অয়েল-ফিল্ড ট্রান্সফরমার রুমের ২-ঘণ্টা ফায়ার-রেটিং ও ফায়ার ডোর বা বাইরে ৩ মিটার দূরত্ব যাচাই করুন।',
    keywords: 'oil filled transformer d15 2 hour 3m 10ft high rise 3.4.2.1.4 ট্রান্সফরমার'
  },
  {
    id: 'rsc_3_4_2_1_5_6',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Combustible Storage (1-Hr) & Miscellaneous Storage Limits',
    clause: 'RSC V1.0 • Sec 3.4.2.1.5 – 3.4.2.1.6',
    limits: 'Storage Room: ≥ 1-hr (or Sprinklered) | Misc Storage: Height ≤ 2.45m (8ft), Area ≤ 23m² (250ft²), Gap ≥ 3.0m',
    summary: 'দাহ্য বস্তু স্টোরেজ রুম কমপক্ষে ১-ঘণ্টার কনস্ট্রাকশনে আলাদা থাকবে (পুরো ফ্লোরে স্প্রিংকলার বা Misc Storage নিয়ম মানলে ইন-প্রসেস স্টোরেজ খোলা রাখা যাবে)। Miscellaneous Storage-এর উচ্চতা ≤2.45 m (8 ft), প্রতিটি এলাকা ≤23 m² (250 ft²) এবং অন্য স্টোরেজ থেকে ≥3.0 m (10 ft) দূরে হতে হবে।',
    auditCheck: 'প্রোডাকশন ফ্লোরে খোলা স্টোরেজের উচ্চতা (≤৮ ফিট), এরিয়া (≤২৫০ বর্গফিট) ও পারস্পরিক দূরত্ব (≥১০ ফিট) মাপুন।',
    keywords: 'storage combustible 1 hour sprinkler misc 2.45m 8ft 23m2 250ft2 3m 3.4.2.1.5 3.4.2.1.6 স্টোরেজ'
  },
  {
    id: 'rsc_3_4_2_1_7',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Motor Vehicle Parking in Existing Buildings',
    clause: 'RSC V1.0 • Sec 3.4.2.1.7',
    limits: '1-Hr Separation OR Sprinklers + CO Detection/Removal + Legislative Approval Required',
    summary: 'বিদ্যমান ভবনে মোটরযান পার্কিং কেবল তখনই অনুমোদিত হবে যদি পার্কিং এলাকা ১-ঘণ্টা ফায়ার-রেটেড বা স্প্রিংকলারযুক্ত হয়, কার্বন মনোক্সাইড (CO) ডিটেকশন/নির্গমন ব্যবস্থা থাকে এবং মূল ডিজাইন বা কর্তৃপক্ষের অনুমোদিত পার্কিং হয়।',
    auditCheck: 'ভবনের ভেতর গাড়ি পার্কিং থাকলে CO ভেন্টিলেশন, ১-ঘণ্টা সেপারেশন/স্প্রিংকলার ও অনুমোদনপত্র দেখুন।',
    keywords: 'parking motor vehicle 1 hr sprinkler carbon monoxide co approval 3.4.2.1.7 পার্কিং'
  },
  {
    id: 'rsc_3_4_2_1_8',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Sleeping Areas: Location & Automatic Smoke Detection',
    clause: 'RSC V1.0 • Sec 3.4.2.1.8',
    limits: 'Ground Floor ≤ 9 m (30 ft) Travel OR Upper Floor Direct Exit + Auto Smoke Detection',
    summary: 'স্লিপিং এরিয়া নিচতলায় (সর্বোচ্চ ৯ মি./৩০ ফিট ট্রাভেল ডিস্ট্যান্স) অথবা উপরের তলায় সরাসরি এক্সিট এনক্লোজারের সাথে থাকতে হবে। এসব কক্ষে ও বের হওয়ার পথে অটোমেটিক স্মোক ডিটেকশন সিস্টেম বাধ্যতামূলক।',
    auditCheck: 'গার্ড রুম বা রেস্ট/স্লিপিং রুমে স্মোক ডিটেক্টর ও সরাসরি এক্সিট এক্সেস আছে কি না দেখুন।',
    keywords: 'sleeping area 9m 30ft smoke detection direct exit 3.4.2.1.8 স্লিপিং'
  },
  {
    id: 'rsc_3_4_2_1_9_11',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Flammable Liquids License, Chemical Storage & Gas Cylinder Ban',
    clause: 'RSC V1.0 • Sec 3.4.2.1.9 – 3.4.2.1.11',
    limits: 'Class I > 25 L (6 gal) & Class II > 1000 L / 2000 L License | Gas Cylinders PROHIBITED Inside Factory',
    summary: 'Class I পেট্রোলিয়াম >25 L (6 gal) এবং Class II >1000 L (264 gal) একক বা >2000 L (528 gal) মোট মজুদে Petroleum Act লাইসেন্স লাগবে এবং তা দৃশ্যমান স্থানে হালনাগাদ রাখতে হবে। অন্যান্য কেমিক্যাল BNBC 2006 Pt 3 Sec 2.13 অনুযায়ী হবে। ফ্যাক্টরি ভবনের ভেতর তরল বা সংকুচিত দাহ্য গ্যাস (LPG) সিলিন্ডার মজুদ ও ব্যবহার সম্পূর্ণ নিষিদ্ধ।',
    auditCheck: 'পেট্রোলিয়াম লাইসেন্সের মেয়াদ ও পোস্ট করা কপি এবং ভবনের ভেতরে কোনো গ্যাস সিলিন্ডার নেই তা নিশ্চিত করুন।',
    keywords: 'flammable liquid petroleum license 25l 1000l 2000l chemical lpg gas cylinder ban 3.4.2.1.9 3.4.2.1.11 সিলিন্ডার'
  },
  {
    id: 'rsc_3_4_3_4',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Non-Separated vs Separated Mixed Occupancies',
    clause: 'RSC V1.0 • Sec 3.4.3 – 3.4.4',
    limits: 'Non-Separated: Most Restrictive Requirements Apply | Separated: BNBC 2006 (2.3, 3.1.5) / BNBC 2020 (2.3, 3.1.4)',
    summary: 'একাধিক অকুপেন্সি ৩.৪.৪ অনুযায়ী ফায়ার ব্যারিয়ারে আলাদা না থাকলে সবগুলোর মধ্যে সবচেয়ে কঠোর ফায়ার প্রোটেকশন, ইগ্রেস, কনস্ট্রাকশন টাইপ ও উচ্চতা/এরিয়ার নিয়ম প্রযোজ্য হবে। আলাদা করলে Existing/Interim-এ BNBC 2006 এবং New-এ BNBC 2020 মানতে হবে।',
    auditCheck: 'মিক্সড অকুপেন্সি ফ্লোরে সেপারেশন ওয়াল আছে কি না, না থাকলে কঠোরতম নিয়ম মানা হচ্ছে কি না দেখুন।',
    keywords: 'non-separated separated mixed occupancy most restrictive 3.4.3 3.4.4'
  },
  {
    id: 'rsc_3_5_1_2',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Height/Area Ratios & Interim Construction Types (G, H2, J)',
    clause: 'RSC V1.0 • Sec 3.5.1 – 3.5.2.2',
    limits: 'Interim G/H2: Type 1 or 2 | Interim J: Type 1 Only | No Non-Rated Construction Allowed in Interim RMG',
    summary: 'অন্তর্বর্তী নির্মাণে ওপেন স্পেস, ফ্রন্টেজ ও FAR-এর জন্য BNBC 2006 Pt 3 Sec 1.8 প্রযোজ্য (RMG অকুপেন্সিতে কোনো Non-rated কনস্ট্রাকশন অনুমোদিত নয়)। অন্তর্বর্তী নন-হাই-রাইজ G/H2 ফ্যাক্টরি Type 1 বা Type 2 (Table 3.2.4) এবং J অকুপেন্সি কেবল Type 1 হতে হবে।',
    auditCheck: 'অন্তর্বর্তী (২০১৩–২০২১) ফ্যাক্টরি Type 1 বা Type 2 কনস্ট্রাকশনে নির্মিত কি না যাচাই করুন।',
    keywords: 'building height area interim type 1 type 2 non-rated g h2 j 3.5.1 3.5.2'
  },
  {
    id: 'rsc_3_5_3_4',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Existing Nonrated Area Limit (2000 m²) & New Type I-E Rules',
    clause: 'RSC V1.0 • Sec 3.5.3 – 3.5.4.2.1',
    limits: 'Existing >2 Stories Nonrated ≤ 2000 m²/floor (unless sprinklered) | New Type I-E: 1 Story/8m (or 3/11m)',
    summary: '২ তলার বেশি বিদ্যমান Nonrated ভবনে ফ্লোর এরিয়া 2000 m² (22,000 sq ft)-এর বেশি হলে পুরো ভবনে অটো স্প্রিংকলার লাগবে। ১১ ফেব্রু ২০২১-পরবর্তী নতুন ভবনে BNBC 2020 প্রযোজ্য; নতুন Type I-E Group I সাধারণত সর্বোচ্চ ১ তলা ও ৮ মিটার (সামনের রাস্তা ও ওপেন স্পেসের যোগফলের দ্বিগুণ ≥13.6 m হলে সর্বোচ্চ ৩ তলা বা ১১ মিটার)।',
    auditCheck: 'বিদ্যমান >২ তলা নন-রেটেড ভবনের ফ্লোর এরিয়া >২০০০ m² হলে স্প্রিংকলার আছে কি না দেখুন।',
    keywords: 'existing 2000 m2 22000 sq ft nonrated sprinkler new type i-e 8m 11m 13.6m 3.5.3 3.5.4'
  },
  {
    id: 'rsc_3_6_1_4',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'High-Rise Construction Types, Sprinklers (>23m) & Fire Alarm',
    clause: 'RSC V1.0 • Sec 3.6.1 – 3.6.4',
    limits: 'High-Rise > 20 m | Interim: Type 1 | Existing: No Type 3/Nonrated | New: Type I-A/I-B | Sprinklers > 23 m (75 ft)',
    summary: 'হাই-রাইজ ভবনে (>20 m): অন্তর্বর্তী ভবন Type 1 (BNBC 2006 Sec 2.10.6.2), বিদ্যমান ভবনে Type 3/Nonrated নিষিদ্ধ এবং নতুন ভবন Type I-A বা I-B (BNBC 2020 Sec 2.4.4.2) হতে হবে। অকুপাইড ফ্লোর >23 m (75 ft) হলে পুরো ভবনে স্প্রিংকলার ও সব নতুন/বিদ্যমান হাই-রাইজে অটো ফায়ার ডিটেকশন ও অ্যালার্ম বাধ্যতামূলক।',
    auditCheck: 'হাই-রাইজ ভবনের কনস্ট্রাকশন টাইপ, >২৩ মিটারে স্প্রিংকলার এবং পুরো ভবনে অটো অ্যালার্ম সিস্টেম দেখুন।',
    keywords: 'high rise construction type 1 i-a i-b sprinkler 23m 75ft fire alarm 3.6.1 3.6.4 হাইরাইজ'
  },
  {
    id: 'rsc_3_6_5',
    standard: 'RSC',
    topic: 'Generator',
    title: 'High-Rise Emergency Power: 6 Essential Loads & 60-Min Duration',
    clause: 'RSC V1.0 • Sec 3.6.5 – 3.6.5.2',
    limits: 'Min Duration: 60 min | 6 Loads: Exit/Egress, Detection, Alarm, Fire Pump, Smoke Control, Lifts | Monthly Test',
    summary: 'হাই-রাইজ ভবনে ইমার্জেন্সি পাওয়ার সিস্টেম ন্যূনতম ৬০ মিনিটের জন্য সরবরাহ করবে: (১) এক্সিট সাইন ও ইগ্রেস লাইট, (২) অটো ফায়ার ডিটেকশন, (৩) ফায়ার অ্যালার্ম, (৪) ইলেকট্রিক ফায়ার পাম্প, (৫) স্মোক কন্ট্রোল ও (৬) লিফট। বিদ্যমান ব্যাটারি/UPS থাকলে প্রতি মাসে টেস্ট করে ডকুমেন্ট রাখতে হবে।',
    auditCheck: '৬টি লোডের ব্যাকআপ পাওয়ার সোর্স, ৬০ মিনিট ডিউরেশন এবং মাসিক ব্যাটারি/UPS টেস্ট লগবুক যাচাই করুন।',
    keywords: 'emergency power 60 min exit sign fire pump smoke control elevator battery ups monthly 3.6.5 ইমার্জেন্সি'
  },
  {
    id: 'rsc_3_7',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Atriums: 1-Hr Separation, Glass Wall Sprinklers & Smoke Control',
    clause: 'RSC V1.0 • Sec 3.7.1 – 3.7.6.1',
    limits: '≥2 Stories Open | 1-hr Barrier (or Sprinklered Glass ≤1.83m/305mm) | 20-min Smoke (1830mm) | NFPA 92',
    summary: '২+ তলা সংযুক্ত অ্যাট্রিয়ামে (মেজানাইন ছাড়া) পুরো ভবনে অটো ফায়ার অ্যালার্ম ও ১-ঘণ্টা ফায়ার ব্যারিয়ার (বা ০.৭৫-ঘণ্টা ফায়ার উইন্ডো ≤২৫% দেয়াল) লাগবে। অথবা গ্লাস ওয়ালে ৬ শর্তে স্প্রিংকলার (উভয় পাশে ≤1.83 m পরপর ও গ্লাস থেকে ≤305 mm দূরে, ওয়্যার্ড/টেম্পার্ড/ল্যামিনেটেড গ্লাস, স্মোক-রেজিস্ট্যান্ট ডোর) দেওয়া যাবে। ২০ মিনিট স্মোক-লেয়ার ইঞ্জিনিয়ারিং অ্যানালাইসিস (≥1830 mm) ও NFPA 92 স্মোক কন্ট্রোল লাগবে (বিদ্যমানে ২-ঘণ্টা আলাদা অ্যাট্রিয়ামে ছাড় আছে)।',
    auditCheck: 'অ্যাট্রিয়াম থাকলে ১-ঘণ্টা/২-ঘণ্টা সেপারেশন, গ্লাস স্প্রিংকলার দূরত্ব ও NFPA 92 স্মোক কন্ট্রোল দেখুন।',
    keywords: 'atrium 1hr glass sprinkler 1.83m 305mm smoke analysis 1830mm 20min nfpa 92 3.7 অ্যাট্রিয়াম'
  },
  {
    id: 'rsc_3_8_9',
    standard: 'RSC',
    topic: 'Part 3: Building',
    title: 'Construction Type Separation, Fire Walls & Roof Steel Exemption',
    clause: 'RSC V1.0 • Sec 3.8.1 – 3.9.1',
    limits: 'Fire Walls: IBC Sec 706 | Unprotected Steel Roof Frame Exempt (3.8.2.3) | Separation: BNBC Table 3.2.2',
    summary: 'ভবন বৃদ্ধিতে অন্তর্বর্তীতে BNBC 2006 Pt 3 Ch 3 এবং নতুন ভবনে BNBC 2020 Pt 3 Ch 3 প্রযোজ্য। ভিন্ন কনস্ট্রাকশন টাইপ IBC Sec 706 অনুযায়ী ফায়ার ওয়ালে আলাদা না করলে নিম্নতর টাইপ ধরতে হবে (তবে ছাদে আনপ্রোটেক্টেড স্টিল ফ্রেম নির্মাণে ৩.৮.২.২ ছাড় প্রযোজ্য)। ভবন থেকে ভবনের দূরত্ব BNBC Table 3.2.2 ও Sec 2.4.1.3 অনুযায়ী হবে।',
    auditCheck: 'দুটি সংযুক্ত ভবনের মাঝে ফায়ার ওয়াল (IBC 706) এবং প্রতিবেশী ভবনের সাথে ফায়ার সেপারেশন ডিস্ট্যান্স দেখুন।',
    keywords: 'type of construction fire wall ibc 706 unprotected steel roof separation distance 3.8 3.9'
  },

  // ================= RSC V1.0: PART 4 — FIRE PROTECTION CONSTRUCTION =================
  {
    id: 'rsc_4_1_3',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'Fire Walls (IBC 702.1) & Fire Resistance Testing (ASTM E119/UL 263)',
    clause: 'RSC V1.0 • Sec 4.1 – 4.3',
    limits: 'Fire Wall: Foundation to/through Roof, Stable if One Side Collapses | Test: ASTM E119 or UL 263',
    summary: 'ফায়ার ওয়াল হলো প্রোটেক্টেড ওপেনিংযুক্ত ফায়ার-রেজিস্ট্যান্স রেটেড দেয়াল, যা ফাউন্ডেশন থেকে ছাদ পর্যন্ত/ভেদ করে অবিচ্ছিন্ন থাকে এবং এক পাশ ধসে পড়লেও নিজে অক্ষত থাকে। সব স্ট্রাকচারাল ও বিল্ডিং অ্যাসেম্বলির ফায়ার রেটিং ASTM E119 বা UL 263 অনুযায়ী নির্ধারিত হবে।',
    auditCheck: 'ফায়ার ওয়াল ফাউন্ডেশন থেকে ছাদ পর্যন্ত অবিচ্ছিন্ন এবং কনস্ট্রাকশনাল স্ট্যাবিলিটিযুক্ত কি না দেখুন।',
    keywords: 'fire wall ibc 702.1 astm e119 ul 263 fire resistance rating 4.1 4.2 4.3'
  },
  {
    id: 'rsc_4_4_table_3_3_1',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'BNBC Table 3.3.1: Fire Resistance Ratings (Type 1 / 2 / 3)',
    clause: 'RSC V1.0 • Sec 4.4 (BNBC 2006 Table 3.3.1 & BNBC 2020 Table 3.3.1(a))',
    limits: 'Type 1/2/3: Ext Bearing 4/2/1h | Cols >1fl 4/2/2h | Floor 3/1.5/1h | Exits & Shafts 2/2/2h | Corridors 1/1/1h',
    summary: 'BNBC 2006 Table 3.3.1 (Type 1 / 2 / 3 ঘণ্টায়): (১) এক্সটেরিয়র বিয়ারিং ৪/২/১; (২) নন-বিয়ারিং ২/১.৫/১; (৩) ইন্টেরিয়র বিয়ারিং/কলাম ১+ তলা ৪/২/২, ১ তলা ৩/১.৫/১; (৪) স্ট্রাকচারাল ফ্রেম ৩/১.৫/১; (৫) ফ্লোর/বিম ৩/১.৫/১; (৬) ছাদ ≤৫m: ২/১.৫/১, ৫–৭m: ১/১/১, ≥৭m: ০.৫; (৭) ফায়ার/পার্টি ওয়াল ৪/২/২; (৮) ফায়ার এক্সিট এনক্লোজার ২/২/২; (৯) শ্যাফট/লিফট ২/২/২; (১০) এক্সেস করিডোর ১/১/১; (১১) টেন্যান্ট সেপারেশন ১/১/১; (১২) নন-বিয়ারিং পার্টিশন ০.৫; (১৩) ফলস সিলিং ০.৫; (১৪) স্মোক ব্যারিয়ার ১/১/১।',
    auditCheck: 'ভবনের টাইপ অনুযায়ী কলাম, স্ল্যাব, সিঁড়ি ও শ্যাফটের ফায়ার রেটিং Table 3.3.1 অনুযায়ী পূরণ হয়েছে কি না দেখুন।',
    keywords: 'table 3.3.1 fire resistance type 1 2 3 exit 2hr shaft corridor ceiling smoke barrier 4.4'
  },
  {
    id: 'rsc_4_4_table_4_1_1',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'Table 4.1.1: Common Brick, RC Wall, Slab & Column Fire Ratings',
    clause: 'RSC V1.0 • Sec 4.4.1 – 4.4.2 (Table 4.1.1 & IBC Sec 722)',
    limits: 'Brick 75/125/250mm: 0.75/1.5/5h | RC Wall 150/200/250/300: 3/4/5/6h | Slab 100–250: 1–5h | Col 250–400: 3–8h',
    summary: 'Table 4.1.1: সলিড ইটের দেয়াল 75mm=0.75h, 125mm=1.5h, 250mm=5.0h; RC ওয়াল 150mm=3h, 200mm=4h, 250mm=5h, 300mm=6h; RC স্ল্যাব 100mm (13mm কভার)=1h, 150mm (19mm)=2.5h, 200mm (19mm)=3.75h, 250mm (25mm)=5h; RC কলাম (1:2:4) 250×250 (25mm কভার)=3h, 300×300=4h, 400×400 (25mm)=6h, 400×400 (50mm)=8h। ক্যালকুলেটেড মেথড (IBC Sec 722) গ্রহণযোগ্য; প্যারাপেট বাইরের দেয়ালের সমান রেটেড হবে।',
    auditCheck: 'ইটের দেয়ালের পুরুত্ব (৫ ইঞ্চি = ১.৫ ঘণ্টা, ১০ ইঞ্চি = ৫ ঘণ্টা) ও RC কভার/সাইজ Table 4.1.1 অনুযায়ী যাচাই করুন।',
    keywords: 'table 4.1.1 brick 75mm 125mm 250mm rc wall slab column cover parapet ibc 722 4.4.1'
  },
  {
    id: 'rsc_4_5_1_3',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'Fire Barriers (1/2/3-Hr), Continuity & Vertical Openings',
    clause: 'RSC V1.0 • Sec 4.5.1 – 4.5.3.2',
    limits: '1-, 2-, or 3-Hr ASTM E119 Continuous Wall-to-Wall & Concealed Spaces | Vertical Openings = Shafts',
    summary: 'ফ্লোর, অকুপেন্সি, হ্যাজার্ড ও এক্সিট আলাদা করতে ১-, ২- বা ৩-ঘণ্টার ফায়ার ব্যারিয়ার থাকবে—যা বাইরের দেয়াল থেকে দেয়াল এবং সব লুকানো স্থানে (concealed spaces) অবিচ্ছিন্ন হতে হবে ও ASTM E119 পূরণ করবে। ফ্লোর/সিলিং ভেদ করা ওপেনিং ৪.৫.৭ অনুযায়ী শ্যাফটে ঘেরা থাকবে (কেবল ৪.৭-এর পাইপ/কেবল বা বেসমেন্ট/স্টোরেজ/হ্যাজার্ডাসহীন নন-এক্সিট ২-তলা সিঁড়ি ব্যতিক্রম)।',
    auditCheck: 'ফলস সিলিংয়ের উপরে পার্টিশন ও ফায়ার ব্যারিয়ার ছাদ পর্যন্ত অবিচ্ছিন্ন কি না ও খোলা স্টেইরওয়েল ২ তলার বেশি নয় তা দেখুন।',
    keywords: 'fire barrier 1hr 2hr 3hr continuity concealed space vertical opening astm e119 4.5.1 4.5.3'
  },
  {
    id: 'rsc_4_5_4_6',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'Fire Doors, Fire Windows & Fire Dampers',
    clause: 'RSC V1.0 • Sec 4.5.4 – 4.5.6',
    limits: 'Doors: NFPA 252/BS 476-22/EN 1634-1/GB 12955/IS 3614-II | Self-Closing + Latching | Dampers: 1.5hr / 3hr',
    summary: 'ফায়ার ডোর অ্যাসেম্বলি NFPA 252, BS 476 Pt 22, EN 1634-1, GB 12955-2008 বা IS 3614 Pt II অনুযায়ী হবে এবং সেলফ/অটো-ক্লোজিং ও পজিটিভ ল্যাচিং হার্ডওয়্যারযুক্ত হবে। ফায়ার উইন্ডো NFPA 257 বা ব্রিটিশ/ইউরোপিয়ান/চায়নিজ/ইন্ডিয়ান স্ট্যান্ডার্ডের হবে (ASTM E152 ও E163 প্রত্যাহৃত)। ফায়ার-রেটেড অ্যাসেম্বলি ভেদ করা ডাক্টে লিস্টেড ফায়ার ড্যাম্পার (≤২ ঘণ্টা ওয়ালে ১.৫ ঘণ্টা ও ≥৩ ঘণ্টা ওয়ালে ৩ ঘণ্টা) বসবে।',
    auditCheck: 'ফায়ার ডোরের সার্টিফিকেট/লেবেল, সেলফ-ক্লোজার ও ল্যাচ এবং ফায়ার ওয়ালে ডাক্ট ক্রসিংয়ে ফায়ার ড্যাম্পার চেক করুন।',
    keywords: 'fire door nfpa 252 bs 476 en 1634 gb 12955 is 3614 self closing latching window 257 damper 1.5hr 3hr 4.5.4 4.5.6'
  },
  {
    id: 'rsc_4_5_7_4_6',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'Shaft Enclosures (2-Hr / 1-Hr) & Opening Protectives',
    clause: 'RSC V1.0 • Sec 4.5.7 – 4.6.1',
    limits: 'Shaft ≥4 Stories: 2 hr | ≤3 Stories: 1 hr | Opening Protectives: 3→3, 2→1.5, 1→0.75, Exit/Shaft 1→1 hr',
    summary: '৪+ তলা সংযুক্ত শ্যাফট ≥২ ঘণ্টা এবং ≤৩ তলা ≥১ ঘণ্টা ফায়ার-রেজিস্টিভ ও ফায়ার ব্যারিয়ারের মতো অবিচ্ছিন্ন হতে হবে; ওপেনিং কেবল শ্যাফটের প্রয়োজনে সীমিত থাকবে। বিদ্যমান/অন্তর্বর্তীতে ওপেনিং প্রোটেক্টিভ: ৩ ঘণ্টা ব্যারিয়ারে ৩ ঘণ্টা, ২ ঘণ্টায় ১.৫ ঘণ্টা, ১ ঘণ্টায় ¾ ঘণ্টা এবং ১ ঘণ্টা এক্সিট/শ্যাফটে ১ ঘণ্টা প্রোটেক্টিভ অ্যাসেম্বলি লাগবে (নতুন ভবনে BNBC 2020 Pt 4 Sec 2.5)।',
    auditCheck: 'শ্যাফটের তলা সংখ্যা অনুযায়ী ১-ঘণ্টা/২-ঘণ্টা রেটিং এবং দেয়ালের রেটিং অনুযায়ী দরজার ফায়ার রেটিং যাচাই করুন।',
    keywords: 'shaft 2hr 1hr opening protective 3hr 1.5hr 0.75hr 4.5.7 4.6 শ্যাফট'
  },
  {
    id: 'rsc_4_7',
    standard: 'RSC',
    topic: 'Part 4: Fire Const',
    title: 'Penetrations: ASTM E814 Firestops & ≤150mm Mortar Allowance',
    clause: 'RSC V1.0 • Sec 4.7 – 4.7.2',
    limits: 'Listed Firestop (ASTM E814) OR Concrete/Masonry Pipe/Conduit ≤150 mm (6 in.) & ≤0.0929 m² (144 in²) Mortar',
    summary: 'ফায়ার-রেজিস্টিভ অ্যাসেম্বলির পেনিট্রেশন ASTM E814 লিস্টেড থ্রু-পেনিট্রেশন ফায়ারস্টপ সিস্টেমে সিল করতে হবে। তবে কংক্রিট বা ম্যাসনরি দেয়াল অথবা কংক্রিট ফ্লোরে স্টিল/ফেরাস/কপার কনডুইট, পাইপ, টিউব বা ভেন্ট ≤150 mm (6 in.) ব্যাসের হলে এবং প্রতিটি ওপেনিংয়ের এরিয়া ≤0.0929 m² (144 in²) হলে পূর্ণ পুরুত্বে কংক্রিট, গ্রাউট বা মর্টার দিয়ে সিল করা যাবে।',
    auditCheck: 'ফ্লোর বা দেয়ালের পাইপ/কনডুইট/কেবল ছিদ্রগুলো ASTM E814 ফায়ারস্টপ বা ≤৬ ইঞ্চি ক্ষেত্রে মর্টারে পূর্ণ সিল কি না দেখুন।',
    keywords: 'penetration firestop astm e814 150mm 6in 0.0929 m2 144 in2 concrete grout mortar 4.7 ফায়ারস্টপ'
  },

  // ================= RSC V1.0: PART 5 — FIRE PROTECTION SYSTEMS =================
  {
    id: 'rsc_5_3_1_3',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Automatic Sprinklers: >23m Requirement, NFPA 13 & CSO Review',
    clause: 'RSC V1.0 • Sec 5.3.1 – 5.3.3.2',
    limits: 'Required > 23 m (75 ft) | NFPA 13 Hydraulic Calc Only (No Pipe Schedules) | Submit to CSO',
    summary: 'গ্রেড থেকে >23 m (75 ft) উঁচুতে অকুপাইড ফ্লোর থাকা সব নতুন, অন্তর্বর্তী ও বিদ্যমান হাই-রাইজ ভবনে অটোমেটিক স্প্রিংকলার বাধ্যতামূলক। BNBC-এর বদলে NFPA 13 অনুযায়ী ডিজাইন হবে; পাইপ শিডিউল পদ্ধতি নিষিদ্ধ—সিস্টেম অবশ্যই হাইড্রোলিক্যালি ক্যালকুলেটেড হতে হবে। শপ ড্রয়িং ও হাইড্রোলিক ক্যালকুলেশন Chief Safety Officer (CSO)-এর রিভিউর জন্য জমা দিতে হবে।',
    auditCheck: '২৩ মিটারের বেশি উঁচু ভবনে পুরোটা জুড়ে NFPA 13 স্প্রিংকলার ও CSO-তে জমাকৃত শপ ড্রয়িং/হাইড্রোলিক ক্যালকুলেশন দেখুন।',
    keywords: 'sprinkler 23m 75ft nfpa 13 hydraulic calculation pipe schedule cso shop drawing 5.3.2 5.3.3 স্প্রিংকলার'
  },
  {
    id: 'rsc_5_3_4_5',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Sprinkler Acceptance Testing, Valve Supervision & Waterflow Alarm',
    clause: 'RSC V1.0 • Sec 5.3.4 – 5.3.5.2',
    limits: 'RSC Witness Acceptance Test | All Valves Electrically Supervised | 1-Sprinkler Waterflow Triggers FACU',
    summary: 'NFPA 13 অনুযায়ী ফাইনাল অ্যাক্সেপ্ট্যান্স টেস্টিংয়ের আগে মালিক RSC-কে জানাবেন যাতে RSC সাক্ষী থাকতে ও ইন্সপেকশন করতে পারে। স্প্রিংকলার, ফায়ার পাম্প ও ওয়াটার সাপ্লাইয়ের সব কন্ট্রোল ভালভ লিস্টেড ফায়ার অ্যালার্ম কন্ট্রোল ইউনিট দ্বারা ইলেকট্রিক্যালি সুপারভাইজড থাকবে। ১টি স্প্রিংকলারের সমান পানি প্রবাহেই অডিবল অ্যালার্ম ও ফায়ার অ্যালার্ম সক্রিয় হতে হবে।',
    auditCheck: 'সব কন্ট্রোল ভালভে ট্যাম্পার সুইচ সুপারভিশন, ওয়াটারফ্লো সুইচ-অ্যালার্ম লিংক এবং RSC টেস্ট রিপোর্ট দেখুন।',
    keywords: 'sprinkler acceptance test rsc witness valve supervision waterflow alarm 5.3.4 5.3.5 ভালভ'
  },
  {
    id: 'rsc_5_3_6',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Sprinkler ITM (NFPA 25), 460mm Clearance & Solid-Shelf Racks',
    clause: 'RSC V1.0 • Sec 5.3.6 – 5.3.6.3',
    limits: 'NFPA 25 ITM | Clearance ≥ 460 mm (18 in.) | No Solid-Shelf Racks (>760 mm) Without In-Rack Sprinklers',
    summary: 'স্প্রিংকলার সিস্টেম NFPA 25 অনুযায়ী টেস্ট ও রক্ষণাবেক্ষণ করতে হবে। স্টোরেজের শীর্ষ থেকে স্প্রিংকলার ডিফ্লেক্টর ≥460 mm (18 in.) ফাঁকা রাখতে হবে। ইন-র‍্যাক স্প্রিংকলার ছাড়া সলিড শেল্ফ র‍্যাকিং নিষিদ্ধ (≥৫০% ওপেনিং থাকলে ওপেন শেল্ফ)। তবে ≤760 mm (30 in.) গভীর শেল্ভিং ইউনিট (বা মাঝখানে সলিড ব্যারিয়ারসহ ব্যাক-টু-ব্যাক ≤760 mm) সলিড হতে পারবে। আইল ফাঁকা রাখতে হবে।',
    auditCheck: '১৮ ইঞ্চি ক্লিয়ারেন্স, ৩০ ইঞ্চির বেশি র‍্যাকে ৫০% ওপেনিং বা ইন-র‍্যাক স্প্রিংকলার ও NFPA 25 ITM লগ দেখুন।',
    keywords: 'sprinkler nfpa 25 460mm 18in clearance solid shelf rack 760mm 30in 50% aisle 5.3.6 র‍্যাক'
  },
  {
    id: 'rsc_5_4',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Standpipe Systems: Class III / I, 450 kPa (65 psi) & Locations',
    clause: 'RSC V1.0 • Sec 5.4.1 – 5.4.4.1',
    limits: 'Required > 10 m (33 ft) Above/Below Grade | Class III (or Class I if Sprinklered) | ≥ 450 kPa (65 psi) | In All Stairwells',
    summary: 'সর্বোচ্চ অকুপাইড ফ্লোর >10 m (33 ft) উপরে বা নিচে হলে Class III স্ট্যান্ডপাইপ (40 mm হোজসহ + 65 mm) লাগবে; ভবন পুরো স্প্রিংকলারযুক্ত হলে Class I (65 mm) চলবে। কম্বাইন্ড সিস্টেম ও স্ট্যান্ডঅ্যালোনে NFPA 14 অনুযায়ী দূরতম হোজ কানেকশনে ≥450 kPa (65 psi) থাকতে হবে। শপ ড্রয়িং CSO-তে ও ফাইনাল টেস্ট RSC সাক্ষ্যে হবে। সব সিঁড়িঘরে প্রতিটি ফ্লোর ও অকুপ্যায়েবল ছাদে হোজ কানেকশন থাকতে হবে।',
    auditCheck: 'সব সিঁড়িতে ও ছাদে হোজ কানেকশন, ৬৫ psi রেসিডিউয়াল প্রেসার ও CSO/RSC অনুমোদনপত্র দেখুন।',
    keywords: 'standpipe class iii i 10m 33ft 450 kpa 65 psi nfpa 14 stairwell roof 5.4 স্ট্যান্ডপাইপ'
  },
  {
    id: 'rsc_5_5',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Fire Water Supply (NFPA 20/22/24), Roof Tanks & Siamese Connections',
    clause: 'RSC V1.0 • Sec 5.5.1 – 5.5.5',
    limits: 'NFPA 20 (Pumps), NFPA 22 (Tanks), NFPA 24 (Mains) | Roof Tank Part 8 Check | FSCD Siamese Inlet & Outlet',
    summary: 'নতুন ওয়াটার সাপ্লাই NFPA 20 (পাম্প), NFPA 22 (ট্যাংক) ও NFPA 24 (আন্ডারগ্রাউন্ড মেইন) অনুযায়ী হবে; বিদ্যমান সাপ্লাইয়ের নির্ভরযোগ্যতা ও ডিউরেশন যাচাই করতে হবে। ছাদে নতুন ট্যাংকে Part 8 স্ট্রাকচারাল কমপ্লায়েন্স বাধ্যতামূলক। CSO রিভিউ ও RSC সাক্ষ্যে টেস্ট হবে। পাম্পার সংযোগের জন্য সায়ামিজ ইনলেট ও গ্রাউন্ড/আন্ডারগ্রাউন্ড ট্যাংক থেকে পানি টানার আউটলেট FSCD থ্রেড স্ট্যান্ডার্ডে দিতে হবে।',
    auditCheck: 'ফায়ার পাম্প, ওয়াটার রিজার্ভ ডিউরেশন, FSCD সায়ামিজ ইনলেট/আউটলেট ও ছাদের ট্যাংকের স্ট্রাকচারাল অনুমোদন দেখুন।',
    keywords: 'water supply fire pump nfpa 20 22 24 roof tank siamese fscd acceptance 5.5 ফায়ার পাম্প'
  },
  {
    id: 'rsc_5_6',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Portable Fire Extinguishers: Spacing & Mounting Heights',
    clause: 'RSC V1.0 • Sec 5.6 – 5.6.2.2 (NFPA 10 Sec 6.1.3.8)',
    limits: 'Max Travel ≤ 30 m (100 ft) | ≤ 18.14 kg (40 lb): Top ≤ 1.53 m (5 ft) | > 18.14 kg: Top ≤ 1.07 m (3.5 ft)',
    summary: 'সকল নতুন, অন্তর্বর্তী ও বিদ্যমান ফ্যাসিলিটিতে BNBC 2020 ও NFPA 10 অনুযায়ী পোর্টেবল ফায়ার এক্সটিংগুইশার বসাতে হবে। নিকটতম ইউনিটে সর্বোচ্চ ট্রাভেল ডিস্ট্যান্স ≤30 m (100 ft)। মোট ওজন ≤18.14 kg (40 lb) হলে টপ ফ্লোর থেকে ≤1.53 m (5 ft) এবং >18.14 kg হলে (হুইল্ড ছাড়া) টপ ≤1.07 m (3.5 ft) উচ্চতায় মাউন্ট করতে হবে।',
    auditCheck: '৩০ মিটার ট্রাভেল ডিস্ট্যান্স, ১.৫৩ মি. / ১.০৭ মি. মাউন্টিং উচ্চতা ও NFPA 10 ইন্সপেকশন ট্যাগ দেখুন।',
    keywords: 'portable fire extinguisher nfpa 10 30m 100ft 1.53m 5ft 1.07m 3.5ft 18.14kg 5.6 এক্সটিংগুইশার'
  },
  {
    id: 'rsc_5_7_1_3_1',
    standard: 'RSC',
    topic: 'Fire Alarm',
    title: 'Fire Alarm Types (Manual vs Auto) & Sprinkler Waterflow Exemption',
    clause: 'RSC V1.0 • Sec 5.7.1 – 5.7.3.1',
    limits: 'NFPA 72 Detection Spacing | Full Floor Sprinklers with Waterflow Eliminate Smoke/Heat Detectors on That Floor',
    summary: 'ম্যানুয়াল অ্যালার্ম ম্যানুয়ালি ও অটো অ্যালার্ম স্মোক/হিট ডিটেক্টর বা স্প্রিংকলার ওয়াটারফ্লো দ্বারা অ্যালার্ম ও নোটিফিকেশন চালু করে। অটো ডিটেকশন NFPA 72 অনুযায়ী স্পেসিং করে বসাতে হবে; তবে কোনো ফ্লোরে সম্পূর্ণ স্প্রিংকলার প্রোটেকশন এবং অ্যালার্ম সক্রিয়কারী ওয়াটারফ্লো ডিভাইস থাকলে সেই ফ্লোরের স্মোক ও ফায়ার ডিটেক্টর বাদ দেওয়া যাবে।',
    auditCheck: 'ফ্লোরে সম্পূর্ণ স্প্রিংকলার না থাকলে NFPA 72 অনুযায়ী স্মোক/হিট ডিটেক্টরের স্পেসিং ঠিক আছে কি না দেখুন।',
    keywords: 'fire alarm manual automatic initiating device nfpa 72 waterflow exemption 5.7.1 5.7.3.1'
  },
  {
    id: 'rsc_5_7_3_2_9',
    standard: 'RSC',
    topic: 'Fire Alarm',
    title: 'Fire Alarm Requirements by Occupancy (Educational to Misc)',
    clause: 'RSC V1.0 • Sec 5.7.3.2 – 5.7.3.9',
    limits: 'Auto Required: Assembly (E), Moderate Industry (G2), Hazardous (J), High-Rise | Manual: B2, F (≥3 fl), G1, H, K',
    summary: 'অটো ফায়ার অ্যালার্ম ও ডিটেকশন বাধ্যতামূলক: অ্যাসেম্বলি (E), মডারেট হ্যাজার্ড ইন্ডাস্ট্রি (G2 - RMG ফ্যাক্টরি), হ্যাজার্ডাস (J) এবং সব হাই-রাইজ ভবন। ম্যানুয়াল অ্যালার্ম: ডে-কেয়ার (অন্য ভবনে বা >২ তলায়), বিজনেস/মার্কেন্টাইল (≥৩ তলা), লো-হ্যাজার্ড ইন্ডাস্ট্রি, স্টোরেজ (H) ও মিসেলেনিয়াস (K)—তবে এগুলো অটো অ্যালার্মযুক্ত ভবনে থাকলে অটো অ্যালার্মই দিতে হবে।',
    auditCheck: 'ফ্যাক্টরির প্রতিটি ভবন/অংশে অকুপেন্সি অনুযায়ী অটো নাকি ম্যানুয়াল ফায়ার অ্যালার্ম প্রয়োজন তা যাচাই করুন।',
    keywords: 'occupancy fire alarm g2 assembly hazardous high rise educational business storage misc 5.7.3'
  },
  {
    id: 'rsc_5_7_4_6',
    standard: 'RSC',
    topic: 'Fire Alarm',
    title: 'Fire Alarm CSO Review, Total Evacuation, Monitoring & NFPA 90A',
    clause: 'RSC V1.0 • Sec 5.7.4 – 5.7.6.1',
    limits: 'NFPA 72 + BNBC | Total Evacuation (Manual/Waterflow/2+ Detectors) | Attended Annunciator | Duct Smoke: NFPA 90A',
    summary: 'BNBC-র সাথে NFPA 72 প্রযোজ্য; শপ ড্রয়িং CSO রিভিউ ও ফাইনাল টেস্ট RSC সাক্ষ্যে হবে। ম্যানুয়াল কল পয়েন্ট, ওয়াটারফ্লো বা ২+ অটো ডিটেক্টর ট্রিগার হলে পুরো ভবনে টোটাল ইভাকুয়েশন অ্যালার্ম বাজবে (আংশিক ইভাকুয়েশন সিস্টেম বদলাতে হবে)। সেন্ট্রাল স্টেশন না হওয়া পর্যন্ত সার্বক্ষণিক লোকযুক্ত স্থানে অ্যানানসিয়েটর ও ফায়ার সার্ভিসে কল করার নির্ধারিত ব্যক্তি থাকবে। এয়ার ডিস্ট্রিবিউশন সিস্টেমে NFPA 90A ডাক্ট স্মোক ডিটেক্টর বসবে।',
    auditCheck: 'টোটাল ইভাকুয়েশন সাউন্ডার, সার্বক্ষণিক অ্যানানসিয়েটর মনিটরিং ও AHU ডাক্ট স্মোক ডিটেক্টর (NFPA 90A) চেক করুন।',
    keywords: 'fire alarm total evacuation partial replace annunciator monitoring nfpa 72 90a air handling 5.7.4 5.7.6'
  },
  {
    id: 'rsc_5_8_10',
    standard: 'RSC',
    topic: 'Part 5: Fire Systems',
    title: 'Heat/Smoke Vents, Fire Lifts (ASME A17.1) & Cooking (NFPA 96)',
    clause: 'RSC V1.0 • Sec 5.8 – 5.10',
    limits: 'Vents Not Linked to Fire Alarm | Sprinklered Existing: Manual-Only Vents | Fire Lift Phase 1/2 Recall | NFPA 96',
    summary: 'স্মোক ও হিট ভেন্ট BNBC 2020/2006 Pt 4 Sec B2 অনুযায়ী বসবে, কিন্তু অটো ফায়ার অ্যালার্মের সাথে ইন্টারকানেক্ট করা যাবে না (স্প্রিংকলারযুক্ত বিদ্যমান ভবনে অটো ভেন্ট ম্যানুয়াল-অনলি করতে হবে)। হাই-রাইজ ও FSCD চাহিদামতো ফায়ার লিফট BNBC Pt 4 Sec 2.11 ও ৪.৫.৭ শ্যাফটে বসবে এবং নতুন/অন্তর্বর্তীতে ASME A17.1 Phase 1 ও 2 রিকল থাকবে। গ্রিজ-বাষ্পযুক্ত রান্নায় NFPA 96 ভেন্টিলেশন ও ফায়ার সাপ্রেশন বাধ্যতামূলক।',
    auditCheck: 'ভেন্ট ফায়ার অ্যালার্ম থেকে বিচ্ছিন্ন কি না, ফায়ার লিফট Phase 1/2 রিকল ও ক্যান্টিন রান্নায় NFPA 96 সিস্টেম দেখুন।',
    keywords: 'heat smoke vent fire lift elevator asme a17.1 phase 1 2 recall cooking grease nfpa 96 5.8 5.9 5.10'
  },
// ================= RSC V1.0: PART 6 — MEANS OF EGRESS =================
  {
    id: 'rsc_6_3_1',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Separation of Corridors (1-Hr), Exits (1/2-Hr) & Exterior Stairs',
    clause: 'RSC V1.0 • Sec 6.1 – 6.3.1.3',
    limits: 'Corridor >30 occ: 1 hr | Exits: 1 hr (≤3 stories), 2 hr (≥4 stories) | Exterior Stair Wall: +3.05 m (10 ft)',
    summary: '>৩০ জন অকুপ্যান্ট লোডের এক্সিট এক্সেস করিডোর ১-ঘণ্টা ফায়ার-রেটেড দেয়ালে ঘেরা থাকবে (ফ্লোর/ভবনে স্প্রিংকলার থাকলে প্রয়োজন নেই)। ≤৩ তলার এক্সিট ≥১-ঘণ্টা এবং ≥৪ তলার এক্সিট ≥২-ঘণ্টা ফায়ার-রেটেড হবে (তবে ভেদ করা ফ্লোরের রেটিং-এর বেশি হওয়া জরুরি নয়)। এক্সটেরিয়র এক্সিট সিঁড়ির ফায়ার রেটিং সিঁড়ির উভয় প্রান্তের বাইরে ৩.০৫ মি. (১০ ফিট) পর্যন্ত বাড়াতে হবে।',
    auditCheck: 'করিডোর ও সিঁড়ির দেয়াল রেটিং এবং বহিঃস্থ সিঁড়ির উভয় পাশে ১০ ফিট ফায়ার-রেটেড দেয়াল ও ওপেনিং প্রোটেকশন দেখুন।',
    keywords: 'corridor 1hr exit enclosure 2hr exterior stair 3.05m 10ft 6.3.1 করিডোর এক্সিট'
  },
  {
    id: 'rsc_6_3_2_6',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Interior Finish, Headroom (2.3m/2.03m), Slope & Slip Resistance',
    clause: 'RSC V1.0 • Sec 6.3.2 – 6.3.6',
    limits: 'FSI ≤ 75, SDI ≤ 450 (ASTM E84) | Ceiling ≥ 2.3 m (Proj/Stair ≥ 2.03 m) | Slope ≤ 1:20 | Level > 535mm: Stair/Ramp',
    summary: 'এক্সিটের ইন্টেরিয়র ফিনিশ ASTM E84 অনুযায়ী Flame Spread ≤75 এবং Smoke Developed ≤450 হতে হবে। ইগ্রেসের সিলিং উচ্চতা ≥2.3 m (7 ft 6 in.); প্রজেকশন (সর্বোচ্চ ⅓ অংশে) ও সিঁড়ির হেডরুম ≥2.03 m (6 ft 8 in.)। হাঁটার পথে হঠাৎ উঁচু-নিচু ≤¼ ইঞ্চি (১:২ ঢালে ≤½ ইঞ্চি), হাঁটার ঢাল ≤১:২০, এবং >535 mm (21 in.) লেভেল পার্থক্যে সিঁড়ি বা র‍্যাম্প ও সতর্কীকরণ চিহ্ন ও স্লিপ-রেজিস্ট্যান্ট সারফেস লাগবে।',
    auditCheck: 'সিঁড়ির হেডরুম (≥6 ft 8 in.), দাহ্য দেয়াল/সিলিং ফিনিশ ও মেঝের উঁচু-নিচু চিহ্নিত ও স্লিপ-রেজিস্ট্যান্ট কি না দেখুন।',
    keywords: 'interior finish astm e84 75 450 headroom 2.3m 2.03m walking slope 1:20 535mm slip 6.3.2 6.3.6'
  },
  {
    id: 'rsc_6_3_7_9',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Guards (>760mm), Egress Reliability & Zero Obstruction Rule',
    clause: 'RSC V1.0 • Sec 6.3.7 – 6.3.9.1',
    limits: 'Guards Where Drop > 760 mm (30 in.) | Zero Locks Blocking Egress | Continuously Free & Visible',
    summary: 'ফ্লোর বা মাটি থেকে >760 mm (30 in.) উঁচু খোলা ইগ্রেস পাশে গার্ড দিতে হবে। ইগ্রেস পথে নিরাপদ প্রস্থান ব্যাহতকারী কোনো তালা বা ডিভাইস বসানো যাবে না। জরুরি মুহূর্তে তাৎক্ষণিক ব্যবহারের জন্য সব ইগ্রেস পথ সার্বক্ষণিক সম্পূর্ণ বাধামুক্ত ও দৃশ্যমান রাখতে হবে—কোনো আসবাবপত্র, ডেকোরেশন বা বস্তু এক্সিট বা এক্সিটের দৃশ্যমানতা আড়াল করতে পারবে না।',
    auditCheck: 'ইগ্রেস পথ ও এক্সিট দরজার সামনে কোনো মেশিন, কার্টন, ট্রলি বা পর্দা বাধা হয়ে আছে কি না পরীক্ষা করুন।',
    keywords: 'guard 760mm 30in lock impediment reliability obstruction furnishings visibility 6.3.7 6.3.9 বাধা'
  },
  {
    id: 'rsc_6_4',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Occupant Load Factors (RMG 2.3 m²/occ) & Mandatory Posting',
    clause: 'RSC V1.0 • Sec 6.4.1 – 6.4.4',
    limits: 'RMG Factory: 2.3 m² (25 ft²)/occ | Assembly: 1.5/0.7 m² | Office/Ind/Haz: 10 m² | Storage: 30 m² | Post Near Exit',
    summary: 'BNBC 2006 অনুযায়ী (অথবা সম্ভাব্য সর্বোচ্চ জনসংখ্যা, যেটি বেশি): টেবিল-চেয়ার অ্যাসেম্বলি 1.5 m², স্থায়ী আসনহীন অ্যাসেম্বলি 0.7 m², অফিস/ইন্ডাস্ট্রিয়াল/হ্যাজার্ডাস 10 m² (100 ft²) ও স্টোরেজ 30 m² (300 ft²) প্রতি জন। RMG ফ্যাক্টরিতে ২.৩ m² (২৫ sq ft) প্রতি জন ধরতে হবে (বাস্তব জনসংখ্যা অনুযায়ী বাড়ানো/কমানো যায়)। প্রতিটি অ্যাসেম্বলি ও প্রোডাকশন ফ্লোরের মেইন এক্সিটের কাছে অকুপ্যান্ট লোড সাইন স্পষ্টভাবে টাঙাতে হবে।',
    auditCheck: 'প্রতিটি প্রোডাকশন ও ডাইনিং ফ্লোরের মেইন এক্সিটে অকুপ্যান্ট লোড পোস্ট করা আছে কি না এবং ইগ্রেস ক্যাপাসিটি যথেষ্ট কি না দেখুন।',
    keywords: 'occupant load 2.3 m2 25 ft2 assembly office storage industrial posting 6.4 অকুপ্যান্ট লোড'
  },
  {
    id: 'rsc_6_5_1_5',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Aisles (≥0.9m), Continuity, Capacity Table 4.3.2 & 50% Loss Rule',
    clause: 'RSC V1.0 • Sec 6.5.1 – 6.5.5 (BNBC 2006 Table 4.3.2)',
    limits: 'Aisle ≥ 0.9 m (36 in.) | G/H Stair/Ramp/Door: 8/5/4 mm/occ (Sprinklered: 5/4/4) | Interim: ≥50% Capacity if 1 Exit Lost',
    summary: 'আইলের অবাধ প্রস্থ ≥0.9 m (36 in.) হবে এবং পুরো ইগ্রেস পথে ক্যাপাসিটি কমানো যাবে না। BNBC 2006 Table 4.3.2 (mm/জন, আনস্প্রিংকলার্ড / স্প্রিংকলার্ড): A, B, F1/2/4, G, H: সিঁড়ি ৮/৫, র‍্যাম্প-করিডোর ৫/৪, ডোর ৪/৪; C1-3: ১০/৫, ৫/৫, ৪/৪; C4: ৮/৫, ৫/৫, ৪/৪; D: ২৫/১৫, ১৮/১২, ১০/১০; E, F3: ১০/৭, ৭/৫, ৫/৫; J: ৮/৮, ৫/৫, ৪/৪। শ্রমিকদের নিজস্ব নামাজ/ডাইনিং হলে প্রাইমারি অকুপেন্সির ফ্যাক্টর চলবে। অন্তর্বর্তীতে ১টি এক্সিট অচল হলেও ≥৫০% ক্যাপাসিটি থাকতে হবে।',
    auditCheck: 'আইল ≥৩৬ ইঞ্চি ফাঁকা কি না এবং মোট জনসংখ্যা × Table 4.3.2 ফ্যাক্টর ≤ বিদ্যমান সিঁড়ি/দরজার প্রস্থ কি না হিসাব করুন।',
    keywords: 'aisle 0.9m 36in table 4.3.2 exit width mm per person 50% capacity interim 6.5.1 6.5.5 আইল'
  },
  {
    id: 'rsc_6_5_6',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Minimum Door Width (0.8m/1.0m) & Minimum Stair Width (0.9m/1.5m/2.0m)',
    clause: 'RSC V1.0 • Sec 6.5.6 – 6.5.6.2.2',
    limits: 'Door: ≥0.8 m (32 in.) Ex / ≥1.0 m (39 in.) Int & New | Stair: ≥0.9 m (35 in.) Ex / ≥1.5 m (60 in.) Ind / ≥2.0 m (79 in.) Asm',
    summary: 'ইগ্রেস ডোরের ন্যূনতম প্রস্থ: বিদ্যমান ভবনে 0.8 m (32 in.), অন্তর্বর্তী ও নতুন ভবনে 1.0 m (39 in.)। ২৪ নভে ২০১৩-পরবর্তী নতুন/অন্তর্বর্তী নির্মাণে সিঁড়ির ন্যূনতম প্রস্থ ইন্ডাস্ট্রিয়ালে 1.5 m (60 in.) ও অ্যাসেম্বলিতে 2.0 m (79 in.) হতে হবে (শ্রমিকদের নামাজ/ডাইনিংয়ে প্রাইমারি অকুপেন্সির প্রস্থ চলবে)। বিদ্যমান ভবনে সিঁড়ি ন্যূনতম 0.9 m (35 in.) হতে হবে।',
    auditCheck: 'ভবনের বয়স অনুযায়ী প্রতিটি এক্সিট দরজা (৩২"/৩৯") ও সিঁড়ির ক্লিয়ার প্রস্থ (৩৫"/৬০"/৭৯") মেপে দেখুন।',
    keywords: 'minimum width door 0.8m 1m 32in 39in stair 0.9m 1.5m 2m 60in 79in 6.5.6 সিঁড়ি দরজা'
  },
  {
    id: 'rsc_6_6',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Number of Exits, Single-Exit Table 6.6.2 & Diagonal Rule',
    clause: 'RSC V1.0 • Sec 6.6.1 – 6.6.6 (Table 6.6.2)',
    limits: '≥2 Exits (≥3 if >500, ≥4 if >1000) | Table 6.6.2 Single Exit | Diagonal Separation ≥ 1/2 (1/3 if Sprinklered)',
    summary: 'প্রতিটি ফ্লোর ও অকুপাইড ছাদে ন্যূনতম ২টি এক্সিট থাকবে (>৫০০ জনে ≥৩টি, >১০০০ জনে ≥৪টি)। বিদ্যমানে ১টি এক্সিট অনুমোদিত কেবল Table 6.6.2 অনুযায়ী (নিচ/বেসমেন্ট: B/E/F/G/K ≤50 জন & 23m, H ≤30 জন & 30m, J ≤5 জন & 8m; ২য় তলা: F/G/H ≤30 জন & 23m) অথবা ≤৪৯ জনের স্পেসে (৬.১৩.২ কমন পাথের মধ্যে)। ২+ এক্সিটের সরলরৈখিক দূরত্ব ভবনের সর্বোচ্চ কর্ণের ≥½ (সম্পূর্ণ স্প্রিংকলারযুক্ত হলে ≥⅓) হতে হবে।',
    auditCheck: 'এক্সিট সংখ্যা, ডায়াগোনাল সেপারেশন (½ বা ⅓) ও ছাদের এক্সিট ব্যবস্থা Table 6.6.2/Sec 6.6 অনুযায়ী যাচাই করুন।',
    keywords: 'number of exits table 6.6.2 single exit 500 1000 49 occupied roof diagonal 1/2 1/3 6.6 এক্সিট'
  },
  {
    id: 'rsc_6_7_6_8_2',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Door Swing, Ban on Rolling/Sliding Gates, Locks & Panic Bars',
    clause: 'RSC V1.0 • Sec 6.7 – 6.8.2.3',
    limits: 'Side-Hinged Only | >50 occ: Swing in Egress Direction | No Egress Locks | Panic Bar if >49 occ',
    summary: 'সকল ইগ্রেস পথ Part 10 অনুযায়ী আলোকিত থাকবে। সব এক্সিট দরজা সাইড-হিঞ্জড সুইং টাইপ হতে হবে—রোল-ডাউন বা স্লাইডিং গেট ও শাটার সম্পূর্ণ নিষিদ্ধ। >৫০ জনের দরজা বের হওয়ার দিকে খুলবে। ইগ্রেসের দিকে কোনো হ্যাস্প, তালা বা স্লাইড বোল্ট থাকবে না (≤৪৯ জনে এক মোশনে ল্যাচ+লক খোলা গেলে চলবে; হাতল ঘোরানো+লক খোলা ২ মোশন)। >৪৯ জনের দরজায় ইনগ্রেস লকিং থাকলে প্যানিক বার বাধ্যতামূলক।',
    auditCheck: 'ইগ্রেস পথে কোনো কলাপসিবল/স্লাইডিং/রোলার শাটার, হ্যাস্প-তালা না থাকা এবং >৪৯ জনে প্যানিক বার আছে কি না দেখুন।',
    keywords: 'door swing side-hinged rolling sliding gate lock hasp panic bar 49 50 6.8.1 6.8.2 প্যানিক বার'
  },
  {
    id: 'rsc_6_8_3_5',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Stair Re-Entry (>5 Stories), Warehouse Doors & Landings',
    clause: 'RSC V1.0 • Sec 6.8.3 – 6.8.5',
    limits: '>5 Stories: Max 4 Intervening Locked Floors | Re-Entry at Top or Next-to-Top | Landings Both Sides',
    summary: '৫ তলার বেশি উঁচু সিঁড়ি এনক্লোজারে প্রতিটি দরজায় রি-এন্ট্রি (ভেতরে ঢোকার সুযোগ) থাকতে হবে; তবে লক করা যাবে যদি অন্য এক্সিটে যাওয়ার জন্য পরপর ৪টির বেশি ফ্লোর লক না থাকে, টপ বা তার আগের তলায় রি-এন্ট্রি খোলা থাকে, সিঁড়ির পাশে রি-এন্ট্রি চিহ্ন ও লক করা দরজায় নিকটতম রি-এন্ট্রি ফ্লোরের নির্দেশনা থাকে (ডিসচার্জ ফ্লোরে রি-এন্ট্রি বাধ্যতামূলক নয়)। ওয়্যারহাউস ডোর BNBC Pt 4 Sec 3.24.2। দরজার উভয় পাশে ল্যান্ডিং থাকবে, সিঁড়ির ওপর খুলবে না।',
    auditCheck: '>৫ তলা ভবনে সিঁড়ির ভেতর থেকে ফ্লোর রি-এন্ট্রি, রি-এন্ট্রি সাইনেজ ও দরজার উভয় পাশের ল্যান্ডিং চেক করুন।',
    keywords: 'stair re-entry 5 stories 4 intervening top next-to-top warehouse door landing 6.8.3 6.8.5 রি-এন্ট্রি'
  },
  {
    id: 'rsc_6_9',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Stairs: Riser/Tread Tolerances, Handrails & Bilingual Signs',
    clause: 'RSC V1.0 • Sec 6.9.1 – 6.9.4',
    limits: 'Max Riser 215 mm (8.5 in.) | Top/Bot Tol ≤ 51 mm, Mid ≤ 25 mm | Intermediate Rail > 2.2 m | EN+BN Signs',
    summary: 'অন্তর্বর্তী সিঁড়ি BNBC 2006 Sec 1.12.5 ও নতুন সিঁড়ি Sec 6.5 + BNBC 2020 Sec 1.14.5 মানবে। বিদ্যমান সিঁড়ি অদাহ্য হতে হবে; ল্যান্ডিংয়ের প্রস্থ সিঁড়ির সমান (কম হলে ক্যাপাসিটি কমবে)। সর্বোচ্চ রাইজার 215 mm (8.5 in.); প্রথম/শেষ ধাপের পার্থক্য ≤51 mm (2 in.) ও মাঝের ধাপের রাইজার/ট্রেড পার্থক্য ≤25 mm (1 in.)—বড় পরিবর্তনে CSO-তে অল্টারনেট CAP দেওয়া যাবে। উভয় পাশে ও >2.2 m (87 in.) প্রস্থে মাঝে হ্যান্ড্রেইল এবং প্রতিটি দরজার পাশে ইংরেজি ও বাংলায় সিঁড়ি/ফ্লোর সাইন লাগবে।',
    auditCheck: 'সিঁড়ির রাইজার উচ্চতা (≤215 mm) ও সমতা, ল্যান্ডিং প্রস্থ, উভয় পাশের/মাঝের হ্যান্ড্রেইল ও বাংলা-ইংরেজি সাইন দেখুন।',
    keywords: 'stair noncombustible riser 215mm 51mm 25mm intermediate handrail 2.2m bilingual sign 6.9 সিঁড়ি'
  },
  {
    id: 'rsc_6_10_11',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Ramps (Width & Slope) & Lighted / Directional Exit Signs',
    clause: 'RSC V1.0 • Sec 6.10 – 6.11.3',
    limits: 'Ramp Width ≥ 1.1 m (44 in.) | Slope ≤ 1:12 (New), ≤ 1:8 (Ex) | Exit Signs: Continuous Battery/Emergency Power',
    summary: 'ইগ্রেস র‍্যাম্পের প্রস্থ কমপক্ষে 1.1 m (44 in.) এবং মূল ইগ্রেসের প্রস্থ কমাতে পারবে না। রানিং স্লোপ নতুন র‍্যাম্পে ≤১:১২ (৮%) ও বিদ্যমানে ≤১:৮ (১২.৫%) হতে হবে এবং উভয় পাশে হ্যান্ড্রেইল লাগবে। এক্সিটের প্রবেশমুখে এবং যেখানে বের হওয়ার পথ স্পষ্ট নয় সেখানে আলোকিত এক্সিট সাইন (ব্যাটারি ব্যাকআপ বা ইমার্জেন্সি পাওয়ারে সার্বক্ষণিক জ্বলন্ত) ও দিক পরিবর্তনের স্থানে ডিরেকশনাল সাইন লাগাতে হবে।',
    auditCheck: 'র‍্যাম্পের ঢাল ও হ্যান্ড্রেইল, এক্সিট সাইনের সার্বক্ষণিক আলো ও ডিরেকশনাল সাইনগুলো যাচাই করুন।',
    keywords: 'ramp 1.1m 44in slope 1:12 1:8 exit sign directional continuously illuminated battery 6.10 6.11 র‍্যাম্প'
  },
  {
    id: 'rsc_6_12',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Handrail Heights (865–965mm) & Guard Heights (1067mm / 760mm)',
    clause: 'RSC V1.0 • Sec 6.12.1 – 6.12.2.4',
    limits: 'Handrail: 865–965 mm (Ex replace <760/>1100) | Guard: 1067 mm (New/Int/Roof), 760 mm (Ex) | <200 mm Sphere',
    summary: 'নতুন ও অন্তর্বর্তী হ্যান্ড্রেইল ট্রেডের অগ্রভাগ থেকে 865–965 mm (34–38 in.) উচ্চতায় থাকবে; বিদ্যমান হ্যান্ড্রেইল <760 mm (30 in.) বা >1100 mm (44 in.) হলে বদলাতে হবে। ফ্লোর/মাটি থেকে >760 mm উঁচু খোলা পাশে গার্ড থাকবে: নতুন/অন্তর্বর্তীতে ≥1067 mm (42 in.), বিদ্যমানে ≥760 mm (30 in.)। খোলা গার্ডে 865 mm উচ্চতা পর্যন্ত 200 mm (8 in.) ব্যাসের গোলক পার হওয়া চলবে না। সব অকুপ্যায়েবল ছাদে ≥1067 mm (42 in.) প্যারাপেট বা গার্ড লাগবে।',
    auditCheck: 'হ্যান্ড্রেইল উচ্চতা (34–38 in.), সিঁড়ি/র‍্যাম্প/ছাদের গার্ড উচ্চতা (42 in.) ও রেলিংয়ের ফাঁক (<8 in.) মেপে দেখুন।',
    keywords: 'handrail 865 965 760 1100 guard 1067mm 42in 200mm sphere occupiable roof parapet 6.12 হ্যান্ড্রেইল গার্ড'
  },
  {
    id: 'rsc_6_13',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Travel Distance (60m/122m), Common Path & Dead End Corridors',
    clause: 'RSC V1.0 • Sec 6.13.1 – 6.13.3 (Table 6.13.3)',
    limits: 'G2 Travel: 60 m (Detect+Ext+Standpipe) / 122 m (Sprinkler+Alarm+Ext) | Common Path 23m / 30m | Dead End Table 6.13.3',
    summary: 'বিদ্যমান/অন্তর্বর্তীতে ট্রাভেল ডিস্ট্যান্স BNBC 2006 Sec 3.15.1 (নতুনে BNBC 2020 Table 4.3.8); তবে G2 ফ্যাক্টরিতে পূর্ণ অটো ফায়ার ডিটেকশন+এক্সটিংগুইশার+স্ট্যান্ডপাইপ থাকলে 60 m (200 ft) এবং পূর্ণ স্প্রিংকলার+অটো অ্যালার্ম+এক্সটিংগুইশার থাকলে 122 m (400 ft) হবে। কমন পাথ ≤23 m (75 ft), পূর্ণ স্প্রিংকলার বা Group H (≤30 occ)-এ ≤30 m (100 ft), Group J-তে ≤8 m (25 ft)। ডেড-এন্ড করিডোর Table 6.13.3 (B/F/K: 20/50 ft, E: 20 ft, G: 50 ft, H: 50/100 ft, J: নিষিদ্ধ)।',
    auditCheck: 'ফ্লোরের দূরতম কোণ থেকে এক্সিট ট্রাভেল ডিস্ট্যান্স, কমন পাথ (৭৫/১০০ ফিট) ও ডেড-এন্ড করিডোর দৈর্ঘ্য মাপুন।',
    keywords: 'travel distance 60m 122m 200ft 400ft common path 23m 30m 8m dead end table 6.13.3 6.13 ট্রাভেল'
  },
  {
    id: 'rsc_6_14',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Exit Enclosures: Lift Ban, Vestibules, Penetrations & Exposures',
    clause: 'RSC V1.0 • Sec 6.14.1 – 6.14.7',
    limits: 'No Lift in Stair Unless Smokeproof | Vestibules to Storage/Utility | 10ft 1-Hr Exposure Wall (3/4-Hr Openings)',
    summary: 'সিঁড়ি ও র‍্যাম্প ৪.৫.২ ফায়ার ব্যারিয়ারে ঘেরা ও এক্সিট ডিসচার্জে (বা এক্সিট প্যাসেজওয়েতে) শেষ হবে। নতুন/অন্তর্বর্তীতে স্মোকপ্রুফ এনক্লোজার ছাড়া লিফট শ্যাফটের চারপাশে সিঁড়ি বানানো যাবে না। স্টোরেজ, বেসমেন্ট, ট্রান্সফরমার/জেনারেটর/বয়লার রুম থেকে সিঁড়িতে ঢুকতে ভেস্টিবিউল লাগবে। সিঁড়ির ভেতর দিয়ে এক্সিট ডোর, স্প্রিংকলার/স্ট্যান্ডপাইপ, ফায়ার অ্যালার্ম ও সিঁড়ির কনডুইট ছাড়া অন্য কোনো পেনিট্রেশন নিষিদ্ধ। <180° অ্যাঙ্গেলে এক্সপোজড সিঁড়ির ১০ ফিট (3050 mm) পাশে ১-ঘণ্টা দেয়াল ও ¾-ঘণ্টা জানালা লাগবে।',
    auditCheck: 'সিঁড়ির ভেতর অন্য ইউটিলিটি পাইপ/কেবল, লিফট ওপেনিং, ইউটিলিটি রুমে ভেস্টিবিউল ও ১০ ফিট এক্সপোজার প্রোটেকশন দেখুন।',
    keywords: 'exit enclosure lift shaft smokeproof vestibule penetration exposure 3050mm 10ft 6.14 ভেস্টিবিউল'
  },
  {
    id: 'rsc_6_15_17',
    standard: 'RSC',
    topic: 'Part 6: Egress',
    title: 'Exit Passageways, Horizontal Exits & Exit Discharge (50% Rule)',
    clause: 'RSC V1.0 • Sec 6.15 – 6.17.3',
    limits: 'Passageway ≥ 1-hr & Match Stair | Egress Court < 3.05 m: 1-hr Wall 3.05 m High | Interior Discharge ≤ 50%',
    summary: 'এক্সিট প্যাসেজওয়ে সিঁড়ির বর্ধিত অংশ (অন্য কাজে ব্যবহার নিষিদ্ধ), দেয়াল/ছাদ/ফ্লোর সিঁড়ির সমান ও ≥১-ঘণ্টা রেটেড এবং এক্সিট ডিসচার্জে শেষ হবে। হরাইজন্টাল এক্সিট BNBC Pt 4 Sec 3.12। এক্সিট সরাসরি গ্রেডে ভবনের বাইরে নামবে (ভবনে পুনঃপ্রবেশ নয়)। ইগ্রেস কোর্ট <3050 mm চওড়া হলে ৩.০৫ m উঁচু ১-ঘণ্টা দেয়াল লাগবে। সর্বোচ্চ ৫০% সিঁড়ি নিচতলার ভেতর দিয়ে ডিসচার্জ হতে পারবে যদি স্প্রিংকলার, নন-স্টোরেজ/হ্যাজার্ডাস, নিচের তলা থেকে রেটেড সেপারেশন ও বাধামুক্ত দৃশ্যমান পথ থাকে।',
    auditCheck: 'এক্সিট প্যাসেজওয়ের ১-ঘণ্টা রেটিং ও খালি অবস্থা, ইগ্রেস কোর্টের প্রস্থ এবং নিচতলার ডিসচার্জ পথ যাচাই করুন।',
    keywords: 'exit passageway horizontal exit discharge egress court 3050mm interior discharge 50% 6.15 6.17 ডিসচার্জ'
  },

  // ================= RSC V1.0: PART 7 — BUILDING MATERIALS =================
  {
    id: 'rsc_7_1_2',
    standard: 'RSC',
    topic: 'Part 7: Materials',
    title: 'Masonry-Chip Aggregate Concrete (MCAC) Rules & New Bans',
    clause: 'RSC V1.0 • Sec 7.1 – 7.2.3',
    limits: 'Existing: In-Situ/Core Test (or Waiver) + Seal/2% Slope | New: BANNED in Foundation, Wet & High-Rise >20m',
    summary: 'BNBC 2020 Pt VI Ch 5 প্রযোজ্য। বিদ্যমান ফ্যাক্টরিতে ইটের খোয়া (MCAC) থাকলে কলাম, ফ্লোর ফ্রেমিং ও শিয়ার ওয়ালে ইন-সিটু ও কোর টেস্ট করতে হবে (লোড-বিয়ারিং মেম্বারে সমস্যা না থাকলে ও ক্যালকুলেশনে ভালো সেফটি ফ্যাক্টর পেলে কোর টেস্ট মওকুফ হতে পারে)। বৃষ্টি/পানির সংস্পর্শে থাকা হরাইজন্টাল ফ্রেমিং সিল করতে হবে (≥২% ড্রেনেজ ঢাল ও ডাউনস্পাউট থাকলে মওকুফ)। কলামে ড্যাম্প প্রোটেকশন এবং ডিজাইনে মডিউলাস/ক্রিপ/শক্তি হ্রাস ধরতে হবে। নতুন নির্মাণে ফাউন্ডেশন, গ্রেড বিম, মাটি/পানি/বৃষ্টির সংস্পর্শ ও হাই-রাইজ (>20m) RCC ফ্রেমে MCAC নিষিদ্ধ।',
    auditCheck: 'বিদ্যমান ভবনে MCAC থাকলে কোর/ইন-সিটু রেকর্ড, ছাদের সিলিং/২% ঢাল ও নতুন হাই-রাইজে স্টোন-চিপ কংক্রিট নিশ্চিত করুন।',
    keywords: 'mcac masonry chip aggregate concrete core test waiver 2% slope high rise 20m 7.1 7.2 কংক্রিট খোয়া'
  },
  {
    id: 'rsc_7_3_4',
    standard: 'RSC',
    topic: 'Part 7: Materials',
    title: 'Minimum Assumed Material Properties & RC Density',
    clause: 'RSC V1.0 • Sec 7.3 – 7.4',
    limits: 'Stone RC: 16.5 MPa | MCAC: 14.5 MPa | Rebar <2004: 275 MPa, ≥2004: 415 MPa | A36: 248 MPa | Density 23.6 kN/m³',
    summary: 'বিদ্যমান মেম্বারের ASTM টেস্টে প্রাপ্ত প্রকৃত মান ব্যবহারযোগ্য। প্রিলিমিনারি অ্যানালাইসিসে টেস্ট ছাড়া ও ডিস্ট্রেস না থাকলে ন্যূনতম ধরা যায়: (১) স্টোন-চিপ RC 16.5 MPa (2370 psi), (২) ম্যাসনরি-চিপ RC 14.5 MPa (2045 psi), (৩) ২০০৪-এর আগের রিইনফোর্সিং স্টিল 275 MPa (40 ksi), (৪) ২০০৪ থেকে বর্তমান স্টিল 415 MPa (60 ksi), (৫) A36 স্ট্রাকচারাল স্টিল 248 MPa (36 ksi) ইল্ড ও (৬) RC ডেনসিটি 23.6 kN/m³ (150 pcf)।',
    auditCheck: 'স্ট্রাকচারাল অ্যানালাইসিসে ব্যবহৃত কংক্রিট ও রিবারের অনুমিত মানগুলো Sec 7.3–7.4 বা ASTM টেস্ট অনুযায়ী কি না দেখুন।',
    keywords: 'material properties 16.5 mpa 14.5 mpa 275 415 mpa a36 248 mpa 23.6 kn/m3 150 pcf 7.3 7.4 কংক্রিট'
  },

  // ================= RSC V1.0: PART 8 — STRUCTURAL DESIGN =================
  {
    id: 'rsc_8_1',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Applicability of Building Code & Substantial Expansions',
    clause: 'RSC V1.0 • Sec 8.1.1 – 8.1.5.2',
    limits: 'New & Expansions: BNBC 2020 | Interim: BNBC 2006 | Expansion = Any New Floor, Roof Level or Horizontal Addition',
    summary: 'নতুন ফ্যাক্টরি BNBC 2020 ও RSC-এর অধিকতর কঠোর নিয়ম মানবে। NTPA-সময়ের Existing ভবন এবং NTPA থেকে BNBC 2020-পূর্ব Interim ভবন BNBC 2006 মানবে। তবে Existing বা Interim ভবনে যেকোনো সাবস্ট্যান্সিয়াল এক্সপ্যানশন (নতুন ফ্লোর, ছাদ বা অনুভূমিক সংযোজন) করলে বর্ধিত অংশসহ পুরো ভবন BNBC 2020 Part 6 অনুযায়ী হতে হবে, যোগ্য স্ট্রাকচারাল ইঞ্জিনিয়ার দ্বারা মূল্যায়ন ও প্রয়োজনে স্ট্রেন্থেনিং করতে হবে।',
    auditCheck: 'কোনো তলা বা অনুভূমিক সম্প্রসারণ হয়ে থাকলে পুরো ভবনের BNBC 2020 মূল্যায়ন ও স্ট্রেন্থেনিং রিপোর্ট দেখুন।',
    keywords: 'structural code bnbs 2020 2006 ntpa substantial expansion strengthening 8.1 সম্প্রসারণ'
  },
  {
    id: 'rsc_8_2',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Structural Integrity, Design Methods (USD/LFD) & Serviceability',
    clause: 'RSC V1.0 • Sec 8.2.1 – 8.2.4.1',
    limits: 'Original Docs + PSA | RC: Ultimate Strength Design | Steel: Load Factor Design | Life Safety Focus',
    summary: 'প্রতিটি বিদ্যমান ফ্যাক্টরি ভবনে নির্ভরযোগ্য মূল ডকুমেন্ট ও RSC PSA-এর মাধ্যমে ন্যূনতম স্ট্রাকচারাল ইন্টিগ্রিটি প্রমাণ করতে হবে এবং সব ডেড/লাইভ লোড ওভারস্ট্রেস ছাড়াই বহনক্ষম হতে হবে। মূল্যায়নের ভিত্তি হবে RC-তে Ultimate Strength Design ও স্টিলে Load Factor Design। দৃশ্যমান ডিফ্লেকশন (ঝুলে পড়া), রোটেশন বা ভাইব্রেশন থাকলে অতিরিক্ত তদন্ত লাগবে (RSC মূলত লাইফ সেফটিতে ফোকাস করে)।',
    auditCheck: 'ভবনের কোথাও স্যাগিং, ভাইব্রেশন বা টুইস্টিং আছে কি না এবং USD/LFD অ্যানালাইসিস ডকুমেন্ট দেখুন।',
    keywords: 'structural integrity usd lfd serviceability deflection vibration life safety 8.2'
  },
  {
    id: 'rsc_8_3_4',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Preliminary Structural Assessment (PSA), FoS & 7 Core Questions',
    clause: 'RSC V1.0 • Sec 8.3.1 – 8.4.3',
    limits: 'Pile FoS ≥ 1.5 | Shallow FoS ≥ 2.0 (5+ Yrs) | Default Column Rebar 1% | 7 Affirmative Questions',
    summary: 'মূল ডকুমেন্ট না থাকলে PSA করা হয়: ডকুমেন্ট/আস-বিল্ট রিভিউ, ফাটল/ডিস্ট্রেস দেখা, ফ্লোর লোড ও ফাউন্ডেশন সেটেলমেন্ট (৫+ বছর ভালো থাকলে পাইল FoS ≥1.5 ও শ্যালো FoS ≥2.0), ল্যাটারাল লোড পাথ ও ক্রিটিক্যাল কলাম/ট্রান্সফার গার্ডার/ফ্ল্যাট প্লেট/ফুটিং ক্যালকুলেশন (স্ক্যান ছাড়া কলামে ১% রিবার)। উদ্দেশ্য ৭টি প্রশ্নে "হ্যাঁ" উত্তর পাওয়া (ভার্টিক্যাল, ল্যাটারাল রিডানডেন্সি, কলাম/স্ল্যাব, সেটেলমেন্ট, ফাটল, এক্সটেনশন, ডকুমেন্ট)। নেতিবাচক হলে DSA বা ইন-সিটু টেস্ট লাগবে।',
    auditCheck: 'PSA রিপোর্টের ৭টি প্রশ্নের উত্তর, পাইল/শ্যালো FoS (১.৫/২.০) এবং ঝুঁকিপূর্ণ মেম্বারের ক্যালকুলেশন দেখুন।',
    keywords: 'psa preliminary structural assessment 7 questions fos 1.5 2.0 1% rebar flat plate transfer girder 8.3 8.4'
  },
  {
    id: 'rsc_8_5',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Detailed Structural Assessment (DSA), QSEC & Rooftop Towers',
    clause: 'RSC V1.0 • Sec 8.5.1 – 8.5.8',
    limits: 'NDT (Schmidt/UPV/Ferro-scan) or Core | ACI 437 / ASTM 2018 | Rooftop Telecom Tower Wind Check',
    summary: 'PSA-তে উদ্বেগ বা ডিস্ট্রেস ধরা পড়লে মালিক RSC-অনুমোদিত QSEC নিয়োগ করে DSA করাবেন—যার মধ্যে প্রয়োজনমতো আস-বিল্ট (8.20), লোড প্ল্যান (8.10), এবং ACI 437 / ASTM 2018 অনুযায়ী কন্ডিশন অ্যাসেসমেন্ট (Schmidt Hammer, UPV, কোর টেস্ট, ফেরো-স্ক্যান) থাকবে। ছাদে মোবাইল ফোন অ্যান্টেনা/ডিশ টাওয়ার থাকলে BNBC উইন্ড লোডে বিরূপ প্রভাব যাচাই করতে হবে; ক্ষতিকর হলে টাওয়ার অপসারণ করতে হবে।',
    auditCheck: 'ডিস্ট্রেসড মেম্বারের DSA রিপোর্ট, ফেরো-স্ক্যান/কোর ডাটা ও ছাদের মোবাইল টাওয়ারের স্ট্রাকচারাল ছাড়পত্র দেখুন।',
    keywords: 'dsa detailed assessment qsec aci 437 schmidt upv ferro-scan core rooftop tower antenna wind 8.5 টাওয়ার'
  },
  {
    id: 'rsc_8_6_7',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Remediation of Overloaded Elements & Phased Construction',
    clause: 'RSC V1.0 • Sec 8.6.1 – 8.7.1',
    limits: 'Reduce Load OR Retrofit (CSO Review + Specialty Firm Sec 8.30) | Phased Construction Stresses Checked',
    summary: 'ওভারলোডেড মেম্বার ঠিক করতে: (১) স্ট্রাকচার/ইকুইপমেন্ট/লোড কমিয়ে নিরাপদ সীমায় আনা, অথবা (২) সঠিকভাবে ডিজাইনকৃত স্ট্রেন্থেনিং/রেট্রোফিট করা। সব রেট্রোফিট বাস্তবায়নের আগে CSO রিভিউ ও Sec 8.30 অনুযায়ী স্পেশালটি ফার্ম দ্বারা ইনস্টল করতে হবে। ভবনে ফেজড কনস্ট্রাকশন হলে অস্থায়ী ও স্থায়ী বাড়তি স্ট্রেস আগেই স্ট্রাকচারাল ইঞ্জিনিয়ার দ্বারা অ্যানালাইসিস করতে হবে।',
    auditCheck: 'ওভারলোডেড মেম্বারের লোড কমানো বা CSO অনুমোদিত রেট্রোফিট সম্পন্ন হয়েছে কি না দেখুন।',
    keywords: 'remediation overload reduce load retrofit cso review phased construction 8.6 8.7 রেট্রোফিট'
  },
  {
    id: 'rsc_8_8_11',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Factory Load Manager, Floor Loading Plans & Load Markings',
    clause: 'RSC V1.0 • Sec 8.8 – 8.11.1.1',
    limits: 'Full-Time Onsite Load Manager | Permanent Load Plan Posted Per Floor | Storage Areas Marked',
    summary: 'ডিজাইন লাইভ লোড অতিক্রম করা যাবে না। ফ্যাক্টরিতে সার্বক্ষণিক অন-সাইট প্রশিক্ষিত Factory Load Manager থাকবেন, যিনি নিশ্চিত করবেন লোড কখনোই সীমা ছাড়াবে না। প্রতিটি ফ্লোরে অনুমোদিত Floor Loading Plan স্থায়ী ও দৃশ্যমানভাবে টাঙাতে হবে (RSC ইন্সপেক্টর কর্তৃক রিভিউ/অনুমোদিত)। স্টোরেজ এলাকার দেয়াল, কলাম ও ফ্লোরে লোড লিমিট স্পষ্টভাবে মার্ক করতে হবে (তাতে BNBC Pt 6 Sec 1.4.5 মওকুফ হয়)।',
    auditCheck: 'Load Manager নিয়োগ/ট্রেনিং, প্রতি ফ্লোরে টাঙানো Load Plan এবং স্টোরেজে দেয়াল/মেঝের লোড মার্কিং দেখুন।',
    keywords: 'factory load manager floor loading plan marking storage bnbs 1.4.5 waived 8.8 8.11 লোড প্ল্যান'
  },
  {
    id: 'rsc_8_12_14',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Alternate Load Factors (Table 8.1) & Dead/Live Load Confirmation',
    clause: 'RSC V1.0 • Sec 8.12 – 8.14.5 (Table 8.1)',
    limits: 'RC: 1.2D+1.6L | 1.05D+1.25L+1.0W/E | Steel: 1.2D+1.6Lf+0.5Lr | Requires Field Measurement of D & L',
    summary: 'বিদ্যমান ফ্যাক্টরিতে Table 8.1 (RC: 1.2D+1.6L; 1.05D+1.25L+1.0W; 1.05D+1.25L+1.0E — কেবল সার্ভিস-লেভেল ল্যাটারাল লোড; Steel: BNBC 2006 ফ্যাক্টর 1.2D+1.6Lf+0.5Lr; 1.2D+1.3W+0.5Lf+0.5Lr; 1.2D+1.5E+0.5Lf) ব্যবহার করা যাবে কেবল তখনই, যখন স্ল্যাব পুরুত্ব (মিড-স্প্যান), বিম/কলাম মাপ, দেয়াল ম্যাটেরিয়াল ও ফিক্সড ইকুইপমেন্টের ওজন (8.13) এবং স্টোরেজ মালামাল/প্রোডাক্ট ওজন করে (8.14) নিশ্চিত করা হবে।',
    auditCheck: 'Table 8.1 ব্যবহৃত হলে ফিল্ড মেজারমেন্ট (স্ল্যাব/বিম/কলাম) ও মালামাল ওজনের ডকুমেন্ট যুক্ত আছে কি না দেখুন।',
    keywords: 'table 8.1 load factors 1.2d 1.6l 1.05d 1.25l dead load live load measurement 8.12 8.14'
  },
  {
    id: 'rsc_8_15_16',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Minimum Sewing Floor Load (42 psf), 4+ Cores & Phi Factor',
    clause: 'RSC V1.0 • Sec 8.15 – 8.16.4',
    limits: 'Sewing Floor ≥ 2.0 kN/m² (42 psf) | >42 psf: QSEC Letter | Min 4 Cores (ACI 562 / 214.4R) | BNBC 2020 Sec 6.11.2.5 φ',
    summary: 'ফ্যাক্টরি সেলাই ফ্লোরের ন্যূনতম ডিজাইন লাইভ লোড 2.0 kN/m² (42 psf); এর বেশি অপারেশনাল লোড থাকলে QSEC-এর অ্যানালাইসিস ও সার্টিফিকেশন লেটার (প্ল্যান ও ক্যালকুলেশনসহ) সাইটে রাখতে হবে। <42 psf ফ্লোরে (যেমন কনভার্টেড আবাসিক) প্রকৃত ক্ষমতা Load Plan-এ স্পষ্ট লিখতে হবে। অন্তত ৪টি কোর নিয়ে ACI 562 ও ACI 214.4R অনুযায়ী শক্তি মূল্যায়ন ও মাপ/টেস্ট সম্পন্ন হলে BNBC 2020 Sec 6.11.2.5 অনুযায়ী বর্ধিত φ ফ্যাক্টর নেওয়া যাবে।',
    auditCheck: '>42 psf স্টোরেজ/মেশিন ফ্লোরে QSEC সার্টিফিকেশন লেটার এবং কোর টেস্টে ACI 562/214.4R মূল্যায়ন দেখুন।',
    keywords: 'sewing floor 2.0 kn/m2 42 psf certification letter 4 cores aci 562 214.4r phi factor 8.15 8.16'
  },
  {
    id: 'rsc_8_17_18',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Lateral Wind Loads, Importance Factor & Seismic Bracing (>1.8 kN)',
    clause: 'RSC V1.0 • Sec 8.17 – 8.18.2.1',
    limits: 'Importance Factor: 1.0 (1.5 if Hazardous) | Seismic Bracing (BNBC 2.5.8.1): Pipes, Racks, Tanks, Equip >1.8 kN',
    summary: 'BNBC উইন্ড লোডে পর্যাপ্ত ও রিডানডেন্ট ল্যাটারাল লোড পাথ থাকতে হবে (RSC-র প্রধান লক্ষ্য দৈনন্দিন লোড হওয়ায় RC-তে ভূমিকম্প লোড বাধ্যতামূলক নয়, তবে ইরেগুলারিটি/সফট স্টোরি নোট করতে হবে)। বিল্ডিং ইম্পর্ট্যান্স ফ্যাক্টর 1.0 (হ্যাজার্ডাস মালামাল থাকলে 1.5)। তবে নতুন ও বিদ্যমান সব ফ্যাক্টরিতে স্টিম/গ্যাস/কেমিক্যাল/প্রসেস পাইপ, স্টোরেজ র‍্যাক, ওয়াটার ট্যাংক ও >1.8 kN ঝুলন্ত ইকুইপমেন্টে BNBC 2.5.8.1 অনুযায়ী সিসমিক ব্রেসিং বাধ্যতামূলক।',
    auditCheck: 'ল্যাটারাল লোড পাথ, হ্যাজার্ডাস হলে ১.৫ ফ্যাক্টর এবং পাইপ, র‍্যাক, ট্যাংক ও >১.৮ kN ঝুলন্ত যন্ত্রের সিসমিক ব্রেসিং দেখুন।',
    keywords: 'lateral wind load importance factor 1.0 1.5 seismic bracing 1.8 kn pipes racks tanks bnbc 2.5.8.1 8.17 8.18 সিসমিক'
  },
  {
    id: 'rsc_8_19_20',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Required Structural Documentation & As-Built Specifications',
    clause: 'RSC V1.0 • Sec 8.19 – 8.20.5.5',
    limits: 'Signed by Engineer | As-Built: Site Plan, Arch Plans, Elevations, Structural Plans + Rebar Scan, Load Plans & Equip Schedule',
    summary: 'প্রতিটি ফ্যাক্টরিতে ইঞ্জিনিয়ারের স্বাক্ষরিত স্ট্রাকচারাল ডকুমেন্ট সাইটে রাখতে হবে। মূল BNBC 1.9 ডকুমেন্ট না থাকলে QSEC ব্যক্তিগত পরিদর্শনে আস-বিল্ট তৈরি করবেন (বিশ্বাসযোগ্যতা CSO নির্ধারণ করবেন): (১) স্কেলড সাইট প্ল্যান, প্রতি ফ্লোরের আর্কিটেকচারাল প্ল্যান ও ফ্যাসাড এলিভেশন; (২) কলাম/দেয়াল মাপ, স্ক্যান/টেস্টে পাওয়া রিবার ডিটেইলস, বিম সাইজ, স্ল্যাব পুরুত্ব, ফাউন্ডেশন ও ছাদের প্ল্যান, সেকশন (মেজানাইনসহ); (৩) ফ্যাক্টরি লেআউট ও লোড প্ল্যান (Fig 8.20); (৪) ইকুইপমেন্ট শিডিউল (মাপ ও ওজনসহ)।',
    auditCheck: 'সাইটে স্বাক্ষরিত আস-বিল্ট ড্রয়িং, কলাম রিবার স্ক্যান, মেজানাইন সেকশন, লোড প্ল্যান ও ইকুইপমেন্ট শিডিউল আছে কি না দেখুন।',
    keywords: 'as-built documentation qsec site plan floor plan rebar scan roof plan load plan equipment schedule 8.19 8.20 আস-বিল্ট'
  },
  {
    id: 'rsc_8_21_26',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'QSEC Responsibility, Observation, Erection Loads, Soil & Maintenance',
    clause: 'RSC V1.0 • Sec 8.21 – 8.26.1.4',
    limits: 'QSEC Construction Observation | CSO Notice | Erection Loads Checked | Soil Statement | Roof Slope ≥ 1% & Rebar Protection',
    summary: 'সম্প্রসারণ, ডিস্ট্রেস তদন্ত, স্ট্রেন্থেনিং ও মেরামতে QSEC-এর লিখিত ডিজাইন দায়বদ্ধতা (8.21) ও ইন্ডিপেন্ডেন্ট কনস্ট্রাকশন অবজারভেশন (8.22: টেস্টিং শিডিউল, সাইট ভিজিট, রিপোর্ট) লাগবে। বড় পরিবর্তনের আগে CSO-কে জানাতে হবে (8.23) ও অস্থায়ী নির্মাণ/ইরেকশন লোড অনুমোদিত ইঞ্জিনিয়ার দ্বারা যাচাই করতে হবে (8.24)। ভার্টিক্যাল এক্সপ্যানশনের আগে সয়েল বিয়ারিং ও ফাউন্ডেশন ক্যাপাসিটি প্রমাণ করতে হবে (8.25)। ড্যাম্প/ক্ষয় রোধ, ছাদে পানি জমতে না দেওয়া (≥১% ঢাল + ড্রেন) ও ভবিষ্যৎ এক্সপ্যানশনের খোলা রিবার মরিচারোধী আবরণে ঢাকতে হবে (8.26)।',
    auditCheck: 'নির্মাণকালে ইরেকশন লোড অ্যানালাইসিস, QSEC অবজারভেশন, ছাদের ১% ড্রেনেজ ও খোলা রডের সুরক্ষা যাচাই করুন।',
    keywords: 'design responsibility observation erection loads site investigation foundation 1% slope rebar protection 8.21 8.26'
  },
  {
    id: 'rsc_8_27_31',
    standard: 'RSC',
    topic: 'Part 8: Structural',
    title: 'Lab (ASTM E329), Welders (AWS D1.1), Retrofitting & QSEC Criteria',
    clause: 'RSC V1.0 • Sec 8.27 – 8.31.1',
    limits: 'Lab: ASTM E329 | Welder: AWS D1.1 | Retrofit Dates: <Mar 2018 (T8.1), Mar 18–Sep 21 (2006), >Sep 21 (2020) | Firm ≥5 yrs | QSEC ≥10 yrs',
    summary: 'টেস্টিং ল্যাব ASTM E329 ও A2LA/AASHTO/NVLAP/সমতুল্য বাংলাদেশি অ্যাক্রেডিটেড হবে। ওয়েল্ডিং ইন্সপেক্টর AWS D1.1 (Sec 6.1.4 ভিজ্যুয়াল; 6.14.6 NDT) ও স্থানীয় সার্টিফায়েড হবে। রেট্রোফিট লোড ফ্যাক্টর: বিদ্যমান (<০১ মার্চ ২০১৮ PSA) Table 8.1; মার্চ ২০১৮–সেপ্টে ২০২১ BNBC 2006; এরপর BNBC 2020; অন্তর্বর্তী (≤সেপ্টে ২০২১) BNBC 2006, পরে BNBC 2020। ইপক্সি ইনজেকশন, ফেরো-সিমেন্ট, মাইক্রো-কংক্রিট, FRP, কলাম জ্যাকেটিং ও ব্রেসিং ডিজাইন ইঞ্জিনিয়ারের তত্ত্বাবধানে ≥৫ বছরের অভিজ্ঞ স্পেশালটি ফার্ম করবে। QSEC: সিভিল ইঞ্জিনিয়ার, ≥১০ বছর ডিজাইন অভিজ্ঞতা ও IEB সদস্যপদ।',
    auditCheck: 'ল্যাবের ASTM E329 অ্যাক্রেডিটেশন, ওয়েল্ডিং সার্টিফিকেট, রেট্রোফিট ফার্মের ৫ বছরের অভিজ্ঞতা ও QSEC-এর IEB/১০ বছর যোগ্যতা দেখুন।',
    keywords: 'testing lab astm e329 welding aws d1.1 retrofit 2018 2021 frp jacketing 5 years qsec ieb 10 years 8.27 8.31'
  },

  // ================= RSC V1.0: PART 9 — CONSTRUCTION PRACTICES & SAFETY =================
  {
    id: 'rsc_9_1_2',
    standard: 'RSC',
    topic: 'Part 9: Construction',
    title: 'NFPA 241 Fire Safety, Waste, Standpipes, Hot Work & Stop Authority',
    clause: 'RSC V1.0 • Sec 9.1 – 9.2',
    limits: 'NFPA 241 | Shift-End Waste Removal | No Material in Occupied Egress | Standpipe ≤1 Floor Below Top | NFPA 51B Hot Work',
    summary: 'সব নির্মাণে NFPA 241 অনুসরণ: শ্রমিকদের পর্যাপ্ত এস্কেপ ফ্যাসিলিটি (Part 6), প্রতি শিফট শেষে দাহ্য বর্জ্য ও ধুলো অপসারণ, চলমান ভবনের ইগ্রেস বা সিঁড়িতে নির্মাণসামগ্রী মজুদ/পরিবহন নিষিদ্ধ। স্প্রিংকলার সম্পন্ন ও টেস্ট না হওয়া পর্যন্ত ভবন ব্যবহার নিষিদ্ধ। নির্মাণের প্রতিটি তলার সাথে স্ট্যান্ডপাইপ (সর্বোচ্চ ফর্মওয়ার্কের ≤১ তলা নিচে হোজ আউটলেট) তুলতে হবে। হট-ওয়ার্কে NFPA 51B পারমিট ও নিবেদিত ফায়ার ওয়াচ (অন্য কাজে নয়) থাকবে। ফায়ার সেফটি ডিরেক্টরের অনিরাপদ কাজ বন্ধ করার চুক্তিগত ক্ষমতা থাকতে হবে।',
    auditCheck: 'চলমান কনস্ট্রাকশনে হট-ওয়ার্ক পারমিট, ফায়ার ওয়াচ, সিঁড়ি মুক্ত থাকা ও টেম্পোরারি স্ট্যান্ডপাইপ যাচাই করুন।',
    keywords: 'nfpa 241 51b escape waste egress standpipe hot work fire watch director stop authority 9.1 9.2 কনস্ট্রাকশন'
  },
  {
    id: 'rsc_9_3_7',
    standard: 'RSC',
    topic: 'Part 9: Construction',
    title: 'BNBC 2020 Part 7, Permits, 60-Day CSO Notice & 2.5× Safe Load Test',
    clause: 'RSC V1.0 • Sec 9.3 – 9.7.1 (BNBC 2020 Part 7)',
    limits: 'BNBC 2020 Part 7 Adopted | 60-Day Advance CSO Notice + Design Report | Doubtful Scaffold: 2.5× Live Load Test',
    summary: 'BNBC 2006 Part 7 বাতিল করে BNBC 2020 Part 7 সম্পূর্ণ গৃহীত হয়েছে (বিশেষত ভার্টিক্যাল এক্সপ্যানশনে ওভারলোডিং রোধে)। যেকোনো নির্মাণ/সম্প্রসারণে কর্তৃপক্ষের পারমিট ও দক্ষ প্রকৌশলীর তত্ত্বাবধান লাগবে। বিদ্যমান ফ্যাক্টরি সম্প্রসারণের অন্তত ৬০ দিন আগে ডিজাইন রিপোর্টসহ পূর্ণ ডকুমেন্ট দিয়ে CSO-কে নোটিশ দিতে হবে। কোনো টেম্পোরারি সাপোর্ট বা স্ক্যাফোল্ডিংয়ের সক্ষমতায় সন্দেহ থাকলে তা বদলাতে হবে অথবা আরোপিত লাইভ লোডের ২.৫ গুণ টেস্ট লোডে উত্তীর্ণ হতে হবে।',
    auditCheck: 'সম্প্রসারণের ৬০ দিন আগের CSO নোটিশ, ডিজাইন রিপোর্ট এবং শোরিং/রিশোরিং-এর ইঞ্জিনিয়ার সার্টিফিকেশন দেখুন।',
    keywords: 'bnbc 2020 part 7 permit 60 days cso notice safe load 2.5x scaffold shoring reshoring 9.3 9.7'
  },
  {
    id: 'rsc_9_8_10',
    standard: 'RSC',
    topic: 'Part 9: Construction',
    title: 'Material Storage, 800mm Passageways, ≤4.5m Piles & Fire Gear',
    clause: 'RSC V1.0 • Sec 9.8 – 9.10 (BNBC 2020 Part 7 Sec 2.1–2.2)',
    limits: 'Passageway ≥ 800 mm | Stack Height ≤ 4.5 m (14.8 ft) | ≥2 DCP Extinguishers | Inflammables: Sand + 5kg DCP + Hydrant',
    summary: 'নির্মাণসামগ্রী পানি নিষ্কাশনযুক্ত সমতল ও শক্ত পৃষ্ঠে স্টেপ করে সাজাতে হবে (দেয়ালে বাড়তি চাপ নয়); স্তূপগুলোর মাঝে ≥800 mm ইন্সপেকশন গলি থাকবে এবং সিঁড়ি/প্যাসেজওয়ে অবরুদ্ধ করা যাবে না। কাঠ, বাঁশ, কয়লা, রঙ আলাদা রাখতে হবে ও খোলা/আবদ্ধ স্টোরে অন্তত ২টি DCP এক্সটিংগুইশার থাকবে; স্তূপ ≤4.5 m (14.8 ft)-এর বেশি উঁচু করা যাবে না। ইনফ্লেমেবল/ফায়ার-সেনসিটিভ ম্যাটেরিয়াল ফায়ার-প্রিভেন্টিভ ঘেরাওয়ে, বালির বালতি, সহজলভ্য ৫ কেজি ড্রাই পাউডার এক্সটিংগুইশার ও ফায়ার হাইড্র্যান্টের কাছে রাখতে হবে।',
    auditCheck: 'কনস্ট্রাকশন স্টোরে ৮০০ mm গলি, ≤৪.৫ মি. উচ্চতা, ২টি DCP ও দাহ্য মালামালে বালির বালতি/৫ কেজি DCP দেখুন।',
    keywords: 'material storage 800mm passageway 4.5m 14.8ft dcp sand 5kg hydrant inflammable 9.8 9.10'
  },
  {
    id: 'rsc_9_11_12',
    standard: 'RSC',
    topic: 'Part 9: Construction',
    title: 'Flat Roof Formwork, 2× Load Capacity & Ban Under Formwork',
    clause: 'RSC V1.0 • Sec 9.11 – 9.12.3 (BNBC 2020 Part 7 Sec 3.6.4 & 3.8.3)',
    limits: 'Capacity ≥ 2× Max Load | Wet Concrete 20 kN/m³ | Live 1.5–4.0 kPa | Bracing >3.3m | NO Work/Shelter Under Formwork',
    summary: 'ফ্ল্যাট রুফ ফর্মওয়ার্ক পর্যাপ্ত টাই/ব্রেসিং ও নিরাপদ ওয়াকিং প্ল্যাটফর্মযুক্ত হতে হবে (আলগা তার/রডের প্রান্ত নয়)। স্ক্যাফোল্ড ও ফর্মওয়ার্ক সর্বোচ্চ সম্ভাব্য লোডের ≥২ গুণ সহনশীল হবে: ওয়েট কংক্রিট 20 kN/m³ (127 PCF), ওয়ার্কমেন লাইভ লোড 1.5–4.0 kPa, সফট টিম্বার বেন্ডিং 8,000 kPa। Table 7.3.1 কেবল ≤5 m স্প্যান ও ≤4 m উচ্চতায় প্রযোজ্য (বেশি হলে ইঞ্জিনিয়ার ক্যালকুলেশন); >3.3 m ফ্লোর উচ্চতায় বিশেষ ল্যাটারাল ব্রেসিং লাগবে। স্ক্যাফোল্ড/ফর্মওয়ার্কের নিচে কাজ, বসবাস বা ঝড়-বৃষ্টিতে আশ্রয় নেওয়া সম্পূর্ণ নিষিদ্ধ।',
    auditCheck: 'ফর্মওয়ার্কের নিচে শ্রমিকরা কাজ বা বিশ্রাম নিচ্ছে কি না, >৩.৩ মিটারে ব্রেসিং ও ওয়াকিং প্ল্যাটফর্ম ঠিক আছে কি না দেখুন।',
    keywords: 'flat roof formwork scaffold 2x load 20 kn/m3 8000 kpa 3.3m bracing shelter under formwork 9.11 9.12 ফর্মওয়ার্ক'
  },
  // ================= RSC V1.0: PART 10 — BUILDING SERVICES (ELECTRICAL 10.1 – 10.9) =================
  {
    id: 'rsc_10_1_2',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Electrical General Rule (BNBC 2006 Pt 8) & IPS / UPS Definitions',
    clause: 'RSC V1.0 • Sec 10.1 – 10.2.2',
    limits: 'BNBC 2006 Part 8 Adopted with Part 10 Modifications | IPS vs UPS Definitions',
    summary: 'নিচে উল্লিখিত সংশোধনী ছাড়া BNBC 2006 Part 8 সম্পূর্ণ প্রযোজ্য। IPS (Instant Power Supply) হলো মেইন সাপ্লাই বন্ধ হলে পাওয়ার সরবরাহকারী ডিভাইস; আর UPS (Uninterruptible Power Supply) হলো স্টোর্ড এনার্জি সোর্সযুক্ত সিস্টেম যা স্বাভাবিক অবস্থায়ও পরিষ্কার, কন্ডিশন্ড সাইনুসয়েডাল পাওয়ার দেয় এবং মেইনস গেলে নির্দিষ্ট সময় পর্যন্ত নিরবচ্ছিন্ন সাপ্লাই বজায় রাখে।',
    auditCheck: 'ইমার্জেন্সি সার্ভার, ফায়ার প্যানেল বা ক্রিটিক্যাল কন্ট্রোলে প্রয়োজন অনুযায়ী IPS বনাম অনলাইন UPS ব্যবহৃত হয়েছে কি না দেখুন।',
    keywords: 'bnbc 2006 part 8 ips ups instant uninterruptible power supply 10.1 10.2 আইপিএস ইউপিএস'
  },
  {
    id: 'rsc_10_3_1',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Branch Circuits: 500W, >15m/+1 Size, >30m/4mm, No Common Neutral & 50%',
    clause: 'RSC V1.0 • Sec 10.3.1.1 – 10.3.1.7',
    limits: '≥500W Individual Circuit | >15m: +1 Size | >30m (15A): ≥4mm (7/0.036) | No Common Neutral | ≤50% Multi-Outlet',
    summary: 'আলাদা নিয়ন্ত্রিত লোডের জন্য ওভারকারেন্ট, আইসোলেশন ও সঠিক তারসহ আলাদা ব্রাঞ্চ সার্কিট থাকবে। MCB/FDB থেকে লাইটিং ও ≥500 W অটো/ফিক্সড অ্যাপ্লায়েন্সের জন্য পৃথক সার্কিট (প্রতিটি ফিক্সড যন্ত্রের আলাদা সার্কিট)। OCPD থেকে প্রথম আউটলেট >15 m হলে অন্তত ১ সাইজ বড় তার এবং 15A রিসেপ্ট্যাকল সার্কিট >30 m হলে মিনিমাম 4 mm (7/0.036) তার লাগবে। কমন নিউট্রাল নিষিদ্ধ, মাল্টি-আউটলেট সার্কিটে ≤৫০% লোড এবং সংযোগ যান্ত্রিকভাবে মজবুত হতে হবে।',
    auditCheck: '≥৫০০W যন্ত্রের আলাদা ব্রেকার, >১৫/৩০ মিটার সার্কিটের তারের সাইজ, কমন নিউট্রাল না থাকা ও ≤৫০% লোডিং চেক করুন।',
    keywords: 'branch circuit 500w 15m 30m 4mm 7/0.036 common neutral 50% mcb fdb 10.3.1 ব্রাঞ্চ সার্কিট'
  },
  {
    id: 'rsc_10_3_2_1_2',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Surface & Concealed Wiring: Orthogonal Only & Slab Conduit Support',
    clause: 'RSC V1.0 • Sec 10.3.2.1 – 10.3.2.2',
    limits: 'Horizontal or Vertical Only (Never Diagonal) | Concealed GI/PVC at Slab Center on Mortar/Chairs | New: BNBC 2020',
    summary: 'বিদ্যমান ও অন্তর্বর্তীতে সারফেস/খোলা ওয়্যারিং কেবল অনুভূমিক বা উল্লম্বভাবে নিতে হবে—কখনোই কোনাকুনি নয়; সিলিংয়ের ব্যাটেন প্রান্তের সমান্তরালে যাবে। কনসিল্ড ওয়্যারিং ছাদ/ফ্লোর কংক্রিট বা ইট/কংক্রিট দেয়ালে GI বা PVC কনডুইটে আবদ্ধ থাকবে (দেয়ালে কেবল অনুভূমিক/উল্লম্ব); স্ল্যাবের ভেতর কনডুইট পুরুত্বের মাঝখানে মর্টার ব্লক বা স্টিল চেয়ার দিয়ে সাপোর্ট করে পুরোটা অবিচ্ছিন্ন রাখতে হবে (নতুন ভবনে BNBC 2020 Sec 1.3.6.1–1.3.6.2)।',
    auditCheck: 'দেয়াল বা সিলিংয়ে কোনাকুনি তার/ব্যাটেন আছে কি না এবং কনসিল্ড কনডুইট অবিচ্ছিন্ন আছে কি না দেখুন।',
    keywords: 'surface exposed concealed wiring horizontal vertical orthogonal gi pvc conduit slab chairs 10.3.2.1 10.3.2.2'
  },
  {
    id: 'rsc_10_3_2_3_6',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: '600mm Underground Trench, Machine Wiring, False Ceiling & Cable Tray',
    clause: 'RSC V1.0 • Sec 10.3.2.3 – 10.3.3.1',
    limits: 'Trench Depth: 600 mm (24 in.) in GI/PVC | Machine: Steel Pipe/Tray | Ceiling Rose for Fittings Wire',
    summary: 'কম্পাউন্ড/বাগানে আন্ডারগ্রাউন্ড কেবল GI বা PVC পাইপে 600 mm (24 in.) গভীর মাটির ট্রেঞ্চে বসাতে হবে (রাস্তা/ফুটপাত/ফ্লোর ক্রসিং ছাড়া আর্মার্ড কেবলে কনডুইট বাধ্যতামূলক নয়)। মেশিনের তার সিলিং থেকে ঝোলানো স্টিল পাইপ/কেবল ট্রেতে অথবা ফ্লোরে কংক্রিট/স্টিল কেবল ট্রেতে নিতে হবে। ফলস সিলিং ও কেবল ট্রেতে BNBC 2020 Sec 1.3.6.3–1.3.6.4 প্রযোজ্য। ফিটিংস ওয়্যার কেবল লাইটের অভ্যন্তরে ব্যবহৃত হবে ও সাব-সার্কিট সিলিং রোজ বা কানেক্টর বক্সে শেষ হবে।',
    auditCheck: 'আন্ডারগ্রাউন্ড ট্রেঞ্চ (২৪ ইঞ্চি), মেশিন কানেকশনে স্টিল পাইপ/ট্রে এবং লাইটের সিলিং রোজ/কানেক্টর বক্স দেখুন।',
    keywords: 'underground trench 600mm 24in armored machine steel pipe cable tray false ceiling fittings wire 10.3.2 10.3.3 ট্রেঞ্চ'
  },
  {
    id: 'rsc_10_3_4',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'External Influences: Ambient Temp, Heat Sources (900mm) & Water IP',
    clause: 'RSC V1.0 • Sec 10.3.4.1 – 10.3.4.3',
    limits: 'Heat Source: Shielding OR 900 mm (36 in.) Clearance OR High-Temp System | Comply with Water IP Rating',
    summary: 'কেবল ও ওয়্যারিং এক্সেসরিজ প্রস্তুতকারকের নির্ধারিত তাপমাত্রার সীমার মধ্যেই বসাতে হবে। বাইরের তাপের উৎস থেকে তার রক্ষায় ৪টির যেকোনো ১টি পদ্ধতি নিতে হবে: (১) শিল্ডিং, (২) হিট সোর্স থেকে 900 mm (36 in.) দূরে স্থাপন, (৩) বাড়তি তাপমাত্রা সহনশীল সিস্টেম নির্বাচন অথবা (৪) লোকাল ইনসুলেশন শক্তিশালীকরণ। পানির উপস্থিতিতে সঠিক IP রেটিং মানতে হবে যাতে পানি ঢুকে ক্ষতি না হয়।',
    auditCheck: 'বয়লার/আয়রন/স্টিম পাইপের পাশে তার ৯০০ mm দূরে বা শিল্ডেড কি না এবং ভেজা স্থানে সঠিক IP রেটিং আছে কি না দেখুন।',
    keywords: 'external influence ambient temperature heat source 900mm 36in shielding ip rating water 10.3.4'
  },
  {
    id: 'rsc_10_3_5_1_5',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Fire Spread Minimisation, Heavy-Wall PVC Conduits & 1:1000 Slope',
    clause: 'RSC V1.0 • Sec 10.3.5.1 – 10.3.5.5',
    limits: 'Flame Propagation Compliant | Heavy-Wall Water-Grade PVC | Large Radius Bends | Floor Slope ≥ 1:1000',
    summary: 'ফ্লেম প্রপাগেশন মানদণ্ড পূরণ না করা কেবল কেবল যন্ত্রপাতির স্বল্প দৈর্ঘ্যের সংযোগে সীমিত থাকবে ও কখনোই এক ফায়ার-কম্পার্টমেন্ট থেকে অন্য কম্পার্টমেন্টে যাবে না (অন্য নন-কম্প্লায়েন্ট অংশ অদাহ্য ম্যাটেরিয়ালে সম্পূর্ণ ঘেরা থাকবে)। নন-মেটালিক কনডুইট হেভি-ওয়াল ওয়াটার-গ্রেড হতে হবে; সব বেন্ড লার্জ-রেডিয়াস ও বৃত্তাকার থাকবে, PVC জয়েন্ট সলভেন্ট সিমেন্টে সিল ও ফ্লোরের কনডুইট পুল-বক্স/কেবল ডাক্টের দিকে ≥১:১০০০ ঢালু হবে।',
    auditCheck: 'ফায়ার-জোন অতিক্রমে ফ্লেম-রিটার্ড্যান্ট কেবল, হেভি-ওয়াল PVC পাইপ ও সলভেন্ট সিমেন্ট সিলিং যাচাই করুন।',
    keywords: 'flame propagation fire compartment heavy wall water grade pvc conduit bend solvent cement 1:1000 10.3.5'
  },
  {
    id: 'rsc_10_3_5_6',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Sockets & Plugs: 15/20A Individual Fuse & 5A 14 SWG Earth Wire',
    clause: 'RSC V1.0 • Sec 10.3.5.6.1 – 10.3.5.6.3',
    limits: '15/20A AC/Cooler Socket: Individual Fuse/MCB | Adjacent Switch | 5A Socket Cu Earth ≥ 14 SWG & Phase via Switch',
    summary: 'AC, ওয়াটার কুলার ইত্যাদির প্রতিটি 15/20A সকেট আউটলেটের জন্য DB/SDB-তে ব্যাকআপ ফিউজ বা MCB-এর সাথে সমন্বিত নিজস্ব আলাদা ফিউজ/MCB থাকতে হবে। প্রতিটি সকেট এর ঠিক পাশে বা সমন্বিত একটি সুইচ দ্বারা নিয়ন্ত্রিত হবে। 5A সকেট আউটলেটের কপার আর্থ তার 14 SWG-এর ছোট হওয়া যাবে না এবং সকেটে ফেজ তার অবশ্যই সুইচ হয়ে ঢুকবে।',
    auditCheck: '15/20A সকেটের আলাদা ব্রেকার/ফিউজ, সংলগ্ন সুইচ এবং 5A সকেটে ≥14 SWG আর্থ ও সুইচড ফেজ চেক করুন।',
    keywords: 'socket plug 15a 20a ac water cooler individual fuse switch 5a copper earth 14 swg phase 10.3.5.6 সকেট'
  },
  {
    id: 'rsc_10_3_6',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Lighting Fittings: Ban on Celluloid & False Ceiling Grid Support',
    clause: 'RSC V1.0 • Sec 10.3.6.1 – 10.3.6.4',
    limits: 'No Celluloid/Unprotected Flammable Shade | Independent Structural Support + Seismic Bracing (Not Ceiling Grid)',
    summary: 'ইন্ডাস্ট্রিয়াল এলাকায় লাইট ফিটিংস ওজন অনুযায়ী উপযুক্ত পাইপ/কনডুইট, স্ট্রাকচারাল স্টিল ব্র্যাকেট বা স্টিল চেইনে ঝুলবে। কোনো অবস্থাতেই সেলুলয়েড শেড বা অরক্ষিত দাহ্য শেড ব্যবহার করা যাবে না। লাইট ফিক্সচার কখনোই ফলস/লেয়িং সিলিং গ্রিডের ওপর বসিয়ে সাপোর্ট দেওয়া যাবে না—মূল স্ট্রাকচার থেকে স্বাধীনভাবে সাপোর্ট ও সিসমিক ব্রেসিং লাগাতে হবে (নতুন ভবনে BNBC 2020 Sec 1.3.3.4)।',
    auditCheck: 'লাইটগুলো ফলস সিলিং গ্রিডের ওপর বসানো কি না (স্ট্রাকচার থেকে আলাদা চেইন/রডে ঝোলাতে হবে) ও প্লাস্টিক/সেলুলয়েড শেড নেই তা দেখুন।',
    keywords: 'lighting fitting bracket steel chain celluloid shade false ceiling grid independent support seismic 10.3.6 লাইট'
  },
  {
    id: 'rsc_10_3_7_1_6',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Electrical Layout Drawings, Balanced 3-Phase & >240V Warnings',
    clause: 'RSC V1.0 • Sec 10.3.7.1 – 10.3.7.6',
    limits: 'Separate Power & Lighting Sub-Circuits | Balanced 3-Phase | >240V Live Parts Enclosed or ≥2m Apart + Notice',
    summary: 'নতুন ও অন্তর্বর্তীতে লোকেশন চূড়ান্ত করে লেআউট ড্রয়িং করতে হবে (সিভিল/মেকানিক্যাল ডিটেইলসসহ; নতুনে BNBC 2020 Pt 7 Sec 5.5.4)। পাওয়ার/হিটিং সাব-সার্কিট ও লাইটিং/ফ্যান সাব-সার্কিট আলাদা রাখতে হবে এবং তার যথাসম্ভব সিলিংয়ের কাছে থাকবে। ৩-ফেজ লোড ব্যালান্সড রাখতে হবে। >240V সম্পন্ন অংশ আর্থড মেটাল বা অদাহ্য ইনসুলেশনে আবদ্ধ থাকবে যদি না পয়েন্টগুলো ≥2 m দূরে থাকে (দূরে থাকলে ভোল্টেজ মার্কিং ও হাতের নাগালে আলাদা এনক্লোজারে ওয়ার্নিং নোটিশ লাগবে)।',
    auditCheck: 'পাওয়ার ও লাইটিং সার্কিট আলাদা কি না, ৩-ফেজ লোড ব্যালান্স এবং >২৪০V অংশে ভোল্টেজ ওয়ার্নিং নোটিশ দেখুন।',
    keywords: 'layout drawing power lighting sub-circuit balanced 3-phase 240v 2m warning notice 10.3.7 লেআউট'
  },
  {
    id: 'rsc_10_3_7_7',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Continuously Updated As-Built Single Line Diagram (SLD)',
    clause: 'RSC V1.0 • Sec 10.3.7.7 – 10.3.7.7.1',
    limits: 'Updated As-Built SLD for All Buildings | Power Path, Breaker/ATS Ratings & Specialist Cable Schedule',
    summary: 'সকল ভবনে আস-বিল্ট অবস্থা প্রতিফলিত করে এমন একটি Single Line Diagram (SLD) সংরক্ষণ ও নিয়মিত হালনাগাদ করতে হবে। এতে ইনকামিং উৎস থেকে সুইচগিয়ার, সুইচবোর্ড, প্যানেল বোর্ড, MCC, ফিউজ, সার্কিট ব্রেকার, ATS এবং কন্টিনিউয়াস কারেন্ট রেটিং দেখাতে হবে। এছাড়া মেইন/সাবমেইন কেবলের উৎস, সাইজ, টাইপ ও স্পেশালিস্ট লোড (লাইট, ফ্যান, মেশিন, মোটর, কম্পিউটার, সকেট) আলাদাভাবে চিহ্নিত থাকতে হবে।',
    auditCheck: 'সাইটে রক্ষিত SLD বর্তমান ফ্লোরের প্যানেল, ব্রেকার রেটিং ও কেবল সাইজের সাথে শতভাগ মিলে কি না যাচাই করুন।',
    keywords: 'sld single line diagram as-built switchgear mcc ats ratings main submain cable 10.3.7.7 এসএলডি'
  },
  {
    id: 'rsc_10_3_8',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Conductors, Color ID, Lugs (≥6 mm²), Joints & Expansion Joints',
    clause: 'RSC V1.0 • Sec 10.3.8.1 – 10.3.8.5',
    limits: 'NFPA 70 / BS 7671 | Phase = Neutral Size | Lugs ≥ 6 mm² (<6 mm² Solder/Ferrule) | PIB Tape Joints',
    summary: 'কপার/অ্যালুমিনিয়াম কন্ডাক্টর সাইজিংয়ে NFPA 70 (2011+) ও BS 7671 (2015+) অনুসরণ করতে হবে; ফেজ ও নিউট্রাল সমান সাইজের হবে এবং রঙিন ইনসুলেশন/ভিনাইল টেপে লাইন, নিউট্রাল ও আর্থ চিহ্নিত হবে। ফ্লেক্সিবল কর্ড কেবল পোর্টেবল যন্ত্রে চলবে (ফিক্সড ওয়্যারিংয়ে নয়)। ≥6 mm² স্ট্র্যান্ডেড তারে কেবল সকেট (<6 mm² সোল্ডার্ড বা ফেরুল ক্রিম্প) লাগবে। কেবল জয়েন্ট বক্সের ভেতর পোরসেলিন/PVC কানেক্টর + PIB টেপে হবে। এক্সপ্যানশন জয়েন্টে স্ট্রেন/ক্ষতি রোধের ব্যবস্থা নিতে হবে।',
    auditCheck: '≥6 mm² তারে কেবল লাগ, <6 mm²-এ ফেরুল/সোল্ডার, জংশন বক্সে PIB টেপ কানেক্টর ও এক্সপ্যানশন জয়েন্ট সুরক্ষা দেখুন।',
    keywords: 'conductor nfpa 70 bs 7671 flexible cord cable socket lug 6mm2 ferrule pib tape expansion joint 10.3.8'
  },
  {
    id: 'rsc_10_3_9',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Sub-Distribution Boards: 20 SWG, Mat, Table 8.1.22 & Wiring',
    clause: 'RSC V1.0 • Sec 10.3.9.1 – 10.3.9.2.3 (BNBC Table 8.1.22)',
    limits: '≥20 SWG Steel | Mat ≥ Width or 30 in. | Table 8.1.22 (350/480/610/740 × 390 × 120 mm) | Welded/Soldered Lugs',
    summary: 'SDB লোড সেন্টারের কাছে, ≥20 SWG শিট স্টিলের ডাস্ট/ভার্মিন-প্রুফ হবে ও লাইভ অংশ অদাহ্য কভারে ঢাকা থাকবে। সামনে অদাহ্য ইনসুলেটিং ম্যাট (বোর্ডের প্রস্থ বা ≥৩০ ইঞ্চি) রাখবে। BNBC 2020 Table 8.1.22 এনক্লোজার: ≤12 MCB 350×390×120, ≤24 480×390×120, ≤36 610×390×120, ≤48 740×390×120 mm। প্রতিটি সার্কিট (স্পেয়ার ও লোকেশনসহ) ও ডোর সার্কিট ডিরেক্টরি স্পষ্ট থাকবে, লোড সমানভাবে ভাগ হবে এবং কেবল সোল্ডার্ড/ওয়েল্ডেড লাগে যুক্ত হবে।',
    auditCheck: '২০ SWG বডি, ৩০ ইঞ্চি ইনসুলেটিং ম্যাট, সার্কিট ডিরেক্টরি, লোড ব্যালান্সিং ও টার্মিনালে স্ট্র্যান্ড না কেটে লাগ ব্যবহার দেখুন।',
    keywords: 'sdb 20 swg insulating mat 30 in table 8.1.22 350 480 610 740 circuit directory welded lug 10.3.9'
  },
  {
    id: 'rsc_10_3_10',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Service Entry: Covered Conductor, GI Gooseneck & Telecom Separation',
    clause: 'RSC V1.0 • Sec 10.3.10.1 – 10.3.10.3',
    limits: 'Overhead: Covered Conductor via GI Gooseneck Mast | Separate Telecom/Antenna Entry',
    summary: 'ভবনে ওভারহেড সার্ভিস কানেকশন কভার্ড কন্ডাক্টর দিয়ে রুফ পোল অথবা বাইরের দেয়ালে বসানো গুজনেক বেন্ডযুক্ত GI পাইপ সার্ভিস মাস্টের মাধ্যমে ঢোকাতে হবে। আন্ডারগ্রাউন্ড সার্ভিস কেবল কনসিল্ড ওয়্যারিংয়ের নিয়ম মানবে। পাওয়ার কেবল এবং টেলিকমিউনিকেশন বা অ্যান্টেনা কেবল অবশ্যই আলাদাভাবে ভবনে প্রবেশ করাতে হবে।',
    auditCheck: 'মেইন ইনকামিং সার্ভিস এন্ট্রিতে কভার্ড তার, GI গুজনেক মাস্ট এবং ইন্টারনেট/ডিশ কেবল আলাদা আছে কি না দেখুন।',
    keywords: 'service entry overhead covered conductor gi pipe gooseneck mast underground telecom antenna 10.3.10'
  },
  {
    id: 'rsc_10_4_1',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Electrical Service Shafts: 200×400 mm per 1500 m² & Dryness',
    clause: 'RSC V1.0 • Sec 10.4.1.1 – 10.4.1.4',
    limits: '>6 Stories or >20 m (65 ft): ≥1 Shaft (200×400 mm) per 1500 m² | Keep Away from Sanitary Shafts',
    summary: '৬ তলা বা 20 m (65 ft)-এর বেশি উঁচু ভবনে প্রতি 1500 m² ফ্লোর এরিয়ার জন্য অন্তত একটি 200 mm × 400 mm ভার্টিক্যাল শ্যাফট থাকতে হবে। অপারেশন, মেইনটেন্যান্স ও জরুরি শাটডাউনের জন্য প্রতিটি তলায় ইলেকট্রিক্যাল শ্যাফট রুমে সহজ ও অবাধ প্রবেশাধিকার থাকবে। নন-ইলেকট্রিক্যাল কেবল থেকে যথেষ্ট দূরে (ইটের দেয়ালে আলাদা) এবং স্যানিটারি শ্যাফট থেকে উল্লেখযোগ্য দূরত্বে বসাতে হবে যাতে শ্যাফট সম্পূর্ণ শুকনো থাকে।',
    auditCheck: 'ইলেকট্রিক্যাল রাইজার শ্যাফট স্যানিটারি পাইপ থেকে আলাদা ও শুকনো কি না এবং প্রতিটি ফ্লোরে এক্সেস খোলা আছে কি না দেখুন।',
    keywords: 'electrical service shaft 6 stories 20m 200x400 1500m2 sanitary shaft dry brick wall 10.4.1 শ্যাফট'
  },
  {
    id: 'rsc_10_4_2_3',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Bus Ducts (200–3000A) & Internal/External Fire Sealing',
    clause: 'RSC V1.0 • Sec 10.4.2.1 – 10.4.3.2',
    limits: 'Feeder Bus Duct: 200–3000 A | RCC/Non-Flammable Floor Fill | Internal + External Fire-Rated Sealing',
    summary: 'খোলা বা স্থায়ী কনসিল না করা স্থানে ন্যূনতম বেন্ডসহ বাস ডাক্ট (200–3000 A, ৩-ফেজ ৩/৪-ওয়্যার) ব্যবহার হবে (একাধিক ভবনের রাস্তায় কংক্রিট হরাইজন্টাল ডাক্ট)। কেবল/BBT বসানোর পর ডাক্টের ফাঁকা জায়গা RCC স্ল্যাব বা অদাহ্য ম্যাটেরিয়ালে পূরণ করতে হবে যাতে আগুন বা গলিত PVC নিচে না পড়ে। সব ওপেনিং ভার্মিন/ড্যাম্প-প্রুফ ও অদাহ্য হবে এবং ফায়ার-রেটেড ফ্লোর/ওয়াল ভেদ করলে ভেতর ও বাইরে উভয় দিকেই ফায়ার-রেটিং অনুযায়ী সিল করতে হবে।',
    auditCheck: 'BBT ফ্লোর ক্রসিংয়ে কংক্রিট/ফায়ার-স্টপ সিলিং ও ওয়্যারিং সিস্টেমের ইন্টারনাল ও এক্সটারনাল উভয় সিলিং দেখুন।',
    keywords: 'bus duct bbt 200 3000 ampere rcc molten pvc vermin sealing shaft internal external 10.4.2 10.4.3 বাস ডাক্ট'
  },
  {
    id: 'rsc_10_5_1_2_5',
    standard: 'RSC',
    topic: 'Part 10: Substation',
    title: 'Substation 70% Load Factor, Location, Flood Level & Soak Pits',
    clause: 'RSC V1.0 • Sec 10.5.1.1 – 10.5.2.5',
    limits: 'Load Factor: 70% | Avoid Basement | Above Highest Flood Level | Street Access | >2000L Oil: Soak Pit',
    summary: 'নতুন ও অন্তর্বর্তীতে সাবস্টেশন ক্যাপাসিটি নির্ধারণে বিল্ডিং লোডের ৭০% লোড ফ্যাক্টর ধরতে হবে (ভবিষ্যৎ সম্প্রসারণ বেশি হলে বেশি)। অন্তর্বর্তীতে সর্বনিম্ন ফ্লোরে (বেসমেন্ট এড়িয়ে), রাস্তা থেকে সরাসরি যন্ত্রপাতি আনা-নেওয়ার এক্সেসসহ ও সর্বোচ্চ বন্যার লেভেলের উপরে বসাতে হবে। কমপ্লেক্সে জেনারেটর রুমের পাশে আলাদা ভবনে (অনিবার্য হলে নিচতলায়) রাখতে হবে। >2000 লিটার তেলযুক্ত ট্রান্সফরমারে সোক পিট বাধ্যতামূলক (নতুন ভবনে BNBC 2020 Sec 1.3.18.2)।',
    auditCheck: '৭০% ক্যাপাসিটি হিসাব, বন্যা লেভেলের উপরে অবস্থান, সরাসরি রাস্তার গেট ও >২০০০ লিটার তেলের সোক পিট দেখুন।',
    keywords: 'substation 70% load factor basement flood level street access soak pit 2000 liters 10.5.1 10.5.2.5 সাবস্টেশন'
  },
  {
    id: 'rsc_10_5_2_6_table',
    standard: 'RSC',
    topic: 'Part 10: Substation',
    title: 'Substation Height (3.0–3.6m) & BNBC Table 8.2.8 / 8.1.23 Areas',
    clause: 'RSC V1.0 • Sec 10.5.2.6 (BNBC 2006 Table 8.2.8 & BNBC 2020 Table 8.1.23)',
    limits: 'Interim Height: 3.0–3.6 m (12 ft) | Table 8.2.8: 1×150(42m²), 1×250/400(45m²), 2×400/630/1000(90m²), 3×400/630/1000(135m²)',
    summary: 'অন্তর্বর্তীতে সাবস্টেশন রুমের উচ্চতা 3.0–3.6 m (12 ft)। BNBC 2006 Table 8.2.8 (ট্রান্সফরমার রুম / মোট সাবস্টেশন): 1×150 kVA: 12/42 m²; 1×250: 13/45; 2×250: 26/90; 1×400: 13/45; 2×400: 26/90; 3×400: 39/135; 2×630: 26/90; 3×630: 39/135; 2×1000: 26/90; 3×1000: 39/135 m²। নতুন ভবনে BNBC 2020 Sec 1.3.18.3(a) ও Table 8.1.23 (জানালা ও স্বাধীন এক্সেস ডোরসহ) প্রযোজ্য।',
    auditCheck: 'সাবস্টেশনের উচ্চতা (১০–১২ ফিট), ট্রান্সফরমার জোন ও মোট এরিয়া Table 8.2.8 / 8.1.23 অনুযায়ী আছে কি না মাপুন।',
    keywords: 'substation height 3.0 3.6 m 12ft table 8.2.8 8.1.23 42 45 90 135 m2 10.5.2.6 সাবস্টেশন এরিয়া'
  },
  {
    id: 'rsc_10_5_2_7',
    standard: 'RSC',
    topic: 'Part 10: Substation',
    title: 'Substation Working Space (≥1.07 m), Dry IP21 & Obstructions',
    clause: 'RSC V1.0 • Sec 10.5.2.7 – 10.5.2.7.2',
    limits: 'Min Clearance: 1.07 m (3 ft 6 in) | Dry-Type Min IP21 | Measure Outside Obstructions (Conservator/Ladders)',
    summary: 'বিদ্যমান ও অন্তর্বর্তীতে সাবস্টেশনের যন্ত্রপাতি নিরাপদ অপারেশন ও মেইনটেন্যান্সের জন্য ≥1.07 m (3 ft 6 in) ওয়ার্কিং স্পেস লাগবে (নতুনে BNBC 2020 Sec 1.3.18.3(b))। ড্রাই-টাইপ ট্রান্সফরমারে ≥IP21 এনক্লোজার বাধ্যতামূলক; ওয়ার্কিং স্পেস এনক্লোজারের বাইরে থেকে মাপতে হবে। অয়েল-টাইপ ট্রান্সফরমারে কনজারভেটর ট্যাংক, ইনলেট নজল, বেসসহ মূল বডি এবং যেকোনো বাধা (ভার্টিক্যাল কেবল ল্যাডার, অসমতল মেঝে, ফ্লোরের কেবল)-র বাইরের প্রান্ত থেকে ≥1.07 m মাপতে হবে।',
    auditCheck: 'কেবল ল্যাডার, কনজারভেটর ও নজলসহ চারপাশে ≥১.০৭ মিটার ক্লিয়ারেন্স ও ড্রাই-টাইপে IP21 এনক্লোজার যাচাই করুন।',
    keywords: 'working space 1.07m 3ft 6in dry type ip21 oil conservator nozzle cable ladder obstruction 10.5.2.7'
  },
  {
    id: 'rsc_10_5_3',
    standard: 'RSC',
    topic: 'Part 10: Substation',
    title: 'Substation Flow Layout, Ventilation & Basement Ban (New 11/0.4kV)',
    clause: 'RSC V1.0 • Sec 10.5.3.1 – 10.5.3.7',
    limits: 'Flow: Utility→HT→Xfmr→LT | Cross-Ventilation (Louvers+Exhaust) | New 11 kV/0.4 kV BANNED in Basement',
    summary: 'নতুন/অন্তর্বর্তীতে লেআউট হবে পাওয়ার ফ্লো অনুসারে (ইউটিলিটি→HT রুম→ট্রান্সফরমার→LT সুইচগিয়ার), ট্রান্সফরমার কোণায় রেখে HT দিক মানুষের চলাচল থেকে দূরে থাকবে; HT মিটারিং প্যানেল এক্সিট গেট ও HT এন্ট্রির কাছে থাকবে; নতুনে LT প্যানেল ট্রান্সফরমার থেকে নিরাপদ দূরত্বে কিন্তু রাইজারের কাছে থাকবে। সিলিং পর্যন্ত পার্টিশন, নিচে লুভার ও উপরে এক্সহস্ট ফ্যানসহ ক্রস-ভেন্টিলেশন এবং সোক পিটে বৃষ্টির পানি রোধের ব্যবস্থা লাগবে। নতুন 11 kV/0.4 kV সাবস্টেশন বেসমেন্টে নিষিদ্ধ।',
    auditCheck: 'সাবস্টেশনের পাওয়ার ফ্লো লেআউট, HT মিটারিং গেটের কাছে কি না, ক্রস-ভেন্টিলেশন ও বেসমেন্ট নিষেধাজ্ঞা দেখুন।',
    keywords: 'substation layout ht metering lt panel cross ventilation louvers exhaust 11kv basement ban 10.5.3'
  },
  {
    id: 'rsc_10_6_1_2',
    standard: 'RSC',
    topic: 'Part 10: Substation',
    title: 'HV Switchgear Barriers/Interlocks & LV Switchgear Selection',
    clause: 'RSC V1.0 • Sec 10.6.1 – 10.6.2.2',
    limits: 'HV Fire Barriers & Ring Interlock | LV Breaking Capacity | Earth Leakage / Metal-Clad CB / HRC / PFI Breaker',
    summary: 'নতুন/অন্তর্বর্তীতে HV সুইচগিয়ার ব্যাংক ও ৩-বাস-সেকশন সুইচ ফায়ার-রেজিস্ট্যান্ট ব্যারিয়ারে আলাদা রাখতে হবে এবং ডুপ্লিকেট/রিং মেইনে দুটি সোর্স একসাথে চালু রোধে ইন্টারলকিং সুইচ লাগবে। LV সুইচগিয়ার ও ফিউজগিয়ারের ব্রেকিং ক্যাপাসিটি ট্রান্সফরমার অনুযায়ী যথেষ্ট হবে: (১) দূরবর্তী সাবস্টেশনে আর্থ লিকেজ ট্রিপ; (২) বড় মোটর/ফার্নেসে ইনস্ট্যান্টেনিয়াস+টাইম-ডিলে+আর্থ লিকেজ+ব্যাকআপসহ মেটাল-ক্লাড CB; (৩) অন্যত্র সুইচ-ফিউজ ইউনিটে HRC ফিউজ; (৪) PFI ক্যাপাসিটরের জন্য উপযুক্ত সুইচগিয়ার/ফিডার CB।',
    auditCheck: 'HV ব্যাংকের মাঝে ফায়ার ব্যারিয়ার, রিং-মেইন ইন্টারলক, LV ব্রেকিং ক্যাপাসিটি ও PFI ফিডার ব্রেকার যাচাই করুন।',
    keywords: 'hv lv switchgear fire barrier ring main interlock breaking capacity hrc fuse pfi capacitor 10.6.1 10.6.2'
  },
  {
    id: 'rsc_10_6_3',
    standard: 'RSC',
    topic: 'Part 10: Substation',
    title: 'Transformers: Oil vs Dry-Type, Bus Couplers & Parallel Operation',
    clause: 'RSC V1.0 • Sec 10.6.3.1 – 10.6.3.5',
    limits: 'Dry-Type Where High Fire Risk | Separate MV Sections / Bus Coupler | Parallel Proportional Share | Step-Up Linked Switch',
    summary: 'পর্যাপ্ত জায়গা থাকলে অয়েল-টাইপ ন্যাচারাল কুলড ট্রান্সফরমার ব্যবহার করা যায়; তবে আগুন ছড়ানোর উচ্চ ঝুঁকি ও সাবস্টেশনের আশেপাশে দাহ্য মালামাল থাকলে ড্রাই-টাইপ ট্রান্সফরমার বসাতে হবে। ২+ ট্রান্সফরমার থাকলে MV ডিস্ট্রিবিউশন আলাদা সেকশনে ভাগ করে প্রতিটি ১টি ট্রান্সফরমার থেকে খাওয়ানো হবে (শর্ট-সার্কিট ক্ষমতা থাকলে বাস কাপলার দেওয়া যাবে)। প্যারালাল অপারেশনে রেটিং অনুপাতে লোড ভাগ হতে হবে ও স্টেপ-আপ ট্রান্সফরমারে নিউট্রালসহ সব পোল বিচ্ছিন্নকারী লিংকড সুইচ লাগবে।',
    auditCheck: 'দাহ্য পরিবেশে ড্রাই-টাইপ ব্যবহার, বাস-কাপলার ইন্টারলক/শর্ট-সার্কিট রেটিং ও প্যারালাল শেয়ারিং দেখুন।',
    keywords: 'transformer oil natural cooled dry type bus coupler parallel step up linked switch neutral 10.6.3 ট্রান্সফরমার'
  },
  {
    id: 'rsc_10_6_4_5',
    standard: 'RSC',
    topic: 'Part 10: Electrical',
    title: 'Rotating Machines (>0.376 kW, Restart Guard) & HT Cable Laying',
    clause: 'RSC V1.0 • Sec 10.6.4 – 10.6.5.3',
    limits: 'Motor Cable ≥ FLC | >0.376 kW: Overcurrent Protection | Prevent Auto-Restart | Frame Earthed | BNBC Table 8.1.25',
    summary: 'মোটরের স্টার্টিং ও লোড কারেন্ট বহনকারী কেবল ≥FLC রেটেড হবে (ঘন ঘন স্টার্ট/স্টপে ক্রমবর্ধমান তাপ বৃদ্ধি ধরতে হবে)। স্লিপ-রিং/কমিউটেটর রোটর সার্কিট স্টার্ট+লোড উপযোগী হবে। >0.376 kW প্রতিটি ইলেকট্রিক মোটরে ওভারকারেন্ট প্রোটেকশনসহ কন্ট্রোল ও ভোল্টেজ ড্রপ/বন্ধের পর অটো-রিস্টার্ট প্রতিরোধক ব্যবস্থা থাকবে (বিশেষ নিরাপত্তা ব্যতিক্রম ছাড়া) এবং স্টেশনারি মোটর ফ্রেম আর্থযুক্ত হবে। HT কেবল র‍্যাক, কংক্রিট ট্রেঞ্চ/টানেল/বেসমেন্ট বা সরাসরি মাটিতে বসাতে হবে (BNBC 2020 Table 8.1.25)।',
    auditCheck: 'মোটরের ওভারকারেন্ট ও নো-ভোল্ট রিস্টার্ট সুরক্ষা, ফ্রেম আর্থিং এবং HT কেবল লেয়িং স্ট্যান্ডার্ড দেখুন।',
    keywords: 'motor 0.376 kw overcurrent auto restart frame earth slip ring ht cable trench table 8.1.25 10.6.4 10.6.5 মোটর'
  },
  {
    id: 'rsc_10_7_1',
    standard: 'RSC',
    topic: 'Part 10: Panel',
    title: 'Main Switch & Switchboards: No Open Boards, 2.5m Wash & 1m Clear',
    clause: 'RSC V1.0 • Sec 10.7.1.1 – 10.7.1.10',
    limits: 'No Open Switchboards | No Neutral Break | ≥2.5 m (8 ft) from Wash/Sink/Stove | Front Clear ≥ 1 m (39 in.)',
    summary: 'মেইন সুইচ মেটাল-ক্লাড বা ইনসুলেটেড এনক্লোজড ও সাপ্লাই এন্ট্রির কাছে এবং ফায়ারম্যানদের দ্রুত বন্ধের উপযোগী স্থানে থাকবে। ওপেন সুইচবোর্ড নিষিদ্ধ; নিউট্রাল তারে কোনো সুইচ বা ফিউজ ব্রেক থাকবে না। ভেজা/বিস্ফোরক ধুলো-গ্যাস স্থানে টোটালি এনক্লোজড/ফ্লেমপ্রুফ ও আবহাওয়া-প্রতিরোধী গ্ল্যান্ডযুক্ত হবে। গ্যাস স্টোভ/সিঙ্ক বা ওয়াশিং ইউনিটের 2.5 m (8 ft)-এর মধ্যে বসানো যাবে না। ইনডোরে পর্যাপ্ত আলো, মেটাল বডি আর্থিং ও সামনে ≥1 m (39 in.) ক্লিয়ারেন্স থাকতে হবে।',
    auditCheck: 'ওপেন বোর্ড/নিউট্রাল ফিউজ না থাকা, ওয়াশিং এরিয়া থেকে ≥২.৫ মি. দূরত্ব ও সামনে ≥১ মিটার ফাঁকা জায়গা দেখুন।',
    keywords: 'main switchboard open board neutral break firemen flameproof 2.5m 8ft 1m 39in clearance 10.7.1 সুইচবোর্ড'
  },
  {
    id: 'rsc_10_7_2_3',
    standard: 'RSC',
    topic: 'Part 10: Panel',
    title: 'Metal-Clad Switchgear & DB Locations (≤2m Height, Danger 400V)',
    clause: 'RSC V1.0 • Sec 10.7.2 – 10.7.3.6',
    limits: 'Hinged Box ≥2mm Welded Steel + Earth Stud | DB Height ≤2m (6.5ft) | ≥2m Apart or Interlocked "Danger 400V" | 1m Clear',
    summary: 'মেটাল-ক্লাড সুইচগিয়ার হিঞ্জড (≥2 mm ওয়েল্ডেড শিট মেটাল, র‍্যাগ বোল্ট প্লাগ, লক, আর্থিং স্টাড ও ওয়্যার এন্ট্রিতে রাবার বুশ) বা ফিক্সড অ্যাঙ্গেল/চ্যানেল ফ্রেমে বসবে। DB লোড সেন্টারের কাছে, ফ্লোর থেকে ≤2 m (6.5 ft) উচ্চতায় (মেটাল-ক্লাড/অল-ইনসুলেটেড; আবহাওয়া অনুযায়ী ওয়েদারপ্রুফ/ফ্লেমপ্রুফ/অ্যান্টিকরোসিভ) থাকবে। MV সাপ্লাই থেকে ২+ DB ফিড হলে ≥2 m দূরে থাকবে অথবা ইন্টারলকড + "Danger 400 Volts" ও ফেজ মার্কিংযুক্ত বা অনুমোদিত রুমে থাকবে। প্রতিটি DB-তে "Lighting"/"Power", ভোল্টেজ, ফেজ, সার্কিট লিস্ট ও সামনে ≥1 m (39 in.) ফাঁকা জায়গা লাগবে।',
    auditCheck: 'হিংড বোর্ডের রাবার বুশ ও আর্থ স্টাড, DB-র ২ মি. উচ্চতা, ৪০০V ইন্টারলক/ডেঞ্জার সাইন ও সামনে ১ মি. ক্লিয়ারেন্স দেখুন।',
    keywords: 'metal clad switchgear 2mm hinged rubber bush earth stud db 2m 6.5ft danger 400 volts 1m 10.7.2 10.7.3'
  },
  {
    id: 'rsc_10_8_1_3',
    standard: 'RSC',
    topic: 'Part 10: Generator',
    title: 'Standby Power Capacity, Dual Frame Earthing & 60s Lift Transfer',
    clause: 'RSC V1.0 • Sec 10.8.1 – 10.8.3.3',
    limits: 'Simultaneous Starting Currents | Dual Separate Frame Earthing | Lift Standby Transfer ≤ 60 sec',
    summary: 'বিদ্যুৎ বিভ্রাটে আতঙ্ক ও ক্ষতি রোধে স্ট্যান্ডবাই পাওয়ার (পেট্রোল/ডিজেল/গ্যাস জেনারেটর, IPS বা UPS) থাকতে হবে। জেনারেটর ক্যাপাসিটি এসেনশিয়াল লাইট, AC, যন্ত্রপাতি ও সার্ভিস লোডের (১টি লিফট, ওয়াটার পাম্প) স্টার্টিং কারেন্ট একসাথে নিতে সক্ষম হবে। জেনারেটর ফ্রেমে দুটি আলাদা ও স্বতন্ত্র আর্থিং কানেকশন থাকতে হবে। লিফট থাকা ভবনে মেইন পাওয়ার গেলে অটো জেনারেটরে ৬০ সেকেন্ডের মধ্যে লিফট চালু হতে হবে (একাধিক লিফটে ক্ষমতা কম হলে ক্রমান্বয়ে গ্রাউন্ড/নির্ধারিত ফ্লোরে নেমে যাত্রী নামাবে)।',
    auditCheck: 'জেনারেটরের ২টি আলাদা বডি আর্থিং কানেকশন এবং পাওয়ার কাটের ৬০ সেকেন্ডে লিফট অটো-ট্রান্সফার টেস্ট করে দেখুন।',
    keywords: 'standby power generator starting current dual earthing lift elevator 60 seconds sequential 10.8.1 10.8.3'
  },
  {
    id: 'rsc_10_8_4_7',
    standard: 'RSC',
    topic: 'Part 10: Generator',
    title: 'Generator Room Area (Table 8.2.9), 1.07m Space & 1.25× Changeover',
    clause: 'RSC V1.0 • Sec 10.8.4 – 10.8.7 (BNBC 2006 Table 8.2.9)',
    limits: 'Table 8.2.9 (25–500 kW: 20–56 m²) | Access ≥ 1.07 m | Non-Flammable Exhaust Blanket | Changeover ≥ 1.25× Main CB',
    summary: 'নতুন/অন্তর্বর্তীতে জেনারেটর সাবস্টেশনের পাশে বা ভেতরে বসবে, পর্যাপ্ত ভেন্টিলেশন ও ফায়ার-ফাইটিং সরঞ্জাম থাকবে। এক্সহস্ট দক্ষিণ দিক ছাড়া অন্য দিকে বাইরে যাবে ও অদাহ্য ইনসুলেটিং ব্ল্যাংকেটে মোড়ানো থাকবে; অয়েল ট্যাংক কন্ট্রোল প্যানেল থেকে দূরে (গ্যাস জেনারেটরে লিক/বিস্ফোরণ সতর্কতা)। Table 8.2.9: 25kW:20, 48kW:24, 100kW:30, 150kW:36, 300kW:48, 500kW:56 m²; ব্লকড হিট-এক্সচেঞ্জার দিক ছাড়া সব পাশে ≥1.07 m (3 ft 6 in) স্পেস (নতুনে BNBC 2020 Sec 1.3.19.2)। মেইন ব্রেকারের পরে ≥১.২৫× রেটিংয়ের ইন্টারলকড চেঞ্জওভার সুইচ (স্পার্ক/লুজ কানেকশনহীন) বসাতে হবে।',
    auditCheck: 'জেনারেটর এক্সহস্ট ব্ল্যাংকেট, চারপাশে ১.০৭ মি. স্পেস, রুম এরিয়া ও ১.২৫× মেকানিক্যাল/ইলেকট্রিক্যাল ইন্টারলকড চেঞ্জওভার দেখুন।',
    keywords: 'generator room table 8.2.9 1.07m exhaust blanket changeover switch 1.25x interlock 10.8.4 10.8.7 চেঞ্জওভার'
  },
  {
    id: 'rsc_10_9',
    standard: 'RSC',
    topic: 'Part 10: Panel',
    title: 'Circuit Protection, Discrimination, Fire Pump & Under-Voltage',
    clause: 'RSC V1.0 • Sec 10.9.1 – 10.9.4.2',
    limits: 'NFPA 70 / BS 7671 | Breaker Discrimination | Fuse ≤ Smallest Cable | Fire Pump: Omit Overload | Under-Voltage Guard',
    summary: 'সুইচবোর্ড ও DB-তে NFPA 70 / BS 7671 অনুযায়ী শর্ট-সার্কিট ও ওভারকারেন্ট প্রোটেকশন থাকবে। মেইন ও সাব-ব্রেকারের মাঝে ডিসক্রিমিনেশন (সাব-ব্রেকারে কম কারেন্ট ও কম টাইম-ল্যাগ) নিশ্চিত করতে হবে। ফিউজ ক্যারিয়ারে বেশি রেটিংয়ের ফিউজ বসানো যাবে না এবং ফিউজ রেটিং সার্কিটের সবচেয়ে চিকন ক্যাবলের বেশি হবে না। ফায়ার পাম্প সার্কিটের মতো ক্ষেত্রে (যেখানে অপ্রত্যাশিত ট্রিপ ঝুঁকিপূর্ণ) ওভারলোড প্রোটেকশন বাদ দেওয়া সুপারিশকৃত; ভোল্টেজ ড্রপ/পুনরায় আসায় ঝুঁকি থাকলে আন্ডার-ভোল্টেজ সুরক্ষা দিতে হবে।',
    auditCheck: 'ব্রেকার সিলেক্টিভিটি, ফিউজ-কেবল সমন্বয়, ফায়ার পাম্প ওভারলোড বাইপাস/ডিজাইন ও আন্ডার-ভোল্টেজ রিলিজ দেখুন।',
    keywords: 'circuit protection discrimination fuse smallest cable overload fire pump short circuit under voltage 10.9'
  },
  // ================= RSC V1.0: PART 10 — ELECTRICAL (10.10 – 10.16) =================
  {
    id: 'rsc_10_10_1_2',
    standard: 'RSC',
    topic: 'Part 10: Earthing',
    title: 'Earthing General, Resistance & Separate Earthing Installations',
    clause: 'RSC V1.0 • Sec 10.10.1 – 10.10.3.2.4',
    limits: 'No Al/CCA Final Earth Connection | Cu Earth ≥ 50% of Phase | BNBC Table 8.1.26',
    summary: 'নন-লাইভ সব ধাতব অংশ আর্থ পটেনশিয়ালে থাকবে। একাধিক আলাদা আর্থিং ব্যবস্থার মাঝে প্রোটেক্টিভ কন্ডাক্টর সর্বোচ্চ ফল্ট কারেন্ট বহনক্ষম হবে অথবা কেবল ১টিতে আর্থড থাকবে। আর্থ কন্ডাক্টর কপার বা গ্যালভানাইজড স্টিলের (যথাসম্ভব জয়েন্টহীন) হবে। আর্থ ইলেকট্রোডে চূড়ান্ত সংযোগে অ্যালুমিনিয়াম বা CCA সম্পূর্ণ নিষিদ্ধ। কপার আর্থ তার সার্কিটের বৃহত্তম ফেজের ≥৫০% হবে (BNBC 2020 Table 8.1.26: <16 সমান, 16–<35-এ 16 mm², ≥35-এ অর্ধেক)।',
    auditCheck: 'ইলেকট্রোড সংযোগে অ্যালুমিনিয়াম তার নেই তো এবং প্রতিটি আর্থ কন্ডাক্টর Table 8.1.26 অনুযায়ী আছে কি না দেখুন।',
    keywords: 'earthing aluminum cca table 8.1.26 copper 50% earth conductor 10.10.1 10.10.3.2 আর্থিং'
  },
  {
    id: 'rsc_10_10_3_4',
    standard: 'RSC',
    topic: 'Part 10: Earthing',
    title: 'Duplicate Earth Leads (≥8 SWG), Electrodes (≤1 Ω) & BS 7671',
    clause: 'RSC V1.0 • Sec 10.10.3.3 – 10.10.4.1',
    limits: 'Duplicate Cu Lead ≥ 8 SWG (12 mm²) | Electrode ≤ 1 Ω | Cu Rod ≥12.7mm | GI ≥50mm | Plate ≥600×600×6mm',
    summary: 'আর্থ কন্ডাক্টর থেকে ইলেকট্রোডে কপার আর্থিং লিড ডুপ্লিকেট (২টি আলাদা লিড) হিসেবে নামবে এবং তা 8 SWG (12 mm²)-এর ছোট হবে না। আর্থ ইলেকট্রোড স্থায়ী ভেজা মাটিতে (ভূগর্ভস্থ পানির স্তরের নিচে) বসবে ও ইলেকট্রোড রেজিস্ট্যান্স ≤1 Ω হবে। স্বীকৃত ইলেকট্রোড মাপ: কপার রড ≥12.7 mm ব্যাস, GI পাইপ ≥50 mm ব্যাস, কপার প্লেট ≥600×600×6 mm পুরুত্ব। বিকল্প হিসাবের জন্য BS 7671:2008 (2015 ed.) Ch 54 এডিয়াবেটিক সমীকরণ প্রযোজ্য।',
    auditCheck: 'প্রতিটি আর্থ পিটে ডুপ্লিকেট ≥12 mm² কপার লিড, ইলেকট্রোডের মাপ ও ≤১ ওহম রেজিস্ট্যান্স পরীক্ষা করুন।',
    keywords: 'earth lead duplicate 8 swg 12mm2 electrode 1 ohm copper rod 12.7mm gi 50mm plate 600x600 bs 7671 10.10.3 10.10.4'
  },
  {
    id: 'rsc_10_11_1_3',
    standard: 'RSC',
    topic: 'Part 10: LPS',
    title: 'Lightning Protection: Risk Index ≥40, >53m, 9m Grid & Down Conductors',
    clause: 'RSC V1.0 • Sec 10.11 – 10.11.3.3',
    limits: 'Risk ≥ 40 or Height > 53 m (174 ft) | Roof ≤ 9 m (30 ft) | Down Cond: 1/100m² + 1/300m² (or 30m) | New: Cu Only',
    summary: 'নতুন ভবনে BNBC 2020 Sec 1.3.33; বিদ্যমান/অন্তর্বর্তীতে BNBC 2006 Pt 8 Sec 2.9 অনুযায়ী রিস্ক অ্যাসেসমেন্ট—মার্জিনাল Risk Index ≥40 এবং/অথবা উচ্চতা >53 m (174 ft) হলে LPS বাধ্যতামূলক। ছাদের কোনো অংশ এয়ার টার্মিনাল থেকে ≤9 m (30 ft) দূরে থাকবে না (নিচু অংশে প্রতি 0.3 m-এ +0.3 m)। ডাউন কন্ডাক্টর: ≤100 m²-এ ১টি, বড় ভবনে প্রথম 100 m²-এ ১টি + প্রতি 300 m²-এ ১টি (বা প্রতি 30 m পেরিমিটারে ১টি, যেটি কম)। নতুন ভবনে কেবল কপার (বিদ্যমানে Cu/Al)।',
    auditCheck: 'Risk Index ≥40 বা উচ্চতা >53 m চেক, ছাদের ≤9 m কভারেজ, ডাউন কন্ডাক্টর সংখ্যা ও নতুন ভবনে কপার নিশ্চিত করুন।',
    keywords: 'lightning risk index 40 53m 174ft 9m 30ft down conductor 100m2 300m2 30m copper 10.11.1 10.11.3 বজ্রপাত'
  },
  {
    id: 'rsc_10_11_4_5',
    standard: 'RSC',
    topic: 'Part 10: LPS',
    title: 'LPS Earth Termination (≤10 Ω), Bonding, Table 8.1.2.9 & NFPA 780/IEC',
    clause: 'RSC V1.0 • Sec 10.11.4 – 10.11.5.1 (BNBC 2020 Table 8.1.2.9)',
    limits: 'LPS Earth ≤ 10 Ω | Bond to Building Ground & External Metal | Table 8.1.2.9 | NFPA 780 / IEC 62305 (No Mixing)',
    summary: 'LPS আর্থ টার্মিনেশন ইলেকট্রোডের মোট রেজিস্ট্যান্স ≤10 Ω হবে ও বিল্ডিং গ্রাউন্ডিং সিস্টেম ও এক্সটারনাল মেটালের সাথে সমান সাইজের বন্ডে যুক্ত থাকবে। BNBC 2020 Table 8.1.2.9: এয়ার টার্মিনাল কপার/ফসফর ব্রোঞ্জ রড 12mm, কপার স্ট্রিপ 20×3mm, PVC Cu কেবল 19×1.8mm; ডাউন কন্ডাক্টর কপার স্ট্রিপ 20×3mm, কেবল 19×1.8mm; আর্থ ইলেকট্রোড 12mm রড বা 50mm GI পাইপ। বিকল্পে NFPA 780 বা IEC 62305 চলবে (একাধিক পদ্ধতি মিক্স করা নিষিদ্ধ)।',
    auditCheck: 'LPS পিট রেজিস্ট্যান্স ≤১০ ওহম, বিল্ডিং আর্থ ও ছাদের মেটালের সাথে বন্ডিং এবং Table 8.1.2.9 মাপ দেখুন।',
    keywords: 'lps earth 10 ohm bonding table 8.1.2.9 12mm 20x3mm 19x1.8mm 50mm nfpa 780 iec 62305 10.11.4 10.11.5'
  },
  {
    id: 'rsc_10_12_1',
    standard: 'RSC',
    topic: 'Part 10: Lighting',
    title: 'Exit Signs: ≥50 Lux / 0.2 cd/m², Monthly & 90-Min Annual Test',
    clause: 'RSC V1.0 • Sec 10.12.1.1 – 10.12.1.4',
    limits: 'Continuous | ≥50 Lux (Contrast ≥0.5) OR Self-Luminous ≥0.2 cd/m² | Battery: Monthly Test + 90-Min Annual',
    summary: 'প্রয়োজনীয় সব এক্সিট সাইন সার্বক্ষণিক আলোকিত থাকবে। বাহ্যিক/অভ্যন্তরীণ ল্যাম্প সাইন পৃষ্ঠে ≥50 lux ও কন্ট্রাস্ট ≥0.5 দেবে, অথবা অনুমোদিত সেলফ-লুমিনাস সাইনে সমানভাবে আলোকিত অক্ষরে ≥0.2 cd/m² লুমিন্যান্স থাকবে। ইমার্জেন্সি পাওয়ার বা ব্যাটারি ব্যাকআপ বাধ্যতামূলক। ইমার্জেন্সি পাওয়ার বছরে অন্তত ১ বার যাচাই এবং ব্যাটারি-চালিত সাইন প্রতি মাসে টেস্ট ও বছরে ১ বার ন্যূনতম ৯০ মিনিট ফাংশনাল টেস্ট করতে হবে।',
    auditCheck: 'এক্সিট সাইন সবসময় জ্বলে কি না, ৫০ lux আলো ও মাসিক/বাৎসরিক (৯০ মিনিট) ব্যাটারি টেস্ট রেজিস্টার দেখুন।',
    keywords: 'exit sign 50 lux 0.5 contrast 0.2 cd/m2 emergency power battery monthly 90 min 10.12.1 এক্সিট সাইন'
  },
  {
    id: 'rsc_10_12_2_4',
    standard: 'RSC',
    topic: 'Part 10: Lighting',
    title: 'Means of Egress Illumination (10/2.5 Lux), 30-Min Backup & NFPA 110/111',
    clause: 'RSC V1.0 • Sec 10.12.2 – 10.12.4',
    limits: 'Corridors/Doors/Stairs ≥ 10 Lux | Aisles ≥ 2.5 Lux | 30-Min Backup | Monthly + 30-Min Annual | NFPA 110/111',
    summary: 'ভবন ব্যবহারের পুরো সময় ইগ্রেস পথ আলোকিত থাকবে: সব করিডোর, এক্সিট ডোর ও সিঁড়িতে ≥10 lux এবং আইলে ≥2.5 lux। সাধারণ আলো গেলে ইমার্জেন্সি পাওয়ার বা ব্যাটারি-চালিত লাইটে কমপক্ষে ৩০ মিনিট ≥10 lux বজায় থাকবে। ইমার্জেন্সি পাওয়ার বছরে ১ বার এবং ব্যাটারি লাইট প্রতি মাসে টেস্ট ও বছরে ১ বার ন্যূনতম ৩০ মিনিট ফাংশনাল টেস্ট করতে হবে। ব্যাটারি সিস্টেম NFPA 111 ও জেনারেটর NFPA 110 অনুযায়ী পরিচালিত হবে।',
    auditCheck: 'লাক্স-মিটারে করিডোর/সিঁড়ি (≥10 lux) ও আইল (≥2.5 lux), ৩০ মি. ব্যাকআপ ও NFPA 110/111 রেকর্ড দেখুন।',
    keywords: 'egress illumination 10 lux 2.5 lux aisles 30 min monthly nfpa 111 110 battery generator 10.12.2 10.12.4 ইগ্রেস'
  },
  {
    id: 'rsc_10_13_1_3',
    standard: 'RSC',
    topic: 'Part 10: Testing',
    title: 'Initial/Periodic Inspection (NFPA 70E), Tri-Annual IR & BDS',
    clause: 'RSC V1.0 • Sec 10.13.1 – 10.13.3',
    limits: 'Test Before Energizing | Periodic per NFPA 70E | Tri-Annual Thermography (ASTM E1934-99a) | BDS Conformity',
    summary: 'প্রতিটি ইন্সটলেশন সম্পূর্ণ হওয়ার পর ও এনার্জাইজ করার আগে নিরাপদ পদ্ধতিতে ইন্সপেকশন ও টেস্ট করতে হবে। পিরিয়ডিক প্রোগ্রাম NFPA 70E (2012) অনুযায়ী হবে (পুরোনো ওয়্যারিংয়ে নতুন সংযোজনে পুরোনো অংশও যাচাই করতে হবে)। সকল ভবনে প্রতি ৩ বছরে (tri-annual) ASTM E1934-99a অনুযায়ী থার্মোগ্রাফিক ইন্সপেকশন বাধ্যতামূলক। সব সরঞ্জাম ও সামগ্রী প্রযোজ্য BDS (না থাকলে কর্তৃপক্ষের অনুমোদিত) মানদণ্ডের হবে।',
    auditCheck: '৩-বছর অন্তর থার্মোগ্রাফি রিপোর্ট, NFPA 70E পিরিয়ডিক প্রোগ্রাম ও ইকুইপমেন্টের BDS/অনুমোদন দেখুন।',
    keywords: 'inspection testing nfpa 70e tri-annual thermographic astm e1934 bds bangladesh standard 10.13.1 10.13.3'
  },
  {
    id: 'rsc_10_13_4',
    standard: 'RSC',
    topic: 'Part 10: Testing',
    title: 'Insulation Resistance (Megger) Tests: 500V/1000V, ≥5 MΩ & 2-Yr Cycle',
    clause: 'RSC V1.0 • Sec 10.13.4.1 – 10.13.4.4',
    limits: '<230V: 500V Megger | 230–400V: 1000V Megger | Min ≥ 5 MΩ (LT) | Replace Cable if Less | 2-Year Cycle',
    summary: 'নতুন ইন্সটলেশনে সব সরঞ্জামে DC মেগার টেস্ট করতে হবে: <230V সার্কিটে 500V মেগার এবং 230–400V সার্কিটে 1000V মেগার। LT লাইনে ন্যূনতম ইনসুলেশন রেজিস্ট্যান্স 5 MΩ হতে হবে; মাল্টি-কোর কেবলের প্রতিটি কোর অন্য সব কোর ও আর্থের বিপরীতে টেস্ট করতে হবে—কোনো কোরে <5 MΩ পেলে পুরো কেবল বদলাতে হবে। ট্রান্সফরমার/সুইচগিয়ার ওয়্যারিং যুক্ত করার আগেই টেস্ট করতে হবে। বিদ্যমান ভবনে প্রতি ২ বছরে একবার এই টেস্ট বাধ্যতামূলক।',
    auditCheck: '২-বছর মেয়াদী ৫০০V/১০০০V মেগার টেস্ট রিপোর্ট (≥৫ মেগা ওহম) এবং ত্রুটিপূর্ণ কেবল প্রতিস্থাপন রেকর্ড দেখুন।',
    keywords: 'insulation resistance megger 500v 1000v 5 mega ohm lt cable transformer switchgear 2 year 10.13.4 মেগার'
  },
  {
    id: 'rsc_10_13_5',
    standard: 'RSC',
    topic: 'Part 10: Testing',
    title: 'Earth Resistance Test: ≤1 Ω Continuity, Pit-to-Pit & 2-Year Cycle',
    clause: 'RSC V1.0 • Sec 10.13.5.1 – 10.13.5.4',
    limits: 'Continuity + Lead ≤ 1 Ω | Between Two Earth Sets ≤ 1 Ω | 2-Year Cycle for All Construction',
    summary: 'প্রতিটি আর্থ কানেকশন আলাদা করে ও পুনঃসংযুক্ত করে আর্থ রেজিস্ট্যান্স মিটার দিয়ে টেস্ট করতে হবে। আর্থ ইলেকট্রোডের সংযোগ থেকে ইন্সটলেশনের যেকোনো বিন্দু পর্যন্ত আর্থ কন্টিনিউটি কন্ডাক্টর ও আর্থিং লিডের সম্মিলিত রেজিস্ট্যান্স ১ ওহম (≤1 Ω)-এর বেশি হবে না। একাধিক আর্থিং সেট থাকলে রেজিস্ট্যান্স ব্রিজ দিয়ে দুটি সেটের মধ্যকার রেজিস্ট্যান্সও ≤1 Ω হতে হবে। সকল ভবনে প্রতি ২ বছরে এই টেস্ট বাধ্যতামূলক।',
    auditCheck: 'প্রতি ২ বছরের আর্থ পিট ও কন্টিনিউটি টেস্ট রিপোর্ট (≤১ ওহম) এবং টেস্টের তারিখ যাচাই করুন।',
    keywords: 'earth resistance test 1 ohm continuity bridge instrument 2 year cycle 10.13.5 আর্থ টেস্ট'
  },
  {
    id: 'rsc_10_13_6',
    standard: 'RSC',
    topic: 'Part 10: Testing',
    title: 'Operation Clamp Tests & ANSI/NETA MTS-2007 Table 100.18 ΔT Limits',
    clause: 'RSC V1.0 • Sec 10.13.6 – 10.13.6.1.3 (ANSI/NETA MTS-2007 Table 100.18)',
    limits: 'Load ≥ 40% | Open Enclosures | Similar ΔT: 1–3°C Inv, 4–15°C Repair, >15°C Immediate | Ambient >40°C Immediate',
    summary: 'অপারেশন অবস্থায় প্রতিটি ফেজ ও নিউট্রাল তারে ক্ল্যাম্প-অন অ্যামিটারে লোড মাপতে হবে। ইনফ্রারেড থার্মোগ্রাফি ন্যূনতম ৪০% রেটেড লোডে ও এনক্লোজার খুলে করতে হবে (প্লাস্টিক/গ্লাস IR রোধ করে); ঝুঁকি বা লোড পরিবর্তনে ত্রৈমাসিক/ষাণ্মাসিক সার্ভে করতে হবে। NETA Table 100.18: অনুরূপ কম্পোনেন্টে ΔT 1–3°C (তদন্ত), 4–15°C (সময়মতো মেরামত), >15°C (তাৎক্ষণিক মেরামত); অ্যাম্বিয়েন্টের চেয়ে 1–10°C (তদন্ত), 11–20°C (সময়মতো মেরামত), 21–40°C (মনিটর), >40°C হলে অবিলম্বে মেরামত করতে হবে।',
    auditCheck: 'থার্মোগ্রাফিতে ≥৪০% লোড ও দরজা খুলে স্ক্যান হয়েছে কি না এবং >১৫°C / >৪০°C হট-স্পট অবিলম্বে মেরামত হয়েছে কি না দেখুন।',
    keywords: 'operation clamp test thermography infrared 40% load neta 100.18 delta t 1-3 4-15 15c 40c 10.13.6 থার্মোগ্রাফি'
  },
  {
    id: 'rsc_10_13_7_1a',
    standard: 'RSC',
    topic: 'Part 10: Checklists',
    title: 'Substation & Panelboard Inspection Checklist (Items 1–17)',
    clause: 'RSC V1.0 • Sec 10.13.7.1 (1–17)',
    limits: 'Clearances, Earthing, Fencing/Lock, Caution/Rubber Mats, Trenches, Nameplates, Soak Pits, Bus Tightness',
    summary: 'সাবস্টেশন ও প্যানেলবোর্ড চেক (১–১৭): (১) ফেজ-টু-ফেজ ও আর্থ ক্লিয়ারেন্স; (২) ইকুইপমেন্ট আর্থিং; (৩) লাইভ টার্মিনালের গ্রাউন্ড ক্লিয়ারেন্স; (৪) তালাবদ্ধ গেটসহ ফেন্সিং; (৫) কশন বোর্ড, ফায়ার-ফাইটিং, অপারেটিং রড ও রাবার ম্যাট; (৬) ইনডোর ভেন্টিলেশন ও ড্রেন; (৭) কেবল ট্রেঞ্চে অদাহ্য কভার; (৮) অবাধ এক্সেস; (৯) নেমপ্লেট ও পেইন্টিং; (১০) অস্থায়ী নির্মাণসামগ্রী অপসারণ; (১১) অয়েল লেভেল, বাসবার টাইটনেস, ট্যাপ পজিশন; (১২–১৪) আর্থ পিট ট্রাফ/কভার, নিউট্রাল ও LA মার্কিং, GI/CI/Cu প্লেট + ব্রাস বোল্ট-নাট-লেড ওয়াশার ও পরিষ্কার পিট; (১৫) ভার্মিন/ড্যাম্প-প্রুফ ও ফাঁকা হোল বন্ধ; (১৬) ক্ষয়মুক্ত টাইট আর্থ বাসবার; (১৭) নাগালের মধ্যে কন্ট্রোল সুইচ ফিউজ।',
    auditCheck: 'চেকলিস্ট ১–১৭ অনুযায়ী সাবস্টেশন ফেন্সিং, রাবার ম্যাট, নেমপ্লেট, আর্থ পিট ব্রাস বোল্ট ও ফাঁকা হোল বন্ধ থাকা দেখুন।',
    keywords: 'substation panelboard checklist 1 17 clearance fencing rubber mat trench brass bolts soak pit 10.13.7.1'
  },
  {
    id: 'rsc_10_13_7_1b',
    standard: 'RSC',
    topic: 'Part 10: Checklists',
    title: 'Substation & Panelboard Inspection Checklist (Items 18–33)',
    clause: 'RSC V1.0 • Sec 10.13.7.1 (18–33)',
    limits: 'Interlocks, Switch Blades/Arcing Horns, Zero Oil Leak, Buchholz/Breather, Labels & Zero Un-Terminated Cables',
    summary: 'সাবস্টেশন ও প্যানেলবোর্ড চেক (১৮–৩৩): (১৮) ট্রান্সফরমার টপ-আপ হেডরুম; (১৯) সেফটি শাটার, বাসবার শ্রাউড, ডোর/হ্যান্ডেল ইন্টারলক; (২০) HT/LT বোর্ডের চারপাশে ক্লিয়ারেন্স; (২১) সুইচের ৩ ব্লেড একসাথে কন্টাক্ট, আর্সিং হর্ন আগে কন্টাক্ট ও লক; (২২–২৫) ফাটলহীন পরিষ্কার ইনসুলেটর/বুশিং, টাইট কানেকশন ও তেল লিক না থাকা; (২৬–২৮) ব্রিদার, ভেন্ট পাইপ, বুখোলজ রিলে, গ্যাস রিলে ও অয়েল/ওয়াইন্ডিং টেম্পারেচার সেটিং; (২৯) কেবল সেলার পাম্প; (৩০–৩২) HT/LT ইনকামিং-আউটগোয়িং, ব্রেকার/কেবল লেবেলিং ও প্রিন্টেড সার্কিট ডিরেক্টরি; (৩৩) প্যানেলবোর্ডের ভেতর কোনো আন-টার্মিনেটেড কেবল থাকবে না।',
    auditCheck: 'বুখোলজ রিলে/ব্রিদার, তেল লিক, শ্রাউডিং/ইন্টারলক, সার্কিট ডিরেক্টরি ও প্যানেলে আন-টার্মিনেটেড কেবল না থাকা চেক করুন।',
    keywords: 'substation panelboard checklist 18 33 shroud interlock buchholz breather directory unterminated cable 10.13.7.1'
  },
  {
    id: 'rsc_10_13_7_2',
    standard: 'RSC',
    topic: 'Part 10: Checklists',
    title: 'Medium Voltage (MV) Installation Inspection Checklist (Items 1–15)',
    clause: 'RSC V1.0 • Sec 10.13.7.2 (1–15)',
    limits: 'Shipping Blocks Removed | Dual Motor Earth | Crane Rail Bonding | 4-Core Portable | Belt Guards | Relay Dust Check',
    summary: 'MV ইন্সটলেশন চেক (১–১৫): (১) সুইচগিয়ার/কন্টাক্টর/রিলে থেকে ট্রান্সপোর্ট ব্লকিং ম্যাটেরিয়াল অপসারণ; (২) আর্থিংয়ে পিরিয়ডিক টেস্টের ব্যবস্থা; (৩) শার্প বেন্ড ছাড়া ক্ল্যাম্পে কেবল; (৪) মোটরের কাছে সহজলভ্য লিংকড সুইচ/CB/লকেবল পুশবাটন; (৫) মোটর যন্ত্রে ২টি আলাদা আর্থ কানেকশন; (৬) ওভারহেড ক্রেন/হোইস্ট/BBT-তে নাগালযোগ্য কন্ট্রোল সুইচ ফিউজ; (৭) ক্রেন রেল অবিচ্ছিন্ন ও উভয় প্রান্তে বন্ডিং/আর্থিং; (৮) ক্রেন/পোর্টেবলে ৪-কোর কেবল (৪র্থ কোর আর্থ) ও আলাদা লাইটিং; (৯) ফ্লেক্সিবল মেটাল হোজ পূর্ণ আবদ্ধ; (১০) কেমিক্যাল/ক্ষতিমুক্ত রুট; (১১) কেবল স্ক্রিন/আর্মার আর্থিং; (১২) বেল্ট গার্ড; (১৩) লাইভ অংশ অনাবৃত নয়; (১৪) মিটার টেস্টেড; (১৫) রিলে কভার খুলে ধুলো পরীক্ষা।',
    auditCheck: 'মোটরের ডুয়েল আর্থ, লোকাল আইসোলেটর, বেল্ট গার্ড, ৪-কোর পোর্টেবল কেবল ও কেবল আর্মার আর্থিং যাচাই করুন।',
    keywords: 'medium voltage mv checklist 15 dual motor earth crane rail 4 core belt guard armor relay dust 10.13.7.2'
  },
  {
    id: 'rsc_10_13_7_3',
    standard: 'RSC',
    topic: 'Part 10: Checklists',
    title: 'Overhead Lines Inspection Checklist (Items 1–12)',
    clause: 'RSC V1.0 • Sec 10.13.7.3 (1–12)',
    limits: 'Inaccessible Live Parts | Road & Line Crossing Guards | Earthed Stay Cables + Insulators | HT Anti-Climbing & Danger Signs',
    summary: 'ওভারহেড লাইন চেক (১–১২): (১) লাইভ কন্ডাক্টর/যন্ত্রাংশ নাগালের বাইরে; (২) অনুমোদিত পোল ও সাপোর্ট; (৩) গ্রাউন্ড ক্লিয়ারেন্স ও স্যাগ স্ট্যান্ডার্ড অনুযায়ী; (৪–৭) রাস্তা ক্রসিং ও লাইন ক্রসিংয়ে পর্যাপ্ত আর্থড গার্ড ওয়্যার/গার্ডিং; (৮) স্টে কেবলে উপযুক্ত ভোল্টেজের স্টে ইনসুলেটর ও নিচে কার্যকর আর্থিং; (৯) সব HT পোলে অ্যান্টি-ক্লাইম্বিং ডিভাইস ও ডেঞ্জার/কশন বোর্ড; (১০) রুটের দুই পাশের গাছের ডালপালা পরিষ্কার; (১১) লাইভ ও আর্থড মেটালের মাঝে পর্যাপ্ত ক্লিয়ারেন্স; (১২) সার্ভিস ট্যাপিংয়ে উপযুক্ত ক্যাপাসিটির কাট-আউট।',
    auditCheck: 'কম্পাউন্ডে ওভারহেড লাইন থাকলে রোড ক্রসিং গার্ড, স্টে ইনসুলেটর, HT অ্যান্টি-ক্লাইম্বিং ও গাছের ডাল ক্লিয়ারেন্স দেখুন।',
    keywords: 'overhead lines checklist 12 road crossing guard wire stay insulator anti climbing danger board 10.13.7.3'
  },
  {
    id: 'rsc_10_13_7_4_8',
    standard: 'RSC',
    topic: 'Part 10: Checklists',
    title: 'Lighting Circuits Checklist (Items 1–8), Records & Elevators',
    clause: 'RSC V1.0 • Sec 10.13.7.4 – 10.14.1',
    limits: 'No Wooden Boxes | Neutral Link (No Fuse) | 3-Pin Earthed | Conduit/Armored | Cartridge Fuses | Keep Records Onsite',
    summary: 'লাইটিং সার্কিট চেক (১–৮): (১) ফ্যাক্টরিতে সুইচ/লাইটিং বোর্ডের জন্য কাঠের বক্স ও প্যানেল বর্জন; (২) ডাবল-পোল সুইচ ফিউজে নিউট্রাল লিংক (নিউট্রালে কোনো ফিউজ নয়); (৩) লাইটিংয়ের সব প্লাগ পয়েন্ট ৩-পিন ও ৩য় পিন আর্থড; (৪) সহজলভ্য স্থানে ট্যাম্পার-প্রুফ ইন্টারলকড সুইচ-সকেট; (৫) ফ্যাক্টরি এলাকায় কনডুইটে আর্থড লাইটিং ওয়্যারিং বা আর্মার্ড কেবল; (৬) প্লাগ/ফিক্সচার/যন্ত্রের জন্য আলাদা আর্থ তার; (৭) জয়েন্টে কানেক্টর ও জংশন বক্স; (৮) কার্টিজ ফিউজ ইউনিটে কেবল কার্টিজ ফিউজ। প্রাথমিক ও পরবর্তী সব টেস্ট রেকর্ড সাইটে রাখতে হবে। এলিভেটর BNBC Pt 8 Ch 5 ও Sec 5.9 অনুযায়ী হবে।',
    auditCheck: 'কাঠের বক্স না থাকা, ৩-পিন আর্থড প্লাগ, কনডুইট/আর্মার্ড ওয়্যারিং, কার্টিজ ফিউজ ও টেস্ট রেকর্ডবুক দেখুন।',
    keywords: 'lighting circuits checklist 8 wooden box neutral link 3-pin tamper proof cartridge fuse onsite records elevator 10.13.7.4 10.14'
  },
  {
    id: 'rsc_10_15_1_3_2',
    standard: 'RSC',
    topic: 'Part 10: Lighting',
    title: 'Naked Lights Ban, Bilingual Signs & Warehouse Luminaires (≤165°C)',
    clause: 'RSC V1.0 • Sec 10.15.1 – 10.15.3.2',
    limits: 'No Naked Lights in Storage (Factories Rules Pt 53) | BN+EN Entrance Signs | NEC 500–510 | Max Temp ≤ 165°C (329°F)',
    summary: 'স্টোরেজ এলাকা ও ফ্যাক্টরিজ রুলস (1.6.3.7) Part 53 নিষিদ্ধ এলাকায় প্রোটেক্টিভ কভারবিহীন লাইট (Naked light) নিষিদ্ধ ও সব প্রবেশপথে বাংলা ও ইংরেজিতে নিষেধাজ্ঞা সাইন টাঙাতে হবে। স্টোরেজ থেকে লাইটিং খুলে ফেলা যাবে না। ওয়্যারহাউস/হ্যাজার্ডাস স্টোরেজে কেবল NFPA 70 (NEC) 503.10, 503.130, 500, 503, 504, 506 ও 510 অনুযায়ী বসাতে হবে। ফিক্সড লুমিনেয়ারে ফাইবার/ধুলো প্রবেশ ও স্ফুলিঙ্গ নির্গমন রোধী এনক্লোজার থাকবে এবং স্বাভাবিক ব্যবহারে সারফেস তাপমাত্রা ≤165°C (329°F) রাখার জন্য সর্বোচ্চ অনুমোদিত ওয়াটেজ স্পষ্ট মার্ক করতে হবে।',
    auditCheck: 'গুদামে সব লাইটে কভার, বাংলা+ইংরেজি সাইন, NEC ক্যাবল ও প্রতিটি ফিক্সচারে সর্বোচ্চ ওয়াটেজ/১৬৫°C কমপ্লায়েন্স দেখুন।',
    keywords: 'naked lights storage factories rules 53 bengali english sign nec 503 165c 329f wattage 10.15.1 10.15.3.2 গুদাম'
  },
  {
    id: 'rsc_10_15_3_3_10_16',
    standard: 'RSC',
    topic: 'Part 10: Lighting',
    title: 'Luminaire Guards, Pendant Bracing (>300mm), Portable Lamps & NFPA 70E',
    clause: 'RSC V1.0 • Sec 10.15.3.3 – 10.16',
    limits: 'Physical Guards | Pendant Stem >300mm (12in.) Braced | Portable: Unswitched + Grounded (503.130A) | NFPA 70E Programme',
    summary: 'শারীরিক ক্ষতির ঝুঁকিপূর্ণ লুমিনেয়ারে মজবুত গার্ড লাগবে। পেন্ডেন্ট লুমিনেয়ার থ্রেডেড রিজিড/IMC মেটাল কনডুইট, সমতুল্য মেটাল টিউবিং বা অ্যাপ্রুভড চেইনে ঝুলবে; স্টেম >300 mm (12 in.) লম্বা হলে নিচের প্রান্তের ≤300 mm উপরে স্থায়ী ল্যাটারাল ব্রেসিং অথবা উপরের সাপোর্ট বক্স থেকে ≤300 mm-এর মধ্যে ফ্লেক্সিবল ফিটিং দিতে হবে। পোর্টেবল লাইটিংয়ে হ্যান্ডেল, মজবুত গার্ড, প্লাগ-রিসেপ্ট্যাকলবিহীন আনসুইচড ল্যাম্পহোল্ডার ও গ্রাউন্ডেড মেটাল বডি (503.130A) থাকবে। অপারেশন/মেইনটেন্যান্স কর্মীদের জন্য NFPA 70E-ভিত্তিক Electrical Safety Programme চালু করতে হবে।',
    auditCheck: 'গুদামে লাইট গার্ড, >১২ ইঞ্চি পেন্ডেন্ট স্টেমের ব্রেসিং, পোর্টেবল হ্যান্ডল্যাম্প গ্রাউন্ডিং ও NFPA 70E ট্রেনিং রেকর্ড দেখুন।',
    keywords: 'luminaire guard pendant 300mm 12in bracing portable lighting 503.130 unswitched nfpa 70e safety programme 10.15.3 10.16'
  },

  // ================= RSC V1.0: PART 11 & 12 — ALTERATIONS & EXISTING BUILDINGS =================
  {
    id: 'rsc_11_1_5',
    standard: 'RSC',
    topic: 'Part 11–12: Alterations',
    title: 'BNBC 2020 Part 9 Adoption & Prior CSO Notice for Change of Use',
    clause: 'RSC V1.0 • Sec 11.1 – 11.5.1 (BNBC 2020 Part 9 Sec 1.1–1.2.3)',
    limits: 'BNBC 2020 Part 9 Replaces 2006 Part 9 | Applies to B, E, F, G, H, J, K | Prior CSO Notice for Any Change in Use',
    summary: 'অল্টারেশনের জন্য BNBC 2006 Part 9 সম্পূর্ণ বাতিল করে BNBC 2020 Part 9 গৃহীত হয়েছে। এটি অকুপেন্সি B, E, F, G, H, J ও K-তে প্রযোজ্য এবং জননিরাপত্তা ও স্বাস্থ্যমান বজায় রাখা বা বাড়ানোর উদ্দেশ্যে প্রণীত। বিদ্যমান ফ্যাক্টরির পুরোটা বা যেকোনো অংশের ব্যবহার (Change in Use) পরিবর্তনের আগে অবশ্যই CSO-কে অবহিত করতে হবে এবং নতুন ইউজ গ্রুপের BNBC বিধান অনুযায়ী কমপ্লায়েন্স নিশ্চিত করতে হবে।',
    auditCheck: 'কোনো ফ্লোর স্টোরেজ থেকে প্রোডাকশন বা ভিন্ন ব্যবহারে বদলালে CSO-কে পূর্ব-নোটিশ ও নতুন অকুপেন্সি কমপ্লায়েন্স দেখুন।',
    keywords: 'alterations change in use bnbc 2020 part 9 cso notification new use group 11.1 11.5'
  },
  {
    id: 'rsc_11_6_12_12_1',
    standard: 'RSC',
    topic: 'Part 11–12: Alterations',
    title: 'Additions, Removal of Unapproved Work, QSEC Analysis & Existing Buildings',
    clause: 'RSC V1.0 • Sec 11.6 – 12.1 (BNBC 2020 Pt 9 & BNBC 2006 Pt 9)',
    limits: 'Permitting Approval | Remove Unapproved Structures First | QSEC Structural Analysis | No Less-Safe Alteration',
    summary: 'অনুমোদনকারী কর্তৃপক্ষের পারমিশন ছাড়া বিদ্যমান ভবনে কোনো সংযোজন করা যাবে না; সব সংযোজন নতুন নির্মাণের BNBC Part 3 ও Part 4 মানবে এবং সম্মিলিত উচ্চতা/এরিয়া সীমা ছাড়াবে না। সাইটে অনুমোদনহীন কোনো নির্মাণ থাকলে নতুন সংযোজন, অল্টারেশন বা চেঞ্জ অব ইউজের আগেই তা অপসারণ করতে হবে। প্রস্তাবিত কাজে যোগ্য স্ট্রাকচারাল ইঞ্জিনিয়ারের তদন্ত ও পূর্ণ স্ট্রাকচারাল অ্যানালাইসিস ও থার্ড-পার্টি ভিজ্যুয়াল/অ্যানালিটিক্যাল রিভিউর সুযোগ রাখতে হবে; কোনো পরিবর্তন ভবনকে অনিরাপদ বা বেশি ঝুঁকিপূর্ণ করতে পারবে না। বিদ্যমান ভবনের সাধারণ ক্ষেত্রে Part 12 (BNBC 2006 Part 9) প্রযোজ্য।',
    auditCheck: 'অনুমোদনহীন শেড/কাঠামো অপসারণ, পারমিট, QSEC অ্যানালাইসিস এবং পরিবর্তন ভবনকে কম নিরাপদ করেনি তা যাচাই করুন।',
    keywords: 'additions unapproved removal structural analysis third party hazardous bnbc 2006 part 9 existing 11.6 12.1'
  },

  // ================= RSC V1.0: PART 13 — HUMAN ELEMENT PROGRAMMES =================
  {
    id: 'rsc_13_1_3',
    standard: 'RSC',
    topic: 'Part 13: Human Element',
    title: 'Fire Safety Director, Quarterly Fire Drills & Evacuation Plan',
    clause: 'RSC V1.0 • Sec 13.1 – 13.3.3',
    limits: 'Quarterly Drills (BNBC 2020 Pt 4 App A) | Maps at Each Exit Stair | Disabled Employee List & Assistance',
    summary: 'ফায়ার সেফটি ডিরেক্টরের দায়িত্ব: (১) অভ্যন্তরীণ ও বাহ্যিক র‍্যালি পয়েন্ট নির্ধারণ ও কর্মীদের জানানো, (২) ফায়ার ডিপার্টমেন্ট প্রি-প্ল্যানিং, (৩) ১৩.৯ সেফটি ইন্সপেকশন, (৪) ১৩.১০ ফায়ার ইকুইপমেন্ট টেস্টিং। সব গার্মেন্টস ফ্যাসিলিটিতে Fire Safety Director-এর পরিচালনায় ত্রৈমাসিক (প্রতি ৩ মাসে) ফায়ার ড্রিল করতে হবে (BNBC 2020 Pt 4 App A)। প্রতিটি ভবনের ফায়ার ইভাকুয়েশন প্ল্যান, প্রতিটি এক্সিট সিঁড়ির প্রবেশমুখে ইভাকুয়েশন ম্যাপ ও শারীরিক প্রতিবন্ধী কর্মীদের তালিকা ও সহায়তা ব্যবস্থা রাখতে হবে।',
    auditCheck: 'ত্রৈমাসিক ফায়ার ড্রিল লগ, প্রতি সিঁড়ির দরজায় ইভাকুয়েশন ম্যাপ, র‍্যালি পয়েন্ট ও প্রতিবন্ধী কর্মীদের তালিকা দেখুন।',
    keywords: 'fire safety director rally point quarterly fire drill evacuation map disabled employees 13.1 13.3 ফায়ার ড্রিল'
  },
  {
    id: 'rsc_13_4_6',
    standard: 'RSC',
    topic: 'Part 13: Human Element',
    title: 'Hot Work Permit, Smoking Ban & Lint Limits (13/6/3.2 mm)',
    clause: 'RSC V1.0 • Sec 13.4 – 13.6.2',
    limits: 'Hot Work (NFPA 51B) | BN+EN No-Smoking Signs | Lint ≤13mm (46.5m²), ≤6mm Dense, ≤3.2mm Oil | Clean Electrical Boxes',
    summary: 'সব RMG ফ্যাসিলিটিতে NFPA 51B অনুযায়ী হট-ওয়ার্ক পারমিট চালু থাকবে। ফ্যাক্টরি, স্টোরেজ ও Part 53 এলাকায় ধূমপান নিষিদ্ধ এবং সব প্রবেশপথে বাংলা ও ইংরেজিতে সাইন (বাইরে নির্ধারিত স্মোকিং জোন থাকলে তার তথ্যসহ) লাগাতে হবে। ফ্লোর, দেয়াল, সিলিং ও ভেন্টিলেশন পরিষ্কারের লিখিত নীতিমালা ও অনুমোদন লাইন থাকবে: লুজ ফ্লাফি লিন্ট ≤13 mm (½ in., সর্বোচ্চ 46.5 m²), ডেন্স ≤6 mm (¼ in.) ও অয়েল-স্যাচুরেটেড ≤3.2 mm (1/8 in.)। জাংশন বক্স, বাসবার, ট্রে ও টানেলের ভেতর থেকে লিন্ট পরিষ্কার রেখে ইলেকট্রিক্যাল সিস্টেম সচল রাখতে হবে।',
    auditCheck: 'হট-ওয়ার্ক পারমিট, বাংলা+ইংরেজি নো-স্মোকিং সাইন, লিন্ট জমার সীমা এবং জাংশন বক্স/বাসবার/ট্রে পরিষ্কার আছে কি না দেখুন।',
    keywords: 'hot work 51b smoking sign housekeeping lint 13mm 6mm 3.2mm 46.5m2 junction box bus tray 13.4 13.6 লিন্ট'
  },
  {
    id: 'rsc_13_7_9',
    standard: 'RSC',
    topic: 'Part 13: Human Element',
    title: 'Operating Load Manager, Cutting Tables (>4ft) & Quarterly Inspections',
    clause: 'RSC V1.0 • Sec 13.7 – 13.9.2',
    limits: 'Trained Load Professional | Cutting Tables Clear (Sprinkler Under >4ft) | Quarterly Safety & Fire Door Tests',
    summary: 'মালামাল, প্রোডাক্ট ও ফিক্সড/নন-ফিক্সড যন্ত্রপাতির লোড মনিটর করতে অন্তত ১ জন প্রশিক্ষিত পেশাদার থাকতে হবে। কাটিং টেবিলের নিচে দাহ্য বস্তু রাখা যাবে না (কেবল ৩.৪.২.১.৬ Misc Storage বা স্প্রিংকলার থাকলে ব্যতিক্রম; স্প্রিংকলারযুক্ত ভবনে >4 ft চওড়া কাটিং টেবিলের নিচে দাহ্য স্টোর থাকলে নিচেও স্প্রিংকলার লাগবে)। সব ইগ্রেস পথ সার্বক্ষণিক মুক্ত থাকবে। Fire Safety Director-এর অধীনে ত্রৈমাসিক সেফটি ইন্সপেকশন (দখলকালীন কনস্ট্রাকশন সহ) ও ত্রৈমাসিক ফায়ার ডোর টেস্ট (সঠিকভাবে বন্ধ/ল্যাচ হওয়া, লেবেল ও অক্ষত থাকা) করে রেকর্ড রাখতে হবে।',
    auditCheck: 'কাটিং টেবিলের নিচের স্টোরেজ/স্প্রিংকলার (>4 ft), ত্রৈমাসিক সেফটি ইন্সপেকশন ও ফায়ার ডোর টেস্ট রেকর্ড দেখুন।',
    keywords: 'operating load cutting table 4ft sprinkler egress quarterly inspection fire door closing latching 13.7 13.9 কাটিং টেবিল'
  },
  {
    id: 'rsc_13_10_12',
    standard: 'RSC',
    topic: 'Part 13: Human Element',
    title: 'Fire/Electrical Maintenance: NFPA 25/72/10/110 & Monthly Lights',
    clause: 'RSC V1.0 • Sec 13.10 – 13.12.2',
    limits: 'Sprinklers: NFPA 25 | Alarm: NFPA 72 | Extinguisher: NFPA 10 | Monthly Battery Light Test | Gen: NFPA 110',
    summary: 'সব ওয়াটার-বেসড ফায়ার সিস্টেম NFPA 25, ফায়ার অ্যালার্ম NFPA 72 এবং ফায়ার এক্সটিংগুইশার NFPA 10 অনুযায়ী ইন্সপেকশন, টেস্টিং ও মেইনটেন্যান্স (ITM) করতে হবে। ফাইবারের ধরন অনুযায়ী সব যন্ত্রপাতির ক্লিনিং ও লুব্রিকেশন শিডিউল রাখতে হবে (অগ্নি-ক্ষতির রেকর্ড দেখে ফ্রিকোয়েন্সি বাড়াতে হবে)। ব্যাটারি-ব্যাকআপ ইমার্জেন্সি লাইটিং প্রতি মাসে টেস্ট করতে হবে এবং ইমার্জেন্সি/স্ট্যান্ডবাই জেনারেটর NFPA 110 অনুযায়ী ইন্সপেকশন, টেস্ট ও মেইনটেন্যান্স করতে হবে।',
    auditCheck: 'NFPA 25, 72, 10, 110 ITM রেজিস্টার, মেশিন লুব্রিকেশন শিডিউল এবং মাসিক ইমার্জেন্সি লাইট টেস্ট লগবুক যাচাই করুন।',
    keywords: 'itm maintenance nfpa 25 72 10 110 lubrication schedule monthly emergency lighting test generator 13.10 13.12'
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