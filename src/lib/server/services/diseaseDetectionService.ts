import "server-only";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { z } from "zod";
import { intelligenceRepo } from "@/lib/server/repositories";
import type { IDiseaseKnowledgeDoc } from "@/lib/server/models";
import type { DiseaseDiagnosisResponse } from "@/lib/shared/diseaseTypes";
import type { Language } from "@/lib/i18n/translations";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const classificationSchema = z.object({
  cropName: z.string().trim().min(1).max(120),
  diseaseName: z.string().trim().min(1).max(160),
  sinhalaDiseaseName: z.string().trim().min(1).max(160),
  pathogenType: z.enum(["Fungal", "Bacterial", "Viral", "Pest", "Nutrient", "Environmental", "Healthy", "Unknown"]),
  screeningScore: z.number().min(0).max(100),
  topPredictions: z.array(z.object({
    cropName: z.string().trim().min(1).max(120).nullable(),
    diseaseName: z.string().trim().min(1).max(160),
    screeningScore: z.number().min(0).max(100),
  })).min(1).max(5),
  symptoms: z.array(z.string().trim().min(1).max(300)).max(8),
  aiNotes: z.string().trim().min(1).max(1200),
});

// PROVISIONAL OPERATIONAL THRESHOLD - NOT VALIDATED
// TODO: Calibrate from expert-verified outcomes (n >= 200) via ROC analysis
export const PROVISIONAL_UNCERTAIN_THRESHOLD = 65;

const chatSchema = z.object({ answer: z.string().trim().min(1).max(1600) });
type Classifier = "gemini" | "groq";

export class DiseaseProvidersUnavailableError extends Error {
  constructor() {
    super("Disease image recognition providers are unavailable.");
    this.name = "DiseaseProvidersUnavailableError";
  }
}

export function resolveGeminiModelName(): string {
  const configured = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
  if (configured.toLowerCase().startsWith("gemini-1.5")) throw new Error("Unsupported deprecated Gemini 1.5 model configured in GEMINI_MODEL.");
  return configured;
}

export function resolveGeminiFallbackModelName(): string {
  const configured = process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-3.6-flash";
  if (configured.toLowerCase().startsWith("gemini-1.5")) throw new Error("Unsupported deprecated Gemini 1.5 model configured in GEMINI_FALLBACK_MODEL.");
  return configured;
}

