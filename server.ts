import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import multer from "multer";

dotenv.config();

const upload = multer();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // 1. Patient Feedback & Sentiment Analysis
  app.post("/api/sentiment", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `Analyze the sentiment and categorize recurring themes (like wait times or treatment satisfaction) for the following patient feedback: "${text}"`,
        config: {
          systemInstruction:
            "You are a healthcare analytics assistant. Analyze the sentiment (Positive, Negative, Neutral) of the patient feedback and identify the main themes (e.g., Wait Times, Treatment Satisfaction, Staff Empathy, Facility Cleanliness, etc.). Provide a structured response. Generate a confidence score for your sentiment classification.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER, description: "Confidence score of the sentiment from 0 to 1" },
              themes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              summary: { type: Type.STRING },
            },
          },
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze sentiment" });
    }
  });

  // 2. Hospital Readmission Prediction
  app.post("/api/readmission", async (req, res) => {
    try {
      const { age, diagnosis, labResults } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `Patient Profile:\nAge: ${age}\nDiagnosis: ${diagnosis}\nLab Results: ${labResults}\n\nPredict the likelihood of this patient returning within 30 days.`,
        config: {
          systemInstruction:
            "You are a hospital readmission prediction assistant for academic demonstration. Predict the readmission risk (Low, Medium, High) based on the clinical variables provided. Give a brief explanation of the risk factors. Also, provide a mock feature importance array showing which factors contributed most to the score.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.STRING },
              riskScore: { type: Type.NUMBER, description: "Risk score from 0 to 100" },
              factors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              featureImportance: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    feature: { type: Type.STRING },
                    weight: { type: Type.NUMBER, description: "Impact weight from 0 to 100" }
                  }
                }
              },
              explanation: { type: Type.STRING },
            },
          },
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to predict readmission" });
    }
  });

  // 3. Medical Image Diagnostics
  app.post("/api/diagnostics", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Image file is required" });
      }

      const base64Data = req.file.buffer.toString("base64");
      const mimeType = req.file.mimetype;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: {
          parts: [
            {
              text: "Analyze this X-ray/MRI imagery for disease classification. What do you observe? Provide a mock diagnosis for academic demonstration.",
            },
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
          ],
        },
        config: {
           systemInstruction: "You are an AI assistant designed to analyze medical imagery for academic demonstrations. Please provide an analysis of the provided X-ray/MRI image and offer a mock disease classification.",
        }
      });

      res.json({ analysis: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
