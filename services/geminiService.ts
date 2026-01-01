
import { GoogleGenAI, Type } from "@google/genai";
import { InvoiceData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function parseInvoicePrompt(prompt: string): Promise<Partial<InvoiceData>> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract invoice details from the following text and return them as a valid JSON object. 
      Input text: "${prompt}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clientName: { type: Type.STRING },
            clientCompany: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unitPrice: { type: Type.NUMBER },
                  type: { type: Type.STRING, enum: ['Product', 'Service'] }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    return {};
  }
}

export async function generateNotes(invoiceData: InvoiceData): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a professional "Notes/Thank You" section for an invoice to ${invoiceData.clientName} for ${invoiceData.items.length} items. Keep it concise.`
  });
  return response.text || "";
}