export function resolveGroqModelName(): string {
  return process.env.GROQ_MODEL?.trim() || "qwen/qwen3.8-27b";
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

type VerifiedDiseaseKnowledgeDoc = IDiseaseKnowledgeDoc & {
  source: string;
  sourceUrl: string;
  retrievedAt: Date;
  asOfDate: Date;
  verified: true;
};

function hasVerifiedProvenance(entry: IDiseaseKnowledgeDoc): entry is VerifiedDiseaseKnowledgeDoc {
  return entry.verified === true && Boolean(
    entry.source?.trim() && entry.sourceUrl?.trim() && entry.retrievedAt && entry.asOfDate
  );
}

const VERIFIED_CLASS_ALIASES: Record<string, string> = {
  sheath_blight: "rice-sheath-blight",
  rice_sheath_blight: "rice-sheath-blight",
  leafblast_rice: "paddy-blast",
  rice_blast: "paddy-blast",
  leaf_blast: "paddy-blast",
  rice_leaf_blast: "paddy-blast",
  tomato_early_blight: "tomato-early-blight",
  early_blight_tomato: "tomato-early-blight",
  potato_late_blight: "potato-late-blight",
  late_blight_potato: "potato-late-blight",
};

function matchVerifiedKnowledge(entries: VerifiedDiseaseKnowledgeDoc[], prediction: { className: string; cropName: string | null; diseaseName: string }): VerifiedDiseaseKnowledgeDoc | undefined {
  const normalizedClass = normalize(prediction.className).replace(/ /g, "_");
  const normalizedCrop = normalize(prediction.cropName || "").replace(/ /g, "_");
  const normalizedDisease = normalize(prediction.diseaseName).replace(/ /g, "_");
  const aliasId = VERIFIED_CLASS_ALIASES[normalizedClass]
    || VERIFIED_CLASS_ALIASES[`${normalizedCrop}_${normalizedDisease}`];
  if (aliasId) {
    const aliased = entries.find((entry) => entry.id === aliasId && hasVerifiedProvenance(entry));
    if (aliased) return aliased;
  }
  if (!prediction.cropName || prediction.diseaseName === "Unknown" || prediction.diseaseName === "Healthy") return undefined;
  const crop = normalize(prediction.cropName);
  const disease = normalize(prediction.diseaseName);
  return entries.find((entry) => {
    if (!hasVerifiedProvenance(entry)) return false;
    const entryCrop = normalize(entry.cropName);
    const entryDisease = normalize(entry.diseaseName.split("(")[0]);
    const cropMatches = entryCrop === crop || entryCrop.split(" ").includes(crop) || crop.split(" ").includes(entryCrop);
    return cropMatches && entryDisease === disease;
  });
}

function classificationPrompt() {
  return `Inspect the provided crop image and return a cautious preliminary visual screening. Keep cropName, diseaseName, pathogenType, and topPredictions disease labels in English so the app can match verified agricultural records. Use the requested interface language for sinhalaDiseaseName, symptoms, and aiNotes; the field name sinhalaDiseaseName is legacy and may contain the requested language. Requested interface language: {{LANGUAGE}}. Identify the crop and the most likely visible disease or say Unknown / Healthy when appropriate. Do not claim certainty. screeningScore is a rough operational score from 0 to 100, not a probability or accuracy estimate. Give up to five plausible visual classifications with screeningScore values from 0 to 100; these are hypotheses, not verified facts. Summarize only visible symptoms. aiNotes should say exactly: Preliminary screening — not a diagnosis. Requires expert verification. Do not provide treatments, chemical names, doses, or agronomic instructions; those come from the verified knowledge base, not image recognition. Return exactly these JSON properties with the exact spelling and types: cropName (string), diseaseName (string), sinhalaDiseaseName (localized disease label), pathogenType (one of Fungal, Bacterial, Viral, Pest, Nutrient, Environmental, Healthy, Unknown), screeningScore (number 0-100), topPredictions (array of objects each with cropName string, diseaseName string, screeningScore number 0-100), symptoms (localized strings), aiNotes (localized string). Use "Unknown" when the crop or disease cannot be identified. Do not rename or omit any property.`;
}

function languageName(language: Language): string {
  return language === "si" ? "Sinhala" : language === "ta" ? "Tamil" : "English";
}

function structuredSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      cropName: { type: Type.STRING }, diseaseName: { type: Type.STRING },
      sinhalaDiseaseName: { type: Type.STRING },
      pathogenType: { type: Type.STRING, enum: ["Fungal", "Bacterial", "Viral", "Pest", "Nutrient", "Environmental", "Healthy", "Unknown"] },
      screeningScore: { type: Type.NUMBER },
      topPredictions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { cropName: { type: Type.STRING, nullable: true }, diseaseName: { type: Type.STRING }, screeningScore: { type: Type.NUMBER } }, required: ["cropName", "diseaseName", "screeningScore"] } },
      symptoms: { type: Type.ARRAY, items: { type: Type.STRING } }, aiNotes: { type: Type.STRING },
    },
    required: ["cropName", "diseaseName", "sinhalaDiseaseName", "pathogenType", "screeningScore", "topPredictions", "symptoms", "aiNotes"],
  };
}

function groqClassificationSchema() {
  return {
    type: "object",
    properties: {
      cropName: { type: "string" },
      diseaseName: { type: "string" },
      sinhalaDiseaseName: { type: "string" },
      pathogenType: { type: "string", enum: ["Fungal", "Bacterial", "Viral", "Pest", "Nutrient", "Environmental", "Healthy", "Unknown"] },
      screeningScore: { type: "number" },
      topPredictions: { type: "array", items: { type: "object", properties: { cropName: { type: "string" }, diseaseName: { type: "string" }, screeningScore: { type: "number" } }, required: ["cropName", "diseaseName", "screeningScore"], additionalProperties: false } },
      symptoms: { type: "array", items: { type: "string" } },
      aiNotes: { type: "string" },
    },
    required: ["cropName", "diseaseName", "sinhalaDiseaseName", "pathogenType", "screeningScore", "topPredictions", "symptoms", "aiNotes"],
    additionalProperties: false,
  };
}

