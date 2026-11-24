export interface DemoFarm {
  id: string;
  name: string;
  farmerName: string;
  farmerPhone: string;
  districtId: string;
  districtName: string;
  dsDivision: string;
  gnDivision: string;
  agroZone: string;
  elevationMeters: number;
  coordinates: { lat: number; lng: number };
  landSizeAcres: number;
  soilType: string;
  soilPh: number;
  waterSource: "Rainfed" | "Irrigated (Major Tank)" | "Irrigated (Minor Tank / Well)" | "Drip / Sprinkler" | "Tube Well";
  landType: "Lowland (Paddy Field)" | "Upland / Highlands" | "Homegarden";
  activeCrops: {
    cropId: string;
    cropName: string;
    acres: number;
    plantedDate: string;
    expectedHarvestDate: string;
    expectedYieldKg: number;
    status: "Vegetative" | "Flowering" | "Maturity" | "Harvesting";
  }[];
  healthStatus: "Excellent" | "Good" | "Requires Attention";
  photo: string;
}

export const DEMO_FARMS: DemoFarm[] = [
  {
    id: "farm-ne-01",
    name: "Pidurutalagala Highland Organic Agro",
    farmerName: "K. B. Gamini Jayasinghe",
    farmerPhone: "+94 77 123 4567",
    districtId: "nuwara-eliya",
    districtName: "Nuwara Eliya",
    dsDivision: "Nuwara Eliya",
    gnDivision: "Kandapola Central",
    agroZone: "WU1",
    elevationMeters: 1890,
    coordinates: { lat: 6.9785, lng: 80.822 },
    landSizeAcres: 3.5,
    soilType: "Red Yellow Podzolic (RYP)",
    soilPh: 6.1,
    waterSource: "Drip / Sprinkler",
    landType: "Upland / Highlands",
    activeCrops: [
      {
        cropId: "carrot-nuwaraeliya",
        cropName: "Carrot (New Kuroda)",
        acres: 1.5,
        plantedDate: "2026-09-15",
        expectedHarvestDate: "2026-12-20",
        expectedYieldKg: 12500,
        status: "Maturity",
      },
      {
        cropId: "potato",
        cropName: "Potato (Granola)",
        acres: 1.0,
        plantedDate: "2026-10-01",
        expectedHarvestDate: "2027-01-05",
        expectedYieldKg: 9000,
        status: "Flowering",
      },
      {
        cropId: "beans",
        cropName: "Pole Beans",
        acres: 1.0,
        plantedDate: "2026-10-15",
        expectedHarvestDate: "2026-12-28",
        expectedYieldKg: 4200,
        status: "Flowering",
      },
    ],
    healthStatus: "Good",
    photo: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "farm-an-02",
    name: "Thisawewa Green Paddy & Field Crop Estate",
    farmerName: "M. Bandara Senanayake",
    farmerPhone: "+94 71 890 1234",
    districtId: "anuradhapura",
    districtName: "Anuradhapura",
    dsDivision: "Nuwaragam Palatha Central",
    gnDivision: "Pandulagama",
    agroZone: "DL1",
    elevationMeters: 84,
    coordinates: { lat: 8.3245, lng: 80.3876 },
    landSizeAcres: 6.0,
    soilType: "Low Humic Gley (LHG)",
    soilPh: 6.6,
    waterSource: "Irrigated (Major Tank)",
    landType: "Lowland (Paddy Field)",
    activeCrops: [
      {
        cropId: "paddy-bg352",
        cropName: "Paddy (Bg 352 / Rice)",
        acres: 4.5,
        plantedDate: "2026-10-10",
        expectedHarvestDate: "2027-01-25",
        expectedYieldKg: 13000,
        status: "Vegetative",
      },
      {
        cropId: "chilli",
        cropName: "Green Chilli (MICH 3)",
        acres: 1.5,
        plantedDate: "2026-10-20",
        expectedHarvestDate: "2027-02-15",
        expectedYieldKg: 5200,
        status: "Vegetative",
      },
    ],
    healthStatus: "Excellent",
    photo: "https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "farm-pl-03",
    name: "Parakrama Samudra Agribusiness Hub",
    farmerName: "D. M. Sarath Kumara",
    farmerPhone: "+94 76 543 2109",
    districtId: "polonnaruwa",
    districtName: "Polonnaruwa",
    dsDivision: "Hingurakgoda",
    gnDivision: "Unagalawehera",
    agroZone: "DL1",
    elevationMeters: 58,
    coordinates: { lat: 8.0125, lng: 80.985 },
    landSizeAcres: 5.0,
    soilType: "Reddish Brown Earths (RBE)",
    soilPh: 6.8,
    waterSource: "Irrigated (Major Tank)",
    landType: "Lowland (Paddy Field)",
    activeCrops: [
      {
        cropId: "paddy-bg352",
        cropName: "Paddy (Bg 352)",
        acres: 4.0,
        plantedDate: "2026-10-05",
        expectedHarvestDate: "2027-01-20",
        expectedYieldKg: 11500,
        status: "Vegetative",
      },
      {
        cropId: "maize",
        cropName: "Maize (Hybrid Corn)",
        acres: 1.0,
        plantedDate: "2026-10-15",
        expectedHarvestDate: "2027-02-05",
        expectedYieldKg: 2500,
        status: "Vegetative",
      },
    ],
    healthStatus: "Excellent",
    photo: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "farm-bd-04",
    name: "Welimada Terrace Vegetable Farm",
    farmerName: "W. A. Chandrasena",
    farmerPhone: "+94 70 334 5566",
    districtId: "badulla",
    districtName: "Badulla",
    dsDivision: "Welimada",
    gnDivision: "Gurutalawa",
    agroZone: "IU2",
    elevationMeters: 1040,
    coordinates: { lat: 6.902, lng: 80.912 },
    landSizeAcres: 2.5,
    soilType: "Reddish Brown Latosolic",
    soilPh: 6.3,
    waterSource: "Drip / Sprinkler",
    landType: "Upland / Highlands",
    activeCrops: [
      {
        cropId: "tomato",
        cropName: "Tomato (Thilina)",
        acres: 1.2,
        plantedDate: "2026-09-28",
        expectedHarvestDate: "2026-12-18",
        expectedYieldKg: 9500,
        status: "Maturity",
      },
      {
        cropId: "beans",
        cropName: "Pole Beans",
        acres: 1.3,
        plantedDate: "2026-10-12",
        expectedHarvestDate: "2026-12-25",
        expectedYieldKg: 5400,
        status: "Flowering",
      },
    ],
    healthStatus: "Requires Attention",
    photo: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "farm-hb-05",
    name: "Walawe Basin Solar Agro Plantation",
    farmerName: "H. L. Priyantha Silva",
    farmerPhone: "+94 78 445 6677",
    districtId: "hambantota",
    districtName: "Hambantota",
    dsDivision: "Ambalantota",
    gnDivision: "Koggalla",
    agroZone: "DL5",
    elevationMeters: 22,
    coordinates: { lat: 6.132, lng: 81.025 },
    landSizeAcres: 4.0,
    soilType: "Reddish Brown Earths (RBE)",
    soilPh: 7.1,
    waterSource: "Tube Well",
    landType: "Upland / Highlands",
    activeCrops: [
      {
        cropId: "chilli",
        cropName: "Green Chilli (MI-2)",
        acres: 2.0,
        plantedDate: "2026-10-01",
        expectedHarvestDate: "2027-01-30",
        expectedYieldKg: 7200,
        status: "Flowering",
      },
      {
        cropId: "green-gram",
        cropName: "Green Gram (MI-5)",
        acres: 2.0,
        plantedDate: "2026-10-25",
        expectedHarvestDate: "2026-12-30",
        expectedYieldKg: 1500,
        status: "Vegetative",
      },
    ],
    healthStatus: "Good",
    photo: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "farm-jf-06",
    name: "Valikamam Red Soil Farm & Vineyard",
    farmerName: "S. Tharmalingam",
    farmerPhone: "+94 77 998 7766",
    districtId: "jaffna",
    districtName: "Jaffna",
    dsDivision: "Valikamam South",
    gnDivision: "Chunnakam Town",
    agroZone: "DL4",
    elevationMeters: 9,
    coordinates: { lat: 9.743, lng: 80.034 },
    landSizeAcres: 3.0,
    soilType: "Calcic Red-Yellow Latosols",
    soilPh: 7.2,
    waterSource: "Irrigated (Minor Tank / Well)",
    landType: "Upland / Highlands",
    activeCrops: [
      {
        cropId: "red-onion",
        cropName: "Red Onion (Jaffna Local)",
        acres: 2.0,
        plantedDate: "2026-10-18",
        expectedHarvestDate: "2026-12-28",
        expectedYieldKg: 11000,
        status: "Vegetative",
      },
      {
        cropId: "chilli",
        cropName: "Green Chilli",
        acres: 1.0,
        plantedDate: "2026-10-10",
        expectedHarvestDate: "2027-01-15",
        expectedYieldKg: 3600,
        status: "Flowering",
      },
    ],
    healthStatus: "Excellent",
    photo: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80",
  },
];

