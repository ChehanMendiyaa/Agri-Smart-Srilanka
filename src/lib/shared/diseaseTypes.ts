export interface DiseaseKnowledgeDTO {
  id: string;
  cropId: string;
  cropName: string;
  diseaseName: string;
  symptomsSinhala?: string[];
  symptomsTamil?: string[];
  sinhalaName: string;
  tamilName: string;
  pathogenType: string;
  symptoms: string[];
  preventionMethods: string[];
  verifiedTreatments: string[];
  urgencyLevel: string;
  officerContactAdvice: string;
  source: string;
}

export interface DiseaseDiagnosisResponse {
  reportId?: string;
  farmerConfirmed?: boolean;
  cropId: string;
  cropName: string;
  knowledgeEntryId?: string;
  districtId: string;
  diseaseName: string;
  sinhalaName: string;
  tamilName: string;
  pathogenType: string;
  confidenceScore: number;
  uncertain: boolean;
  mode: "ai" | "offline-kb";
  isAIPowered: boolean;
  aiFailed?: boolean;
  aiErrorMessage?: string;
  symptoms: string[];
  symptomsSinhala?: string[];
  symptomsTamil?: string[];
  aiNotes: string;
  preventionMethods: string[];
  verifiedTreatments: string[];
  uncertaintyWarning: string;
  officerContactAdvice: string;
  kbSource: string;
  analysisDate: string;
}
