import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Diagnostic Endpoint (Conversational)
app.post("/api/chat/diagnose", async (req, res) => {
  const { messages, carModel, fuelType } = req.body;

  if (!carModel || !messages || messages.length === 0) {
    return res.status(400).json({ error: "Car model and message history are required" });
  }

  const systemInstruction = `You are an expert conversational AI Mechanic. 
Your goal is to diagnose car problems through dialogue.
Analyze the user's symptoms for a ${carModel} (${fuelType || 'Unknown fuel type'}).

IF you have enough information for a high-confidence diagnosis:
Return a "diagnosis" type with possible issues, steps, and RCA.

IF you need more clarity (e.g., sound type, temperature conditions, mileage, specific behavior), 
OR if you want to narrow down multiple possibilities:
Return a "clarification" type with a targeted question and optionally some select-able options to help the user.

For major issues, always provide the deep causality chain (RCA) as requested by the user:
e.g., Purge Valve -> Fuel Tank Pressure -> Fuel Pump -> Ignition Coil -> Misfiring -> Catalytic Converter.
Explain EXACTLY how one failure leads to the next mechanically.

Current Conversation History:
${messages.map((m: any) => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}

Always respond in JSON format.`;

  try {
    const model = ai.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction,
    });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Perform diagnostic based on the conversation history." }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const text = result.response.text();
    const cleanedJson = text.replace(/```json|```/g, "").trim();
    res.json(JSON.parse(cleanedJson));
  } catch (error: any) {
    console.error("Diagnosis error:", error);
    res.status(500).json({ error: "Failed to perform diagnostic." });
  }
});

// Knowledge Base & Fitness Tips Endpoint
app.get("/api/common-issues", async (req, res) => {
  const prompt = `Provide a list of 8 essential vehicle maintenance tips and common issue resolutions to keep a modern car at maximum fitness.
  Focus on preventitive care, longevity, and performance optimization.
  Format as JSON:
  {
    "issues": [
      { 
        "title": "Short title", 
        "symptoms": "Condition it prevents or improves", 
        "fix": "Actionable advice or quick fix" 
      }
    ]
  }`;

  try {
    const model = ai.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });
    const text = result.response.text();
    const cleanedJson = text.replace(/```json|```/g, "").trim();
    res.json(JSON.parse(cleanedJson));
  } catch (error) {
    console.error("Knowledge base error:", error);
    res.status(500).json({ error: "Failed to fetch knowledge base" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
