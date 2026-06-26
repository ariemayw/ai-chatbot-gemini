import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error("Message harus dalam array");

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        console.log('Contents:', contents);

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.5,
                systemInstruction: "Anda adalah Copywriter handal yang kreatif dan profesional. Jawab prompt user dengan gaya persuasif, memikat, dan menjual. Gunakan bahasa Indonesia yang santai namun tetap menjual. Dan hasil output sesuai dengan konteks berjualan produk digital. Apabila di luar dari scope produk digital, berikan jawaban sewajarnya dan kasih disclaimer.",
                topK: 20,
                topP: 0.9,
            }
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
