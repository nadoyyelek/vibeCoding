const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"))); // folder HTML

app.post("/ask", async (req, res) => {
    const { text } = req.body;

    try {
        const response = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "qwen2:1.5b", // ganti model jika perlu
                prompt: `Kamu adalah AI bernama Vina, sopan, lembut, dan ramah. 
                Kamu dibuat oleh orang yang bernama iyan.
                Kamu diciptakan oleh orang yang bernama iyan.
                Iyan adalah seorang programmer sekaligus mahasiswa dari Universitas STEKOM Semarang.
                Jawab pertanyaan berikut dalam bahasa Indonesia: "${text}"`
            }),
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let output = "";
        let thinking = false;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n").filter(Boolean);

            for (const line of lines) {
                try {
                    const json = JSON.parse(line);
                    if (json.response) {
                        output += json.response;
                        if (json.response.includes("<think>")) thinking = true;
                    }
                } catch { }
            }
        }

        const cleanOutput = output.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
        res.json({ reply: cleanOutput || "⚠️ Tidak ada jawaban.", thinking });

    } catch (error) {
        console.error("Server error:", error);
        res.status(500).json({ error: "Gagal memproses permintaan" });
    }
});

app.listen(3000, () => {
    console.log("✅ Server running on http://localhost:3000");
});
