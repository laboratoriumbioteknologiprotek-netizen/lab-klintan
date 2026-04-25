// app/api/auth/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, signToken, hashPassword, getAdminFromRequest } from "@/lib/auth";

// POST /api/auth — Login admin
export async function POST(request) {
  try {
    const { username, password } = await request.json();

    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) {
      return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
    }

    const valid = await comparePassword(password, admin.password);
    if (!valid) {
      return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
    }

    const token = signToken({ id: admin.id, username: admin.username });
    return NextResponse.json({
      token,
      admin: { id: admin.id, username: admin.username, nama: admin.nama },
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PUT /api/auth — Change password
export async function PUT(request) {
  try {
    const adminData = getAdminFromRequest(request);
    if (!adminData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { newPassword } = await request.json();
    const hashed = await hashPassword(newPassword);

    await prisma.admin.update({
      where: { id: adminData.id },
      data: { password: hashed },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
