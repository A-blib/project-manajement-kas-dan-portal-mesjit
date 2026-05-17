import { NextResponse } from "next/server";
import {
  getPortalContent,
  updatePortalContent,
} from "@/server/repositories/portalRepository";
import { requireAuthenticatedUser } from "@/server/auth/guards";

export async function GET() {
  const result = await getPortalContent();

  return NextResponse.json(result);
}

export async function PUT(request) {
  try {
    await requireAuthenticatedUser();

    const content = await request.json();
    const result = await updatePortalContent(content);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        message: error.message || "Gagal menyimpan konten portal.",
      },
      { status: 500 },
    );
  }
}
