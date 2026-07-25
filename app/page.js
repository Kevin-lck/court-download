"use client";

import { Scale, Search, Share2, Flower2, ArrowLeft, Download, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [step, setStep] = useState("input");
  const [files, setFiles] = useState([]);
  const [phone, setPhone] = useState("");
  const [phoneHint, setPhoneHint] = useState("");
  const [resolvedUrl, setResolvedUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setLoading(true); setError(""); setStep("loading");
    let courtUrl = input.trim();
    const m = input.match(/https?:\/\/zxfw\.court\.gov\.cn\S+/);
    if (m) courtUrl = m[0];
    try {
      const r = await fetch("/api/parse", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: courtUrl }),
      });
      const d = await r.json();
      if (r.status === 422 && d.needsPhone) {
        setResolvedUrl(d.resolvedUrl || courtUrl);
        setPhoneHint(d.hint || "\u8bf7\u8f93\u5165\u624b\u673a\u53f7\u540e\u516d\u4f4d");
        setStep("phone"); setLoading(false);
        return;
      }
      if (!r.ok) throw new Error(d.error || "\u8bf7\u6c42\u5931\u8d25");
      setFiles(d.files || []); setStep("results");
    } catch (e) { setError(e.message); setStep("input"); }
    finally { setLoading(false); }
  };

  const handlePhoneSubmit = async () => {
    if (phone.length !== 6) return;
    setLoading(true); setError(""); setStep("phone-loading");
    try {
      const r = await fetch("/api/parse", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: resolvedUrl, mm: phone }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "\u8bf7\u6c42\u5931\u8d25");
      setFiles(d.files || []); setStep("results");
    } catch (e) { setError(e.message); setStep("phone"); }
    finally { setLoading(false); }
  };

  const handleReset = () => { setStep("input"); setFiles([]); setError(""); setPhone(""); setInput(""); };
  const handleShare = () => {
    if (navigator.share) navigator.share({ url: window.location.href });
    else navigator.clipboard.writeText(window.location.href);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-amber-50 text-gray-900">
      <div className="pointer-events-none fixed inset-0 z-0 opacity-60">
        <div className="absolute -left-40 top-0 h-[30rem] w-[30rem] rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="absolute right-0 top-[20%] h-[28rem] w-[28rem] rounded-full bg-amber-300/20 blur-3xl" />
        <div className="grain-overlay" />
      </div>
      <div className="relative z-10">
        <main className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
          <section className="mb-8">
            <header className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-3 rounded-full border border-gray-300/60 px-4 py-2 text-sm text-gray-600">
                  <Scale className="h-4 w-4" />
                  <span className="tracking-[0.2em]">FANG LAWYER</span>
                </div>
              </div>
              <div>
                <h1 className="text-[clamp(2.2rem,5vw,3.4rem)] font-semibold text-gray-900">\u6cd5\u9662\u6587\u4e66\u6279\u91cf\u4e0b\u8f7d</h1>
                <p className="mt-3 max-w-2xl text-gray-500">\u7c98\u8d34\u77ed\u4fe1\u6216\u94fe\u63a5\uff0c\u83b7\u53d6\u9001\u8fbe\u6587\u4e66\u5217\u8868\u5e76\u4e0b\u8f7d\uff08\u9002\u7528\u4e8e\u6cd5\u9662\u201c\u4e00\u5f20\u7f51\u201d\u77ed\u4fe1\uff09</p>
              </div>
            </header>
          </section>
          {error && (
            <section className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-600">
              <p>{error}</p>
            </section>
          )}
          {step === "phone" || step === "phone-loading" ? (
            <section className="rounded-3xl border border-gray-200/70 bg-white/80 p-6 md:p-8">
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl text-gray-800">\u9700\u8981\u9a8c\u8bc1\u8eab\u4efd</h2>
                  <p className="mt-1 text-sm text-gray-500">{phoneHint}</p>
                </div>
                <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                  <ShieldCheck className="mb-1 inline-block h-4 w-4 opacity-75" />
                  \u8be5\u6cd5\u9662\u77ed\u4fe1\u5e73\u53f0\u4f7f\u7528\u624b\u673a\u53f7\u540e\u516d\u4f4d\u4f5c\u4e3a\u53d6\u4ef6\u5bc6\u7801</div>
                <label className="block text-sm text-gray-600">\u624b\u673a\u53f7\u540e\u516d\u4f4d</label>
                <input type="text" inputMode="numeric" maxLength={6} placeholder="\u4f8b\u5982\uff1a717504" value={phone}
                  onChange={(e) => { setError(""); setPhone(e.target.value.replace(/\D/g, "").slice(0, 6)); }}
                  onKeyDown={(e) => { if (e.key === "Enter") handlePhoneSubmit(); }}
                  disabled={step === "phone-loading"}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-3 py-2 text-base text-gray-800 tracking-[0.25em] shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-cyan-500/40 disabled:opacity-50"
                />
                <div className="flex gap-3">
                  <button onClick={handleReset} disabled={step === "phone-loading"}
                    className="inline-flex items-center gap-2 rounded-full border border-gray-300/60 px-4 py-2 text-sm text-gray-500 transition hover:border-cyan-500/50 hover:text-gray-800 flex-none">
                    <ArrowLeft className="h-4 w-4" />\u91cd\u65b0\u8f93\u5165</button>
                  <button onClick={handlePhoneSubmit} disabled={phone.length !== 6 || step === "phone-loading"}
                    className="inline-flex items-center justify-center gap-2 flex-1 whitespace-nowrap rounded-md px-6 py-2.5 text-sm font-medium text-gray-700 transition-all hover:bg-gray-100 border border-gray-200 outline-none focus-visible:ring-[3px] focus-visible:ring-cyan-500/40 disabled:pointer-events-none disabled:opacity-50">
                    {step === "phone-loading" ? "\u6b63\u5728\u9a8c\u8bc1..." : "\u786e\u8ba4\uff0c\u83b7\u53d6\u6587\u4ef6\u5217\u8868"}</button>
                </div>
              </div>
            </section>
          ) : step !== "results" ? (
            <section className="rounded-3xl border border-gray-200/70 bg-white/80 p-6 md:p-8">
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl text-gray-800">\u7c98\u8d34\u77ed\u4fe1\u6216\u94fe\u63a5</h2>
                  <p className="mt-1 text-sm text-gray-500">\u5c06\u81ea\u52a8\u8bc6\u522b\u5176\u4e2d\u7684\u6cd5\u9662\u6587\u4e66\u94fe\u63a5\uff0c\u5efa\u8bae\u7c98\u8d34\u5b8c\u6574\u77ed\u4fe1\u5185\u5bb9\u3002</p>
                </div>
                <textarea value={input} onChange={(e) => setInput(e.target.value)}
                  className="flex w-full min-h-[150px] resize-none rounded-2xl border border-gray-200 bg-white px-3 py-2 text-base text-gray-800 placeholder:text-gray-400 shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-cyan-500/40 disabled:opacity-50"
                  placeholder={"\u8bf7\u7c98\u8d34\u77ed\u4fe1\u6216\u94fe\u63a5...\n\u652f\u6301\u201c\u4e00\u5f20\u7f51\u201d\u77ed\u4fe1\uff08\u542b qdbh/sdbh \u53c2\u6570\uff09\n\u4e5f\u652f\u6301\u5e7f\u897f\u6cd5\u9662\u77ed\u4fe1\u5e73\u53f0\uff08sfsdw \u77ed\u94fe\u63a5\uff09"}
                  rows={6}
                />
                <button onClick={handleSubmit} disabled={loading || !input.trim()}
                  className="inline-flex items-center justify-center gap-2 w-full whitespace-nowrap rounded-md px-6 py-2.5 text-sm font-medium text-gray-700 transition-all hover:bg-gray-100 border border-gray-200 outline-none focus-visible:ring-[3px] focus-visible:ring-cyan-500/40 disabled:pointer-events-none disabled:opacity-50">
                  <Search className="mr-2 h-4 w-4" />
                  {loading ? "\u6b63\u5728\u89e3\u6790..." : "\u83b7\u53d6\u6587\u4ef6\u5217\u8868"}</button>
              </div>
            </section>
          ) : null}
          {step === "results" && files.length > 0 && (
            <section className="mt-6 rounded-3xl border border-gray-200/70 bg-white/80 p-6 md:p-8">
              <h3 className="mb-4 text-lg text-gray-800">\u6587\u4ef6\u5217\u8868</h3>
              <p className="mb-4 text-sm text-gray-500">{`\u5171 ${files.length} \u4e2a\u6587\u4ef6`}</p>
              <div className="space-y-3">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border border-gray-200/70 bg-gray-50 px-4 py-3 text-sm">
                    <span className="text-gray-800 truncate flex-1">{file.name}</span>
                    <span className="text-xs text-gray-400 mx-2">{file.ext.toUpperCase()}</span>
                    <button onClick={() => { const a = document.createElement("a"); a.href = file.url; a.download = file.name + "." + file.ext; document.body.appendChild(a); a.click(); document.body.removeChild(a); }}
                      className="rounded-full border border-cyan-500/40 px-3 py-1 text-cyan-600 transition hover:bg-cyan-50 flex-none">
                      <Download className="mr-1 h-3 w-3 inline" />\u4e0b\u8f7d</button>
                  </div>
                ))}
              </div>
              <button onClick={handleReset} className="mt-4 inline-flex items-center gap-2 rounded-full border border-gray-300/60 px-4 py-2 text-sm text-gray-500 transition hover:border-cyan-500/50 hover:text-gray-800">
                <ArrowLeft className="h-3.5 w-3.5" />\u91cd\u65b0\u8f93\u5165</button>
            </section>
          )}
          <section className="mt-8 grid gap-4 rounded-3xl border border-gray-200/70 bg-white/80 p-6 text-gray-600 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gray-400">\u8bf4\u660e</p>
              <p className="mt-3 max-w-2xl text-gray-500">\u6587\u4ef6\u4ece\u6cd5\u9662\u7cfb\u7edf\u83b7\u53d6\uff0c\u672c\u7ad9\u4e0d\u5b58\u50a8\u4efb\u4f55\u6587\u4e66\u5185\u5bb9\u3002</p>
            </div>
            <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
              <button onClick={handleShare} className="inline-flex items-center gap-2 rounded-full border border-gray-300/60 px-4 py-2 text-sm text-gray-500 transition hover:border-cyan-500/50 hover:text-gray-800">
                <Share2 className="h-4 w-4" />\u5206\u4eab\u7f51\u7ad9</button>
              <div className="group relative inline-flex items-center text-sm text-gray-500">
                <span className="inline-flex cursor-default items-center gap-2 rounded-full border border-gray-300/60 px-4 py-2 transition group-hover:border-cyan-500/50 group-hover:text-gray-800">
                  <Flower2 className="h-4 w-4" />\u6295\u5582\u4f5c\u8005</span>
                <div className="pointer-events-none absolute right-0 top-full z-20 hidden pt-2 group-hover:block">
                  <div className="w-56 rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
                    <p className="text-center text-xs text-gray-400">\u626b\u7801\u6295\u5582\u4f5c\u8005</p>
                    <div className="mt-2 flex items-center justify-center">
                      <div className="h-44 w-44 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs text-center leading-relaxed">\u6536\u6b3e\u7801<br/>(\u66ff\u6362\u4e3a\u4f60\u7684\u56fe\u7247)</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
      <footer className="relative mt-12 border-t border-gray-200 pb-12 pt-10">
        <div className="mx-auto flex max-w-6xl px-4 text-sm text-gray-400 md:px-6">
          <p className="text-sm text-gray-400">&copy; 2026 even. All rights reserved.</p>
        </div>
      </footer>
      <style jsx global>{`
        .grain-overlay {
          position: absolute;
          inset: 0;
          opacity: 0.03;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 256px 256px;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}