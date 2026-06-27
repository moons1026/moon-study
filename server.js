const express = require('express');
const path = require('path');
const { EdgeTTS } = require('edge-tts-universal');
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname)));

app.post('/api/tts', async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ error: '请输入文本' });
        }
        const tts = new EdgeTTS(text.trim(), 'zh-CN-XiaoxiaoNeural', { rate: '+12%' });
        const result = await tts.synthesize();
        const ab = await result.audio.arrayBuffer();
        const buf = Buffer.from(ab);
        res.set({ 'Content-Type': 'audio/mpeg', 'Content-Length': buf.length, 'Cache-Control': 'no-cache' });
        res.send(buf);
        console.log('[TTS] "' + text.substring(0, 30) + '..." -> ' + buf.length + ' bytes');
    } catch (err) {
        console.error('[TTS Error]:', err.message);
        res.status(500).json({ error: '语音合成失败: ' + err.message });
    }
});

app.get('/api/voices', async (req, res) => {
    try {
        const { listVoices } = require('edge-tts-universal');
        const voices = await listVoices();
        res.json(voices.filter(v => v.Locale && v.Locale.startsWith('zh')));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('╔══════════════════════════════════════╗');
    console.log('║  ✨ 小月亮考研魔法之旅 v2 ✨         ║');
    console.log('║                                      ║');
    console.log('║  📎 http://localhost:' + PORT + '          ║');
    console.log('║  🎤 晓晓 · 语速 +12%                ║');
    console.log('╚══════════════════════════════════════╝');
});
