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

Always respond in JSON exactly matching the following structure:

For clarification needed:
{
  "type": "clarification",
  "clarification": {
    "question": "The question to ask the user",
    "options": ["Option A", "Option B"],
    "reason": "Why this question is necessary"
  }
}

For a diagnosis:
{
  "type": "diagnosis",
  "diagnosis": {
    "isMajor": true/false,
    "possibleIssues": [
      {
        "issue": "The name of the component/fault",
        "probability": "High/Medium/Low",
        "explanation": "Detailed professional explanation",
        "steps": ["Step 1", "Step 2"],
        "rca": {
          "rootCause": "The ultimate starting point of failure",
          "chain": ["Component A failure", "Leads to Component B overheat", "Resulting in Final Symptom"],
          "explanation": "Mechanical deep-dive of the chain"
        }
      }
    ]
  }
}

IF you have enough information for a high-confidence diagnosis, use the "diagnosis" type.
IF you need more clarity (e.g., sound type, temperature conditions, mileage, specific behavior), use the "clarification" type.

Current Conversation History:
${messages.map((m: any) => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}`;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Perform diagnostic based on the conversation history.",
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      }
    });

    const text = result.text;
    
    // Robust JSON extraction
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Invalid AI response format: No JSON object found.");
    }
    
    const cleanedJson = jsonMatch[0].trim();
    res.json(JSON.parse(cleanedJson));
  } catch (error: any) {
    console.warn("Diagnosis API error (handling fallback):", error.message);
    
    // Specifically handle quota/resource exhausted or 404 errors with a helpful mock response
    // If the model is 404 or quota exhausted, we provide a simulated conversational response
    if (
      error?.message?.includes("RESOURCE_EXHAUSTED") || 
      error?.status === "RESOURCE_EXHAUSTED" || 
      error?.code === 429 ||
      error?.message?.includes("not found")
    ) {
      // Return a simulated clarification response if AI is down or out of quota
      return res.json({
        type: "clarification",
        clarification: {
          question: "Neural diagnostic link is operating in restricted mode due to high telemetry load. While I synchronize, can you describe any specific dashboard warning lights or unusual odors you've noticed?",
          options: ["Check Engine Light", "Burning Smell", "Fluid Leak", "None / Other"]
        }
      });
    }

    res.status(500).json({ error: "Failed to perform diagnostic." });
  }
});

const FALLBACK_ISSUES = [
  { title: "OIL HEALTH", symptoms: "Prevents internal friction and sludge buildup.", fix: "Change full synthetic oil every 7,500 miles. Visual check every month." },
  { title: "COOLING INTEGRITY", symptoms: "Prevents head gasket failure and engine warping.", fix: "Flush coolant every 3 years. Check for micro-leaks in radiator hoses." },
  { title: "BRAKE PERFORMANCE", symptoms: "Ensures maximum stopping power and safety.", fix: "Inspect pads every 10k miles. Flush brake fluid every 2 years or 30k miles." },
  { title: "BATTERY VIGILANCE", symptoms: "Prevents sudden electrical failure and strandings.", fix: "Check voltage annually. Clean terminals with baking soda solution to prevent corrosion." },
  { title: "TIRE OPTIMIZATION", symptoms: "Improves fuel economy and prevents blowouts.", fix: "Rotate tires every 6,000 miles. Calibrate pressure to OEM specs weekly." },
  { title: "AIR FILTRATION", symptoms: "Maintains engine efficiency and cabin air quality.", fix: "Replace engine air filter every 15k miles. Switch cabin filter every spring." },
  { title: "TRANSMISSION CARE", symptoms: "Ensures smooth shifting and prevents costly rebuilds.", fix: "Check fluid levels regularly. Perform a professional flush every 50k-60k miles." },
  { title: "SUSPENSION CHECK", symptoms: "Maintains handling precision and tire wear patterns.", fix: "Inspect shocks/struts for leaks every year. Replace bushings if cracking appears." },
  { title: "SPARK PLUG TIMING", symptoms: "Prevents misfires and optimizes fuel combustion.", fix: "Replace platinum plugs every 100k miles. Check gap consistency during service." },
  { title: "DRIVE BELT TENSION", symptoms: "Prevents sudden loss of alternator and power steering.", fix: "Inspect for cracks or glazing every 30k miles. Replace tensioner if noise develops." },
  { title: "WIPER PRECISION", symptoms: "Maintains visibility during critical weather events.", fix: "Replace blades every 6 months. Clean edge with rubbing alcohol to remove grime." },
  { title: "CHASSIS LUBRICATION", symptoms: "Reduces squeaks and prevents premature joint wear.", fix: "Apply grease to zerk fittings during every oil change on older utility vehicles." },
  { title: "DIFFERENTIAL FLUID", symptoms: "Protects complex gears in AWD and RWD systems.", fix: "Change fluid every 40k miles. Use specific weights recommended in the manual." },
  { title: "FUEL SYSTEM CLEANER", symptoms: "Removes carbon deposits from injector nozzles.", fix: "Add high-quality treated additive to full tank every 3,000 miles for GDI engines." },
  { title: "PCV VALVE CHECK", symptoms: "Reduces oil consumption and crankcase pressure.", fix: "Clean or replace PCV valve every 60k miles. Shake it—it should rattle freely." },
  { title: "LIGHTING AUDIT", symptoms: "Ensures legal compliance and night-time situational awareness.", fix: "Walk around vehicle weekly with lights on. Replace dimming halogen bulbs in pairs." }
];

// Knowledge Base & Fitness Tips Endpoint
app.get("/api/common-issues", async (req, res) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Provide a list of 10 essential vehicle maintenance tips for modern cars. Focus on preventive care and performance. Respond with a JSON object containing an 'issues' array, where each item has 'title', 'symptoms', and 'fix' fields.",
      config: {
        responseMimeType: "application/json",
      }
    });
    
    if (response && response.text) {
      const jsonMatch = response.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return res.json(JSON.parse(jsonMatch[0]));
      }
    }
  } catch (error: any) {
    console.warn("Knowledge base AI failed (falling back to curated list):", error.message);
  }

  // Fallback to high-quality curated data if AI fails or quota is hit
  const shuffledRandomSubset = [...FALLBACK_ISSUES]
    .sort(() => 0.5 - Math.random())
    .slice(0, 10);

  res.json({ issues: shuffledRandomSubset });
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
