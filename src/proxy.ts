import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";

function hidden(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function proxy(request: NextRequest) {
  if (process.env.SITE_PUBLIC === "true") return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname === "/kod" || pathname === "/api/kod") return hidden(NextResponse.next());

  const code = process.env.SITE_ACCESS_CODE?.trim();
  const cookie = request.cookies.get(ACCESS_COOKIE)?.value;
  if (code && cookie && cookie === (await accessToken(code))) return hidden(NextResponse.next());

  const url = request.nextUrl.clone();
  url.pathname = "/kod";
  url.search = "";
  // Följer med till kodsidan, så att en delad länk (/?nr=101, /?runda=…) öppnas rätt efter inloggning.
  if (pathname !== "/" || search) url.searchParams.set("till", pathname + search);
  return hidden(NextResponse.redirect(url));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_vercel|brand/|favicon-64\\.png|apple-touch-icon\\.png|icon-192\\.png|icon-512\\.png|manifest\\.json|robots\\.txt|sw\\.js).*)",
  ],
};
