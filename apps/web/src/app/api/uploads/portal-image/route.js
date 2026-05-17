import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/server/auth/guards";
import { uploadPortalImage } from "@/server/services/uploadService";

export async function POST(request) {
  try {
    await requireAuthenticatedUser();

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder") || "portal";
    const result = await uploadPortalImage(file, folder);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        message: error.message || "Gagal upload gambar.",
      },
      { status: 500 },
    );
  }
}
