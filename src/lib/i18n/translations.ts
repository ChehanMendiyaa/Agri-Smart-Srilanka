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
  landing: {
    challengesTitle: string;
    challengesDescription: string;
    featuresTitle: string;
    featuresDescription: string;
    features: Array<{ title: string; description: string }>;
    visualCaption: string;
    trustTitle: string;
    trustDescription: string;
    stakeholdersTitle: string;
    stakeholdersDescription: string;
    challenges: Array<{ title: string; description: string; impact: string }>;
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
    uncertainWarning: string;
    matchedKbWarning: string;
    noTreatmentWarning: string;
    offlineReferenceNote: string;
    aiUnavailableNote: string;
    noKnowledgeEntry: string;
    officerContactLine: string;
    knowledgeBaseLanguageNote: string;
    aiMode: string;
    offlineMode: string;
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
    dataSources: string[];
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
    openNavigation: string;
    closeNavigation: string;
    mobileNavigation: string;
    close: string;
    done: string;
    previous: string;
    next: string;
    continueAction: string;
    submit: string;
    create: string;
    delete: string;
    edit: string;
    add: string;
    remove: string;
    publish: string;
    upload: string;
    replace: string;
    search: string;
    filter: string;
    refresh: string;
    markAllRead: string;
    viewAll: string;
    manage: string;
    dismiss: string;
    approve: string;
    reject: string;
    send: string;
    notifications: string;
    notificationsUnread: string;
    moreNavigationOptions: string;
    confirm: string;
    greeting: string;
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
    landing: {
      challengesTitle: "Challenges Across the Supply Chain",
      challengesDescription: "Structural inefficiencies cost Sri Lankan farmers billions annually. AgriSmart replaces guesswork with localized agricultural data.",
      featuresTitle: "Agricultural tools, connected in one place",
      featuresDescription: "Clear workflows for farm planning, crop screening, weather, markets and public-sector monitoring.",
      features: [
        { title: "Crop recommendations", description: "Review crop suitability using your farm details and available reference data." },
        { title: "Disease screening", description: "Submit a crop image for an advisory AI screening, with uncertainty made clear." },
        { title: "Weather intelligence", description: "View district forecasts and weather context for agricultural planning." },
        { title: "Market prices", description: "Explore sourced market observations and clearly separated forecasts." },
        { title: "Harvest and buyers", description: "Publish upcoming harvests and manage buyer offers in one workflow." },
        { title: "National analytics", description: "Give authorized officers a shared view of reported supply, demand and risks." },
      ],
      visualCaption: "Agricultural planning and market workflows",
      trustTitle: "Sources and status stay visible",
      trustDescription: "Reference data, observations, forecasts and AI screening are labelled so users can understand how to interpret them.",
      stakeholdersTitle: "Built for Every Stakeholder",
      stakeholdersDescription: "Dedicated portals tailored for farmers, agrarian officers, commercial buyers, and administrators.",
      challenges: [
        { title: "Overproduction & Gluts", description: "Uncoordinated planting triggers sudden price collapses at wholesale centres.", impact: "Produce may be discarded when supply exceeds demand" },
        { title: "Post-Harvest Wastage", description: "Gaps in buyer matching and demand visibility can cause fresh vegetables to spoil in transit.", impact: "Higher losses after harvest" },
        { title: "Unsuitable Crop Selection", description: "Planting without considering local agro-ecological zones, soil, and elevation can reduce yield potential.", impact: "Lower output from cultivated land" },
        { title: "Climate & Monsoon Volatility", description: "Flash floods and dry spells can put smallholders at risk during harvest periods.", impact: "Weather-related crop losses" },
        { title: "Delayed Disease Diagnosis", description: "Late identification of crop disease can allow it to spread and lead to unsuitable chemical use.", impact: "Higher input costs and crop damage" },
        { title: "Fragmented Market Access", description: "Smallholders can lack direct access to commercial buyers, reducing farmgate margins.", impact: "Limited share of the final sale value" },
      ],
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
      uncertainWarning: "This is a preliminary screening result, not a confirmed diagnosis. Consult your Agricultural Instructor before treatment.",
      matchedKbWarning: "AI visual screening matched a verified knowledge base entry. This is advisory only; confirm with an Agricultural Instructor.",
      noTreatmentWarning: "No verified treatment protocol matched. Consult your Agrarian Service Centre for approved guidance.",
      offlineReferenceNote: "Offline knowledge base reference only. Confirm symptoms with an Agricultural Instructor before treatment.",
      aiUnavailableNote: "AI vision is unavailable. Showing reference guidance from the offline knowledge base.",
      noKnowledgeEntry: "No matching verified knowledge base entry was found for this crop.",
      officerContactLine: "Consult your local Agrarian Service Centre Agricultural Instructor before applying any treatment.",
      knowledgeBaseLanguageNote: "Some verified knowledge-base entries are stored in English and have not been professionally translated.",
      aiMode: "AI screening",
      offlineMode: "Offline knowledge base",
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
      dataSources: ["Department of Agriculture (DOA)", "Natural Resources Management Centre", "CBSL & HARTI Price Bulletins", "OpenStreetMap & Open-Meteo"],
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
      openNavigation: "Open navigation menu",
      closeNavigation: "Close navigation menu",
      mobileNavigation: "Mobile quick navigation",
      close: "Close",
      done: "Done",
      previous: "Previous",
      next: "Next",
      continueAction: "Continue",
      submit: "Submit",
      create: "Create",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      remove: "Remove",
      publish: "Publish",
      upload: "Upload",
      replace: "Replace",
      search: "Search",
      filter: "Filter",
      refresh: "Refresh",
      markAllRead: "Mark all read",
      viewAll: "View all",
      manage: "Manage",
      dismiss: "Dismiss",
      approve: "Approve",
      reject: "Reject",
      send: "Send",
      notifications: "Notifications",
      notificationsUnread: "Notifications ({count} unread)",
      moreNavigationOptions: "More navigation options",
      confirm: "Confirm",
      greeting: "Ayubowan, {name}",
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
    landing: {
      challengesTitle: "සැපයුම් දාමයේ අභියෝග",
      challengesDescription: "සැලසුම් නොකළ කෘෂිකාර්මික කටයුතු ගොවීන්ට අලාභ ඇති කළ හැකිය. AgriSmart දේශීය කෘෂිකාර්මික තොරතුරු ලබාදෙයි.",
      featuresTitle: "කෘෂිකාර්මික මෙවලම් එකම තැනකින්",
      featuresDescription: "ගොවිපළ සැලසුම්, බෝග පරීක්ෂණ, කාලගුණය, වෙළඳපොළ සහ රාජ්‍ය අධීක්ෂණය සඳහා පැහැදිලි ක්‍රියාමාර්ග.",
      features: [
        { title: "බෝග නිර්දේශ", description: "ඔබේ ගොවිපළ තොරතුරු සහ ලබාගත හැකි යොමු දත්ත මත බෝග සුදුසුකම සමාලෝචනය කරන්න." },
        { title: "රෝග පරීක්ෂාව", description: "අවිනිශ්චිත බව පැහැදිලිව දක්වන උපදේශන AI පරීක්ෂාවක් සඳහා බෝග ඡායාරූපයක් යවන්න." },
        { title: "කාලගුණ තොරතුරු", description: "කෘෂිකාර්මික සැලසුම් සඳහා දිස්ත්‍රික් අනාවැකි සහ කාලගුණ තොරතුරු බලන්න." },
        { title: "වෙළඳපොළ මිල", description: "මූලාශ්‍ර සහිත වෙළඳපොළ නිරීක්ෂණ සහ වෙන්කර දක්වන අනාවැකි පරීක්ෂා කරන්න." },
        { title: "අස්වනු සහ ගැනුම්කරුවන්", description: "ඉදිරි අස්වනු පළ කර ගැනුම්කරු යෝජනා එකම ක්‍රියාවලියකින් කළමනාකරණය කරන්න." },
        { title: "ජාතික විශ්ලේෂණ", description: "අවසරලත් නිලධාරීන්ට වාර්තා කළ සැපයුම, ඉල්ලුම සහ අවදානම් පිළිබඳ පොදු දැක්මක් ලබාදෙන්න." },
      ],
      visualCaption: "කෘෂිකාර්මික සැලසුම් සහ වෙළඳපොළ ක්‍රියාවලි",
      trustTitle: "මූලාශ්‍ර සහ තත්ත්වය පැහැදිලියි",
      trustDescription: "යොමු දත්ත, නිරීක්ෂණ, අනාවැකි සහ AI පරීක්ෂණ ඒවා නිවැරදිව තේරුම් ගැනීමට ලේබල් කර ඇත.",
      stakeholdersTitle: "සියලු පාර්ශ්වයන් සඳහා",
      stakeholdersDescription: "ගොවීන්, කෘෂිකර්ම නිලධාරීන්, වාණිජ ගැනුම්කරුවන් සහ පරිපාලකයන් සඳහා වෙනම පුවරු.",
      challenges: [
        { title: "අතිරික්ත නිෂ්පාදනය", description: "සම්බන්ධීකරණයකින් තොරව වගා කිරීම තොග වෙළඳපොළ මිල පහත දැමිය හැකිය.", impact: "ඉල්ලුමට වඩා සැපයුම වැඩි වූ විට නිෂ්පාදන ඉවත දැමිය හැකිය" },
        { title: "අස්වනු පසු නාස්තිය", description: "ගැනුම්කරුවන් සහ ඉල්ලුම පිළිබඳ තොරතුරු හිඟය නිසා ප්‍රවාහනයේදී එළවළු නරක් විය හැකිය.", impact: "අස්වනු පසු පාඩු වැඩි වීම" },
        { title: "නොගැළපෙන බෝග තේරීම", description: "දේශීය කෘෂි කලාප, පස සහ උන්නතාංශය නොසලකා වගා කිරීමෙන් අස්වැන්න අඩුවිය හැකිය.", impact: "වගා බිමෙන් ලැබෙන නිෂ්පාදනය අඩු වීම" },
        { title: "දේශගුණ සහ මෝසම් වෙනස්වීම්", description: "හදිසි ගංවතුර සහ වියළි කාලගුණය අස්වනු කාලයේදී කුඩා ගොවීන්ට බලපායි.", impact: "කාලගුණය නිසා බෝග හානි" },
        { title: "රෝග හඳුනාගැනීම ප්‍රමාද වීම", description: "බෝග රෝග ප්‍රමාද වී හඳුනාගැනීමෙන් එය පැතිරී නුසුදුසු රසායන භාවිතයට හේතු විය හැකිය.", impact: "ආදාන වියදම් සහ බෝග හානි වැඩි වීම" },
        { title: "වෙළඳපොළ ප්‍රවේශයේ බාධා", description: "කුඩා ගොවීන්ට වාණිජ ගැනුම්කරුවන් වෙත සෘජු ප්‍රවේශය සීමිත විය හැකිය.", impact: "අවසාන අලෙවි වටිනාකමෙන් ලැබෙන කොටස අඩු වීම" },
      ],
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
      uncertainWarning: "මෙය මූලික පරීක්ෂණ ප්‍රතිඵලයක් මිස තහවුරු කළ රෝග විනිශ්චයක් නොවේ. ප්‍රතිකාර කිරීමට පෙර කෘෂිකර්ම උපදේශකවරයෙකුගෙන් විමසන්න.",
      matchedKbWarning: "AI රූප පරීක්ෂාව තහවුරු කළ දැනුම් පදනම් සටහනකට ගැළපුණි. මෙය මඟපෙන්වීමක් පමණි; කෘෂිකර්ම උපදේශකවරයෙකුගෙන් තහවුරු කරගන්න.",
      noTreatmentWarning: "තහවුරු කළ ප්‍රතිකාර ක්‍රමයක් නොගැළපුණි. අනුමත උපදෙස් සඳහා ගොවිජන සේවා මධ්‍යස්ථානයෙන් විමසන්න.",
      offlineReferenceNote: "මෙය අන්තර්ජාල රහිත දැනුම් පදනම් යොමුවක් පමණි. ප්‍රතිකාර කිරීමට පෙර කෘෂිකර්ම උපදේශකවරයෙකුගෙන් ලක්ෂණ තහවුරු කරගන්න.",
      aiUnavailableNote: "AI රූප පරීක්ෂාව ලබාගත නොහැක. අන්තර්ජාල රහිත දැනුම් පදනමේ යොමු තොරතුරු පෙන්වයි.",
      noKnowledgeEntry: "මෙම බෝගයට ගැළපෙන තහවුරු කළ දැනුම් පදනම් සටහනක් හමු නොවීය.",
      officerContactLine: "ප්‍රතිකාරයක් කිරීමට පෙර ඔබේ ගොවිජන සේවා මධ්‍යස්ථානයේ කෘෂිකර්ම උපදේශකවරයාගෙන් විමසන්න.",
      knowledgeBaseLanguageNote: "සමහර තහවුරු කළ දැනුම් පදනම් සටහන් ඉංග්‍රීසියෙන් සුරැකී ඇති අතර වෘත්තීයමය ලෙස පරිවර්තනය කර නොමැත.",
      aiMode: "AI පරීක්ෂාව",
      offlineMode: "අන්තර්ජාල රහිත දැනුම් පදනම",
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
      dataSources: ["කෘෂිකර්ම දෙපාර්තමේන්තුව (DOA)", "ස්වාභාවික සම්පත් කළමනාකරණ මධ්‍යස්ථානය", "CBSL සහ HARTI මිල නිවේදන", "OpenStreetMap සහ Open-Meteo"],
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
      openNavigation: "සංචාලන මෙනුව විවෘත කරන්න",
      closeNavigation: "සංචාලන මෙනුව වසන්න",
      mobileNavigation: "ජංගම ඉක්මන් සංචාලනය",
      close: "වසන්න",
      done: "අවසන්",
      previous: "පෙර",
      next: "ඊළඟ",
      continueAction: "ඉදිරියට යන්න",
      submit: "යොමු කරන්න",
      create: "සාදන්න",
      delete: "මකන්න",
      edit: "සංස්කරණය කරන්න",
      add: "එක් කරන්න",
      remove: "ඉවත් කරන්න",
      publish: "පළ කරන්න",
      upload: "උඩුගත කරන්න",
      replace: "වෙනුවට යොදන්න",
      search: "සොයන්න",
      filter: "පෙරහන",
      refresh: "නැවුම් කරන්න",
      markAllRead: "සියල්ල කියවූ ලෙස සලකුණු කරන්න",
      viewAll: "සියල්ල බලන්න",
      manage: "කළමනාකරණය",
      dismiss: "ඉවත් කරන්න",
      approve: "අනුමත කරන්න",
      reject: "ප්‍රතික්ෂේප කරන්න",
      send: "යවන්න",
      notifications: "දැනුම්දීම්",
      notificationsUnread: "දැනුම්දීම් (නොකියවූ {count})",
      moreNavigationOptions: "තවත් සංචාලන විකල්ප",
      confirm: "තහවුරු කරන්න",
      greeting: "ආයුබෝවන්, {name}",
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
    landing: {
      challengesTitle: "விநியோகச் சங்கிலியின் சவால்கள்",
      challengesDescription: "திட்டமிடப்படாத வேளாண்மை விவசாயிகளுக்கு இழப்புகளை ஏற்படுத்தலாம். AgriSmart உள்ளூர் வேளாண் தகவல்களை வழங்குகிறது.",
      featuresTitle: "வேளாண் கருவிகள் ஒரே இடத்தில்",
      featuresDescription: "பண்ணைத் திட்டமிடல், பயிர் பரிசோதனை, வானிலை, சந்தை மற்றும் அரசுத் துறை கண்காணிப்புக்கான தெளிவான செயல்முறைகள்.",
      features: [
        { title: "பயிர் பரிந்துரைகள்", description: "உங்கள் பண்ணை விவரங்கள் மற்றும் கிடைக்கும் ஆதாரத் தரவின் அடிப்படையில் பயிர் பொருத்தத்தைப் பாருங்கள்." },
        { title: "நோய் பரிசோதனை", description: "நிச்சயமின்மையைத் தெளிவாகக் காட்டும் ஆலோசனை AI பரிசோதனைக்குப் பயிர் படத்தைச் சமர்ப்பிக்கவும்." },
        { title: "வானிலைத் தகவல்", description: "வேளாண் திட்டமிடலுக்கான மாவட்ட முன்னறிவிப்புகளையும் வானிலைச் சூழலையும் பாருங்கள்." },
        { title: "சந்தை விலைகள்", description: "ஆதாரமுள்ள சந்தை அவதானிப்புகளையும் தனியாகக் காட்டப்படும் முன்னறிவிப்புகளையும் பாருங்கள்." },
        { title: "அறுவடையும் வாங்குநர்களும்", description: "வரவிருக்கும் அறுவடைகளைப் பட்டியலிட்டு வாங்குநர் முன்மொழிவுகளை ஒரே செயல்முறையில் நிர்வகிக்கவும்." },
        { title: "தேசிய பகுப்பாய்வு", description: "அங்கீகரிக்கப்பட்ட அதிகாரிகளுக்கு பதிவான விநியோகம், தேவை மற்றும் அபாயங்களின் ஒருங்கிணைந்த பார்வையை வழங்குங்கள்." },
      ],
      visualCaption: "வேளாண் திட்டமிடல் மற்றும் சந்தைச் செயல்முறைகள்",
      trustTitle: "ஆதாரங்களும் நிலையும் தெளிவாகக் காட்டப்படும்",
      trustDescription: "குறிப்புத் தரவு, அவதானிப்புகள், முன்னறிவிப்புகள் மற்றும் AI பரிசோதனைகள் சரியாகப் புரிந்துகொள்ள லேபிளிடப்படுகின்றன.",
      stakeholdersTitle: "அனைத்து பங்குதாரர்களுக்காக",
      stakeholdersDescription: "விவசாயிகள், வேளாண் அதிகாரிகள், வணிக வாங்குநர்கள், நிர்வாகிகள் ஆகியோருக்கான தனித்தனி தளங்கள்.",
      challenges: [
        { title: "மிகை உற்பத்தி", description: "ஒருங்கிணைப்பில்லாத பயிரிடல் மொத்தச் சந்தை விலைகளை திடீரெனக் குறைக்கலாம்.", impact: "தேவையை விட விநியோகம் அதிகமானால் விளைபொருட்கள் வீணாகலாம்" },
        { title: "அறுவடைக்குப் பிந்தைய வீணாக்கம்", description: "வாங்குநர் இணைப்பு மற்றும் தேவைத் தகவல் குறைவால் காய்கறிகள் போக்குவரத்தில் அழுகலாம்.", impact: "அறுவடைக்குப் பிந்தைய இழப்புகள் அதிகரிப்பு" },
        { title: "பொருத்தமற்ற பயிர்த் தேர்வு", description: "உள்ளூர் வேளாண் மண்டலம், மண், உயரம் ஆகியவற்றைக் கருதாமல் பயிரிடுவது விளைச்சலைக் குறைக்கலாம்.", impact: "பயிரிடும் நிலத்தில் உற்பத்தி குறைவு" },
        { title: "காலநிலை மற்றும் பருவமழை மாற்றம்", description: "திடீர் வெள்ளமும் வறட்சியும் அறுவடைக் காலத்தில் சிறு விவசாயிகளைப் பாதிக்கலாம்.", impact: "வானிலை சார்ந்த பயிர் சேதம்" },
        { title: "நோய் கண்டறிதலில் தாமதம்", description: "பயிர் நோயைத் தாமதமாகக் கண்டறிவது பரவலுக்கும் பொருத்தமற்ற இரசாயனப் பயன்பாட்டுக்கும் வழிவகுக்கலாம்.", impact: "உள்ளீட்டுச் செலவும் பயிர்ச் சேதமும் அதிகரிப்பு" },
        { title: "சந்தை அணுகலில் தடைகள்", description: "சிறு விவசாயிகளுக்கு வணிக வாங்குநர்களை நேரடியாக அணுகும் வாய்ப்பு குறைவாக இருக்கலாம்.", impact: "இறுதி விற்பனை மதிப்பில் குறைந்த பங்கு" },
      ],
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
      uncertainWarning: "இது ஆரம்பகட்ட பரிசோதனை முடிவு; உறுதிப்படுத்தப்பட்ட நோயறிதல் அல்ல. சிகிச்சைக்கு முன் விவசாயப் பயிற்றுவிப்பாளரை அணுகவும்.",
      matchedKbWarning: "AI படப் பரிசோதனை சரிபார்க்கப்பட்ட அறிவுத் தளப் பதிவுடன் பொருந்தியது. இது ஆலோசனை மட்டுமே; விவசாயப் பயிற்றுவிப்பாளரிடம் உறுதிப்படுத்தவும்.",
      noTreatmentWarning: "சரிபார்க்கப்பட்ட சிகிச்சை முறை பொருந்தவில்லை. அங்கீகரிக்கப்பட்ட வழிகாட்டலுக்கு கமநல சேவை நிலையத்தை அணுகவும்.",
      offlineReferenceNote: "இது இணையமற்ற அறிவுத் தளக் குறிப்பு மட்டுமே. சிகிச்சைக்கு முன் விவசாயப் பயிற்றுவிப்பாளரிடம் அறிகுறிகளை உறுதிப்படுத்தவும்.",
      aiUnavailableNote: "AI படப் பரிசோதனை கிடைக்கவில்லை. இணையமற்ற அறிவுத் தளக் குறிப்புகள் காட்டப்படுகின்றன.",
      noKnowledgeEntry: "இந்தப் பயிருக்கு பொருந்தும் சரிபார்க்கப்பட்ட அறிவுத் தளப் பதிவு கிடைக்கவில்லை.",
      officerContactLine: "சிகிச்சைக்கு முன் உங்கள் கமநல சேவை நிலைய விவசாயப் பயிற்றுவிப்பாளரை அணுகவும்.",
      knowledgeBaseLanguageNote: "சில சரிபார்க்கப்பட்ட அறிவுத் தளப் பதிவுகள் ஆங்கிலத்தில் சேமிக்கப்பட்டுள்ளன; அவை தொழில்முறை முறையில் மொழிபெயர்க்கப்படவில்லை.",
      aiMode: "AI பரிசோதனை",
      offlineMode: "இணையமற்ற அறிவுத் தளம்",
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
      dataSources: ["விவசாயத் திணைக்களம் (DOA)", "இயற்கை வள மேலாண்மை மையம்", "CBSL மற்றும் HARTI விலை அறிவிப்புகள்", "OpenStreetMap மற்றும் Open-Meteo"],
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
      openNavigation: "வழிசெலுத்தல் பட்டியைத் திறக்கவும்",
      closeNavigation: "வழிசெலுத்தல் பட்டியை மூடவும்",
      mobileNavigation: "கைபேசி விரைவு வழிசெலுத்தல்",
      close: "மூடு",
      done: "முடிந்தது",
      previous: "முந்தையது",
      next: "அடுத்து",
      continueAction: "தொடரவும்",
      submit: "சமர்ப்பிக்கவும்",
      create: "உருவாக்கவும்",
      delete: "நீக்கவும்",
      edit: "திருத்தவும்",
      add: "சேர்க்கவும்",
      remove: "அகற்றவும்",
      publish: "வெளியிடவும்",
      upload: "பதிவேற்றவும்",
      replace: "மாற்றவும்",
      search: "தேடவும்",
      filter: "வடிகட்டி",
      refresh: "புதுப்பிக்கவும்",
      markAllRead: "அனைத்தையும் படித்ததாகக் குறிக்கவும்",
      viewAll: "அனைத்தையும் பார்க்கவும்",
      manage: "நிர்வகிக்கவும்",
      dismiss: "நீக்கவும்",
      approve: "ஒப்புதல் அளிக்கவும்",
      reject: "நிராகரிக்கவும்",
      send: "அனுப்பவும்",
      notifications: "அறிவிப்புகள்",
      notificationsUnread: "அறிவிப்புகள் (படிக்காதவை {count})",
      moreNavigationOptions: "மேலும் வழிசெலுத்தல் விருப்பங்கள்",
      confirm: "உறுதிப்படுத்தவும்",
      greeting: "வணக்கம், {name}",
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

const COMMON_LABEL_KEYS: Record<string, keyof Translations["common"]> = {
  Close: "close",
  Done: "done",
  Previous: "previous",
  Next: "next",
  Continue: "continueAction",
  Submit: "submit",
  "Submit Offer": "submit",
  "Submit Purchase Offer": "submit",
  Create: "create",
  "Create User": "create",
  "Create Invitation": "create",
  Delete: "delete",
  Edit: "edit",
  Add: "add",
  "Add Plot": "add",
  "Add Cultivation": "add",
  Remove: "remove",
  "Remove photo": "remove",
  Publish: "publish",
  "Publish Harvest": "publish",
  "Publish Listing": "publish",
  "Publish Requirement": "publish",
  Upload: "upload",
  "Upload Photo": "upload",
  Replace: "replace",
  Search: "search",
  Filter: "filter",
  Refresh: "refresh",
  "Re-check Health": "refresh",
  "Mark all read": "markAllRead",
  "View All": "viewAll",
  "Manage": "manage",
  Dismiss: "dismiss",
  Approve: "approve",
  Reject: "reject",
  Send: "send",
  "Send Supply Offer": "send",
  "Call Buyer": "send",
  Cancel: "cancel",
  Save: "save",
  "Save Changes": "save",
  "Save Profile": "save",
  "Save Cultivation": "save",
  "Save Farm": "save",
  "Retry": "retry",
  "Export CSV": "exportCsv",
  Loading: "loading",
  Confirm: "confirm",
};

const DOMAIN_LABELS: Record<string, (translations: Translations) => string> = {
  "Select District": (t) => t.cropRec.selectDistrict,
  "Select district...": (t) => t.cropRec.selectDistrict,
  "Select Season": (t) => t.cropRec.selectSeason,
  "Cultivation Season": (t) => t.cropRec.selectSeason,
  "Land Size (Acres)": (t) => t.cropRec.landSize,
  "Soil Profile": (t) => t.cropRec.soilType,
  "Soil Type": (t) => t.cropRec.soilType,
  "Water Availability": (t) => t.cropRec.waterSource,
  "Water Source": (t) => t.cropRec.waterSource,
  "Analyze Suitability": (t) => t.cropRec.evaluateBtn,
  "Suitability Score": (t) => t.cropRec.suitabilityScore,
  "Estimated Harvest": (t) => t.cropRec.expectedHarvest,
  "Expected Farm-Gate Price": (t) => t.cropRec.expectedPrice,
  "Agricultural Market Price Intelligence": (t) => t.markets.title,
  "Transport Cost Estimator": (t) => t.markets.transportCalculator,
  "Farm Origin District": (t) => t.markets.originDistrict,
  "Destination Economic Centre": (t) => t.markets.destinationMarket,
  "Calculate Logistics Cost": (t) => t.markets.calculateBtn,
  "Upload or Capture Leaf Photograph": (t) => t.disease.uploadPhoto,
  "Run AI Disease Diagnosis": (t) => t.disease.analyzeBtn,
  "Symptoms Observed": (t) => t.disease.symptoms[0],
  "Prevention Methods": (t) => t.disease.prevention,
  "Agrarian Instructor Advisory": (t) => t.disease.officerAdvice,
  "Crop Recommendations": (t) => t.portalNav["/farmer/crop-recommendations"],
  "Disease Detection": (t) => t.portalNav["/farmer/disease-detection"],
  "Market Prices": (t) => t.portalNav["/farmer/market-prices"],
  "Notifications": (t) => t.common.notifications,
};

export function translateCommonLabel(language: Language, source: string): string {
  const domainLabel = DOMAIN_LABELS[source];
  if (domainLabel) return domainLabel(TRANSLATIONS[language]);
  const key = COMMON_LABEL_KEYS[source];
  return key ? TRANSLATIONS[language].common[key] : source;
}
