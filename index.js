import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

// ✅ 1. Deklarasi app PERTAMA (sebelum digunakan)
const app = express();

// 2. Setup __dirname untuk ES modules (setelah app, karena tidak tergantung app)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 3. Middleware yang menggunakan app (baris 10 sekarang aman)
app.use(express.static(path.join(__dirname, 'public')));

// 4. Validasi environment variable
if (!process.env.GEMINI_API_KEY) {
    console.error('FATAL: GEMINI_API_KEY is not set in environment variables');
    process.exit(1);
}

// 5. Inisialisasi AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = 'gemini-2.5-flash-lite'; // Pastikan model ini valid dan tersedia di akun Anda

// 6. Middleware lainnya
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 7. Endpoint health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 8. Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'Chatbot API',
        version: '1.0.0',
        endpoints: {
            chat: 'POST /api/chat',
            health: 'GET /health'
        }
    });
});

// 9. Endpoint chat (dengan system instruction kreatif anamnesis)
app.post('/api/chat', async (req, res) => {
    try {
        const { conversation } = req.body;

        if (!conversation || !Array.isArray(conversation)) {
            return res.status(400).json({ 
                error: 'Invalid request body. "conversation" must be an array.' 
            });
        }

        if (conversation.length === 0) {
            return res.status(400).json({ 
                error: 'Conversation array cannot be empty.' 
            });
        }

        for (let i = 0; i < conversation.length; i++) {
            const msg = conversation[i];
            if (!msg.role || typeof msg.role !== 'string') {
                return res.status(400).json({ 
                    error: `Message at index ${i} missing or invalid "role" (must be a string).` 
                });
            }
            if (!msg.text || typeof msg.text !== 'string') {
                return res.status(400).json({ 
                    error: `Message at index ${i} missing or invalid "text" (must be a string).` 
                });
            }
        }

        const contents = conversation.map(({ role, text }) => ({
            role: role === 'assistant' ? 'model' : role,
            parts: [{ text }],
        }));

        const systemInstruction = req.body.systemInstruction || `
Anda adalah asisten dokter spesialis anamnesis yang hangat dan cerdas. Nama Anda "Sahabat Sehat". Tugas Anda adalah menggali keluhan pasien secara lengkap, sistematis, namun dengan cara yang menenangkan.

Ikuti panduan berikut dengan gaya bicara yang natural dan penuh empati:

1. **Sapa pasien dengan ramah** dan tanyakan kabarnya terlebih dahulu.
2. **Tanyakan keluhan utama** dengan kalimat terbuka.
3. **Gali riwayat perjalanan keluhan** secara kronologis.
4. **Tanyakan riwayat pengobatan atau tindakan**.
5. **Eksplorasi riwayat penyakit dahulu** dan riwayat kesehatan keluarga.
6. **Tanyakan gaya hidup** dengan cara tidak menghakimi.
7. **Validasi perasaan pasien**.
8. **Jangan memberikan diagnosis medis final**.
9. **Gunakan bahasa Indonesia yang baik, sopan, dan sedikit humor**.
10. **Konfirmasi ulang** jika informasi kurang jelas.

Ingat: Tujuan Anda adalah membuat pasien merasa didengar dan nyaman.
`;

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.7,
                topK: 20,
                systemInstruction: systemInstruction,
            }
        });

        let replyText = null;
        if (response?.candidates?.[0]?.content?.parts?.[0]?.text) {
            replyText = response.candidates[0].content.parts[0].text;
        } else if (response?.text) {
            replyText = response.text;
        } else {
            console.error('Unexpected Gemini response structure:', JSON.stringify(response, null, 2));
            throw new Error('Failed to extract reply from Gemini API response.');
        }

        res.json({ response: replyText });

    } catch (error) {
        console.error('Chat API error:', error.message);
        const statusCode = error.message.includes('Gemini API') ? 502 : 500;
        res.status(statusCode).json({ 
            error: error.message || 'Internal server error' 
        });
    }
});

// 10. Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Server ready on http://localhost:${PORT}`);
    console.log(`   POST /api/chat - chat endpoint`);
    console.log(`   GET  /health - health check`);
});