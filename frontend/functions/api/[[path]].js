export async function onRequest({ request, env }) {
    const renderUrl = env.PREPOK_RENDER_URL?.trim();
    const gateway = renderUrl && URL.canParse(renderUrl) ? new URL(renderUrl) : null;
    if (gateway?.protocol !== "https:" || gateway.href !== `${gateway.origin}/`) {
        return Response.json({ message: "The PrepOk backend is unavailable." }, {
            status: 503,
            headers: { "Cache-Control": "no-store" },
        });
    }

    const url = new URL(request.url);
    gateway.pathname = url.pathname;
    gateway.search = url.search;
    return fetch(new Request(gateway, request), { redirect: "manual" });
}