export interface HarvestListing {
  id: string;
  farmId: string;
  farmName: string;
  farmerName: string;
  farmerPhone: string;
  district: string;
  cropId: string;
  cropName: string;
  quantityKg: number;
  expectedDate: string;
  askingPricePerKgLKR: number;
  qualityGrade: "Grade A (Export / Supermarket)" | "Grade B (Standard Market)" | "Grade C (Processing)";
  status: "Available" | "Under Negotiation" | "Sold Out";
  photo: string;
}

export const DEMO_HARVEST_LISTINGS: HarvestListing[] = [
  {
    id: "hl-1",
    farmId: "farm-ne-01",
    farmName: "Pidurutalagala Highland Organic Agro",
    farmerName: "K. B. Gamini Jayasinghe",
    farmerPhone: "+94 77 123 4567",
    district: "Nuwara Eliya",
    cropId: "carrot-nuwaraeliya",
    cropName: "Carrot (New Kuroda)",
    quantityKg: 8500,
    expectedDate: "2026-12-15",
    askingPricePerKgLKR: 145,
    qualityGrade: "Grade A (Export / Supermarket)",
    status: "Available",
    photo: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "hl-2",
    farmId: "farm-bd-04",
    farmName: "Welimada Terrace Vegetable Farm",
    farmerName: "W. A. Chandrasena",
    farmerPhone: "+94 70 334 5566",
    district: "Badulla",
    cropId: "beans",
    cropName: "Pole Beans",
    quantityKg: 3200,
    expectedDate: "2026-12-18",
    askingPricePerKgLKR: 370,
    qualityGrade: "Grade A (Export / Supermarket)",
    status: "Available",
    photo: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "hl-3",
    farmId: "farm-an-02",
    farmName: "Thisawewa Green Paddy Estate",
    farmerName: "M. Bandara Senanayake",
    farmerPhone: "+94 71 890 1234",
    district: "Anuradhapura",
    cropId: "paddy-bg352",
    cropName: "Paddy (Bg 352 / Rice)",
    quantityKg: 12000,
    expectedDate: "2027-01-20",
    askingPricePerKgLKR: 115,
    qualityGrade: "Grade A (Export / Supermarket)",
    status: "Available",
    photo: "https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "hl-4",
    farmId: "farm-jf-06",
    farmName: "Valikamam Red Soil Farm",
    farmerName: "S. Tharmalingam",
    farmerPhone: "+94 77 998 7766",
    district: "Jaffna",
    cropId: "red-onion",
    cropName: "Red Onion (Jaffna Local)",
    quantityKg: 9000,
    expectedDate: "2026-12-26",
    askingPricePerKgLKR: 380,
    qualityGrade: "Grade A (Export / Supermarket)",
    status: "Under Negotiation",
    photo: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80",
  },
];

