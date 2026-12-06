import { NextRequest, NextResponse } from "next/server";
import { eskomFetch } from "@/lib/eskom";
export async function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get("text")?.trim();
  if (!text || text.length < 2) return NextResponse.json({ areas: [] });
  try {
    return NextResponse.json(
      await eskomFetch(`/areas_search?text=${encodeURIComponent(text)}`),
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Area search failed" },
      { status: 502 },
    );
  }
}
