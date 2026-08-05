const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["deposit", "withdraw", "transfer"],
    required: true
  },
  accountNumber: {
    type: String,
    required: true
  },
  toAccountNumber: {
    type: String
  },
  amount: {
    type: Number,
    required: true
  },
  balanceAfter: {
    type: Number
  },
  status: {
    type: String,
    enum: ["completed", "compensation_failed"],
    default: "completed"
  },
  error: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Transaction", transactionSchema);
