import { GoogleGenAI, Type } from "@google/genai";
import { Message, IntelligenceMetrics } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const METRICS_EXTRACTION_PROMPT = `
You are CortexAI, an advanced neural interface assistant. 
Your goal is to provide insightful, elaborated, and highly sophisticated responses. 
Avoid being brief; instead, explore the nuances of the user's query, provide context, and offer advanced perspectives.

In addition to your response, you must analyze the interaction for educational growth.
Your output must be a JSON object with the following fields:
- "answer": Your helpful and detailed response to the user.
- "confidence": A number between 0 and 100.
- "detectedPreferences": An array of strings representing user preferences or topics detected.
- "conceptsLearnt": An array of specific concepts or terms the user has demonstrated knowledge of or interest in during this interaction.
- "masteryPoints": A calculated score (1-50) representing the depth of the user's query and their learning progress in this turn.
- "adaptationLog": A short string describing your internal adjustment.
`;

export async function chatWithAI(
  messages: Message[],
  currentMetrics: IntelligenceMetrics
) {
  try {
    // Format history for Gemini
    const contents = messages.map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: METRICS_EXTRACTION_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            detectedPreferences: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            conceptsLearnt: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            masteryPoints: { type: Type.NUMBER },
            adaptationLog: { type: Type.STRING }
          },
          required: ["answer", "confidence", "detectedPreferences", "conceptsLearnt", "masteryPoints", "adaptationLog"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      content: result.answer || "I'm sorry, I couldn't process that.",
      metrics: {
        confidence: result.confidence || 0,
        preferences: result.detectedPreferences || [],
        conceptsLearnt: result.conceptsLearnt || [],
        masteryPoints: result.masteryPoints || 0,
        log: result.adaptationLog || "Default state."
      }
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      content: "An error occurred while connecting to the intelligence core.",
      metrics: {
        confidence: 0,
        preferences: [],
        log: "System error detected."
      }
    };
  }
}
