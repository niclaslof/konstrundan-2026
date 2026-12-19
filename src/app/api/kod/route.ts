import { NextResponse } from "next/server";
import { ACCESS_COOKIE, accessToken, safeNext } from "@/lib/access";

export async function POST(request: Request) {
  const form = await request.formData();
  const given = String(form.get("kod") ?? "").trim();
  const next = safeNext(form.get("till"));
  // Ett mellanslag eller radbrott som följt med när koden klistrades in i Vercel ska inte låsa ute någon.
  const code = process.env.SITE_ACCESS_CODE?.trim();

  if (!code || given.toLowerCase() !== code.toLowerCase()) {
    const back = new URL("/kod", request.url);
    back.searchParams.set("fel", "1");
    if (next !== "/") back.searchParams.set("till", next);
    return NextResponse.redirect(back, 303);
  }

  const response = NextResponse.redirect(new URL(next, request.url), 303);
  response.cookies.set(ACCESS_COOKIE, await accessToken(code), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  return response;
}
