import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import {
  createReading,
  InvalidReadingInput,
  parseReadingRequest,
} from "@/lib/readings";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const reading = await createReading(user.id, parseReadingRequest(body));

    return NextResponse.json(reading, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidReadingInput) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
