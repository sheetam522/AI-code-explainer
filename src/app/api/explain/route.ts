import { streamObject } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { explanationSchema } from "@/lib/schema";

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;

export async function POST(req: Request) {
    try {
        // We ensure apiKey is set, otherwise @ai-sdk/google might throw
        const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
        if (!apiKey) {
            return new Response(JSON.stringify({ error: "Gemini API Key is missing. Please set GEMINI_API_KEY in your environment." }), {
                status: 500,
                headers: { "Content-Type": "application/json" }
            });
        }

        const google = createGoogleGenerativeAI({ apiKey });

        const { code, language } = await req.json();

        if (!code) {
            return new Response(JSON.stringify({ error: "Code is required" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const prompt = `Act as a computer science professor and explain the following code for students. Provide overview, line-by-line explanation, algorithm concept, execution steps, time and space complexity, possible bugs, optimized code version, and pseudocode.
    
    Language: ${language}
    Code:
    ${code}
    
    CRITICAL INSTRUCTIONS:
    1. BE CONCISE. Keep explanations extremely short (max 2 sentences per section). Limited verbosity improves response time.
    2. Respond strictly with the defined schema object.`;

        const result = streamObject({
            model: google("gemini-2.5-flash"),
            temperature: 0.1,
            prompt: prompt,
            schema: explanationSchema
        });

        // This instantly streams the JSON object down to the client as it generates.
        return result.toTextStreamResponse();
    } catch (error) {
        console.error("API Error:", error);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
