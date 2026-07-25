export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileUrl = searchParams.get("url");

    if (!fileUrl) {
      return new Response("缺少 url 参数", { status: 400 });
    }

    // 代理下载法院文件
    const response = await fetch(fileUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
      }
    });

    if (!response.ok) {
      return new Response("文件下载失败", { status: 502 });
    }

    // 获取文件内容并返回
    const blob = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const fileName = searchParams.get("name") || "文书.pdf";

    return new Response(blob, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (err) {
    console.error("Proxy error:", err.message);
    return new Response("代理错误: " + err.message, { status: 500 });
  }
}
