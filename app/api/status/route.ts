import { NextResponse } from "next/server";
import { eskomFetch } from "@/lib/eskom";
export async function GET() {
  try {
    const data = await eskomFetch("/status");
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to load status",
      },
      { status: 502 },
    );
  }
}
