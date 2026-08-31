require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 4000;

const SERVICES = {
  auth: process.env.AUTH_SERVICE_URL || "http://localhost:4001",
  account: process.env.ACCOUNT_SERVICE_URL || "http://localhost:4002",
  transaction: process.env.TRANSACTION_SERVICE_URL || "http://localhost:4003"
};

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "api-gateway", status: "running" });
});

app.get("/health/services", async (req, res) => {
  const entries = await Promise.all(
    Object.entries(SERVICES).map(async ([name, baseUrl]) => {
      try {
        const response = await axios.get(`${baseUrl}/health`, { timeout: 3000 });
        return [name, response.data];
      } catch (error) {
        return [name, { service: name, status: "unreachable", error: error.message }];
      }
    })
  );

  res.json({ service: "api-gateway", services: Object.fromEntries(entries) });
});

function proxy(prefix, baseUrl) {
  app.use(prefix, async (req, res) => {
    try {
      const response = await axios({
        method: req.method,
        url: `${baseUrl}${prefix}${req.url === "/" ? "" : req.url}`,
        data: req.body,
        headers: { "Content-Type": "application/json" },
        validateStatus: () => true
      });

      return res.status(response.status).json(response.data);
    } catch (error) {
      return res.status(502).json({
        success: false,
        message: `Upstream service unavailable: ${prefix}`,
        error: error.message
      });
    }
  });
}

proxy("/api/auth", SERVICES.auth);
proxy("/api/account", SERVICES.account);
proxy("/api/transaction", SERVICES.transaction);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
  });
}

module.exports = app;
