import { GoogleGenAI, Type } from "@google/genai";
import { UploadedFile, WebsitePlan } from "../types";

// Helper to clean base64 string for Gemini API (remove data URL prefix)
const cleanBase64 = (dataUrl: string) => {
  return dataUrl.split(',')[1];
};

// Helper to clean JSON string from Markdown code blocks or extra text
const cleanJson = (text: string) => {
  // Remove markdown code blocks
  let clean = text.replace(/```json\s*/g, '').replace(/```/g, '');
  
  // Find the first '{' and last '}' to extract the JSON object
  const firstBrace = clean.indexOf('{');
  const lastBrace = clean.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    clean = clean.substring(firstBrace, lastBrace + 1);
  }
  
  return clean.trim();
};

/**
 * Step 1: Analyze the uploaded content (Images/PDFs) to plan the website.
 */
export const analyzeContent = async (files: UploadedFile[]): Promise<WebsitePlan> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts = files.map(file => ({
    inlineData: {
      mimeType: file.type,
      data: cleanBase64(file.data),
    },
  }));

  const prompt = `
    You are an expert web architect and content strategist. 
    Analyze the attached documents and images. 
    Extract the core subject matter, key value propositions, and intended audience.
    
    Based on this, outline a structure for a modern, high-converting landing page.
    Also, create a detailed prompt to generate a high-quality Hero Image that represents this content visually.
    
    IMPORTANT CONSTRAINTS:
    1. Output strictly valid JSON.
    2. Keep text content concise. Do NOT transcribe full documents.
    3. Do NOT include any base64 data or large binary strings.
    4. Ensure all strings are properly escaped.
    
    Return the result in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        ...parts,
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The main title of the website" },
          subtitle: { type: Type.STRING, description: "A catchy subtitle or tagline" },
          targetAudience: { type: Type.STRING, description: "Who this website is for" },
          colorPalette: { type: Type.STRING, description: "Suggested Tailwind color classes (e.g., 'slate-900 text-white')" },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING, description: "Summary content for this section (2-3 sentences)" }
              }
            }
          },
          imagePrompt: { type: Type.STRING, description: "A detailed prompt for an AI image generator to create a hero background image." }
        },
        required: ["title", "subtitle", "sections", "imagePrompt"]
      }
    }
  });

  if (!response.text) throw new Error("Failed to generate analysis");
  
  try {
    const cleanedJson = cleanJson(response.text);
    return JSON.parse(cleanedJson) as WebsitePlan;
  } catch (e) {
    console.error("JSON Parse Error:", e);
    console.log("Raw Response:", response.text);
    throw new Error("Failed to parse the analysis result. The content might be too large or invalid.");
  }
};

/**
 * Step 2: Generate a visual asset (Hero Image) based on the analysis.
 */
export const generateHeroImage = async (prompt: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Using the image generation model
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', // Good balance of speed and quality for web assets
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      // No schema for image model
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
};

/**
 * Step 3: Write the actual HTML/Tailwind code.
 */
export const generateWebsiteCode = async (plan: WebsitePlan, heroImageBase64: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // We don't send the full base64 image to the LLM to write code, we use a placeholder token 
  // and replace it later to save context window, or we instruct it to use a specific ID.
  // Actually, for the best single-file result, we can let the LLM know where to put it.

  const prompt = `
    You are a world-class Frontend Engineer.
    Build a complete, single-file HTML landing page using Tailwind CSS (via CDN).
    
    Data Source:
    Title: ${plan.title}
    Subtitle: ${plan.subtitle}
    Colors: ${plan.colorPalette}
    Sections: ${JSON.stringify(plan.sections)}
    
    Instructions:
    1. Use a modern, clean design.
    2. The Hero section MUST use the background image provided. 
       In the code, set the hero background-image to the string "__HERO_IMAGE_PLACEHOLDER__".
       I will replace this placeholder programmatically.
    3. Make it fully responsive (mobile-first).
    4. Include a sticky header and a footer.
    5. Return ONLY the raw HTML code. Do not wrap in markdown code blocks.
    6. Ensure the text contrast is accessible.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // Strong coding capability
    contents: {
      parts: [{ text: prompt }]
    }
  });

  let code = response.text || "";
  
  // Clean up markdown blocks if present (despite instructions)
  code = code.replace(/```html/g, '').replace(/```/g, '');

  // Inject the actual image data
  code = code.replace('__HERO_IMAGE_PLACEHOLDER__', heroImageBase64);

  return code;
};