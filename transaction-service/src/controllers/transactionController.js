const axios = require("axios");
const Transaction = require("../models/Transaction");

const ACCOUNT_SERVICE_URL = process.env.ACCOUNT_SERVICE_URL || "http://localhost:4002";

async function performTransaction(type, req, res) {
  try {
    const { accountNumber, amount } = req.body;

    if (!accountNumber || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Account number and amount are required"
      });
    }

    const numericAmount = Number(amount);

    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0"
      });
    }

    const endpoint = type === "deposit" ? "deposit" : "withdraw";

    const response = await axios.post(
      `${ACCOUNT_SERVICE_URL}/api/account/${endpoint}`,
      { accountNumber, amount: numericAmount },
      { validateStatus: () => true }
    );

    if (!response.data || response.data.success !== true) {
      return res.status(response.status).json(response.data);
    }

    const transaction = await Transaction.create({
      accountNumber,
      type: type === "deposit" ? "deposit" : "withdrawal",
      amount: numericAmount,
      balanceAfter: response.data.account.balance
    });

    return res.json({
      success: true,
      message: response.data.message,
      account: response.data.account,
      transaction
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `${type} failed`,
      error: error.message
    });
  }
}

exports.deposit = (req, res) => performTransaction("deposit", req, res);
exports.withdraw = (req, res) => performTransaction("withdrawal", req, res);

exports.history = async (req, res) => {
  try {
    const { accountNumber } = req.params;

    const transactions = await Transaction.find({ accountNumber })
      .sort({ createdAt: -1 })
      .limit(Number(req.query.limit) || 20);

    return res.json({ success: true, transactions });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load transaction history",
      error: error.message
    });
  }
};
