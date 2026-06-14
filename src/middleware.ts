import { defineMiddleware } from "astro:middleware";
import { env } from "cloudflare:workers";

export const onRequest = defineMiddleware(async (context, next) => {
  // Get the origin host from environment variable
  const originHost = (env as Record<string, string>)?.ORIGIN_HOST;

  // If no ORIGIN_HOST configured, just render the Astro page (error page mode via ?code=)
  if (!originHost) {
    return next();
  }

  // Build origin URL — same path/query, different host
  const originUrl = new URL(context.request.url);
  originUrl.protocol = "https:";
  originUrl.hostname = originHost;
  originUrl.port = "";

  try {
    // Proxy the request to the origin server (through the tunnel)
    const originResponse = await fetch(
      new Request(originUrl.toString(), {
        method: context.request.method,
        headers: context.request.headers,
        body:
          context.request.method !== "GET" && context.request.method !== "HEAD"
            ? context.request.body
            : undefined,
        redirect: "manual",
      })
    );

    // If origin responds successfully, pass the response through
    if (originResponse.status < 400) {
      return new Response(originResponse.body, {
        status: originResponse.status,
        statusText: originResponse.statusText,
        headers: originResponse.headers,
      });
    }

    // Origin returned an error — store the code and render the error page
    const errorCode = originResponse.status;
    const errorUrl = new URL(context.request.url);
    // Rewrite to index page with error code
    errorUrl.pathname = "/";
    errorUrl.searchParams.set("code", errorCode.toString());

    // Rewrite the request internally
    context.locals.errorCode = errorCode;
    return next();
  } catch (e) {
    // Fetch completely failed — tunnel/PC is down
    context.locals.errorCode = 521;
    return next();
  }
});
