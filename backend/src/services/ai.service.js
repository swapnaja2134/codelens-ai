require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function getAIResponse(prompt) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in backend/.env");
  }

  const models = ["gemini-3.5-flash-lite", "gemini-3-flash-preview"];

  for (const modelName of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`🔹 Using model: ${modelName}, attempt ${attempt}`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
        });
        return response.text;
      } catch (error) {
        console.error(`❌ [${modelName}] Attempt ${attempt} failed:`, error.message);

        if (error.message.includes("503") || error.message.includes("overloaded")) {
          await new Promise((res) => setTimeout(res, 1500));
        } else {
          break;
        }
      }
    }
  }

  throw new Error("AI service unavailable after retries and fallback");
}

module.exports = { getAIResponse };