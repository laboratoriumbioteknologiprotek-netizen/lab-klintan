// app/api/orders/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/orders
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
        { kodeOrder: { contains: search, mode: "insensitive" } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/orders — Create order
export async function POST(request) {
  try {
    const data = await request.json();

    const order = await prisma.order.create({
      data: {
        nama: data.nama,
        email: data.email,
        layanan: data.layanan,
        jumlahSampel: data.jumlahSampel,
        total: data.total,
        status: "pending",
        registrationId: data.registrationId || null,
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
