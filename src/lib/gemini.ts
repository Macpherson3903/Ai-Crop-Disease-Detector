import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export interface AnalysisResult {
  diseaseName: string;
  confidence: number;
  symptoms: string[];
  treatmentSteps: string[];
  preventiveMeasures: string[];
  explanation: string;
  error?: string;
}

export async function analyzePlantImage(base64Image: string): Promise<AnalysisResult> {
  if (!apiKey) {
    throw new Error("Gemini API key is missing. Please configure it in the Secrets panel.");
  }

  // Remove the data URL prefix if present
  const base64Data = base64Image.split(",")[1] || base64Image;

  const prompt = `Analyze the provided image of a plant leaf. Identify if the plant is healthy or diseased. If diseased, provide the specific name. Return the analysis strictly in JSON format. If the image is not of a plant, return an error message in the JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diseaseName: { type: Type.STRING, description: "Name of the disease or 'Healthy'" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
            symptoms: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of observed symptoms" },
            treatmentSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Recommended treatment steps" },
            preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Steps to prevent future occurrences" },
            explanation: { type: Type.STRING, description: "Short summary of the diagnosis" },
            error: { type: Type.STRING, description: "Error message if the image is not a plant" },
          },
          required: ["diseaseName", "confidence", "symptoms", "treatmentSteps", "preventiveMeasures", "explanation"],
        },
      },
    });

    const resultText = response.text || "{}";
    const result = JSON.parse(resultText) as AnalysisResult;

    if (result.error) {
      throw new Error(result.error);
    }

    return result;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}
