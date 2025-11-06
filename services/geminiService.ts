
// FIX: Correctly import `SummaryData` from local types instead of `@google/genai`.
import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';
import { SummaryData } from '../types';

// --- Audio Encoding/Decoding for Live API ---

/**
 * Decodes a base64 string into a Uint8Array.
 * @param base64 The base64 string to decode.
 * @returns The decoded Uint8Array.
 */
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes a Uint8Array into a base64 string.
 * @param bytes The Uint8Array to encode.
 * @returns The encoded base64 string.
 */
export function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decodes raw PCM audio data into an AudioBuffer.
 * @param data The raw audio data.
 * @param ctx The AudioContext.
 * @param sampleRate The sample rate of the audio.
 * @param numChannels The number of audio channels.
 * @returns A promise that resolves to an AudioBuffer.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


// --- Post-call Summary Generation ---

export async function generateSummaryWithGemini(fullTranscript: string): Promise<SummaryData | null> {
  if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
    return null;
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Based on the following conversation transcript, provide a concise summary in bullet points and a list of possible follow-up actions.
      Transcript:
      ---
      ${fullTranscript}
      ---
      `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'A concise summary of the conversation using markdown bullet points.',
            },
            followUps: {
              type: Type.STRING,
              description: 'A list of possible follow-up actions or reminders using markdown bullet points.',
            },
          },
          required: ['summary', 'followUps'],
        },
      },
    });

    const jsonString = response.text.trim();
    // Sometimes the model might wrap the JSON in ```json ... ```
    const cleanedJsonString = jsonString.replace(/^```json\s*|```\s*$/g, '');
    const data = JSON.parse(cleanedJsonString);

    return {
      summary: data.summary || "No summary generated.",
      followUps: data.followUps || "No follow-ups suggested."
    };

  } catch (error) {
    console.error("Error generating summary:", error);
    return null;
  }
}