import { GoogleGenAI, Type } from "@google/genai";
import { LessonQuestion } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateStudyTip = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Give me a very short, one-sentence motivating study tip for a student. Be witty and futuristic.',
    });
    return response.text || "Upgrade your neural pathways daily.";
  } catch (error) {
    console.error("Error generating tip:", error);
    return "Learning is the ultimate upgrade.";
  }
};

export const getHint = async (question: string, context: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide a helpful, encouraging hint for this question without giving the direct answer. 
      Question: "${question}". 
      Context: "${context}".
      Keep it under 20 words.`,
    });
    return response.text || "Think about the core concepts involved.";
  } catch (error) {
    return "Try breaking the problem down into smaller steps.";
  }
};

export const generateLessonContent = async (subject: string, difficulty: string): Promise<LessonQuestion[]> => {
  try {
    const prompt = `Generate a 3-question quiz for ${subject} at ${difficulty} level. 
    Focus on interesting, high-value concepts.
    Return strictly valid JSON.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctIndex", "explanation"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as LessonQuestion[];
  } catch (error) {
    console.error("Error generating lesson:", error);
    return [];
  }
};

export const chatWithTutor = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: history,
      config: {
        systemInstruction: "You are IntelliLearn, a super-friendly, concise, and motivating AI tutor. You use emojis and keep answers short and helpful.",
      }
    });
    
    return await chat.sendMessageStream({ message });
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
};

export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> => {
  // Check for API Key selection as per Veo requirements
  const win = window as any;
  if (win.aistudio) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await win.aistudio.openSelectKey();
    }
  }

  // Create new instance with potentially updated key (injected via process.env)
  const currentKey = process.env.API_KEY || '';
  const freshAi = new GoogleGenAI({ apiKey: currentKey });

  try {
    let operation = await freshAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });

    // Polling mechanism
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await freshAi.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed or no URI returned.");

    // Fetch to get blob URL, appending key is required
    const response = await fetch(`${videoUri}&key=${currentKey}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error: any) {
    // Handle specific error for missing/invalid key entity
    if (error.message && error.message.includes("Requested entity was not found")) {
      const win = window as any;
      if (win.aistudio) {
        await win.aistudio.openSelectKey();
      }
      throw new Error("Please select a valid GCP project with billing enabled.");
    }
    console.error("Video generation error:", error);
    throw error;
  }
};