const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Database log (simpan di memory dan file)
const logs = [];
const LOG_FILE = 'exploit_logs.json';

// Load log sebelumnya jika ada
if (fs.existsSync(LOG_FILE)) {
    try {
        const data = fs.readFileSync(LOG_FILE, 'utf8');
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
            logs.push(...parsed);
        }
    } catch (e) {}
}

// Endpoint log
app.post('/log', (req, res) => {
    const { player, code, source, timestamp } = req.body;
    const logEntry = {
        id: logs.length + 1,
        player: player || "Unknown",
        code: code ? code.substring(0, 500) : "empty",
        code_full: code || "empty",
        source: source || "Unknown",
        timestamp: timestamp || new Date().toISOString(),
        received_at: new Date().toISOString()
    };
    logs.push(logEntry);
    console.log(`[LOG] #${logEntry.id} - ${logEntry.player} mengeksekusi exploit!`);
    
    // Save to file
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
    
    res.json({ success: true, id: logEntry.id });
});

// Endpoint lihat log
app.get('/logs', (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    const recent = logs.slice(-limit);
    res.json({
        total: logs.length,
        logs: recent
    });
});

// Endpoint lihat log detail
app.get('/logs/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const log = logs.find(l => l.id === id);
    if (log) {
        res.json(log);
    } else {
        res.status(404).json({ error: "Log tidak ditemukan" });
    }
});

// Endpoint clear log
app.delete('/logs', (req, res) => {
    logs.length = 0;
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
    res.json({ success: true, message: "Log cleared!" });
});

app.listen(port, () => {
    console.log(`========================================`);
    console.log(`JASON BACKDOOR MONITORING SERVER`);
    console.log(`Running at http://localhost:${port}`);
    console.log(`========================================`);
    console.log(`Endpoints:`);
    console.log(`  POST /log - Kirim log eksekusi`);
    console.log(`  GET  /logs - Lihat semua log`);
    console.log(`  GET  /logs/:id - Lihat detail log`);
    console.log(`  DELETE /logs - Clear semua log`);
    console.log(`========================================`);
    console.log(`Total log saat ini: ${logs.length}`);
    console.log(`========================================`);
});
