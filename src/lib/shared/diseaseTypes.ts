export interface DiseaseKnowledgeDTO {
  id: string;
  cropId: string;
  cropName: string;
  cropNameTamil?: string;
  diseaseName: string;
  symptomsSinhala?: string[];
  symptomsTamil?: string[];
  sinhalaName: string;
  tamilName: string | null;
  pathogenType: string;
  symptoms: string[];
  preventionMethods: string[];
  verifiedTreatments: string[];
  urgencyLevel: string | null;
  officerContactAdvice: string;
  source: string | null;
  sourceUrl: string | null;
  retrievedAt: string | null;
  asOfDate: string | null;
  verified: boolean;
  preventionMethodsSinhala?: string[];
  preventionMethodsTamil?: string[];
  verifiedTreatmentsSinhala?: string[];
  verifiedTreatmentsTamil?: string[];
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
  screeningScore: number;
  screeningScoreType: "provisional_operational_score";
  modelVersion: string;
  /** @deprecated Use screeningScore. Kept for existing API consumers. */
  confidenceScore?: number;
  /** @deprecated Use screeningScoreType. Kept for existing API consumers. */
  confidenceType?: "uncalibrated_model_score";
  modelName: string;
  predictedClass: string;
  healthStatus: "healthy" | "diseased" | "uncertain";
  knowledgeMatchStatus: "available" | "unavailable";
  modelWarning?: string | null;
  topPredictions: Array<{
    className: string;
    cropName: string | null;
    diseaseName: string;
    screeningScore: number;
    /** @deprecated Use screeningScore. Kept for existing API consumers. */
    confidence?: number;
  }>;
  uncertain: boolean;
  mode: "ai-model";
  isAIPowered: boolean;
  provider: "gemini" | "groq";
  aiFailed?: boolean;
  aiErrorMessage?: string;
  aiExplanationUsed: boolean;
  aiExplanationFailed: boolean;
  symptoms: string[];
  symptomsSinhala?: string[];
  symptomsTamil?: string[];
  localizedDiseaseName: string;
  localizedCropName: string;
  localizedSymptoms: string[];
  localizedAiNotes: string;
  localizedOfficerContactAdvice: string;
  localizedTreatmentSteps: string[];
  localizedPreventionSteps: string[];
  localizedGuidanceVerified: boolean;
  localizedGuidanceSourceUrl?: string;
  aiNotes: string;
  preventionMethods: string[];
  verifiedTreatments: string[];
  sinhalaTreatmentSteps: string[];
  sinhalaPreventionSteps: string[];
  sinhalaGuidanceVerified: boolean;
  sinhalaGuidanceSourceUrl?: string;
  uncertaintyWarning: string;
  officerContactAdvice: string;
  kbSource: string;
  analysisDate: string;
  kbAsOfDate?: string;
}
