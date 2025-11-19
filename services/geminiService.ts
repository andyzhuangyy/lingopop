import { GoogleGenAI, Modality, Type } from "@google/genai";
import { DictionaryEntry, StoryResponse } from '../types';
import { generateId } from '../constants';

// Initialize API Client
// Note: We create a new instance per call if needed, but here a singleton is fine 
// as long as we don't need to dynamic switch keys mid-session for this specific use case.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TEXT_MODEL = 'gemini-2.5-flash';
const IMAGE_MODEL = 'gemini-2.5-flash-image';
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';

export const geminiService = {
  /**
   * Get definition, examples, and usage notes.
   */
  async lookupTerm(term: string, nativeLang: string, targetLang: string): Promise<Partial<DictionaryEntry>> {
    const prompt = `
      You are a fun, witty, and knowledgeable language tutor.
      Translate and explain the term "${term}" (which is in ${targetLang}) for a native ${nativeLang} speaker.
      
      Return a JSON object with the following structure:
      {
        "definition": "Natural language definition in ${nativeLang}",
        "examples": [
          { "sentence": "Example 1 in ${targetLang}", "translation": "Translation in ${nativeLang}" },
          { "sentence": "Example 2 in ${targetLang}", "translation": "Translation in ${nativeLang}" }
        ],
        "usageNote": "A fun, casual paragraph explaining cultural nuance, slang usage, or how it differs from synonyms. Speak like a friend, not a textbook."
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              definition: { type: Type.STRING },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sentence: { type: Type.STRING },
                    translation: { type: Type.STRING }
                  }
                }
              },
              usageNote: { type: Type.STRING }
            }
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No text returned from Gemini");
      
      const data = JSON.parse(text);
      return {
        id: generateId(),
        term: term,
        definition: data.definition,
        examples: data.examples,
        usageNote: data.usageNote,
        nativeLang,
        targetLang,
        timestamp: Date.now()
      };

    } catch (error) {
      console.error("Lookup failed:", error);
      throw error;
    }
  },

  /**
   * Generate a visual representation of the term.
   */
  async generateImage(term: string): Promise<string> {
    try {
      const prompt = `A vibrant, fun, flat-style vector illustration representing the concept of "${term}". Bright colors, clean composition, modern mobile app aesthetic. No text in the image.`;
      
      // Using Nano Banana (gemini-2.5-flash-image) which returns base64 directly in parts if using generateContent with Modality.IMAGE
      // OR we can use generateImages if we want Imagen. System prompts suggest generateContent for Nano Banana.
      
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL,
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (part && part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
      throw new Error("No image generated");

    } catch (error) {
      console.error("Image generation failed:", error);
      // Fallback placeholder
      return `https://picsum.photos/400/300?blur=2`;
    }
  },

  /**
   * Generate TTS Audio
   */
  async generateSpeech(text: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: TTS_MODEL,
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Defaulting to Kore, nice neutral fem voice
            },
          },
        },
      });

      const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!audioData) throw new Error("No audio data received");
      
      return audioData; // Returns base64 string directly

    } catch (error) {
      console.error("TTS failed:", error);
      throw error;
    }
  },

  /**
   * Generate a story from a list of words.
   */
  async generateStory(words: string[], nativeLang: string, targetLang: string): Promise<StoryResponse> {
    const wordList = words.join(', ');
    const prompt = `
      Create a short, fun story (max 150 words) in ${targetLang} that naturally includes these words: ${wordList}.
      After the story, provide the English translation.
      Make it entertaining and helpful for memory.
      
      Return JSON:
      {
        "title": "Title in ${targetLang}",
        "story": "The story text",
        "translation": "Full translation in ${nativeLang}"
      }
    `;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            story: { type: Type.STRING },
            translation: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    return JSON.parse(text || '{}') as StoryResponse;
  }
};