const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  accountNumber: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ["deposit", "withdrawal"],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  balanceAfter: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Transaction", transactionSchema);
