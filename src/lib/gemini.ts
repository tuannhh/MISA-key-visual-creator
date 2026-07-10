import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateKeyVisual(params: {
  theme: string;
  tone: string;
  motifRequirements: string;
  layoutInstruction?: string;
  aspectRatio: string;
  imageSize: string;
  motifImageBase64?: string;
  motifImageMimeType?: string;
  referenceImageBase64?: string;
  referenceImageMimeType?: string;
}) {
  const { theme, tone, motifRequirements, layoutInstruction, aspectRatio, imageSize, motifImageBase64, motifImageMimeType, referenceImageBase64, referenceImageMimeType } = params;

  const layoutRules = layoutInstruction || `3. STRICT LAYOUT: All decorative motifs, 3D elements, and visual weight MUST be concentrated ONLY at the bottom 30% to 40% of the image.
4. NEGATIVE SPACE: The upper 60% to 70% of the image MUST remain OPEN for text. It should feature a clean, smooth gradient and can include very subtle, ghosted, low-opacity elegant patterns, but must NOT be too busy to ensure text readability.`;

  let prompt = `Create a highly professional, elegant, and minimalist event key visual BACKGROUND.
Theme: ${theme}.
Color palette: ${tone}.
${motifRequirements ? `Specific motif requests: ${motifRequirements}.` : ''}

CRITICAL CONSTRAINTS:
1. ABSOLUTELY NO TEXT, NO TYPOGRAPHY, NO WORDS, NO LETTERS, AND NO LOGOS. This is a pure background template.
2. MINIMALIST & REFINED: Do not clutter the image with too many details. Keep it sophisticated, clean, modern, and elegant. Less is more.
${layoutRules}

Quality: High-end commercial corporate design, 8k resolution, masterpiece, harmonious, subtle lighting.`;

  if (referenceImageBase64) {
    prompt += "\nPlease mimic the tone, style, and motifs of the provided reference image while strictly adhering to the constraints above.";
  }

  const parts: any[] = [{ text: prompt }];

  if (motifImageBase64 && motifImageMimeType) {
    parts.unshift({
      inlineData: {
        data: motifImageBase64.split(',')[1] || motifImageBase64,
        mimeType: motifImageMimeType,
      },
    });
  }

  if (referenceImageBase64 && referenceImageMimeType) {
    parts.unshift({
      inlineData: {
        data: referenceImageBase64.split(',')[1] || referenceImageBase64,
        mimeType: referenceImageMimeType,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts,
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
        imageSize: imageSize as any,
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
}

export async function inpaintImage(params: {
  originalImageBase64: string;
  originalImageMimeType: string;
  maskImageBase64?: string;
  maskImageMimeType?: string;
  prompt: string;
}) {
  const { originalImageBase64, originalImageMimeType, maskImageBase64, maskImageMimeType, prompt } = params;

  const parts: any[] = [
    {
      inlineData: {
        data: originalImageBase64.split(',')[1] || originalImageBase64,
        mimeType: originalImageMimeType,
      },
    },
  ];

  if (maskImageBase64 && maskImageMimeType) {
    parts.push({
      inlineData: {
        data: maskImageBase64.split(',')[1] || maskImageBase64,
        mimeType: maskImageMimeType,
      },
    });
  }

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts,
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
}

export async function resizeKeyVisual(params: {
  originalImageBase64: string;
  originalImageMimeType: string;
  aspectRatio: string;
  imageSize: string;
}) {
  const { originalImageBase64, originalImageMimeType, aspectRatio, imageSize } = params;

  const prompt = "Outpaint and extend the background of this key visual to fit the new aspect ratio. Keep the core visual elements intact and seamlessly generate matching patterns, colors, and lighting for the extended areas.";

  const parts: any[] = [
    {
      inlineData: {
        data: originalImageBase64.split(',')[1] || originalImageBase64,
        mimeType: originalImageMimeType,
      },
    },
    { text: prompt }
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts,
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
        imageSize: imageSize as any,
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
}

export async function extractKeyVisual(params: {
  originalImageBase64: string;
  originalImageMimeType: string;
  aspectRatio: string;
  imageSize: string;
}) {
  const { originalImageBase64, originalImageMimeType, aspectRatio, imageSize } = params;

  const prompt = "Analyze this image and extract the core key visual background. Remove all text, typography, logos, people, and unnecessary decorative objects. Reconstruct and clean up the background smoothly by interpolating from surrounding areas. Ensure the final output is a clean, professional event background suitable for placing new text.";

  const parts: any[] = [
    {
      inlineData: {
        data: originalImageBase64.split(',')[1] || originalImageBase64,
        mimeType: originalImageMimeType,
      },
    },
    { text: prompt }
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts,
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
        imageSize: imageSize as any,
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
}
