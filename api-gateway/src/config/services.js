module.exports = {
  auth: process.env.AUTH_SERVICE_URL || "http://localhost:4001",
  account: process.env.ACCOUNT_SERVICE_URL || "http://localhost:4002",
  transaction: process.env.TRANSACTION_SERVICE_URL || "http://localhost:4003"
};
