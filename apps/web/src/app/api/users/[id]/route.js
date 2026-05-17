import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/server/auth/guards";
import {
  deleteUser,
  updateUser,
} from "@/server/repositories/userRepository";

export async function PATCH(request, { params }) {
  try {
    await requireSuperAdmin();

    const { id } = await params;
    const payload = await request.json();

    if (
      !payload.name ||
      !payload.username ||
      !payload.email ||
      !payload.role ||
      !payload.status
    ) {
      return NextResponse.json(
        { message: "Nama, username, email, role, dan status wajib diisi." },
        { status: 400 },
      );
    }

    const result = await updateUser(id, payload);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Gagal mengubah user." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireSuperAdmin();

    const { id } = await params;
    const result = await deleteUser(id);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Gagal menghapus user." },
      { status: 500 },
    );
  }
}
