export default {
  async fetch(request, env, ctx) {
    const { method, url } = request;
    const u = new URL(url);
    const path = u.pathname;

    // 跨域，允许你的前端网页调用
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (method === "OPTIONS") {
      return new Response(null, { headers });
    }

    // GET /api/:key 读取
    if (path.startsWith("/api/") && method === "GET") {
      const key = decodeURIComponent(path.slice(5));
      if (!key) return Response.json({ msg: "key不能为空" }, { status:400, headers });
      const val = await env.MY_KV.get(key);
      if (val === null) return Response.json({ success:false, msg:"Not Found" }, {status:404, headers});
      return new Response(val, { headers });
    }

    // PUT /api/:key 写入
    if (path.startsWith("/api/") && method === "PUT") {
      const key = decodeURIComponent(path.slice(5));
      const value = await request.text();
      await env.MY_KV.put(key, value);
      return Response.json({ success:true }, { headers });
    }

    // DELETE /api/:key 删除
    if (path.startsWith("/api/") && method === "DELETE") {
      const key = decodeURIComponent(path.slice(5));
      await env.MY_KV.delete(key);
      return Response.json({ success:true }, { headers });
    }

    // GET /list?prefix=xxx 列出keys
    if (path === "/list" && method === "GET") {
      const prefix = u.searchParams.get("prefix") || "";
      const list = await env.MY_KV.list({ prefix });
      return Response.json({ keys: list.keys.map(x => x.name) }, { headers });
    }

    return Response.json({msg:"路由不存在"}, {status:404, headers});
  }
};