/**
 * Socket.io service for real-time pipeline progress.
 * Emits events to connected clients during video processing.
 */

let io = null;

/**
 * Initialize the socket service with a Socket.io server instance.
 * @param {import("socket.io").Server} socketIo
 */
const init = (socketIo) => {
  io = socketIo;

  io.on("connection", (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
};

/**
 * Emit a pipeline step update.
 * @param {number} step - Step number (1-4)
 * @param {string} label - Human-readable step label
 * @param {"loading"|"done"|"error"} status - Step status
 */
const emitStep = (step, label, status) => {
  if (io) {
    io.emit("pipeline:step", { step, label, status });
  }
};

/**
 * Emit pipeline completion.
 * @param {object} videoInfo - { videoId, title, chunks }
 */
const emitDone = (videoInfo) => {
  if (io) {
    io.emit("pipeline:done", videoInfo);
  }
};

/**
 * Emit pipeline error.
 * @param {string} message - Error message
 */
const emitError = (message) => {
  if (io) {
    io.emit("pipeline:error", { message });
  }
};

module.exports = { init, emitStep, emitDone, emitError };
