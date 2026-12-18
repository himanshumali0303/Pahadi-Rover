export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const incomingUrl = new URL(req.url, "https://pahadi-rover.vercel.app");

    const pathname = incomingUrl.pathname;

    // Allow only the public API endpoints needed by the frontend.
    const allowed =
      pathname.startsWith("/api/rooms/") ||
      pathname.startsWith("/api/cafe/categories/");

    if (!allowed) {
      return res.status(404).json({
        error: "API route not found",
      });
    }

    const target =
      "https://api.saharantechverse.com" + pathname + incomingUrl.search;

    const response = await fetch(target, {
      method: req.method,
      headers: {
        Accept: req.headers.accept || "application/json",
      },
    });

    const contentType = response.headers.get("content-type");
    const cacheControl = response.headers.get("cache-control");

    if (contentType) {
      res.setHeader("Content-Type", contentType);
    }

    if (cacheControl) {
      res.setHeader("Cache-Control", cacheControl);
    }

    const data = await response.arrayBuffer();

    return res
      .status(response.status)
      .send(req.method === "HEAD" ? undefined : Buffer.from(data));
  } catch (error) {
    console.error("[API Proxy Error]", error);

    return res.status(502).json({
      error: "Could not connect to backend API",
    });
  }
}