function parseClassification(text: string | undefined) {
  const parsed = classificationSchema.safeParse(JSON.parse(text || "{}"));
  if (!parsed.success) throw new Error("Provider returned an invalid screening result.");
  return parsed.data;
}

function getHttpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) return undefined;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
}

async function classifyWithGemini(image: { mimeType: string; data: string }, language: Language) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("Gemini is not configured.");
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 12_000, retryOptions: { attempts: 1, initialDelay: 0.5, maxDelay: 2, expBase: 2, jitter: 1, httpStatusCodes: [408, 429, 500, 502, 503, 504] } } });
  const config = { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, responseMimeType: "application/json", responseSchema: structuredSchema() };
  const response = await ai.models.generateContent({ model: resolveGeminiModelName(), contents: [{ role: "user", parts: [{ text: classificationPrompt().replace("{{LANGUAGE}}", languageName(language)) }, { inlineData: image }] }], config });
  return parseClassification(response.text);
}

async function groqChat(prompt: string, schemaName: string, responseSchema: Record<string, unknown>, imageDataUrl?: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("Groq is not configured.");
  const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
  if (imageDataUrl) content.push({ type: "image_url", image_url: { url: imageDataUrl } });
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(25_000),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: resolveGroqModelName(), temperature: 0,
      response_format: { type: "json_schema", json_schema: { name: schemaName, strict: true, schema: responseSchema } },
      messages: [{ role: "user", content }],
    }),
  });
  if (!response.ok) throw Object.assign(new Error("Groq request failed."), { status: response.status });
  const body = await response.json() as { choices?: Array<{ message?: { content?: unknown } }> };
  const text = body.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("Groq returned an invalid response.");
  return text;
}

const localizedAgentSchema = {
  type: "object",
  properties: {
    diseaseName: { type: "string" }, cropName: { type: "string" }, symptoms: { type: "array", items: { type: "string" } },
    explanation: { type: "string" }, treatmentSteps: { type: "array", items: { type: "string" } },
    preventionSteps: { type: "array", items: { type: "string" } },
    officerAdvice: { type: "string" },
  },
  required: ["diseaseName", "cropName", "symptoms", "explanation", "treatmentSteps", "preventionSteps", "officerAdvice"],
  additionalProperties: false,
};
type LocalizedAgentResult = { diseaseName: string; cropName: string; symptoms: string[]; explanation: string; treatmentSteps: string[]; preventionSteps: string[]; officerAdvice: string };

