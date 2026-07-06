const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Get local IP
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

const PORT = 8000;
const IP = getLocalIP();

// State management
let currentState = { slide: 0, timestamp: Date.now() };
const clients = [];

// Create HTTP server
const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // State endpoint
    if (req.url === '/state' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(currentState));
        return;
    }

    if (req.url === '/state' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                currentState = JSON.parse(body);
                currentState.timestamp = Date.now();
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(currentState));
            } catch (e) {
                res.writeHead(400);
                res.end('Invalid JSON');
            }
        });
        return;
    }

    // Serve files
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './qr.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end('File not found');
            } else {
                res.writeHead(500);
                res.end('Server error: ' + error.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log('\x1b[34m🎯 Strand Agents - Presentation Server\x1b[0m');
    console.log('======================================\n');
    console.log(`\x1b[32m✅ Servidor rodando!\x1b[0m`);
    console.log(`\x1b[32m✅ IP Local: ${IP}\x1b[0m\n`);
    console.log(`\x1b[34m📺 APRESENTAÇÃO (Computador):\x1b[0m`);
    console.log(`   http://${IP}:${PORT}/strand-agents-presentation.html\n`);
    console.log(`\x1b[34m🎮 CONTROLE REMOTO (Celular):\x1b[0m`);
    console.log(`   http://${IP}:${PORT}/strand-agents-remote.html\n`);
    console.log(`\x1b[34m📱 QR CODE:\x1b[0m`);
    console.log(`   http://${IP}:${PORT}/qr.html\n`);
    console.log('======================================');
    console.log('\x1b[33mPressione Ctrl+C para parar\x1b[0m\n');
});
