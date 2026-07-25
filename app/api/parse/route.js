export async function POST(request) {
  try {
    const { url, mm } = await request.json();
    if (!url || typeof url !== "string") {
      return Response.json({ error: "请提供文书链接" }, { status: 400 });
    }

    // 从 URL hash 中提取参数
    const hashMatch = url.match(/#.*\?(.+)$/);
    if (!hashMatch) {
      return Response.json({ error: "无法解析文书链接参数" }, { status: 400 });
    }

    // 解析 URL 参数
    const params = new URLSearchParams(hashMatch[1]);
    const qdbh = params.get("qdbh");
    const sdbh = params.get("sdbh");
    const sdsin = params.get("sdsin");

    if (!qdbh || !sdbh) {
      return Response.json({ error: "缺少 qdbh 或 sdbh 参数" }, { status: 400 });
    }

    // 调用人民法院在线服务平台 API
    const courtApiUrl = "https://zxfw.court.gov.cn/zxfw-api/gateway/api/v1/ajkj/wssd/getWssdDetail";
    
    const courtResponse = await fetch(courtApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      body: JSON.stringify({
        qdbh: qdbh,
        sdbh: sdbh,
        sdsin: sdsin || "",
        ...(mm ? { mm } : {})
      })
    });

    if (!courtResponse.ok) {
      const errorText = await courtResponse.text();
      console.error("Court API error:", courtResponse.status, errorText);
      
      // 如果返回 401，可能需要登录（原站有处理手机号验证的逻辑）
      if (courtResponse.status === 401) {
        return Response.json({
          needsPhone: true,
          hint: "该法院短信平台需要手机号后六位验证",
          resolvedUrl: url,
          ...(courtResponse.status === 422 ? { hint: "验证失败，请重试" } : {})
        }, { status: 422 });
      }
      
      return Response.json({ error: "法院系统请求失败" }, { status: 502 });
    }

    const data = await courtResponse.json();

    // 解析法院返回的数据，提取文件列表
    // 根据法院 API 的实际返回结构调整
    const files = [];
    
    // 尝试提取文件列表 —— 根据 API 实际返回格式可能需要调整
    if (data && data.data) {
      const documents = data.data.wssdList || data.data.list || data.data.documents || [];
      for (const doc of documents) {
        files.push({
          name: doc.c_wsmc || doc.wsmc || doc.title || "未命名文书",
          url: doc.wjlj || doc.url || doc.downloadUrl || "",
          ext: (doc.c_wjgs || doc.wjgs || "pdf").replace(/^\./, "")
        });
      }
    }

    if (files.length === 0) {
      return Response.json({ error: "未找到可下载的文书文件" }, { status: 404 });
    }

    return Response.json({
      success: true,
      count: files.length,
      files,
    });
  } catch (err) {
    console.error("Parse error:", err.message);
    return Response.json({ error: "服务器错误: " + err.message }, { status: 500 });
  }
}
