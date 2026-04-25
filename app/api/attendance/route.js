// app/api/attendance/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/attendance
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const search = searchParams.get("search");

    const where = {};
    if (email) where.email = email;
    if (search) {
      where.OR = [
        { nama: { contains: search, mode: "insensitive" } },
        { kodeAbsensi: { contains: search, mode: "insensitive" } },
      ];
    }

    const attendance = await prisma.attendance.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(attendance);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/attendance — Check-in
export async function POST(request) {
  try {
    const data = await request.json();

    const attendance = await prisma.attendance.create({
      data: {
        nama: data.nama,
        email: data.email,
        tanggal: data.tanggal,
        masuk: data.masuk,
        ruangan: data.ruangan,
        kegiatan: data.kegiatan,
        apd: JSON.stringify(data.apd),
        status: "active",
        registrationId: data.registrationId || null,
      },
    });

    return NextResponse.json(attendance, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
