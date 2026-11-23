import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { getReading } from "@/lib/readings";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  }

  const { id } = await params;
  // Someone else's reading answers 404 too, so ids can't be probed
  const reading = await getReading(id, user.id);

  if (!reading) {
    return NextResponse.json({ error: "Reading not found" }, { status: 404 });
  }

  return NextResponse.json(reading);
}

// TODO: PATCH (notes) / DELETE, scoped to the owner like GET
const notImplemented = () =>
  NextResponse.json({ error: "Not implemented" }, { status: 501 });

export { notImplemented as PATCH, notImplemented as DELETE };
