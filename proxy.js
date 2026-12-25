import { NextResponse } from "next/server";
import { chooseLanguage } from "./app/language.mjs";

export function proxy(request) {
  const url = request.nextUrl.clone();
  const lang = chooseLanguage(
    request.cookies.get("wpi-lang")?.value,
    request.headers.get("accept-language") || "",
    request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || ""
  );
  url.pathname = "/" + lang + (url.pathname === "/" ? "" : url.pathname);
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/", "/build", "/projects", "/about", "/contact", "/costestimator"] };
