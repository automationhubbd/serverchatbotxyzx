
import { GoogleGenAI } from "@google/genai";
import { RequestLog } from '../types';

// Use gemini-3-flash-preview for basic text tasks
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeTraffic = async (logs: RequestLog[]): Promise<string> => {
  if (!process.env.API_KEY) return "API Key not configured. Unable to analyze.";

  try {
    const recentLogs = logs.slice(-20); // Analyze last 20 logs to save tokens
    const prompt = `
      You are a database reliability engineer. Analyze these recent REST API logs from a Supabase instance.
      Identify any patterns, high latency requests, or error rates.
      Return a concise summary (max 3 sentences) and one actionable recommendation.
      
      Logs:
      ${JSON.stringify(recentLogs, null, 2)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Fix: Access response.text as a property (not a method)
    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to analyze traffic due to an AI service error.";
  }
};

export const generateSQL = async (naturalLanguageQuery: string, schemaDescription: string): Promise<string> => {
    if (!process.env.API_KEY) return "-- API Key missing";

    try {
        const prompt = `
        Translate this natural language request into a PostgreSQL/Supabase SQL query.
        Schema Context: ${schemaDescription}
        Request: "${naturalLanguageQuery}"
        
        Only return the SQL code, nothing else. Do not use markdown backticks.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
        });
        // Fix: Access response.text as a property
        return response.text?.trim() || "-- Error generating SQL";
    } catch (error) {
        return "-- Error generating SQL";
    }
}
