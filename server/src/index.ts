import http from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
import { config } from './config';
import { createRouter } from './routes';
import { registerSocket } from './socket';

const app = express();
app.set('trust proxy', ['loopback', 'uniquelocal']); // di belakang cloudflared / Nginx
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(createRouter());

const server = http.createServer(app);
const io = new Server(server, {
  pingInterval: 20_000,
  pingTimeout: 20_000,
  maxHttpBufferSize: 1_000_000, // SDP + pesan teks; foto lewat REST /upload
});
registerSocket(io);

server.listen(config.port, config.host, () => {
  console.log(`💞 Kita server jalan di http://${config.host}:${config.port}`);
});
