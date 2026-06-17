const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ChatSession",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    sources: [
      {
        timestamp: String,
        text_preview: String,
        youtube_link: String,
        score: Number,
      },
    ],
  },
  {
    timestamps: true, // adds createdAt
  }
);

module.exports = mongoose.model("Message", messageSchema);
