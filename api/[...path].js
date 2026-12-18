
export default async function handler(req, res) {
  // Allow only GET and HEAD requests for public endpoints
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    // Read incoming request URL
    const incomingUrl = new URL(
      req.url,
      "https://pahadi-rover-aqrx.vercel.app"
    );

    const pathname = incomingUrl.pathname;
    const search = incomingUrl.search;

    // Debug incoming request
    console.log("[PROXY DEBUG]", {
      method: req.method,
      url: req.url,
      pathname,
      search,
    });

    // Allow public API endpoints
    const allowed =
      pathname.startsWith("/api/rooms/") ||
      pathname.startsWith("/api/cafe/categories/");

    if (!allowed) {
      console.error("[PROXY BLOCKED]", pathname);

      return res.status(404).json({
        error: "API route not found",
      });
    }

    // Build backend URL
    const target =
      "https://api.saharantechverse.com" +
      pathname +
      search;

    console.log("[PROXY TARGET]", target);

    // Forward request to Django backend
    const response = await fetch(target, {
      method: req.method,
      headers: {
        Accept: req.headers.accept || "application/json",
      },
    });

    // Log backend response
    console.log("[BACKEND RESPONSE]", {
      status: response.status,
      statusText: response.statusText,
      url: response.url,
    });

    // Forward response headers
    const contentType = response.headers.get("content-type");
    const cacheControl = response.headers.get("cache-control");

    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    if (contentType) {
      res.setHeader("Content-Type", contentType);
    }

    // Read backend response
    const data = await response.arrayBuffer();

    // Return backend response
    return res
      .status(response.status)
      .send(
        req.method === "HEAD"
          ? undefined
          : Buffer.from(data)
      );

  } catch (error) {
    console.error("[API Proxy Error]", error);

    return res.status(502).json({
      error: "Could not connect to backend API",
      message: error.message,
    });
  }
}
