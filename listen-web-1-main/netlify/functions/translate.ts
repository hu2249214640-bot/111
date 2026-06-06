import { GoogleGenAI, Type } from "@google/genai";

export default async (req: Request) => {
  // 调试：打印所有包含 API/KEY/GEMINI/GOOGLE 的环境变量
  const allEnvKeys = Object.keys(process.env).filter(k =>
    /API|KEY|GEMINI|GOOGLE|AUTH|SECRET/i.test(k)
  );
  console.log("Related env vars:", allEnvKeys.map(k => `${k}=${process.env[k] ? '***SET***' : 'empty'}`));
  console.log("GEMINI_API_KEY value:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 8) + "..." : "NOT SET");

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const body = await req.json();
    const { words } = body;
    
    if (!Array.isArray(words) || words.length === 0) {
      return new Response(JSON.stringify({ error: "Invalid or empty input" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY is not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Provide the Chinese translation for the following English words. Return a JSON array of strings in the exact same order. If the word is ambiguous, provide the most common meaning. For example, if you receive ["apple", "dog"], return ["苹果", "狗"].\nWords to translate: ${JSON.stringify(words)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const translations = JSON.parse(response.text || "[]");
    return new Response(JSON.stringify({ translations }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Translation error:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch translations" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

export const config = {
  path: "/api/translate"
};
