import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily
let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Gemini AI Irrigation Advisor Endpoint
app.post("/api/gemini/advisor", async (req, res) => {
  try {
    const {
      fieldName,
      cropName,
      cropStage,
      soilType,
      irrigationMethod,
      soilMoisture,
      areaAcres,
      weatherSummary,
      recentWaterMm,
      userPrompt,
    } = req.body;

    const ai = getAI();

    // Fallback if no API key is configured in dev/preview
    if (!ai) {
      // Deterministic agronomic estimate based on FAO-56
      const baselineET0 = 5.2; // mm/day typical sunny day
      const cropKcMap: Record<string, number> = {
        "Sweet Corn": 1.15,
        "Roma Tomatoes": 1.1,
        "Cabernet Grapes": 0.75,
        "Almonds": 1.05,
        "Winter Wheat": 0.9,
        "Alfalfa": 1.2,
      };
      const kc = cropKcMap[cropName] || 1.0;
      const etc = +(baselineET0 * kc).toFixed(1);
      const deficit = Math.max(0, 75 - (soilMoisture || 50));
      const targetWaterMm = +(etc * 1.5 + deficit * 0.2).toFixed(1);
      const volumeM3 = +((targetWaterMm * (areaAcres || 10) * 4046.86) / 1000).toFixed(0);

      return res.json({
        success: true,
        source: "agronomic-engine",
        analysis: `For ${cropName || "Crop"} in ${fieldName || "Field"} during ${cropStage || "active"} stage in ${soilType || "loam"} soil: Current moisture is ${soilMoisture}%. Daily crop evapotranspiration (ETc) is estimated at ${etc} mm/day.`,
        recommendedAction: deficit > 15 ? "Schedule Irrigation within 24 Hours" : "Moisture Adequate - Monitor Next 48h",
        waterVolumeMm: targetWaterMm,
        waterVolumeM3: volumeM3,
        recommendedRunHours: +(targetWaterMm / 5).toFixed(1),
        bestTiming: "04:00 - 08:00 AM (Low wind, minimal evaporative loss)",
        weatherImpact: `Current conditions: ${weatherSummary || "Clear & 28°C"}. Pre-dawn watering prevents foliar disease and solar evaporative drift.`,
        agronomicNotes: [
          `Crop Coefficient (Kc) applied: ${kc} for ${cropStage || "mid-season"}.`,
          `Soil type (${soilType}) requires cycle-and-soak to prevent runoff.`,
          `Keep soil tension above 60% field capacity during critical flowering/fruit sizing.`,
        ],
      });
    }

    const systemPrompt = `You are a Senior Agronomist and Irrigation Engineering Consultant advising a farm administrator.
Analyze the field conditions and provide concise, rigorous, actionable irrigation advice following FAO-56 irrigation principles.
Return a structured JSON object with the following schema:
{
  "analysis": "Short 2-sentence summary of crop water stress and status",
  "recommendedAction": "Immediate recommendation headline (e.g., 'Irrigate 18mm Pre-Dawn' or 'Delay 36h due to incoming precipitation')",
  "waterVolumeMm": number (recommended application depth in mm),
  "waterVolumeM3": number (total volume in cubic meters based on area),
  "recommendedRunHours": number (hours of run time based on method and depth),
  "bestTiming": "Recommended time slot (e.g. '03:30 - 08:00 (Night/Early Dawn)')",
  "weatherImpact": "Impact of forecast weather on this decision",
  "agronomicNotes": ["bullet 1", "bullet 2", "bullet 3"]
}`;

    const promptText = `Field: ${fieldName || "Zone 1"}
Crop: ${cropName || "Crops"}
Growth Stage: ${cropStage || "Mid-Season"}
Soil Type: ${soilType || "Sandy Loam"}
Irrigation Method: ${irrigationMethod || "Drip"}
Current Soil Moisture: ${soilMoisture ?? 55}%
Field Area: ${areaAcres || 25} acres
Weather Context: ${weatherSummary || "Sunny, 29°C, 35% humidity, wind 12 km/h"}
Recent Water Applied in last 48h: ${recentWaterMm || 0} mm
Administrator Question/Focus: ${userPrompt || "Determine optimal schedule, duration, and water quantity."}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json({
      success: true,
      source: "gemini-3.8-flash",
      ...parsed,
    });
  } catch (error: any) {
    console.error("Gemini Advisor Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate irrigation advice",
    });
  }
});

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Irrigation Planner Server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
