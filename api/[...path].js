export default async function handler(req, res) {
  const method = req.method;

  if (method !== "GET" && method !== "HEAD") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const incomingUrl = new URL(
      req.url,
      "https://pahadi-rover-aqrx.vercel.app",
    );

    const pathname = incomingUrl.pathname;

    console.log("[API PROXY]", {
      method,
      pathname,
      search: incomingUrl.search,
    });

    if (pathname.includes("/cafe/")) {
      console.log("CAFE ROUTE REACHED");
    }
    const allowedPaths = ["/api/rooms/", "/api/cafe/categories/"];

    const isAllowed = allowedPaths.some(
      (path) => pathname === path || pathname.startsWith(path),
    );

    if (!isAllowed) {
      return res.status(404).json({
        error: "API route not allowed",
        pathname,
      });
    }

    const target =
      "https://api.saharantechverse.com" + pathname + incomingUrl.search;

    const response = await fetch(target, {
      method,
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type");

    res.status(response.status);

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

    if (contentType) {
      res.setHeader("Content-Type", contentType);
    }

    if (method === "HEAD") {
      return res.end();
    }

    const data = await response.arrayBuffer();

    return res.send(Buffer.from(data));
  } catch (error) {
    console.error("[API PROXY ERROR]", error);

    return res.status(502).json({
      error: "Backend connection failed",
      message: error.message,
    });
  }
}
