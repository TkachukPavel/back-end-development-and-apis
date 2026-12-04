import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

const server = http.createServer((req, res) => {
    if (req.url === '/script.js') {
        res.writeHead(200, {"content-type": "text/javascript"});
        return fs.createReadStream('./public/script.js', 'utf-8').pipe(res);
    }

    res.writeHead(200, {"Content-Type": "text/html"})
    fs.createReadStream('./public/index.html').pipe(res)
})




const wss = new WebSocketServer({ server });

wss.on('connection', (socket, req) => {
    const username = new URL(req.url, 'http://localhost').searchParams.get('username');
    wss.clients.forEach(client => {
        if (client.readyState !== WebSocket.OPEN) return;

        client.send(JSON.stringify({
            type: 'system',
            text: `${username} joined` 
        }))
    })

    socket.on('message', (data) => {
        const payload = JSON.parse(data.toString('utf-8'))
        const { username, text } = payload;

        wss.clients.forEach((client) => {
            if (client.readyState !== WebSocket.OPEN) return;

            client.send(JSON.stringify({
                type: 'chat',
                username,
                text,
            }))
        })
    })

    socket.on('close', () => {
        wss.clients.forEach((client) => {
            if (client.readyState !== WebSocket.OPEN) return;

            client.send(JSON.stringify({
                type: 'system',
                text: `${username} left`,
            }))
        })
    })
})


server.listen(PORT, () => {
    console.log(`Chat server running at http://localhost:${PORT}`)
})
