import { NextRequest, NextResponse } from "next/server";
import { eskomFetch } from "@/lib/eskom";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    return NextResponse.json(
      await eskomFetch(`/area?id=${encodeURIComponent(id)}`),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load area schedule",
      },
      { status: 502 },
    );
  }
}
