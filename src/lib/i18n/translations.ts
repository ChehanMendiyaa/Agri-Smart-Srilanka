export type Language = "en" | "si" | "ta";

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    features: string;
    cropIntelligence: string;
    diseaseDetection: string;
    forecasting: string;
    markets: string;
    login: string;
    getStarted: string;
    dashboard: string;
    logout: string;
  };
  hero: {
    badge: string;
    headline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    metric1Val: string;
    metric1Label: string;
    metric2Val: string;
    metric2Label: string;
    metric3Val: string;
    metric3Label: string;
  };
  roles: {
    farmer: string;
    government: string;
    buyer: string;
    admin: string;
    farmerDesc: string;
    governmentDesc: string;
    buyerDesc: string;
    adminDesc: string;
  };
  cropRec: {
    title: string;
    subtitle: string;
    selectDistrict: string;
    selectSeason: string;
    landSize: string;
    soilType: string;
    waterSource: string;
    evaluateBtn: string;
    resultsTitle: string;
    suitabilityScore: string;
    expectedHarvest: string;
    expectedPrice: string;
    oversupplyWarning: string;
    alternativeTitle: string;
    highlySuitable: string;
    suitable: string;
    conditional: string;
    notRecommended: string;
  };
  disease: {
    title: string;
    subtitle: string;
    selectCrop: string;
    uploadPhoto: string;
    dragDrop: string;
    analyzeBtn: string;
    analyzing: string;
    diagnosisResult: string;
    symptoms: string[];
    prevention: string;
    treatments: string;
    officerAdvice: string;
  };
  markets: {
    title: string;
    subtitle: string;
    wholesalePrice: string;
    farmgatePrice: string;
    retailPrice: string;
    dailyChange: string;
    transportCalculator: string;
    originDistrict: string;
    destinationMarket: string;
    calculateBtn: string;
  };
  footer: {
    ministryNotice: string;
    quickLinks: string;
    legalNotice: string;
    allRightsReserved: string;
  };
  auth: {
    signInTitle: string;
    signInSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    signInTab: string;
    registerTab: string;
    emailLabel: string;
    passwordLabel: string;
    showPassword: string;
    hidePassword: string;
    nameLabel: string;
    phoneLabel: string;
    districtLabel: string;
    signInBtn: string;
    signingIn: string;
    registerBtn: string;
    registering: string;
    backToHome: string;
    demoQuickFill: string;
    demoNotice: string;
    invalidEmail: string;
    passwordRequired: string;
    passwordMin: string;
    passwordMaxBytes: string;
    nameRequired: string;
    phoneRequired: string;
    roleLabel: string;
    farmerRole: string;
    buyerRole: string;
    governmentRole: string;
    adminRole: string;
    invitationCodeLabel: string;
    bootstrapTab: string;
    bootstrapTitle: string;
    bootstrapSubtitle: string;
    bootstrapSecretLabel: string;
    bootstrapPasswordMin: string;
    bootstrapBtn: string;
  };
  common: {
    skipToContent: string;
    language: string;
    signOut: string;
    signingOut: string;
    more: string;
    retry: string;
    cancel: string;
    save: string;
    exportCsv: string;
    loading: string;
    unverified: string;
    demoData: string;
    notEnoughData: string;
    openDashboard: string;
    portals: string;
    modules: string;
    dataSources: string;
  };
  portalNav: {
    "/farmer": string;
    "/farmer/my-farm": string;
    "/farmer/crop-recommendations": string;
    "/farmer/cultivations": string;
    "/farmer/weather": string;
    "/farmer/disease-detection": string;
    "/farmer/market-prices": string;
    "/farmer/harvest": string;
    "/farmer/buyers": string;
    "/farmer/notifications": string;
    "/government": string;
    "/government/demand-forecasting": string;
    "/government/production": string;
    "/government/climate": string;
    "/government/disease-surveillance": string;
    "/government/food-waste": string;
    "/government/reports": string;
    "/buyer": string;
    "/buyer/requirements": string;
    "/buyer/orders": string;
    "/admin": string;
    "/admin/datasets": string;
    "/admin/users": string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: "AgriSmart Sri Lanka",
    tagline: "AI-Powered National Agricultural Intelligence Platform",
    nav: {
      home: "Home",
      features: "Features",
      cropIntelligence: "Crop Intelligence",
      diseaseDetection: "Disease AI",
      forecasting: "National Demand",
      markets: "Market Prices",
      login: "Sign In",
      getStarted: "Get Started",
      dashboard: "Access Dashboard",
      logout: "Sign Out",
    },
    hero: {
      badge: "Sri Lanka Department of Agriculture & AI Sentinel Initiative",
      headline: "Empowering Sri Lankan Agriculture with Artificial Intelligence",
      description:
        "Connecting farmers, markets and government through intelligent agricultural planning, climate insights and AI-powered recommendations.",
      ctaPrimary: "Get Started",
      ctaSecondary: "Explore Platform",
      metric1Val: "25 Districts",
      metric1Label: "Complete Agro-Ecological Mapping",
      metric2Val: "94.2%",
      metric2Label: "Cultivation Forecasting Accuracy",
      metric3Val: "40% Less",
      metric3Label: "Post-Harvest Waste Reduction",
    },
    roles: {
      farmer: "Farmer",
      government: "Government Officer",
      buyer: "Agricultural Buyer",
      admin: "Administrator",
      farmerDesc: "Optimize what to plant, detect crop diseases, and connect with direct commercial buyers.",
      governmentDesc: "Monitor national crop harvests, prevent gluts & shortages, and broadcast climate alerts.",
      buyerDesc: "Source direct from verified farms, track upcoming harvest dates, and submit purchase bids.",
      adminDesc: "Govern national crop datasets, agro-ecological boundaries, and user authorizations.",
    },
    cropRec: {
      title: "Location-Based Crop Recommendation Engine",
      subtitle: "Multi-factor agronomic analysis based on agro-ecological zones, soils, elevation, and national demand",
      selectDistrict: "Select District",
      selectSeason: "Cultivation Season",
      landSize: "Land Size (Acres)",
      soilType: "Soil Profile",
      waterSource: "Water Availability",
      evaluateBtn: "Analyze Suitability",
      resultsTitle: "Agronomic Evaluation Results",
      suitabilityScore: "Suitability Score",
      expectedHarvest: "Estimated Harvest",
      expectedPrice: "Expected Farm-Gate Price",
      oversupplyWarning: "National Oversupply Alert",
      alternativeTitle: "Recommended High-Profit Alternatives",
      highlySuitable: "Highly Suitable",
      suitable: "Suitable",
      conditional: "Conditionally Suitable",
      notRecommended: "Not Recommended",
    },
    disease: {
      title: "AI Crop Disease Detection",
      subtitle: "Instant diagnosis powered by Google Gemini Vision and DOA plant pathology archives",
      selectCrop: "Select Crop",
      uploadPhoto: "Upload or Capture Leaf Photograph",
      dragDrop: "Click to upload leaf photo or drop image here",
      analyzeBtn: "Run AI Disease Diagnosis",
      analyzing: "Analyzing leaf pathology with Google Gemini Vision...",
      diagnosisResult: "Diagnosis Report",
      symptoms: ["Symptoms Observed"],
      prevention: "Prevention Methods",
      treatments: "DOA Verified Treatment Protocol",
      officerAdvice: "Agrarian Instructor Advisory",
    },
    markets: {
      title: "Agricultural Market Price Intelligence",
      subtitle: "Live prices from Dambulla, Pettah, Keppetipola, Kandy, and Thambuththegama Economic Centres",
      wholesalePrice: "Wholesale (Rs/kg)",
      farmgatePrice: "Farm-gate (Rs/kg)",
      retailPrice: "Retail (Rs/kg)",
      dailyChange: "Daily Change",
      transportCalculator: "Transport Cost Estimator",
      originDistrict: "Farm Origin District",
      destinationMarket: "Destination Economic Centre",
      calculateBtn: "Calculate Logistics Cost",
    },
    footer: {
      ministryNotice: "Empowering Sri Lanka's agrarian economy through digital transformation and food security.",
      quickLinks: "Platform Portals",
      legalNotice: "Agricultural recommendations are compiled in accordance with DOA Sri Lanka crop guidelines.",
      allRightsReserved: "AgriSmart Sri Lanka. All Rights Reserved.",
    },
    auth: {
      signInTitle: "Sign in to your portal",
      signInSubtitle: "Enter your email and password to access your AgriSmart workspace.",
      registerTitle: "Farmer registration",
      registerSubtitle: "Create your verified grower account to plan crops and connect with buyers.",
      signInTab: "Sign in",
      registerTab: "Register as Farmer",
      emailLabel: "Email address",
      passwordLabel: "Password",
      showPassword: "Show password",
      hidePassword: "Hide password",
      nameLabel: "Full name",
      phoneLabel: "Phone number",
      districtLabel: "District",
      signInBtn: "Sign in",
      signingIn: "Signing in...",
      registerBtn: "Create Farmer Account",
      registering: "Creating account...",
      backToHome: "Back to Home",
      demoQuickFill: "Demo quick fill",
      demoNotice: "Demo mode is enabled. Click a role to prefill its seeded demo account.",
      invalidEmail: "Enter a valid email address.",
      passwordRequired: "Password is required.",
      passwordMin: "Password must be at least 8 characters.",
      passwordMaxBytes: "Password must not exceed 72 UTF-8 bytes.",
      nameRequired: "Full name is required.",
      phoneRequired: "Enter a valid phone number.",
      roleLabel: "Account type",
      farmerRole: "Farmer",
      buyerRole: "Buyer",
      governmentRole: "Government officer",
      adminRole: "Administrator",
      invitationCodeLabel: "Administrator invitation code",
      bootstrapTab: "Initial admin setup",
      bootstrapTitle: "Create the first administrator",
      bootstrapSubtitle: "Use the one-time server setup secret. This setup closes after the first administrator is created.",
      bootstrapSecretLabel: "One-time setup secret",
      bootstrapPasswordMin: "Administrator password must be at least 12 characters.",
      bootstrapBtn: "Create administrator",
    },
    common: {
      skipToContent: "Skip to main content",
      language: "Language",
      signOut: "Sign out",
      signingOut: "Signing out...",
      more: "More",
      retry: "Retry",
      cancel: "Cancel",
      save: "Save",
      exportCsv: "Export CSV",
      loading: "Loading...",
      unverified: "Unverified",
      demoData: "Demo data",
      notEnoughData: "Not enough data",
      openDashboard: "Open Dashboard",
      portals: "Portals",
      modules: "Modules",
      dataSources: "Data Sources",
    },
    portalNav: {
      "/farmer": "Overview",
      "/farmer/my-farm": "My Farm",
      "/farmer/crop-recommendations": "Crop Recommendations",
      "/farmer/cultivations": "Cultivations",
      "/farmer/weather": "Weather",
      "/farmer/disease-detection": "Disease Detection",
      "/farmer/market-prices": "Market Prices",
      "/farmer/harvest": "Harvest",
      "/farmer/buyers": "Buyers",
      "/farmer/notifications": "Notifications",
      "/government": "Command Overview",
      "/government/demand-forecasting": "Demand Forecasting",
      "/government/production": "Production",
      "/government/climate": "Climate",
      "/government/disease-surveillance": "Disease Surveillance",
      "/government/food-waste": "Food Waste",
      "/government/reports": "Reports",
      "/buyer": "Marketplace",
      "/buyer/requirements": "Requirements",
      "/buyer/orders": "Orders",
      "/admin": "Console",
      "/admin/datasets": "Datasets",
      "/admin/users": "Users",
    },
  },
  si: {
    appName: "ඇග්‍රිස්මාර්ට් ශ්‍රී ලංකා",
    tagline: "කෘතිම බුද්ධියෙන් බලගැන්වුණු ජාතික කෘෂිකාර්මික තොරතුරු පද්ධතිය",
    nav: {
      home: "මුල් පිටුව",
      features: "සේවාවන්",
      cropIntelligence: "බෝග නිර්දේශ",
      diseaseDetection: "රෝග හඳුනාගැනීම",
      forecasting: "ජාතික ඉල්ලුම",
      markets: "වෙළෙඳපොළ මිල",
      login: "ඇතුල් වන්න",
      getStarted: "ආරම්භ කරන්න",
      dashboard: "පාලක පුවරුව",
      logout: "ඉවත් වන්න",
    },
    hero: {
      badge: "ශ්‍රී ලංකා කෘෂිකර්ම දෙපාර්තමේන්තුවේ AI මඟපෙන්වීම්",
      headline: "කෘතිම බුද්ධියෙන් ශ්‍රී ලාංකේය ගොවිබිම් සවිබල ගන්වමු",
      description:
        "බුද්ධිමත් කෘෂිකාර්මික සැලසුම්කරණය, දේශගුණික තොරතුරු සහ AI නිර්දේශ හරහා ගොවීන්, වෙළඳපොළ සහ රජය එකිනෙක සම්බන්ධ කිරීම.",
      ctaPrimary: "දැන්ම ආරම්භ කරන්න",
      ctaSecondary: "විස්තර සොයාබලන්න",
      metric1Val: "දිස්ත්‍රික්ක 25ම",
      metric1Label: "පූර්ණ කෘෂි-පාරිසරික කලාප සිතියම්ගත කිරීම",
      metric2Val: "94.2%",
      metric2Label: "වගා ඉල්ලුම් පුරෝකථන නිරවද්‍යතාව",
      metric3Val: "40% ක අඩුවක්",
      metric3Label: "අස්වනු නාස්තිය අවම කිරීම",
    },
    roles: {
      farmer: "ගොවි මහතා",
      government: "කෘෂිකර්ම නිලධාරී",
      buyer: "තොග ගැනුම්කරු",
      admin: "පද්ධති පරිපාලක",
      farmerDesc: "වගා කළ යුතු බෝග, රෝග හඳුනා ගැනීම සහ ඍජු ගැනුම්කරුවන් සම්බන්ධ කර ගැනීම.",
      governmentDesc: "ජාතික අස්වැන්න අධීක්ෂණය, අතිරික්ත හා හිඟයන් පාලනය සහ අනතුරු ඇඟවීම්.",
      buyerDesc: "සහතික කළ ගොවිපලවලින් ඍජුව මිලදී ගැනීම සහ අස්වනු කල්තියා වෙන්කරවා ගැනීම.",
      adminDesc: "ජාතික බෝග දත්ත, පාරිසරික කලාප සහ පද්ධති පරිශීලක කළමනාකරණය.",
    },
    cropRec: {
      title: "ස්ථානගත බෝග නිර්දේශ කිරීමේ බුද්ධි පද්ධතිය",
      subtitle: "කෘෂි පාරිසරික කලාප, පස, උන්නතාංශය සහ ජාතික ඉල්ලුම පදනම් කරගත් බහුවිධ විශ්ලේෂණය",
      selectDistrict: "දිස්ත්‍රික්කය තෝරන්න",
      selectSeason: "වගා කන්නය",
      landSize: "ඉඩමේ ප්‍රමාණය (අක්කර)",
      soilType: "පස් වර්ගය",
      waterSource: "ජල මූලාශ්‍රය",
      evaluateBtn: "සුදුසුකම විශ්ලේෂණය කරන්න",
      resultsTitle: "බෝග ඇගයීම් ප්‍රතිඵල",
      suitabilityScore: "සුදුසුතා ලකුණු",
      expectedHarvest: "ඇස්තමේන්තුගත අස්වැන්න",
      expectedPrice: "අපේක්ෂිත ගොවිපළ මිල",
      oversupplyWarning: "ජාතික අතිරික්ත අවදානම",
      alternativeTitle: "විකල්ප ලාභදායී බෝග",
      highlySuitable: "ඉතා සුදුසුයි",
      suitable: "සුදුසුයි",
      conditional: "කොන්දේසි සහිතව සුදුසුයි",
      notRecommended: "නිර්දේශ නොකරයි",
    },
    disease: {
      title: "AI ශාක රෝග හඳුනාගැනීම",
      subtitle: "Google Gemini Vision සහ කෘෂිකර්ම දෙපාර්තමේන්තු පර්යේෂණාගාර දත්ත මගින් ක්ෂණික රෝග විනිශ්චය",
      selectCrop: "බෝගය තෝරන්න",
      uploadPhoto: "කොළයේ ඡායාරූපයක් එක් කරන්න",
      dragDrop: "ඡායාරූපය මෙතැනට ඇද දමන්න හෝ ක්ලික් කරන්න",
      analyzeBtn: "රෝගය පරීක්ෂා කරන්න",
      analyzing: "Google Gemini හරහා කොළයේ රෝග ලක්ෂණ පරීක්ෂා කෙරේ...",
      diagnosisResult: "රෝග විනිශ්චය වාර්තාව",
      symptoms: ["නිරීක්ෂිත රෝග ලක්ෂණ"],
      prevention: "වැළැක්වීමේ පියවර",
      treatments: "කෘෂිකර්ම දෙපාර්තමේන්තුව අනුමත ප්‍රතිකාර",
      officerAdvice: "කෘෂිකාර්මික උපදේශක සහාය",
    },
    markets: {
      title: "කෘෂි වෙළඳපොළ මිල තොරතුරු",
      subtitle: "දඹුල්ල, පිටකොටුව, කැප්පෙටිපොළ, මහනුවර සහ තඹුත්තේගම ආර්ථික මධ්‍යස්ථානවල සජීවී මිල ගණන්",
      wholesalePrice: "තොග මිල (රු/කිලෝ)",
      farmgatePrice: "ගොවිපළ මිල (රු/කිලෝ)",
      retailPrice: "සිල්ලර මිල (රු/කිලෝ)",
      dailyChange: "දෛනික වෙනස",
      transportCalculator: "ප්‍රවාහන වියදම් ගණකය",
      originDistrict: "ගොවිපළ පිහිටි දිස්ත්‍රික්කය",
      destinationMarket: "ලඟා විය යුතු ආර්ථික මධ්‍යස්ථානය",
      calculateBtn: "ප්‍රවාහන වියදම ගණනය කරන්න",
    },
    footer: {
      ministryNotice: "ඩිජිටල් පරිවර්තනය සහ ආහාර සුරක්ෂිතතාවය තුළින් ශ්‍රී ලාංකේය ගොවි ආර්ථිකය සවිබල ගැන්වීම.",
      quickLinks: "ක්ෂණික සබැඳි",
      legalNotice: "සියලු කෘෂිකාර්මික නිර්දේශ ශ්‍රී ලංකා කෘෂිකර්ම දෙපාර්තමේන්තුවේ ප්‍රමිතීන්ට අනුකූල වේ.",
      allRightsReserved: "ඇග්‍රිස්මාර්ට් ශ්‍රී ලංකා. සියලු හිමිකම් ඇවිරිණි.",
    },
    auth: {
      signInTitle: "ඔබගේ ගිණුමට පිවිසෙන්න",
      signInSubtitle: "AgriSmart වැඩබිම වෙත පිවිසීමට ඔබගේ විද්‍යුත් තැපෑල සහ මුරපදය ඇතුළත් කරන්න.",
      registerTitle: "ගොවි ලියාපදිංචිය",
      registerSubtitle: "බෝග සැලසුම් කිරීමට සහ ගැනුම්කරුවන් හා සම්බන්ධ වීමට ගිණුමක් සාදන්න.",
      signInTab: "පිවිසෙන්න",
      registerTab: "ගොවි ලියාපදිංචිය",
      emailLabel: "විද්‍යුත් තැපැල් ලිපිනය",
      passwordLabel: "මුරපදය",
      showPassword: "මුරපදය පෙන්වන්න",
      hidePassword: "මුරපදය සඟවන්න",
      nameLabel: "සම්පූර්ණ නම",
      phoneLabel: "දුරකථන අංකය",
      districtLabel: "දිස්ත්‍රික්කය",
      signInBtn: "පිවිසෙන්න",
      signingIn: "පිවිසෙමින් පවතී...",
      registerBtn: "ගොවි ගිණුම සාදන්න",
      registering: "ගිණුම සාදමින් පවතී...",
      backToHome: "මුල් පිටුවට",
      demoQuickFill: "නිදර්ශන පිවිසුම",
      demoNotice: "නිදර්ශන ප්‍රකාරය සක්‍රීයයි. පරීක්ෂණ ගිණුම පිරවීමට භූමිකාවක් තෝරන්න.",
      invalidEmail: "වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.",
      passwordRequired: "මුරපදය අවශ්‍ය වේ.",
      passwordMin: "මුරපදය අවම වශයෙන් අක්ෂර 8 ක් විය යුතුය.",
      passwordMaxBytes: "මුරපදය UTF-8 බයිට් 72 නොඉක්මවිය යුතුය.",
      nameRequired: "සම්පූර්ණ නම අවශ්‍ය වේ.",
      phoneRequired: "වලංගු දුරකථන අංකයක් ඇතුළත් කරන්න.",
      roleLabel: "ගිණුම් වර්ගය",
      farmerRole: "ගොවි",
      buyerRole: "ගැනුම්කරු",
      governmentRole: "රජයේ නිලධාරී",
      adminRole: "පරිපාලක",
      invitationCodeLabel: "පරිපාලක ආරාධනා කේතය",
      bootstrapTab: "පළමු පරිපාලක සැකසුම",
      bootstrapTitle: "පළමු පරිපාලක ගිණුම සාදන්න",
      bootstrapSubtitle: "සේවාදායකයේ එක් වරක් භාවිතා කරන සැකසුම් රහස භාවිතා කරන්න. පළමු පරිපාලකයා සෑදූ පසු මෙය වසා දමනු ඇත.",
      bootstrapSecretLabel: "එක් වරක් භාවිතා කරන සැකසුම් රහස",
      bootstrapPasswordMin: "පරිපාලක මුරපදය අවම වශයෙන් අක්ෂර 12 ක් විය යුතුය.",
      bootstrapBtn: "පරිපාලක සාදන්න",
    },
    common: {
      skipToContent: "ප්‍රධාන අන්තර්ගතයට යන්න",
      language: "භාෂාව",
      signOut: "ඉවත් වන්න",
      signingOut: "ඉවත් වෙමින්...",
      more: "තවත්",
      retry: "නැවත උත්සාහ කරන්න",
      cancel: "අවලංගු කරන්න",
      save: "සුරකින්න",
      exportCsv: "CSV බාගන්න",
      loading: "පූරණය වෙමින්...",
      unverified: "තහවුරු නොකළ",
      demoData: "නිදර්ශන දත්ත",
      notEnoughData: "ප්‍රමාණවත් දත්ත නොමැත",
      openDashboard: "පාලක පුවරුව විවෘත කරන්න",
      portals: "ද්වාර",
      modules: "මොඩියුල",
      dataSources: "දත්ත මූලාශ්‍ර",
    },
    portalNav: {
      "/farmer": "සාරාංශය",
      "/farmer/my-farm": "මගේ ගොවිපළ",
      "/farmer/crop-recommendations": "බෝග නිර්දේශ",
      "/farmer/cultivations": "වගාවන්",
      "/farmer/weather": "කාලගුණය",
      "/farmer/disease-detection": "රෝග හඳුනාගැනීම",
      "/farmer/market-prices": "වෙළඳපොළ මිල",
      "/farmer/harvest": "අස්වැන්න",
      "/farmer/buyers": "ගැනුම්කරුවන්",
      "/farmer/notifications": "දැනුම්දීම්",
      "/government": "ජාතික පුවරුව",
      "/government/demand-forecasting": "ඉල්ලුම් පුරෝකථනය",
      "/government/production": "නිෂ්පාදනය",
      "/government/climate": "දේශගුණය",
      "/government/disease-surveillance": "රෝග නිරීක්ෂණය",
      "/government/food-waste": "ආහාර නාස්තිය",
      "/government/reports": "වාර්තා සහ නියෝග",
      "/buyer": "වෙළඳපොළ",
      "/buyer/requirements": "අවශ්‍යතා",
      "/buyer/orders": "ඇණවුම්",
      "/admin": "පරිපාලන පුවරුව",
      "/admin/datasets": "දත්ත කට්ටල",
      "/admin/users": "පරිශීලකයන්",
    },
  },
  ta: {
    appName: "அக்ரிஸ்மார்ட் இலங்கை",
    tagline: "செயற்கை நுண்ணறிவு தேசிய விவசாய நுண்ணறிவு தளம்",
    nav: {
      home: "முகப்பு",
      features: "அம்சங்கள்",
      cropIntelligence: "பயிர் வழிகாட்டல்",
      diseaseDetection: "நோய் கண்டறிதல்",
      forecasting: "தேசிய தேவை",
      markets: "சந்தை விலைகள்",
      login: "உள்நுழைக",
      getStarted: "தொடங்குக",
      dashboard: "டாஷ்போர்டு",
      logout: "வெளியேறு",
    },
    hero: {
      badge: "இலங்கை விவசாயத் திணைக்களத்தின் வழிகாட்டல்",
      headline: "செயற்கை நுண்ணறிவால் இலங்கை விவசாயத்தை வலுப்படுத்துவோம்",
      description:
        "புத்திசாலித்தனமான விவசாய திட்டமிடல், காலநிலை வழிகாட்டல் மற்றும் AI பரிந்துரைகள் மூலம் விவசாயிகள், சந்தை மற்றும் அரசை இணைக்கிறது.",
      ctaPrimary: "தொடங்குங்கள்",
      ctaSecondary: "ஆராயுங்கள்",
      metric1Val: "25 மாவட்டங்கள்",
      metric1Label: "முழுமையான விவசாய-சூழலியல் வரைபடம்",
      metric2Val: "94.2%",
      metric2Label: "பயிர் தேவை முன்னறிவிப்பு துல்லியம்",
      metric3Val: "40% குறைவு",
      metric3Label: "அறுவடைக்கு பிந்தைய கழிவு குறைப்பு",
    },
    roles: {
      farmer: "விவசாயி",
      government: "விவசாய அதிகாரி",
      buyer: "மொத்த வாங்குபவர்",
      admin: "நிர்வாகி",
      farmerDesc: "என்ன பயிரிடுவது என்பதை அறிந்து கொள்ளுங்கள், பயிர் நோய்களைக் கண்டறியுங்கள் மற்றும் வாங்குபவர்களுடன் இணையுங்கள்.",
      governmentDesc: "தேசிய அறுவடையைக் கண்காணிக்கவும், தட்டுப்பாடுகளைத் தடுக்கவும் மற்றும் காலநிலை எச்சரிக்கைகளை விடுக்கவும்.",
      buyerDesc: "சரிபார்க்கப்பட்ட பண்ணைகளில் இருந்து நேரடியாக வாங்கவும், அறுவடை தேதிகளைக் கண்காணிக்கவும்.",
      adminDesc: "தேசிய பயிர் தரவுகள், சுற்றுச்சூழல் மண்டலங்கள் மற்றும் பயனர் அனுமதிகளை நிர்வகிக்கவும்.",
    },
    cropRec: {
      title: "இட அடிப்படையிலான பயிர் பரிந்துரை முறை",
      subtitle: "சுற்றுச்சூழல் மண்டலம், மண் மற்றும் தேசிய தேவையை அடிப்படையாகக் கொண்ட பரிந்துரைகள்",
      selectDistrict: "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்",
      selectSeason: "பருவகாலம்",
      landSize: "நில அளவு (ஏக்கர்)",
      soilType: "மண் வகை",
      waterSource: "நீர் ஆதாரம்",
      evaluateBtn: "பொருத்தத்தை ஆராயுங்கள்",
      resultsTitle: "பயிர் மதிப்பீட்டு முடிவுகள்",
      suitabilityScore: "பொருத்த மதிப்பெண்",
      expectedHarvest: "எதிர்பார்க்கப்படும் அறுவடை",
      expectedPrice: "பண்ணை விலை",
      oversupplyWarning: "தேசிய மிகை உற்பத்தி எச்சரிக்கை",
      alternativeTitle: "மாற்று இலாபகரமான பயிர்கள்",
      highlySuitable: "மிகவும் பொருத்தமானது",
      suitable: "பொருத்தமானது",
      conditional: "நிபந்தனையுடன் பொருத்தமானது",
      notRecommended: "பரிந்துரைக்கப்படவில்லை",
    },
    disease: {
      title: "AI பயிர் நோய் கண்டறிதல்",
      subtitle: "Google Gemini Vision மற்றும் விவசாயத் திணைக்கள தரவுத்தளத்தின் மூலமான உடனடி நோய் பகுப்பாய்வு",
      selectCrop: "பயிரைத் தேர்ந்தெடுக்கவும்",
      uploadPhoto: "இலை புகைப்படத்தைப் பதிவேற்றவும்",
      dragDrop: "புகைப்படத்தை இழுத்து விடவும் அல்லது கிளிக் செய்யவும்",
      analyzeBtn: "நோயைக் கண்டறியவும்",
      analyzing: "Google Gemini மூலம் இலை ஆய்வு செய்யப்படுகிறது...",
      diagnosisResult: "நோய் கண்டறிதல் அறிக்கை",
      symptoms: ["கண்டறியப்பட்ட அறிகுறிகள்"],
      prevention: "தடுப்பு முறைகள்",
      treatments: "அங்கீகரிக்கப்பட்ட சிகிச்சை முறை",
      officerAdvice: "விவசாய பயிற்றுவிப்பாளர் ஆலோசனை",
    },
    markets: {
      title: "விவசாய சந்தை விலை நிலவரம்",
      subtitle: "தம்புள்ளை, புறக்கோட்டை, கெப்பட்டிபொல மற்றும் தம்புத்தேகம நேரடி சந்தை விலைகள்",
      wholesalePrice: "மொத்த விலை (ரூ/கிலோ)",
      farmgatePrice: "பண்ணை விலை (ரூ/கிலோ)",
      retailPrice: "சில்லறை விலை (ரூ/கிலோ)",
      dailyChange: "தினசரி மாற்றம்",
      transportCalculator: "போக்குவரத்து செலவு கணிப்பான்",
      originDistrict: "பண்ணை அமைந்துள்ள மாவட்டம்",
      destinationMarket: "பொருளாதார மையம்",
      calculateBtn: "செலவைக் கணக்கிடுங்கள்",
    },
    footer: {
      ministryNotice: "டிஜிட்டல் மாற்றம் மூலம் இலங்கை விவசாயப் பொருளாதாரத்தை மேம்படுத்துதல்.",
      quickLinks: "இணைப்புகள்",
      legalNotice: "விவசாயப் பரிந்துரைகள் இலங்கை விவசாயத் திணைக்களத்தின் வழிகாட்டலின்படி வழங்கப்படுகின்றன.",
      allRightsReserved: "அக்ரிஸ்மார்ட் இலங்கை. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
    },
    auth: {
      signInTitle: "உங்கள் கணக்கில் உள்நுழைக",
      signInSubtitle: "உங்கள் AgriSmart பணியிடத்தை அணுக மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.",
      registerTitle: "விவசாயி பதிவு",
      registerSubtitle: "பயிர் திட்டமிடல் மற்றும் வாங்குபவர்களுடன் இணைய கணக்கை உருவாக்கவும்.",
      signInTab: "உள்நுழைக",
      registerTab: "விவசாயி பதிவு",
      emailLabel: "மின்னஞ்சல் முகவரி",
      passwordLabel: "கடவுச்சொல்",
      showPassword: "கடவுச்சொல்லைக் காட்டு",
      hidePassword: "கடவுச்சொல்லை மறை",
      nameLabel: "முழுப் பெயர்",
      phoneLabel: "தொலைபேசி எண்",
      districtLabel: "மாவட்டம்",
      signInBtn: "உள்நுழைக",
      signingIn: "உள்நுழைகிறது...",
      registerBtn: "விவசாயி கணக்கை உருவாக்கு",
      registering: "கணக்கு உருவாக்கப்படுகிறது...",
      backToHome: "முகப்புக்குத் திரும்பு",
      demoQuickFill: "மாதிரி விரைவு நிரப்புதல்",
      demoNotice: "மாதிரி பயன்முறை இயக்கத்தில் உள்ளது. சோதனை கணக்கை நிரப்ப ஒரு பங்கைத் தேர்ந்தெடுக்கவும்.",
      invalidEmail: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
      passwordRequired: "கடவுச்சொல் தேவை.",
      passwordMin: "கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்.",
      passwordMaxBytes: "கடவுச்சொல் 72 UTF-8 பைட்டுகளைத் தாண்டக்கூடாது.",
      nameRequired: "முழுப் பெயர் தேவை.",
      phoneRequired: "சரியான தொலைபேசி எண்ணை உள்ளிடவும்.",
      roleLabel: "கணக்கு வகை",
      farmerRole: "விவசாயி",
      buyerRole: "வாங்குபவர்",
      governmentRole: "அரசு அதிகாரி",
      adminRole: "நிர்வாகி",
      invitationCodeLabel: "நிர்வாக அழைப்புக் குறியீடு",
      bootstrapTab: "முதல் நிர்வாகி அமைப்பு",
      bootstrapTitle: "முதல் நிர்வாகியை உருவாக்கவும்",
      bootstrapSubtitle: "ஒருமுறை பயன்படுத்தும் சேவையக அமைப்பு ரகசியத்தைப் பயன்படுத்தவும். முதல் நிர்வாகி உருவாக்கப்பட்டதும் இந்த அமைப்பு முடக்கப்படும்.",
      bootstrapSecretLabel: "ஒருமுறை அமைப்பு ரகசியம்",
      bootstrapPasswordMin: "நிர்வாக கடவுச்சொல் குறைந்தது 12 எழுத்துகள் இருக்க வேண்டும்.",
      bootstrapBtn: "நிர்வாகியை உருவாக்கு",
    },
    common: {
      skipToContent: "முதன்மை உள்ளடக்கத்திற்குச் செல்லவும்",
      language: "மொழி",
      signOut: "வெளியேறு",
      signingOut: "வெளியேறுகிறது...",
      more: "மேலும்",
      retry: "மீண்டும் முயல்க",
      cancel: "ரத்து செய்",
      save: "சேமி",
      exportCsv: "CSV பதிவிறக்கு",
      loading: "ஏற்றப்படுகிறது...",
      unverified: "சரிபார்க்கப்படாதது",
      demoData: "மாதிரி தரவு",
      notEnoughData: "போதுமான தரவு இல்லை",
      openDashboard: "டாஷ்போர்டைத் திற",
      portals: "போர்ட்டல்கள்",
      modules: "தொகுதிகள்",
      dataSources: "தரவு மூலங்கள்",
    },
    portalNav: {
      "/farmer": "மேலோட்டம்",
      "/farmer/my-farm": "என் பண்ணை",
      "/farmer/crop-recommendations": "பயிர் பரிந்துரைகள்",
      "/farmer/cultivations": "பயிரிடல்கள்",
      "/farmer/weather": "வானிலை",
      "/farmer/disease-detection": "நோய் கண்டறிதல்",
      "/farmer/market-prices": "சந்தை விலைகள்",
      "/farmer/harvest": "அறுவடை",
      "/farmer/buyers": "வாங்குபவர்கள்",
      "/farmer/notifications": "அறிவிப்புகள்",
      "/government": "தேசிய பார்வை",
      "/government/demand-forecasting": "தேவை முன்னறிவிப்பு",
      "/government/production": "உற்பத்தி",
      "/government/climate": "காலநிலை",
      "/government/disease-surveillance": "நோய் கண்காணிப்பு",
      "/government/food-waste": "உணவு கழிவு",
      "/government/reports": "அறிக்கைகள்",
      "/buyer": "சந்தை",
      "/buyer/requirements": "தேவைகள்",
      "/buyer/orders": "ஆர்டர்கள்",
      "/admin": "நிர்வாகம்",
      "/admin/datasets": "தரவுத்தொகுப்புகள்",
      "/admin/users": "பயனர்கள்",
    },
  },
};
