import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateInvoiceTerms = async (promptContext: string): Promise<string> => {
  try {
    const modelId = "gemini-2.5-flash";
    const prompt = `Write professional, concise invoice payment terms and conditions. 
    Context or specific requirements: "${promptContext}".
    Keep it under 50 words. suitable for a business invoice footer.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "Payment is due within 30 days. Please include the invoice number on your check.";
  } catch (error) {
    console.error("Error generating terms:", error);
    return "Payment due upon receipt. Thank you for your business.";
  }
};

export const enhanceDescription = async (description: string): Promise<string> => {
  try {
    const modelId = "gemini-2.5-flash";
    const prompt = `Rewrite the following service or product description for an invoice to sound more professional and clear. keep it concise (one line if possible).
    Original: "${description}"`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || description;
  } catch (error) {
    console.error("Error enhancing description:", error);
    return description;
  }
};