/** Bounded agent loop: model requests a constrained local retrieval tool, app executes it, then model answers from retrieved facts. */
async function runDiseaseAgent(args: {
  language: Language;
  prediction: z.infer<typeof classificationSchema>;
  entries: VerifiedDiseaseKnowledgeDoc[];
}): Promise<{ match?: VerifiedDiseaseKnowledgeDoc; localized?: LocalizedAgentResult }> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return {};
  const tools = [{
    type: "function",
    function: {
      name: "retrieve_verified_disease_knowledge",
      description: "Find a verified Sri Lanka DOA disease record matching the screened crop and disease. This tool may be called once and returns only that exact record, or null when no record matches.",
      parameters: { type: "object", properties: { cropName: { type: "string" }, diseaseName: { type: "string" } }, required: ["cropName", "diseaseName"], additionalProperties: false },
    },
  }];
  const messages: Array<Record<string, unknown>> = [{
    role: "system",
    content: `You are a bounded agricultural disease RAG agent. Before answering, call retrieve_verified_disease_knowledge exactly once using the screened crop and disease. Never invent disease facts or treatment advice. After retrieval, translate the retrieved names, symptoms, treatment steps, prevention steps, officer contact advice, and explanation into ${languageName(args.language)}. For each list, preserve the number/order of source items and all chemical names, quantities, units, and meaning exactly. If no verified record is found, provide no treatment or prevention steps and say no verified matching record is available. The image result is preliminary, not a confirmed diagnosis.`,
  }, {
    role: "user",
    content: JSON.stringify({ screening: { cropName: args.prediction.cropName, diseaseName: args.prediction.diseaseName, screeningScore: args.prediction.screeningScore, visibleSymptoms: args.prediction.symptoms }, task: "Retrieve verified evidence and produce the localized structured disease result." }),
  }];
  let match: VerifiedDiseaseKnowledgeDoc | undefined;
  for (let step = 0; step < 3; step += 1) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(25_000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: resolveGroqModelName(), temperature: 0, messages,
        ...(step === 0 ? { tools, tool_choice: "required" } : { response_format: { type: "json_schema", json_schema: { name: "localized_disease_result", strict: true, schema: localizedAgentSchema } } }),
      }),
    });
    if (!response.ok) {
      throw Object.assign(new Error("Disease agent request failed."), { status: response.status });
    }
    const body = await response.json() as { choices?: Array<{ message?: { content?: unknown; tool_calls?: Array<{ id: string; function?: { name?: string; arguments?: string } }> } }> };
    const message = body.choices?.[0]?.message;
    if (!message) throw new Error("Disease agent returned an empty response.");
    if (message.tool_calls?.length) {
      messages.push({ role: "assistant", content: message.content || null, tool_calls: message.tool_calls });
      for (const call of message.tool_calls) {
        if (call.function?.name !== "retrieve_verified_disease_knowledge") throw new Error("Disease agent requested an unsupported tool.");
        JSON.parse(call.function.arguments || "{}");
        match = matchVerifiedKnowledge(args.entries, { className: normalize(args.prediction.diseaseName).replace(/ /g, "_"), cropName: args.prediction.cropName, diseaseName: args.prediction.diseaseName });
        const evidence = match ? {
          cropName: match.cropName, cropNameTamil: match.cropNameTamil, diseaseName: match.diseaseName, sinhalaName: match.sinhalaName, tamilName: match.tamilName,
          symptoms: match.symptoms, symptomsSinhala: match.symptomsSinhala, symptomsTamil: match.symptomsTamil,
          verifiedTreatments: match.verifiedTreatments, verifiedTreatmentsSinhala: match.verifiedTreatmentsSinhala, verifiedTreatmentsTamil: match.verifiedTreatmentsTamil,
          preventionMethods: match.preventionMethods, preventionMethodsSinhala: match.preventionMethodsSinhala, preventionMethodsTamil: match.preventionMethodsTamil,
          source: match.source, sourceUrl: match.sourceUrl,
        } : null;
        messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(evidence) });
      }
      continue;
    }
    if (typeof message.content !== "string") throw new Error("Disease agent returned no localized result.");
    const parsed = JSON.parse(message.content) as LocalizedAgentResult;
    if (!Array.isArray(parsed.treatmentSteps) || !Array.isArray(parsed.preventionSteps) || typeof parsed.explanation !== "string") throw new Error("Disease agent returned an invalid localized result.");
    return { match, localized: parsed };
  }
  throw new Error("Disease agent exceeded its tool-call limit.");
}

async function localizeVerifiedEntryWithGemini(entry: IDiseaseKnowledgeDoc, language: Language): Promise<LocalizedAgentResult | undefined> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || language === "en") return undefined;
  const prompt = `Translate these verified Sri Lanka Department of Agriculture disease record fields into ${languageName(language)}. Preserve the number and order of every list item and retain chemical names, numbers, units, and meaning exactly. Do not add advice or facts. The explanation must say this is preliminary image screening, not a confirmed diagnosis.\n${JSON.stringify({ cropName: entry.cropName, diseaseName: entry.diseaseName, symptoms: entry.symptoms, treatmentSteps: entry.verifiedTreatments, preventionSteps: entry.preventionMethods, officerAdvice: entry.officerContactAdvice })}`;
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 12_000, retryOptions: { attempts: 1, initialDelay: 0.5, maxDelay: 2, expBase: 2, jitter: 1, httpStatusCodes: [408, 429, 500, 502, 503, 504] } } });
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      diseaseName: { type: Type.STRING }, cropName: { type: Type.STRING }, symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
      explanation: { type: Type.STRING }, treatmentSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
      preventionSteps: { type: Type.ARRAY, items: { type: Type.STRING } }, officerAdvice: { type: Type.STRING },
    },
    required: ["diseaseName", "cropName", "symptoms", "explanation", "treatmentSteps", "preventionSteps", "officerAdvice"],
  };
  const response = await ai.models.generateContent({ model: resolveGeminiModelName(), contents: prompt, config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, responseMimeType: "application/json", responseSchema } });
  const parsed = JSON.parse(response.text || "{}") as LocalizedAgentResult;
  return typeof parsed.diseaseName === "string" && typeof parsed.cropName === "string" && Array.isArray(parsed.symptoms)
    && typeof parsed.explanation === "string" && Array.isArray(parsed.treatmentSteps) && Array.isArray(parsed.preventionSteps)
    && typeof parsed.officerAdvice === "string" ? parsed : undefined;
}

