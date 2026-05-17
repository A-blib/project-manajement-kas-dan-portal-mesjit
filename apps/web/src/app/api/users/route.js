import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/server/auth/guards";
import {
  createUser,
  listRoles,
  listUsers,
} from "@/server/repositories/userRepository";

export async function GET() {
  const [{ users, source }, roles] = await Promise.all([listUsers(), listRoles()]);

  return NextResponse.json({
    users,
    roles,
    source,
  });
}

export async function POST(request) {
  try {
    await requireSuperAdmin();

    const payload = await request.json();

    if (
      !payload.name ||
      !payload.username ||
      !payload.email ||
      !payload.password ||
      !payload.role
    ) {
      return NextResponse.json(
        { message: "Nama, username, email, password, dan role wajib diisi." },
        { status: 400 },
      );
    }

    const result = await createUser(payload);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Gagal membuat user." },
      { status: 500 },
    );
  }
}
