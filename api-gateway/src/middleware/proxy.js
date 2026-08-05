const HOP_BY_HOP_HEADERS = [
  "connection",
  "content-length",
  "host",
  "keep-alive",
  "transfer-encoding"
];

function forwardedHeaders(req) {
  const headers = {};

  Object.entries(req.headers).forEach(([key, value]) => {
    if (!HOP_BY_HOP_HEADERS.includes(key.toLowerCase())) {
      headers[key] = value;
    }
  });

  return headers;
}

module.exports = function createProxy(name, target) {
  return async (req, res) => {
    const url = `${target}/api/${name}${req.url === "/" ? "" : req.url}`;
    const hasBody = req.method !== "GET" && req.method !== "HEAD";

    try {
      const response = await fetch(url, {
        method: req.method,
        headers: forwardedHeaders(req),
        body: hasBody ? JSON.stringify(req.body ?? {}) : undefined
      });

      const text = await response.text();

      res.status(response.status);

      const contentType = response.headers.get("content-type");

      if (contentType) {
        res.set("content-type", contentType);
      }

      return res.send(text);
    } catch (error) {
      return res.status(502).json({
        success: false,
        message: `${name} service unavailable`,
        error: error.message
      });
    }
  };
};