export interface BuyerRequirement {
  id: string;
  buyerName: string;
  companyName: string;
  buyerPhone: string;
  cropId: string;
  cropName: string;
  targetQuantityKg: number;
  deliveryDeadline: string;
  preferredDistricts: string[];
  maxBudgetPriceLKR: number;
  qualityRequirement: string;
  status: "Active Seeking" | "Partially Fulfilled" | "Closed";
}

export const DEMO_BUYER_REQUIREMENTS: BuyerRequirement[] = [
  {
    id: "br-1",
    buyerName: "Rohan Dissanayake",
    companyName: "Cargills Quality Agrifoods Ltd",
    buyerPhone: "+94 11 245 8890",
    cropId: "carrot-nuwaraeliya",
    cropName: "Carrot (New Kuroda)",
    targetQuantityKg: 15000,
    deliveryDeadline: "2026-12-22",
    preferredDistricts: ["Nuwara Eliya", "Badulla"],
    maxBudgetPriceLKR: 155,
    qualityRequirement: "Washed, graded Grade A, size 15-20cm, free of cracking or fork deformities",
    status: "Active Seeking",
  },
  {
    id: "br-2",
    buyerName: "Niroshan Perera",
    companyName: "Keells Super Procurement Network",
    buyerPhone: "+94 11 230 3500",
    cropId: "beans",
    cropName: "Pole Beans",
    targetQuantityKg: 6000,
    deliveryDeadline: "2026-12-20",
    preferredDistricts: ["Badulla", "Nuwara Eliya", "Kandy"],
    maxBudgetPriceLKR: 390,
    qualityRequirement: "Fresh tender pods without pod-borer spots, pre-cooled",
    status: "Active Seeking",
  },
  {
    id: "br-3",
    buyerName: "Mohamed Rauf",
    companyName: "Lanka Grain Processing & Exporters",
    buyerPhone: "+94 77 345 6789",
    cropId: "paddy-bg352",
    cropName: "Paddy (Bg 352 / Rice)",
    targetQuantityKg: 50000,
    deliveryDeadline: "2027-01-30",
    preferredDistricts: ["Anuradhapura", "Polonnaruwa", "Ampara"],
    maxBudgetPriceLKR: 120,
    qualityRequirement: "Moisture content < 14%, clean grain without chaff",
    status: "Active Seeking",
  },
];

