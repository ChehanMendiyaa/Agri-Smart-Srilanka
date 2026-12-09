export interface DiseaseKnowledgeEntry {
  id: string;
  cropId: string;
  cropName: string;
  cropNameTamil?: string;
  diseaseName: string;
  sinhalaName: string;
  tamilName: string | null;
  pathogenType: "Fungal" | "Bacterial" | "Viral" | "Nematode" | "Physiological";
  confidenceScore: number | null;
  symptoms: string[];
  symptomsSinhala: string[];
  symptomsTamil: string[];
  causesAndFavoredConditions: string;
  preventionMethods: string[];
  verifiedTreatments: string[];
  preventionMethodsSinhala?: string[];
  preventionMethodsTamil?: string[];
  verifiedTreatmentsSinhala?: string[];
  verifiedTreatmentsTamil?: string[];
  urgencyLevel: "Critical" | "High" | "Moderate" | "Low" | null;
  officerContactAdvice: string;
  sampleImage?: string;
  source: string | null;
  sourceUrl: string | null;
  retrievedAt: string | null;
  asOfDate: string | null;
  verified: boolean;
}

export const DISEASE_KNOWLEDGE_SEED: DiseaseKnowledgeEntry[] = [
  {
    id: "rice-sheath-blight",
    cropId: "paddy-bg352",
    cropName: "Paddy (Rice)",
    diseaseName: "Rice Sheath Blight (Rhizoctonia solani)",
    sinhalaName: "වී කොපු අංගමාරය",
    tamilName: "நெல் இலையுறை கருகல் நோய்",
    cropNameTamil: "நெல்",
    pathogenType: "Fungal",
    confidenceScore: null,
    symptoms: [
      "Lesions begin on the leaf sheath near the waterline or soil and may enlarge and become irregular.",
      "White-centred lesions with green, brown, and orange bands may appear on leaves and sheaths.",
    ],
    symptomsSinhala: [
      "ජල මට්ටමට හෝ පසට ආසන්න පත්‍ර කොපුවල මුලින් ලප හටගෙන පසුව විශාල වී අක්‍රමවත් විය හැකිය.",
      "කොළ හෝ කොපු මත සුදු මැදක් සහ කොළ, දුඹුරු හා තැඹිලි පැහැති වළලු සහිත ලප පෙනිය හැකිය.",
    ],
    symptomsTamil: [],
    causesAndFavoredConditions: "The Department of Agriculture identifies the fungus Thanatephorus cucumeris (Rhizoctonia solani) as the cause. Its page lists high temperature and humidity, excess nitrogen fertilizer, shade, foggy conditions, and dense planting as favourable conditions.",
    preventionMethods: [
      "For the next season, do not spread straw from an affected field; destroy it.",
      "Use clean seed paddy, plant without delaying the season, and maintain a balanced fertilizer mixture.",
      "Control weeds and maintain an optimum plant population.",
      "The RRDI Sinhala guidance also lists adding burnt rice husk to the soil for the next season.",
    ],
    preventionMethodsSinhala: [
      "ඊළඟ කන්නයේදී, මෙම කන්නයේ රෝගය පැතිරුණු කුඹුරේ පිදුරු නැවත කුඹුරට එක් නොකර විනාශ කරන්න.",
      "පිරිසිදු බිත්තර වී භාවිතා කර කන්නය අනවශ්‍ය ලෙස ප්‍රමාද නොකර වගා කරන්න.",
      "සමතුලිත පොහොර මිශ්‍රණයක් භාවිතා කරන්න; නයිට්‍රජන් පොහොර නිර්දේශිත ආකාරයට පමණක් යොදන්න.",
      "වල් පැළෑටි පාලනය කර සුදුසු පැළ ගහණයක් පවත්වා ගන්න.",
      "RRDI මඟපෙන්වීමේ ඊළඟ කන්නය සඳහා පිළිස්සූ වී ලෙලි පසට එක් කිරීම ද සඳහන් වේ.",
    ],
    preventionMethodsTamil: [
      "அடுத்த பருவத்தில், இந்தப் பருவத்தில் நோய் ஏற்பட்ட வயலின் வைக்கோலை மீண்டும் வயலில் பரப்பாமல் அழிக்கவும்.",
      "சுத்தமான விதை நெல்லைப் பயன்படுத்தி, பருவத்தைத் தேவையின்றி தாமதிக்காமல் பயிரிடவும்.",
      "சமநிலையான உரக் கலவையைப் பயன்படுத்தி, நைட்ரஜன் உரத்தைப் பரிந்துரைக்கப்பட்ட முறையில் மட்டும் இடவும்.",
      "களைகளைக் கட்டுப்படுத்தி, ஏற்ற தாவர எண்ணிக்கையைப் பராமரிக்கவும்.",
      "அடுத்த பருவத்திற்காக எரிக்கப்பட்ட நெல் உமியை மண்ணில் சேர்ப்பதையும் RRDI வழிகாட்டல் குறிப்பிடுகிறது.",
    ],
    verifiedTreatments: [
      "At first observation, the RRDI Sinhala guidance says to cut off water supply.",
      "If using a fungicide, wet the symptomatic area well and use a DOA-recommended product at its prescribed rate; spot application is also listed as an option.",
      "RRDI lists these fungicide dilution options per 10 L of water: Pencycuron 25% WP — 20 g; Hexaconazole 50 g/L EC — 20 mL; Thiophanate-methyl 70% WP — 10 g; Propiconazole 250 g/L EC — 10 mL; Flutolanil 50% WP — 20 g. Confirm the product and current label directions with an Agricultural Instructor.",
    ],
    verifiedTreatmentsSinhala: [
      "රෝගය දුටු විගස ජලය කපා හැරීමට RRDI මඟපෙන්වීමේ සඳහන් වේ.",
      "දිලීර නාශකයක් භාවිතා කරන්නේ නම්, රෝග ලක්ෂණ ඇති කොටස හොඳින් තෙමෙන සේ DOA නිර්දේශිත නිෂ්පාදනය ලේබලයේ නිර්දේශිත මාත්‍රාවෙන් යොදන්න. ස්ථානීයව යෙදීමද මඟපෙන්වීමේ සඳහන් වේ.",
      "RRDI සිංහල නිර්දේශයේ ජලය ලීටර් 10කට විකල්ප මාත්‍රා ලෙස Pencycuron 25% WP ග්‍රෑම් 20ක්; Hexaconazole 50 g/L EC මි.ලී. 20ක්; Thiophanate-methyl 70% WP ග්‍රෑම් 10ක්; Propiconazole 250 g/L EC මි.ලී. 10ක්; හෝ Flutolanil 50% WP ග්‍රෑම් 20ක් සඳහන් වේ. භාවිතයට පෙර නිෂ්පාදනය සහ වත්මන් ලේබල් උපදෙස් කෘෂිකර්ම උපදේශකවරයාගෙන් තහවුරු කරන්න.",
    ],
    verifiedTreatmentsTamil: [
      "நோய் தென்பட்டவுடன் நீர் வழங்கலை நிறுத்துமாறு RRDI வழிகாட்டல் கூறுகிறது.",
      "பூஞ்சைக்கொல்லி பயன்படுத்தினால், நோய் அறிகுறிகள் உள்ள பகுதி நன்கு நனையுமாறு DOA பரிந்துரைத்த தயாரிப்பை அதன் லேபிளில் குறிப்பிடப்பட்ட அளவில் பயன்படுத்தவும். குறிப்பிட்ட இடத்தில் மட்டும் தெளிப்பதும் வழிகாட்டலில் குறிப்பிடப்பட்டுள்ளது.",
      "RRDI தமிழ் வழிகாட்டலில் 10 லிட்டர் நீருக்கான மாற்று அளவுகள்: Pencycuron 25% WP — 20 g; Hexaconazole 50 g/L EC — 20 mL; Thiophanate-methyl 70% WP — 10 g; Propiconazole 250 g/L EC — 10 mL; அல்லது Flutolanil 50% WP — 20 g. பயன்படுத்துவதற்கு முன் தயாரிப்பையும் தற்போதைய லேபிள் வழிமுறைகளையும் விவசாயப் பயிற்றுவிப்பாளரிடம் உறுதிப்படுத்தவும்.",
    ],
    urgencyLevel: null,
    officerContactAdvice: "Confirm the diagnosis and current pesticide label directions with your local Agricultural Instructor before applying fungicide.",
    source: "Sri Lanka Department of Agriculture — RRDI",
    sourceUrl: "https://doa.gov.lk/rrdi_rd_kopuangamaraya_si/",
    retrievedAt: "2026-11-29T00:00:00.000Z",
    asOfDate: "2026-11-29T00:00:00.000Z",
    verified: true,
  },
  {
    id: "paddy-blast",
    cropId: "paddy-bg352",
    cropName: "Paddy (Bg 352 / Rice)",
    diseaseName: "Rice Blast (Pyricularia oryzae)",
    sinhalaName: "වී කොළ පාළුව (බ්ලාස්ට්)",
    tamilName: "நெல் குலை நோய்",
    pathogenType: "Fungal",
    confidenceScore: null,
    symptoms: [
      "Spindle-shaped elliptical lesions with gray or whitish centers and dark brown margins on leaves",
      "Rotting or blackening of the neck node (neck blast) causing whole panicle to whiten and drop",
      "Partial or complete grain sterility (empty chaffs)",
    ],
    symptomsSinhala: [
      "කොළ මත මැද අළු පැහැති හෝ සුදුමැලි, දුඹුරු පැහැති දාර සහිත දඟර හැඩැති ලප",
      "කරටි සහ කරල සම්බන්ධ වන තැන කළු වී කුණු වීම (කරල් බ්ලාස්ට්)",
      "බොල් කරල් හට ගැනීම",
    ],
    symptomsTamil: [
      "இலைகளில் சாம்பல் அல்லது வெள்ளை நிற மையத்துடன் கூடிய நீள்வட்ட புள்ளிகள்",
      "கதிர் கழுத்து கருப்பாகி அழுகுதல்",
      "தானியங்கள் பதராகுதல்",
    ],
    causesAndFavoredConditions:
      "High relative humidity (>90%), cool night temperatures (17-23°C), overcast cloudy skies, and excessive application of chemical Urea (nitrogen).",
    preventionMethods: [
      "Cultivate blast-resistant varieties recommended by Rice Research and Development Institute (RRDI) Bathalagoda (e.g. Bg 352, Bg 357)",
      "Avoid excessive nitrogenous fertilizer application; follow split dosage schedules recommended by DOA",
      "Maintain optimal plant spacing and avoid stagnant cold water in paddy fields",
    ],
    verifiedTreatments: [
      "Cultural Control: Drain field standing water temporarily to reduce microclimate humidity",
      "Organic / Biological: Spraying bio-fungicides or neem seed kernel extract (NSKE 5%)",
      "Approved Chemical Management (DOA Sri Lanka Guidelines): Spray Tricyclazole 75% WP or Azoxystrobin 250 g/L SC at early appearance of leaf lesions under agricultural instructor guidance.",
    ],
    urgencyLevel: "Critical",
    officerContactAdvice:
      "Contact your local Agrarian Service Centre Agricultural Instructor (AI) immediately if neck blast symptoms appear during booting stage.",
    sampleImage: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?auto=format&fit=crop&w=800&q=80",
    source: null,
    sourceUrl: null,
    retrievedAt: null,
    asOfDate: null,
    verified: false,
  },
  {
    id: "tomato-early-blight",
    cropId: "tomato",
    cropName: "Tomato",
    diseaseName: "Early Blight (Alternaria solani)",
    sinhalaName: "තක්කාලි අංගමාරය",
    tamilName: "தக்காளி இலை கருகல் நோய்",
    pathogenType: "Fungal",
    confidenceScore: null,
    symptoms: [
      "Concentric ring dark brown spots ('target-board' pattern) on older lower leaves",
      "Yellow halos surrounding necrotic leaf spots leading to defoliation",
      "Sunken, leathery dark lesions at the stem end of fruits",
    ],
    symptomsSinhala: [
      "යටි කොළ මත ඉලක්ක පුවරුවක් වැනි වෘත්තාකාර දුඹුරු ලප හට ගැනීම",
      "ලප වටා කහ පැහැති රැස් වළල්ලක් ඇති වීම සහ කොළ හැලී යාම",
      "ගෙඩි නටුව අසල වියළි කළු පැහැති අවපාත ලප ඇති වීම",
    ],
    symptomsTamil: [
      "கீழ் இலைகளில் வட்ட வளைய வடிவ பழுப்பு நிற புள்ளிகள்",
      "இலைகள் மஞ்சள் நிறமாகி உதிர்தல்",
      "காய்களின் காம்பு பகுதியில் கருமையான காய்ந்த புள்ளிகள்",
    ],
    causesAndFavoredConditions:
      "Warm temperatures (24-29°C) combined with frequent rain, heavy dew, overhead irrigation, and dense planting.",
    preventionMethods: [
      "Practice 3-year crop rotation without other solanaceous crops (potato, brinjal, chilli)",
      "Stake tomato vines and prune lower suckers to prevent soil splashing onto foliage",
      "Use drip irrigation instead of overhead hose watering",
    ],
    verifiedTreatments: [
      "Remove and safely burn or bury severely infected lower leaves",
      "Approved Chemical Control (DOA Sri Lanka): Preventive spray of Chlorothalonil 75% WP or Mancozeb 80% WP at first detection.",
    ],
    urgencyLevel: "High",
    officerContactAdvice:
      "Consult the Gannoruwa Horticultural Research and Development Institute (HORDI) helpline if blight persists despite fungicide spray.",
    sampleImage: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
    source: null,
    sourceUrl: null,
    retrievedAt: null,
    asOfDate: null,
    verified: false,
  },
  {
    id: "chilli-leaf-curl",
    cropId: "chilli",
    cropName: "Green Chilli",
    diseaseName: "Chilli Leaf Curl Complex (Viral / Vector Thrips & Mites)",
    sinhalaName: "මිරිස් කොළ කොඩවීම",
    tamilName: "மிளகாய் இலை சுருட்டை நோய்",
    pathogenType: "Viral",
    confidenceScore: null,
    symptoms: [
      "Upward curling and boat-shaping of leaves (thrip damage / begomovirus)",
      "Downward curling and thickening of leaf lamina with inverted cup shape (mite damage)",
      "Stunted bush growth with reduced leaf size and flower drop",
    ],
    symptomsSinhala: [
      "කොළ ඉහළට හෝ පහළට රැලි ගැසී බෝට්ටු හැඩයක් ගැනීම",
      "ශාක වර්ධනය බාල වීම, මල් හැලී යාම සහ කරල් කුරු වීම",
      "කොළ ඝන වී තද කොළ හෝ කහ පැහැයට හැරීම",
    ],
    symptomsTamil: [
      "இலைகள் மேல்நோக்கி அல்லது கீழ்நோக்கி சுருண்டு படகு வடிவமடைதல்",
      "செடி வளர்ச்சி குன்றி பூக்கள் உதிர்தல்",
    ],
    causesAndFavoredConditions:
      "High vector populations of Whiteflies (Bemisia tabaci), Thrips (Scirtothrips dorsalis), and Broad Mites during hot dry weather spells.",
    preventionMethods: [
      "Erect yellow and blue sticky traps (15-20 per acre) across the field to trap adult insects",
      "Plant dense border rows of corn or sorghum around the chilli plot as a live barrier",
      "Use certified resistant hybrid varieties such as MICH 3 from Mahailluppallama",
    ],
    verifiedTreatments: [
      "Eradicate virus-infected rogue plants from the plot immediately",
      "Vector Suppression: Apply neem oil emulsion (5ml/L) with soap solution as natural deterrent",
      "Approved Vector Control (DOA Sri Lanka): Target vector thrips/mites with Imidacloprid 200 SL or Abamectin 18 g/L EC strictly adhering to pre-harvest intervals (PHI).",
    ],
    urgencyLevel: "High",
    officerContactAdvice:
      "Verify with the local Agricultural Instructor to distinguish between thrips, yellow mite and geminivirus symptoms before spraying.",
    sampleImage: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80",
    source: null,
    sourceUrl: null,
    retrievedAt: null,
    asOfDate: null,
    verified: false,
  },
  {
    id: "potato-late-blight",
    cropId: "potato",
    cropName: "Potato (Granola)",
    diseaseName: "Late Blight (Phytophthora infestans)",
    sinhalaName: "අර්තාපල් අංගමාරය (පසු අංගමාරය)",
    tamilName: "உருளைக்கிழங்கு பின்கருகல் நோய்",
    pathogenType: "Fungal",
    confidenceScore: null,
    symptoms: [
      "Water-soaked dark green to purplish-black lesions appearing rapidly on leaf edges and stems",
      "Delicate white fungal downy mildew growth visible on the underside of leaves during humid morning hours",
      "Tuber surface shows brownish dry granular rot extending into flesh",
    ],
    symptomsSinhala: [
      "කොළ දාරවල ජලයෙන් පෙඟුණු කළු පැහැති වේගයෙන් පැතිරෙන ලප",
      "උදෑසන කාලයේ කොළ යට පැත්තේ සියුම් සුදු පැහැති පුස් වැනි වර්ධනයක් දැකිය හැකි වීම",
      "අර්තාපල් අල මත වියළි දුඹුරු කුණුවීමක් හට ගැනීම",
    ],
    symptomsTamil: [
      "இலைகளில் நீர் ஊறிய கருப்பு நிற புள்ளிகள்",
      "இலையின் கீழ்ப்பகுதியில் வெள்ளை பூஞ்சாண வளர்ச்சி",
      "கிழங்குகளில் பழுப்பு நிற அழுகல்",
    ],
    causesAndFavoredConditions:
      "Cool temperatures (10-20°C) with continuous wetness or relative humidity exceeding 90% in Nuwara Eliya and Badulla upcountry hills.",
    preventionMethods: [
      "Plant certified disease-free seed tubers from Government Seed Potato Farms",
      "Maintain wide row spacing to promote air circulation in hill slope terraces",
      "Follow regional meteorological advisories from Sita Eliya Agricultural Research Station",
    ],
    verifiedTreatments: [
      "Destroy and safely discard infected foliage immediately",
      "DOA Sri Lanka Recommended Regimen: Prophylactic application of Mancozeb or Copper Oxychloride prior to monsoon onset; Curative application of Dimethomorph or Metalaxyl-M under certified agricultural supervision.",
    ],
    urgencyLevel: "Critical",
    officerContactAdvice:
      "Late blight can devastate an entire field in 5 days. Report to the Sita Eliya Research Station hotline (052-2222275) promptly.",
    sampleImage: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80",
    source: null,
    sourceUrl: null,
    retrievedAt: null,
    asOfDate: null,
    verified: false,
  },
];

export function findDiseaseInKnowledgeBase(queryOrCropId: string): DiseaseKnowledgeEntry | undefined {
  const q = queryOrCropId.toLowerCase();
  return (
    DISEASE_KNOWLEDGE_SEED.find(
      (d) => {
        const verified = d.verified === true && Boolean(d.source && d.sourceUrl && d.retrievedAt && d.asOfDate);
        return verified && (
          d.id.toLowerCase() === q ||
          d.cropId.toLowerCase() === q ||
          d.cropName.toLowerCase().includes(q) ||
          d.diseaseName.toLowerCase().includes(q)
        );
      }
    )
  );
}
