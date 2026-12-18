
export default async function handler(req, res) {
  console.log("FUNCTION EXECUTED:", req.url);

  const incomingUrl = new URL(
    req.url,
    "https://pahadi-rover-aqrx.vercel.app"
  );

  const pathname = incomingUrl.pathname;

  const target =
    "https://api.saharantechverse.com" +
    pathname +
    incomingUrl.search;

  console.log("BACKEND TARGET:", target);

  try {
    const response = await fetch(target, {
      method: req.method,
      headers: {
        Accept: "application/json",
      },
    });

    const data = await response.arrayBuffer();

    res.setHeader("Cache-Control", "no-store");

    if (response.headers.get("content-type")) {
      res.setHeader(
        "Content-Type",
        response.headers.get("content-type")
      );
    }

    return res
      .status(response.status)
      .send(req.method === "HEAD" ? undefined : Buffer.from(data));

  } catch (error) {
    console.error("PROXY ERROR:", error);

    return res.status(502).json({
      error: "Backend connection failed",
    });
  }
}
