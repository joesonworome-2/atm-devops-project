const Transaction = require("../models/Transaction");
const accountClient = require("../services/accountClient");

function parseAmount(amount) {
  const numericAmount = Number(amount);

  if (Number.isNaN(numericAmount) || numericAmount <= 0) {
    return null;
  }

  return numericAmount;
}

function handleError(res, error, message) {
  const status = error.name === "AccountServiceError" ? error.status : 500;

  return res.status(status || 500).json({
    success: false,
    message,
    error: error.message
  });
}

exports.deposit = async (req, res) => {
  const { accountNumber, amount } = req.body;

  if (!accountNumber || amount === undefined) {
    return res.status(400).json({
      success: false,
      message: "Account number and amount are required"
    });
  }

  const numericAmount = parseAmount(amount);

  if (numericAmount === null) {
    return res.status(400).json({
      success: false,
      message: "Amount must be greater than 0"
    });
  }

  try {
    const result = await accountClient.deposit(accountNumber, numericAmount);

    const transaction = await Transaction.create({
      type: "deposit",
      accountNumber,
      amount: numericAmount,
      balanceAfter: result.account.balance
    });

    return res.json({
      success: true,
      message: "Deposit successful",
      transaction
    });
  } catch (error) {
    return handleError(res, error, "Deposit failed");
  }
};

exports.withdraw = async (req, res) => {
  const { accountNumber, amount } = req.body;

  if (!accountNumber || amount === undefined) {
    return res.status(400).json({
      success: false,
      message: "Account number and amount are required"
    });
  }

  const numericAmount = parseAmount(amount);

  if (numericAmount === null) {
    return res.status(400).json({
      success: false,
      message: "Amount must be greater than 0"
    });
  }

  try {
    const result = await accountClient.withdraw(accountNumber, numericAmount);

    const transaction = await Transaction.create({
      type: "withdraw",
      accountNumber,
      amount: numericAmount,
      balanceAfter: result.account.balance
    });

    return res.json({
      success: true,
      message: "Withdrawal successful",
      transaction
    });
  } catch (error) {
    return handleError(res, error, "Withdrawal failed");
  }
};

exports.transfer = async (req, res) => {
  const { fromAccountNumber, toAccountNumber, amount } = req.body;

  if (!fromAccountNumber || !toAccountNumber || amount === undefined) {
    return res.status(400).json({
      success: false,
      message:
        "Source account, destination account and amount are required"
    });
  }

  if (fromAccountNumber === toAccountNumber) {
    return res.status(400).json({
      success: false,
      message: "Cannot transfer to the same account"
    });
  }

  const numericAmount = parseAmount(amount);

  if (numericAmount === null) {
    return res.status(400).json({
      success: false,
      message: "Amount must be greater than 0"
    });
  }

  try {
    await accountClient.getBalance(toAccountNumber);
  } catch (error) {
    return handleError(res, error, "Transfer failed");
  }

  let withdrawal;

  try {
    withdrawal = await accountClient.withdraw(fromAccountNumber, numericAmount);
  } catch (error) {
    return handleError(res, error, "Transfer failed");
  }

  try {
    await accountClient.deposit(toAccountNumber, numericAmount);
  } catch (error) {
    try {
      await accountClient.deposit(fromAccountNumber, numericAmount);
    } catch (compensationError) {
      await Transaction.create({
        type: "transfer",
        status: "compensation_failed",
        accountNumber: fromAccountNumber,
        toAccountNumber,
        amount: numericAmount,
        balanceAfter: withdrawal.account.balance,
        error: compensationError.message
      });

      return handleError(
        res,
        compensationError,
        "Transfer failed and the debited funds could not be returned; " +
          "manual reconciliation required"
      );
    }

    return handleError(res, error, "Transfer failed and was rolled back");
  }

  const transaction = await Transaction.create({
    type: "transfer",
    accountNumber: fromAccountNumber,
    toAccountNumber,
    amount: numericAmount,
    balanceAfter: withdrawal.account.balance
  });

  return res.json({
    success: true,
    message: "Transfer successful",
    transaction
  });
};

exports.history = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    const limit = Math.min(Number(req.query.limit) || 20, 100);

    const transactions = await Transaction.find({
      $or: [
        { accountNumber },
        { toAccountNumber: accountNumber, status: "completed" }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.json({
      success: true,
      count: transactions.length,
      transactions
    });
  } catch (error) {
    return handleError(res, error, "Failed to get transaction history");
  }
};
