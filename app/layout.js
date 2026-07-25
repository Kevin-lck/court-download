import "./globals.css";

export const metadata = {
  title: "even",
  description: "记录与实验，生活、法律、科技与审美的交汇处。",
};

export const viewport = {
  themeColor: "#fefce8",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