async function classifyImage(image: { mimeType: string; data: string }, imageDataUrl: string, language: Language): Promise<{ result: z.infer<typeof classificationSchema>; provider: Classifier }> {
  if (process.env.GEMINI_API_KEY?.trim()) {
    try { return { result: await classifyWithGemini(image, language), provider: "gemini" }; }
    catch (error) { console.warn("Gemini disease classification failed; trying Groq fallback.", { status: getHttpStatus(error) }); }
  }
  if (process.env.GROQ_API_KEY?.trim()) {
    try { return { result: parseClassification(await groqChat(classificationPrompt().replace("{{LANGUAGE}}", languageName(language)), "disease_image_screening", groqClassificationSchema(), imageDataUrl)), provider: "groq" }; }
    catch (error) { console.warn("Groq disease classification failed.", { status: getHttpStatus(error) }); }
  }
  throw new DiseaseProvidersUnavailableError();
}

export async function answerDiseaseQuestion(params: {
  question: string; entry: IDiseaseKnowledgeDoc; language: Language;
  prediction?: { modelName: string; predictedClass: string; cropName: string; diseaseName: string; screeningScore: number; screeningScoreType: "provisional_operational_score"; healthStatus: "healthy" | "diseased" | "uncertain" };
}): Promise<{ answer: string; evidence: string[]; source: string; aiFailed: boolean; provider?: Classifier }> {
  const entry = params.entry;
  const copy = TRANSLATIONS[params.language].disease;
  if (!hasVerifiedProvenance(entry)) {
    return { answer: copy.chatNoEvidence, evidence: [], source: entry.source || copy.notVerified, aiFailed: true };
  }
  const evidence = [...entry.verifiedTreatments, ...entry.preventionMethods, ...entry.symptoms, ...(entry.causesAndFavoredConditions ? [entry.causesAndFavoredConditions] : []), ...(entry.officerContactAdvice ? [entry.officerContactAdvice] : [])].filter(Boolean).slice(0, 24);
  if (evidence.length === 0) return { answer: copy.chatNoEvidence, evidence: [], source: entry.source, aiFailed: true };
  const prediction = params.prediction || { modelName: "Gemini/Groq vision", predictedClass: "not available", cropName: entry.cropName, diseaseName: entry.diseaseName, screeningScore: 0, screeningScoreType: "provisional_operational_score" as const, healthStatus: "uncertain" as const };
  const prompt = `Answer in ${languageName(params.language)}. This is a preliminary visual screening, not a confirmed diagnosis. Explain only the verified evidence provided; do not add facts, chemical products, doses, or treatment steps. If evidence does not answer the question, say so and advise contacting an Agricultural Instructor.\nStructured screening: ${JSON.stringify(prediction)}\nFarmer question: ${params.question}\nVerified knowledge-base evidence: ${JSON.stringify(evidence)}\nReturn JSON with an answer property.`;
  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim(), httpOptions: { timeout: 12_000, retryOptions: { attempts: 1, initialDelay: 0.5, maxDelay: 2, expBase: 2, jitter: 1, httpStatusCodes: [408, 429, 500, 502, 503, 504] } } });
      const config = { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { answer: { type: Type.STRING } }, required: ["answer"] } };
      let response;
      try { response = await ai.models.generateContent({ model: resolveGeminiModelName(), contents: prompt, config }); }
      catch (error) {
        const fallback = resolveGeminiFallbackModelName();
        if (![408, 429, 500, 502, 503, 504].includes(getHttpStatus(error) || 0) || fallback === resolveGeminiModelName()) throw error;
        response = await ai.models.generateContent({ model: fallback, contents: prompt, config });
      }
      const parsed = chatSchema.safeParse(JSON.parse(response.text || "{}"));
      if (!parsed.success) throw new Error("Invalid Gemini chat response.");
      return { answer: parsed.data.answer, evidence, source: entry.source, aiFailed: false, provider: "gemini" };
    } catch (error) { console.warn("Gemini disease chat failed; trying Groq fallback.", { status: getHttpStatus(error) }); }
  }
  if (process.env.GROQ_API_KEY?.trim()) {
    try {
      const parsed = chatSchema.safeParse(JSON.parse(await groqChat(prompt, "verified_disease_answer", {
        type: "object", properties: { answer: { type: "string" } }, required: ["answer"], additionalProperties: false,
      })));
      if (!parsed.success) throw new Error("Invalid Groq chat response.");
      return { answer: parsed.data.answer, evidence, source: entry.source, aiFailed: false, provider: "groq" };
    } catch (error) { console.warn("Groq disease chat failed.", { status: getHttpStatus(error) }); }
  }
  return { answer: copy.chatUnavailable, evidence, source: entry.source, aiFailed: true };
}

