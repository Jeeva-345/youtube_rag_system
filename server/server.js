/**
 * Server entry point.
 * Sets up Express, Socket.io, and MongoDB connection.
 */

require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const connectDB = require("./config/db");
const socketService = require("./services/socketService");

const PORT = process.env.PORT || 5000;

// ── Create HTTP Server ──────────────────────────────────────
const server = http.createServer(app);

// ── Setup Socket.io ─────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Initialize socket service
socketService.init(io);

// ── Connect to MongoDB & Start Server ───────────────────────
const start = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`\n🚀 YouTube RAG Server running on port ${PORT}`);
    console.log(`   API:    http://localhost:${PORT}/api`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Socket: ws://localhost:${PORT}\n`);
  });
};

start();
