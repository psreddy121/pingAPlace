import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // API Health Check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "pingAplace" });
  });

  // AI Quick Parse Endpoint for Natural Language Place Memory creation
  app.post("/api/ai-parse", async (req, res) => {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Prompt string is required" });
      return;
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Rule-based fallback if API key is not configured
        const fallback = fallbackParsePrompt(prompt);
        res.json({ success: true, data: fallback, source: "rule_fallback" });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `You are an AI assistant for pingAplace, a personal place memory and location reminder app. 
Extract place details from this user input: "${prompt}".
Default user location context is Hyderabad, Telangana, India unless another city/country is mentioned.
Categories available:
- Restaurant
- Temple
- Friend/Family
- Shopping
- Café
- Doctor/Hospital
- Office/Business
- Entertainment
- Tourist Place
- Other

Reminder distances:
- 500 meters (500)
- 1 km (1000)
- 2 km (2000)
- 5 km (5000)

Return a structured JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Name of the place or location" },
              locationName: { type: Type.STRING, description: "Area, neighborhood, or city name" },
              category: { type: Type.STRING, description: "One of the valid categories listed" },
              reason: { type: Type.STRING, description: "Reason for visiting or remembering this place" },
              personToMeet: { type: Type.STRING, description: "Name of person to meet, if any" },
              notes: { type: Type.STRING, description: "Additional notes" },
              reminderDistanceMeters: { type: Type.NUMBER, description: "Reminder distance in meters: 500, 1000, 2000, or 5000" },
              latitude: { type: Type.NUMBER, description: "Approximate latitude for the location" },
              longitude: { type: Type.NUMBER, description: "Approximate longitude for the location" },
            },
            required: ["name", "category", "reason", "reminderDistanceMeters"],
          },
        },
      });

      const resultText = response.text;
      if (resultText) {
        const parsed = JSON.parse(resultText);
        res.json({ success: true, data: parsed, source: "gemini" });
        return;
      }

      const fallback = fallbackParsePrompt(prompt);
      res.json({ success: true, data: fallback, source: "rule_fallback" });
    } catch (err: any) {
      console.error("Error in AI parse endpoint:", err);
      const fallback = fallbackParsePrompt(prompt);
      res.json({ success: true, data: fallback, source: "rule_fallback_error" });
    }
  });

  // Vite middleware in dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`pingAplace server running on http://0.0.0.0:${PORT}`);
  });
}

function fallbackParsePrompt(prompt: string) {
  const p = prompt.toLowerCase();
  let category = "Other";
  if (p.includes("restaurant") || p.includes("biryani") || p.includes("dosa") || p.includes("food") || p.includes("eat") || p.includes("dine") || p.includes("hotel")) {
    category = "Restaurant";
  } else if (p.includes("temple") || p.includes("mandir") || p.includes("pooja") || p.includes("church") || p.includes("mosque")) {
    category = "Temple";
  } else if (p.includes("friend") || p.includes("meet") || p.includes("family") || p.includes("house") || p.includes("home")) {
    category = "Friend/Family";
  } else if (p.includes("shop") || p.includes("buy") || p.includes("mall") || p.includes("clothes") || p.includes("store")) {
    category = "Shopping";
  } else if (p.includes("cafe") || p.includes("coffee") || p.includes("tea")) {
    category = "Café";
  } else if (p.includes("doctor") || p.includes("hospital") || p.includes("clinic") || p.includes("medicine")) {
    category = "Doctor/Hospital";
  } else if (p.includes("office") || p.includes("business") || p.includes("work") || p.includes("meeting")) {
    category = "Office/Business";
  } else if (p.includes("movie") || p.includes("theater") || p.includes("park") || p.includes("game")) {
    category = "Entertainment";
  } else if (p.includes("fort") || p.includes("museum") || p.includes("tourist") || p.includes("monument") || p.includes("charminar")) {
    category = "Tourist Place";
  }

  // Extract name candidate
  let name = prompt;
  if (prompt.length > 30) {
    name = prompt.slice(0, 28) + "...";
  }

  let distance = 1000;
  if (p.includes("500m") || p.includes("500 meters")) distance = 500;
  if (p.includes("2km") || p.includes("2 km")) distance = 2000;
  if (p.includes("5km") || p.includes("5 km")) distance = 5000;

  // Hyderabad coordinates default roughly around center
  return {
    name: name,
    locationName: "Hyderabad, Telangana",
    category: category,
    reason: prompt,
    personToMeet: "",
    notes: "Auto-extracted via quick parse",
    reminderDistanceMeters: distance,
    latitude: 17.3850 + (Math.random() - 0.5) * 0.05,
    longitude: 78.4867 + (Math.random() - 0.5) * 0.05,
  };
}

startServer();
