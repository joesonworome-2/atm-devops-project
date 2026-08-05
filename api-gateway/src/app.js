const express = require("express");
const cors = require("cors");

const services = require("./config/services");
const createProxy = require("./middleware/proxy");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "api-gateway", status: "running", services });
});

Object.entries(services).forEach(([name, target]) => {
  app.use(`/api/${name}`, createProxy(name, target));
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
