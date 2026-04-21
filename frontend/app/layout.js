import "./globals.css";

export const metadata = {
  title: "Researcify AI — Intelligent Research Assistant & Document Generator",
  description:
    "Automate research, generate multi-format content, and refine with AI-powered feedback loops. Built with LangGraph, RAG, and Human-in-the-Loop.",
  keywords: ["AI", "research", "document generator", "LangGraph", "RAG"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
