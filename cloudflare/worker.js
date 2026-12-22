// Serves the static build. Beyond that: send www and plain http to the one
// secure address, and answer byte-range requests for the clips, which Safari needs to play them.
const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    // cf-visitor only exists at Cloudflare's edge, so local http keeps working.
    const insecure = (request.headers.get("cf-visitor") || "").includes('"scheme":"http"');
    if (insecure || url.hostname.startsWith("www.")) {
      url.protocol = "https:";
      url.hostname = url.hostname.replace(/^www\./, "");
      return Response.redirect(url.toString(), 301);
    }
    const response = await env.ASSETS.fetch(request);
    const range = request.headers.get("range");
    if (!range || response.status !== 200 || !/\.(mp4|webm)$/.test(url.pathname)) return response;

    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2])) return response;
    const body = await response.arrayBuffer();
    const size = body.byteLength;
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    const headers = new Headers(response.headers);
    headers.set("accept-ranges", "bytes");
    if (start > end || start >= size) {
      headers.set("content-range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("content-range", `bytes ${start}-${end}/${size}`);
    headers.set("content-length", String(end - start + 1));
    return new Response(body.slice(start, end + 1), { status: 206, headers });
  },
};

export default worker;
