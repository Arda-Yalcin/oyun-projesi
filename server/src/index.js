import express from "express";
import cors from "cors";
import http from "http";
import { WebSocketServer } from "ws";
import { randomUUID } from "crypto";
import savesRouter from "./api/saves.js";
import profileRouter from "./api/profile.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Survival server aktif" });
});

app.use("/api/saves", savesRouter);
app.use("/api/profile", profileRouter);

const rooms = new Map();

function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, { clients: new Map() });
  }
  return rooms.get(roomId);
}

function cleanupRoom(roomId) {
  const room = rooms.get(roomId);
  if (!room || room.clients.size > 0) return;
  rooms.delete(roomId);
}

function buildSnapshot(room) {
  return Array.from(room.clients.values()).map((client) => ({
    id: client.id,
    name: client.name,
    position: client.position,
    rotationY: client.rotationY,
    hp: client.hp,
    level: client.level
  }));
}

function broadcastSnapshot(room) {
  const payload = JSON.stringify({
    type: "snapshot",
    payload: { players: buildSnapshot(room) }
  });

  for (const client of room.clients.values()) {
    if (client.ws.readyState === client.ws.OPEN) {
      client.ws.send(payload);
    }
  }
}

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", (ws) => {
  const session = {
    id: randomUUID(),
    ws,
    roomId: null,
    name: "Oyuncu",
    position: { x: 0, y: 1, z: 0 },
    rotationY: 0,
    hp: 100,
    level: 1
  };

  ws.send(JSON.stringify({ type: "welcome", payload: { selfId: session.id } }));

  ws.on("message", (raw) => {
    let msg = null;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === "join") {
      const roomId = String(msg.payload?.roomId || "default");
      session.roomId = roomId;
      session.name = String(msg.payload?.name || "Oyuncu");
      session.position = msg.payload?.position || session.position;
      session.rotationY = Number(msg.payload?.rotationY || 0);
      session.hp = Number(msg.payload?.hp || 100);
      session.level = Number(msg.payload?.level || 1);

      const room = getOrCreateRoom(roomId);
      room.clients.set(session.id, session);
      broadcastSnapshot(room);
      return;
    }

    if (msg.type === "state" && session.roomId) {
      session.position = msg.payload?.position || session.position;
      session.rotationY = Number(msg.payload?.rotationY || session.rotationY || 0);
      session.hp = Number(msg.payload?.hp || session.hp || 100);
      session.level = Number(msg.payload?.level || session.level || 1);
    }
  });

  ws.on("close", () => {
    if (!session.roomId) return;
    const room = rooms.get(session.roomId);
    if (!room) return;
    room.clients.delete(session.id);
    broadcastSnapshot(room);
    cleanupRoom(session.roomId);
  });
});

setInterval(() => {
  for (const room of rooms.values()) {
    broadcastSnapshot(room);
  }
}, 100);

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Server calisiyor: http://localhost:${PORT}`);
});
