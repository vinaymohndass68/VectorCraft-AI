
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI } from "@google/genai";

// Initialize the client
// CRITICAL: We use process.env.API_KEY as per strict guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates an SVG string based on the user's prompt and an optional reference image.
 */
export const generateSvgFromPrompt = async (
  prompt: string, 
  image?: { data: string; mimeType: string }
): Promise<string> => {
  try {
    const systemInstruction = `
      You are a world-class expert in Scalable Vector Graphics (SVG) design and coding. 
      Your task is to generate a high-quality, visually stunning, and detailed SVG based on the user's prompt.
      
      If a reference image is provided:
      1. Use it as a primary guide for shape, composition, and color.
      2. Translate the visual elements of the image into clean, efficient SVG paths and gradients.
      3. Aim to capture the essence of the image while maintaining a clean vector aesthetic.

      Guidelines:
      - Output Format: Return ONLY the raw SVG code. No markdown, no commentary.
      - Quality: Use gradients, complex paths, and layers to create depth.
      - Technical: Include a 'viewBox'. Ensure it is self-contained. Inline styles or standard SVG attributes only.
      - Default size: Square (512x512) unless the content dictates otherwise.
    `;

    const userParts: any[] = [{ text: `Create a detailed SVG representation of: "${prompt}"` }];
    
    if (image) {
      userParts.push({
        inlineData: {
          data: image.data,
          mimeType: image.mimeType,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts: userParts },
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.4,
        topP: 0.95,
        topK: 40,
      },
    });

    const rawText = response.text || '';
    
    // Extract SVG content from potential wrapper text
    const svgMatch = rawText.match(/<svg[\s\S]*?<\/svg>/i);
    
    if (svgMatch && svgMatch[0]) {
      return svgMatch[0];
    } else {
      // Clean up markdown markers if necessary
      return rawText.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '').trim();
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate SVG.");
  }
};