export interface DemoUser {
  id: string;
  email: string;
  name: string;
  role: "farmer" | "government" | "buyer" | "admin";
  title: string;
  phone: string;
  district?: string;
  organization?: string;
}

export const DEMO_USERS: Record<string, DemoUser> = {
  farmer: {
    id: "usr-farmer",
    email: "farmer@agrismart.lk",
    name: "Gamini Jayasinghe",
    role: "farmer",
    title: "Registered Commercial Farmer",
    phone: "+94 77 123 4567",
    district: "Nuwara Eliya",
  },
  government: {
    id: "usr-officer",
    email: "officer@agrismart.lk",
    name: "Dr. Anura Wijeratne",
    role: "government",
    title: "Senior Agrarian Development Officer (DOA)",
    phone: "+94 11 286 5432",
    organization: "Department of Agriculture Sri Lanka - Peradeniya",
  },
  buyer: {
    id: "usr-buyer",
    email: "buyer@agrismart.lk",
    name: "Rohan Dissanayake",
    role: "buyer",
    title: "Chief Procurement Officer",
    phone: "+94 11 245 8890",
    organization: "Cargills Quality Agrifoods PLC",
  },
  admin: {
    id: "usr-admin",
    email: "admin@agrismart.lk",
    name: "Priyantha Jayawardena",
    role: "admin",
    title: "National Agricultural Intelligence Director",
    phone: "+94 11 200 1100",
    organization: "Ministry of Agriculture & Plantation Industries",
  },
};
