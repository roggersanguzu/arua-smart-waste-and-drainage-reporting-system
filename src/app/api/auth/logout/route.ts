import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ data: { signedOut: true } });
  response.cookies.set("arua_session", "", { httpOnly: true, expires: new Date(0), path: "/" });
  return response;
}