export async function analyzeCropDisease(params: { districtId: string; imageDataUrl: string; language?: Language }): Promise<DiseaseDiagnosisResponse> {
  const match = params.imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error("Unsupported image format. Upload JPEG, PNG, or WebP.");
  const language = params.language || "en";
  const image = { mimeType: match[1], data: match[2] };
  const { result: prediction, provider } = await classifyImage(image, params.imageDataUrl, language);
  const className = normalize(prediction.diseaseName).replace(/ /g, "_");
  const kbEntries = (await intelligenceRepo.listDiseaseKnowledge()).filter(hasVerifiedProvenance);
  let agentResult: Awaited<ReturnType<typeof runDiseaseAgent>> = {};
  if (process.env.GROQ_API_KEY?.trim()) {
    try { agentResult = await runDiseaseAgent({ language, prediction, entries: kbEntries }); }
    catch (error) { console.warn("Disease RAG agent failed; using exact local retrieval fallback.", { status: getHttpStatus(error) }); }
  }
  const matchedKb = agentResult.match || matchVerifiedKnowledge(kbEntries, { className, cropName: prediction.cropName, diseaseName: prediction.diseaseName });
  const uncertain = prediction.diseaseName === "Unknown" || !matchedKb || prediction.screeningScore < PROVISIONAL_UNCERTAIN_THRESHOLD;
  const copy = TRANSLATIONS[language].disease;
  const topPredictions = prediction.topPredictions.map((item) => ({ className: normalize(item.diseaseName).replace(/ /g, "_"), cropName: item.cropName, diseaseName: item.diseaseName, screeningScore: item.screeningScore }));
  let agent = agentResult.localized;
  if (!agent && matchedKb && language !== "en") {
    try { agent = await localizeVerifiedEntryWithGemini(matchedKb, language); }
    catch (error) { console.warn("Gemini could not localize the verified disease record.", { status: getHttpStatus(error) }); }
  }
  const agentSymptoms = agent && matchedKb && agent.symptoms.length === matchedKb.symptoms.length ? agent.symptoms : undefined;
  const agentTreatments = agent && matchedKb && agent.treatmentSteps.length === matchedKb.verifiedTreatments.length ? agent.treatmentSteps : undefined;
  const agentPrevention = agent && matchedKb && agent.preventionSteps.length === matchedKb.preventionMethods.length ? agent.preventionSteps : undefined;
  const localizedDiseaseName = language === "en" ? matchedKb?.diseaseName || prediction.diseaseName
    : language === "si" ? matchedKb?.sinhalaName || agent?.diseaseName || prediction.sinhalaDiseaseName
      : matchedKb?.tamilName || agent?.diseaseName || prediction.diseaseName;
  const localizedSymptoms = matchedKb
    ? language === "en" ? matchedKb.symptoms : language === "si" ? (matchedKb.symptomsSinhala?.length ? matchedKb.symptomsSinhala : agentSymptoms || prediction.symptoms) : (matchedKb.symptomsTamil?.length ? matchedKb.symptomsTamil : agentSymptoms || prediction.symptoms)
    : prediction.symptoms;
  const localizedTreatmentSteps = !uncertain && matchedKb
    ? language === "en" ? matchedKb.verifiedTreatments : language === "si" ? (matchedKb.verifiedTreatmentsSinhala?.length ? matchedKb.verifiedTreatmentsSinhala : agentTreatments || []) : (matchedKb.verifiedTreatmentsTamil?.length ? matchedKb.verifiedTreatmentsTamil : agentTreatments || [])
    : [];
  const localizedPreventionSteps = !uncertain && matchedKb
    ? language === "en" ? matchedKb.preventionMethods : language === "si" ? (matchedKb.preventionMethodsSinhala?.length ? matchedKb.preventionMethodsSinhala : agentPrevention || []) : (matchedKb.preventionMethodsTamil?.length ? matchedKb.preventionMethodsTamil : agentPrevention || [])
    : [];
  const localizedGuidanceVerified = localizedTreatmentSteps.length > 0 && Boolean(matchedKb && hasVerifiedProvenance(matchedKb));
  const localizedAiNotes = copy.screeningNotice;

  return {
    cropId: matchedKb?.cropId || "unverified", cropName: matchedKb?.cropName || prediction.cropName, localizedCropName: language === "en" ? matchedKb?.cropName || prediction.cropName : language === "ta" ? matchedKb?.cropNameTamil || agent?.cropName || matchedKb?.cropName || prediction.cropName : agent?.cropName || matchedKb?.cropName || prediction.cropName, localizedDiseaseName, localizedSymptoms, localizedAiNotes, localizedOfficerContactAdvice: language === "en" ? matchedKb?.officerContactAdvice || copy.officerContactLine : agent?.officerAdvice || copy.officerContactLine, localizedTreatmentSteps, localizedPreventionSteps, localizedGuidanceVerified,
    localizedGuidanceSourceUrl: localizedGuidanceVerified ? matchedKb?.sourceUrl : undefined, knowledgeEntryId: matchedKb?.id,
    districtId: params.districtId, diseaseName: matchedKb?.diseaseName || prediction.diseaseName,
    sinhalaName: matchedKb?.sinhalaName || prediction.sinhalaDiseaseName, tamilName: matchedKb?.tamilName || "", pathogenType: matchedKb?.pathogenType || prediction.pathogenType,
    screeningScore: Math.round(prediction.screeningScore), screeningScoreType: "provisional_operational_score",
    modelVersion: provider === "gemini" ? resolveGeminiModelName() : resolveGroqModelName(),
    modelWarning: copy.screeningNotice, modelName: provider === "gemini" ? resolveGeminiModelName() : resolveGroqModelName(),
    provider, predictedClass: className, healthStatus: uncertain ? "uncertain" : prediction.pathogenType === "Healthy" ? "healthy" : "diseased",
    knowledgeMatchStatus: matchedKb ? "available" : "unavailable", topPredictions, uncertain, mode: "ai-model", isAIPowered: true,
    aiExplanationUsed: Boolean(agent), aiExplanationFailed: !agent,
    symptoms: matchedKb?.symptoms || prediction.symptoms, symptomsSinhala: matchedKb?.symptomsSinhala || [], symptomsTamil: matchedKb?.symptomsTamil || [],
    aiNotes: localizedAiNotes,
    preventionMethods: matchedKb?.preventionMethods || [], verifiedTreatments: matchedKb?.verifiedTreatments || [],
    sinhalaTreatmentSteps: matchedKb?.verifiedTreatmentsSinhala || [],
    sinhalaPreventionSteps: matchedKb?.preventionMethodsSinhala || [],
    sinhalaGuidanceVerified: Boolean(matchedKb?.verifiedTreatmentsSinhala?.length && matchedKb && hasVerifiedProvenance(matchedKb)),
    sinhalaGuidanceSourceUrl: matchedKb?.verifiedTreatmentsSinhala?.length ? matchedKb?.sourceUrl : undefined,
    uncertaintyWarning: copy.screeningNotice,
    officerContactAdvice: matchedKb?.officerContactAdvice || copy.officerContactLine,
    kbSource: matchedKb?.source || copy.notVerified,
    kbAsOfDate: matchedKb?.asOfDate?.toISOString(),
    analysisDate: new Date().toISOString(),
  };
}
