// server.js - Simple Node.js server to handle data.json updates
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

// Serve data.json
app.get('/api/data', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'public', 'data.json');
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        res.json(data);
    } catch (error) {
        console.error('Error reading data.json:', error);
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// Save data.json
app.post('/api/data', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'public', 'data.json');
        const dataStr = JSON.stringify(req.body, null, 2);
        fs.writeFileSync(dataPath, dataStr, 'utf8');
        console.log('✓ data.json updated successfully');
        res.json({ success: true, message: 'Data saved successfully' });
    } catch (error) {
        console.error('Error writing data.json:', error);
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    // Get your local IP dynamically (optional but nice)
    const os = require('os');
    const networkInterfaces = os.networkInterfaces();
    const addresses = [];
    for (let iface in networkInterfaces) {
        for (let alias of networkInterfaces[iface]) {
            if (alias.family === 'IPv4' && !alias.internal) {
                addresses.push(alias.address);
            }
        }
    }

    console.log(`🚀 Server running at:`);
    console.log(`   Local:   http://localhost:${PORT}`);
    addresses.forEach(addr => {
        console.log(`   Network: http://${addr}:${PORT}`);
    });

    console.log(`📝 Admin panel: http://localhost:${PORT}/admin.html`);
    console.log(`🌐 Portfolio: http://localhost:${PORT}/index.html`);
});
