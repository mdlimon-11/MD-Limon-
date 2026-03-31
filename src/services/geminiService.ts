import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceName, Emotion, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateSpeech(
  text: string,
  voice: VoiceName,
  emotion: Emotion,
  language: Language
): Promise<string> {
  const prompt = `Language: ${language}. Emotion: ${emotion}. Text: ${text}`;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("Failed to generate audio data");
  }

  return `data:audio/wav;base64,${base64Audio}`;
}

export async function processScript(text: string, action: 'correct' | 'rewrite' | 'format'): Promise<string> {
  const prompts = {
    correct: "Correct the grammar and punctuation of the following text while keeping its meaning intact:",
    rewrite: "Rewrite the following text to be more engaging and professional:",
    format: "Format the following text as a professional script with clear narration cues:"
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `${prompts[action]}\n\n${text}`,
  });

  return response.text || text;
}
