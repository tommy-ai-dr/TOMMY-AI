
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[?!.,]/g, "")
    .trim();
}

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Ekri yon kesyon anvan."
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        error: "Mesaj la twò long."
      });
    }

    const question = normalizeText(message);

    // Repons ofisyèl sou kreyatè TOMMY AI
    const asksCreator =
      question.includes("kilès ki kreye ou") ||
      question.includes("kiles ki kreye ou") ||
      question.includes("ki kreye tommy ai") ||
      question.includes("kilès ki kreye tommy ai") ||
      question.includes("ki moun ki kreye ou") ||
      question.includes("ki moun ki kreye tommy ai") ||
      question.includes("ki fondatè tommy ai") ||
      question.includes("ki fondatè ou");

    if (asksCreator) {
      return res.json({
        reply:
          "Se Durassaint Lissandro ki kreye TOMMY AI. " +
          "Li se fondatè pwojè sa a. TOMMY AI se yon asistan " +
          "entèlijan ki fèt pou ede moun jwenn enfòmasyon, " +
          "aprann epi reyalize divès travay."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY manke nan fichye .env.");
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents:
        "Ou se TOMMY AI, yon asistan entèlijan ki te kreye " +
        "pa Durassaint Lissandro. " +
        "Lè yo mande kiyès ki kreye ou, se Durassaint Lissandro. " +
        "Pa janm di Google oswa yon lòt konpayi se kreyatè TOMMY AI. " +
        "Reponn avèk respè, klète ak presizyon. " +
        "Pale kreyòl ayisyen lè itilizatè a pale kreyòl.\n\n" +
        "Kesyon itilizatè a: " + message.trim()
    });

    res.json({
      reply: response.text || "Mwen pa jwenn repons lan."
    });

  } catch (error) {
    console.error(
      "Erreur Gemini:",
      error.status || "",
      error.message || error
    );

    res.status(500).json({
      error: "TOMMY AI pa rive reponn. Verifye koneksyon an."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("TOMMY AI ap mache ak Gemini!");
  console.log("http://localhost:" + PORT);
});
