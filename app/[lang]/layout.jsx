import "../globals.css";
import "./studio.css";
import "./navigation.css";
import "./phone.css";
import Topbar from "./Topbar";
import { notFound } from "next/navigation";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: "pl" }, { lang: "en" }];
}

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "pl") notFound();
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body className="bg-white text-gray-900 min-h-screen antialiased">
        <Topbar />
        <main id="start" className="pt-20">{children}</main>
      </body>
    </html>
  );
}
