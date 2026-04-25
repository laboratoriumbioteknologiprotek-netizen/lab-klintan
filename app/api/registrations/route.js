// app/api/registrations/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/auth";

// GET /api/registrations — List all (admin) or by email (public)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where = {};
    if (email) where.email = email;
    if (status && status !== "all") where.status = status;
    if (search) {
      where.OR = [
        { nama: { contains: search, mode: "insensitive" } },
        { kodeRegistrasi: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const registrations = await prisma.registration.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(registrations);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/registrations — Create new registration
export async function POST(request) {
  try {
    const data = await request.json();

    const registration = await prisma.registration.create({
      data: {
        nama: data.nama,
        email: data.email,
        hp: data.hp,
        institusi: data.institusi || null,
        kategori: data.kategori,
        layanan: data.layanan,
        jenisKegiatan: data.jenisKegiatan,
        catatan: data.catatan || null,
        status: "pending",
      },
    });

    return NextResponse.json(registration, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
