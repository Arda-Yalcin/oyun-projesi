export class MultiplayerClient {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.selfId = null;
    this.connected = false;
    this.remotePlayers = [];
    this.onSnapshot = null;
  }

  connect({ roomId, name, position, rotationY, hp, level }) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timeoutId = setTimeout(() => {
        if (settled) return;
        settled = true;
        if (this.ws) this.ws.close();
        reject(new Error("WebSocket timeout"));
      }, 3000);

      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        this.connected = true;
        this.send("join", { roomId, name, position, rotationY, hp, level });
        resolve();
      };

      this.ws.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        reject(new Error("WebSocket connection failed"));
      };

      this.ws.onmessage = (event) => {
        let msg = null;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }

        if (msg.type === "welcome") {
          this.selfId = msg.payload?.selfId || null;
          return;
        }

        if (msg.type === "snapshot") {
          const players = Array.isArray(msg.payload?.players) ? msg.payload.players : [];
          this.remotePlayers = players.filter((p) => p.id !== this.selfId);
          if (typeof this.onSnapshot === "function") {
            this.onSnapshot(this.remotePlayers);
          }
        }
      };

      this.ws.onclose = () => {
        this.connected = false;
      };
    });
  }

  sendState({ position, rotationY, hp, level }) {
    if (!this.connected) return;
    this.send("state", { position, rotationY, hp, level });
  }

  send(type, payload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type, payload }));
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.remotePlayers = [];
  }
}
