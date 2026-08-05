const ACCOUNT_SERVICE_URL =
  process.env.ACCOUNT_SERVICE_URL || "http://localhost:4002";

class AccountServiceError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "AccountServiceError";
    this.status = status;
  }
}

async function request(path, options) {
  let response;

  try {
    response = await fetch(`${ACCOUNT_SERVICE_URL}${path}`, options);
  } catch (error) {
    throw new AccountServiceError(
      `Account service unreachable: ${error.message}`,
      502
    );
  }

  let body = {};

  try {
    body = await response.json();
  } catch {
    body = {};
  }

  if (!response.ok || body.success === false) {
    throw new AccountServiceError(
      body.message || "Account service request failed",
      response.status
    );
  }

  return body;
}

exports.AccountServiceError = AccountServiceError;

exports.getBalance = (accountNumber) =>
  request(`/api/account/balance/${encodeURIComponent(accountNumber)}`, {
    method: "GET"
  });

exports.deposit = (accountNumber, amount) =>
  request("/api/account/deposit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accountNumber, amount })
  });

exports.withdraw = (accountNumber, amount) =>
  request("/api/account/withdraw", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accountNumber, amount })
  });
