// app/api/stats/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/auth";

// GET /api/stats — Dashboard statistics (admin only)
export async function GET(request) {
  try {
    const adminData = getAdminFromRequest(request);
    if (!adminData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      totalPendaftar,
      totalAbsensi,
      totalOrders,
      pendingRegs,
      activeAbsensi,
      pendingOrders,
      recentRegs,
      recentAbsensi,
    ] = await Promise.all([
      prisma.registration.count(),
      prisma.attendance.count(),
      prisma.order.count(),
      prisma.registration.count({ where: { status: "pending" } }),
      prisma.attendance.count({ where: { status: "active" } }),
      prisma.order.count({ where: { status: "pending" } }),
      prisma.registration.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
      prisma.attendance.findMany({
        where: { status: "active" },
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      totalPendaftar,
      totalAbsensi,
      totalOrders,
      pendingRegs,
      activeAbsensi,
      pendingOrders,
      recentRegs,
      recentAbsensi,
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/stats — Reset all data (admin only)
export async function DELETE(request) {
  try {
    const adminData = getAdminFromRequest(request);
    if (!adminData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.order.deleteMany();
    await prisma.attendance.deleteMany();
    await prisma.registration.deleteMany();

    return NextResponse.json({ success: true, message: "Semua data berhasil dihapus" });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
