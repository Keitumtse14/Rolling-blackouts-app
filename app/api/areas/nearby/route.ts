import { NextRequest, NextResponse } from "next/server";
import { eskomFetch } from "@/lib/eskom";
export async function GET(request: NextRequest) {
  const lat = request.nextUrl.searchParams.get("lat");
  const lon = request.nextUrl.searchParams.get("lon");
  if (
    !lat ||
    !lon ||
    !Number.isFinite(Number(lat)) ||
    !Number.isFinite(Number(lon))
  )
    return NextResponse.json(
      { error: "Valid latitude and longitude are required." },
      { status: 400 },
    );
  try {
    return NextResponse.json(
      await eskomFetch(
        `/areas_nearby?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
      ),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Location lookup failed",
      },
      { status: 502 },
    );
  }
}
