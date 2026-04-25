// app/admin/page.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { auth, registrations, attendance, orders, stats, downloadCSV } from "@/lib/api";
import { STATUS_MAP, formatDate, formatDateLong, formatRp } from "@/lib/constants";

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold" style={{ color: s.color, background: s.bg }}>{s.label}</span>;
}

// ── Login ──
function AdminLogin({ onLogin }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true); setErr("");
    try {
      const data = await auth.login(u, p);
      auth.setToken(data.token);
      onLogin(data.admin);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center font-body" style={{ background: "linear-gradient(135deg, #053D2B, #0A6847)" }}>
      <div className="bg-white rounded-2xl p-8 w-96 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#E6F2ED] flex items-center justify-center mx-auto mb-3 text-xl">🛡️</div>
          <h2 className="font-display text-xl font-extrabold">Admin Panel</h2>
          <p className="text-xs text-gray-400 mt-1">Lab Klinik Tanaman — Universitas Andalas</p>
        </div>
        {err && <div className="bg-red-50 text-red-700 rounded-lg px-3 py-2 text-xs text-center mb-3">{err}</div>}
        <div className="mb-3">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Username</label>
          <input value={u} onChange={e => setU(e.target.value)} placeholder="admin" className="w-full px-3.5 py-2.5 rounded-lg border-[1.5px] border-gray-200 text-sm outline-none" />
        </div>
        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Password</label>
          <input type="password" value={p} onChange={e => setP(e.target.value)} placeholder="••••••••" className="w-full px-3.5 py-2.5 rounded-lg border-[1.5px] border-gray-200 text-sm outline-none"
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>
        <button onClick={handleLogin} disabled={!u || !p || loading}
          className="w-full py-2.5 bg-[#0A6847] text-white rounded-lg text-sm font-semibold disabled:opacity-40">
          {loading ? "Memuat..." : "Masuk"}
        </button>
        <p className="text-center mt-3 text-[10px] text-gray-300">Default: admin / admin123</p>
      </div>
    </div>
  );
}

// ── Dashboard ──
export default function AdminPage() {
  const [admin, setAdmin] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [data, setData] = useState({ regs: [], atts: [], ords: [], stats: {} });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);

  // Check existing token on mount
  useEffect(() => {
    const token = auth.getToken();
    if (token) {
      // Try to load data — if token is valid it'll work
      setAdmin({ nama: "Admin" });
    }
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [regs, atts, ords, st] = await Promise.all([
        registrations.list(), attendance.list(), orders.list(), stats.get()
      ]);
      setData({ regs, atts, ords, stats: st });
    } catch (e) {
      // Token might be expired
      if (e.message === "Unauthorized") { auth.clearToken(); setAdmin(null); }
    }
    setLoading(false);
  }, []);

  useEffect(() => { if (admin) reload(); }, [admin, reload]);

  if (!admin) return <AdminLogin onLogin={a => setAdmin(a)} />;

  const sideItems = [
    { key: "dashboard", label: "Dashboard", emoji: "📊" },
    { key: "registrasi", label: "Pendaftaran", emoji: "👥" },
    { key: "absensi", label: "Absensi", emoji: "📋" },
    { key: "orders", label: "Jasa Uji", emoji: "🧪" },
    { key: "settings", label: "Pengaturan", emoji: "⚙️" },
  ];

  const pendingRegs = data.regs.filter(r => r.status === "pending").length;
  const activeAtts = data.atts.filter(a => a.status === "active").length;
  const pendingOrds = data.ords.filter(o => o.status === "pending").length;

  const filteredRegs = data.regs.filter(r => {
    const ms = !search || r.nama?.toLowerCase().includes(search.toLowerCase()) || r.kodeRegistrasi?.toLowerCase().includes(search.toLowerCase());
    const mf = filter === "all" || r.status === filter;
    return ms && mf;
  });

  const filteredAtts = data.atts.filter(r => !search || r.nama?.toLowerCase().includes(search.toLowerCase()));
  const filteredOrds = data.ords.filter(r => {
    const ms = !search || r.nama?.toLowerCase().includes(search.toLowerCase());
    const mf = filter === "all" || r.status === filter;
    return ms && mf;
  });

  const handleLogout = () => { auth.clearToken(); setAdmin(null); };

  return (
    <div className="flex min-h-screen font-body bg-[#F8F8F5]">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col sticky top-0 h-screen">
        <div className="px-4 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0A6847] flex items-center justify-center text-white text-xs font-bold">🛡️</div>
            <div><div className="text-xs font-extrabold text-[#053D2B]">Admin Panel</div><div className="text-[9px] text-gray-400">Lab Klintan</div></div>
          </div>
        </div>
        <nav className="flex-1 p-3">
          {sideItems.map(it => (
            <button key={it.key} onClick={() => { setPage(it.key); setSearch(""); setFilter("all"); }}
              className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg mb-0.5 text-sm transition
                ${page === it.key ? "bg-[#E6F2ED] text-[#0A6847] font-bold" : "text-gray-500 hover:bg-gray-50"}`}>
              <span className="text-base">{it.emoji}</span>
              {it.label}
              {it.key === "registrasi" && pendingRegs > 0 && <span className="ml-auto bg-[#D4A843] text-white rounded px-1.5 py-0.5 text-[9px] font-bold">{pendingRegs}</span>}
              {it.key === "absensi" && activeAtts > 0 && <span className="ml-auto bg-[#0A6847] text-white rounded px-1.5 py-0.5 text-[9px] font-bold">{activeAtts}</span>}
              {it.key === "orders" && pendingOrds > 0 && <span className="ml-auto bg-[#C24D2C] text-white rounded px-1.5 py-0.5 text-[9px] font-bold">{pendingOrds}</span>}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-100">
          <div className="text-[11px] text-gray-400 mb-2">{admin.nama}</div>
          <div className="flex gap-2">
            <a href="/" className="flex-1 text-center py-1.5 bg-gray-100 text-gray-500 rounded-lg text-[11px] font-semibold">Website</a>
            <button onClick={handleLogout} className="flex-1 py-1.5 bg-red-50 text-red-600 rounded-lg text-[11px] font-semibold">Keluar</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-7 max-w-4xl">
        {/* DASHBOARD */}
        {page === "dashboard" && <>
          <h1 className="font-display text-xl font-extrabold mb-0.5">Dashboard</h1>
          <p className="text-xs text-gray-400 mb-5">{formatDateLong(new Date())}</p>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {[
              { l: "Pendaftar", v: data.stats.totalPendaftar || 0, c: "#0A6847", bg: "#E6F2ED" },
              { l: "Absensi", v: data.stats.totalAbsensi || 0, c: "#5946A2", bg: "#EFEDFB" },
              { l: "Jasa Uji", v: data.stats.totalOrders || 0, c: "#C24D2C", bg: "#FDF0EB" },
              { l: "Di Lab", v: data.stats.activeAbsensi || 0, c: "#2563EB", bg: "#EFF6FF" },
            ].map((s, i) => (
              <div key={i} className="rounded-xl p-4" style={{ background: s.bg }}>
                <div className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: s.c, opacity: 0.7 }}>{s.l}</div>
                <div className="font-display text-2xl font-extrabold" style={{ color: s.c }}>{s.v}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-sm font-bold mb-3">Pendaftaran Terbaru</div>
              {(data.stats.recentRegs || []).map(r => (
                <div key={r.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div><div className="text-xs font-medium">{r.nama}</div><div className="text-[10px] text-gray-400">{r.kodeRegistrasi} · {formatDate(r.createdAt)}</div></div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
              {(!data.stats.recentRegs || data.stats.recentRegs.length === 0) && <div className="text-xs text-gray-300 text-center py-5">Belum ada data</div>}
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-sm font-bold mb-3">Pengguna Aktif di Lab</div>
              {(data.stats.recentAbsensi || []).map(a => (
                <div key={a.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div><div className="text-xs font-medium">{a.nama}</div><div className="text-[10px] text-gray-400">{a.ruangan} · {a.masuk}</div></div>
                  <StatusBadge status="active" />
                </div>
              ))}
              {(!data.stats.recentAbsensi || data.stats.recentAbsensi.length === 0) && <div className="text-xs text-gray-300 text-center py-5">Tidak ada pengguna aktif</div>}
            </div>
          </div>
        </>}

        {/* REGISTRASI */}
        {page === "registrasi" && <>
          <div className="flex justify-between items-center mb-4">
            <div><h1 className="font-display text-lg font-extrabold">Data Pendaftaran</h1><p className="text-[11px] text-gray-400">{data.regs.length} pendaftar</p></div>
            <button onClick={() => downloadCSV("pendaftaran.csv", ["ID", "Nama", "Email", "HP", "Kategori", "Layanan", "Status", "Tanggal"],
              data.regs.map(r => [r.kodeRegistrasi, r.nama, r.email, r.hp, r.kategori, r.layanan, r.status, formatDate(r.createdAt)])
            )} className="px-3 py-1.5 bg-[#E6F2ED] text-[#0A6847] rounded-lg text-[11px] font-semibold">📥 Export CSV</button>
          </div>
          <div className="flex gap-2 mb-3">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama / ID..." className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-xs outline-none" />
            <select value={filter} onChange={e => setFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-xs">
              <option value="all">Semua</option><option value="pending">Menunggu</option><option value="approved">Disetujui</option><option value="rejected">Ditolak</option>
            </select>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50">
                {["ID", "Nama", "Kategori", "Layanan", "Status", "Tanggal", "Aksi"].map(h => <th key={h} className="text-left px-3 py-2.5 font-semibold text-gray-400 text-[10px] uppercase tracking-wide">{h}</th>)}
              </tr></thead>
              <tbody>
                {filteredRegs.map(r => (
                  <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2.5 font-bold text-[#0A6847] text-[10px]">{r.kodeRegistrasi}</td>
                    <td className="px-3 py-2.5"><div className="font-medium">{r.nama}</div><div className="text-[10px] text-gray-400">{r.email}</div></td>
                    <td className="px-3 py-2.5 text-gray-500">{r.kategori?.split(" ")[0]}</td>
                    <td className="px-3 py-2.5 text-gray-500">{r.layanan}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={r.status} /></td>
                    <td className="px-3 py-2.5 text-gray-400">{formatDate(r.createdAt)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1">
                        <button onClick={() => setModal({ type: "viewReg", data: r })} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-[10px] font-semibold">Detail</button>
                        {r.status === "pending" && <>
                          <button onClick={async () => { await registrations.update(r.id, { status: "approved" }); reload(); }} className="px-2 py-1 bg-green-50 text-green-700 rounded text-[10px] font-semibold">✓</button>
                          <button onClick={async () => { await registrations.update(r.id, { status: "rejected" }); reload(); }} className="px-2 py-1 bg-red-50 text-red-700 rounded text-[10px] font-semibold">✗</button>
                        </>}
                        <button onClick={async () => { if (confirm("Hapus?")) { await registrations.delete(r.id); reload(); } }} className="px-2 py-1 bg-red-50 text-red-600 rounded text-[10px]">🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredRegs.length === 0 && <div className="text-center py-8 text-gray-300 text-xs">Tidak ada data</div>}
          </div>
        </>}

        {/* ABSENSI */}
        {page === "absensi" && <>
          <div className="flex justify-between items-center mb-4">
            <div><h1 className="font-display text-lg font-extrabold">Data Absensi</h1><p className="text-[11px] text-gray-400">{data.atts.length} catatan</p></div>
            <button onClick={() => downloadCSV("absensi.csv", ["ID", "Nama", "Tanggal", "Masuk", "Keluar", "Ruangan", "Kegiatan", "Status"],
              data.atts.map(a => [a.kodeAbsensi, a.nama, a.tanggal, a.masuk, a.keluar || "-", a.ruangan, a.kegiatan, a.status])
            )} className="px-3 py-1.5 bg-[#E6F2ED] text-[#0A6847] rounded-lg text-[11px] font-semibold">📥 Export CSV</button>
          </div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama..." className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs outline-none mb-3" />
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50">
                {["ID", "Nama", "Tanggal", "Masuk", "Keluar", "Ruangan", "Kegiatan", "Status", "Aksi"].map(h => <th key={h} className="text-left px-3 py-2.5 font-semibold text-gray-400 text-[10px] uppercase tracking-wide">{h}</th>)}
              </tr></thead>
              <tbody>
                {filteredAtts.map(a => (
                  <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2.5 font-bold text-purple-700 text-[10px]">{a.kodeAbsensi}</td>
                    <td className="px-3 py-2.5 font-medium">{a.nama}</td>
                    <td className="px-3 py-2.5 text-gray-500">{a.tanggal}</td>
                    <td className="px-3 py-2.5 font-bold text-[#0A6847]">{a.masuk}</td>
                    <td className="px-3 py-2.5 text-gray-400">{a.keluar || "—"}</td>
                    <td className="px-3 py-2.5 text-gray-500">{a.ruangan}</td>
                    <td className="px-3 py-2.5 text-gray-500 max-w-[120px] truncate">{a.kegiatan}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={a.status} /></td>
                    <td className="px-3 py-2.5">
                      <button onClick={async () => { if (confirm("Hapus?")) { await attendance.delete(a.id); reload(); } }} className="px-2 py-1 bg-red-50 text-red-600 rounded text-[10px]">🗑</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAtts.length === 0 && <div className="text-center py-8 text-gray-300 text-xs">Tidak ada data</div>}
          </div>
        </>}

        {/* ORDERS */}
        {page === "orders" && <>
          <div className="mb-4"><h1 className="font-display text-lg font-extrabold">Pesanan Jasa Uji</h1><p className="text-[11px] text-gray-400">{data.ords.length} pesanan</p></div>
          <div className="flex gap-2 mb-3">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari..." className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-xs outline-none" />
            <select value={filter} onChange={e => setFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-xs">
              <option value="all">Semua</option><option value="pending">Menunggu</option><option value="processing">Diproses</option><option value="completed">Selesai</option>
            </select>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="bg-gray-50">
                {["ID", "Nama", "Layanan", "Sampel", "Total", "Status", "Tanggal", "Aksi"].map(h => <th key={h} className="text-left px-3 py-2.5 font-semibold text-gray-400 text-[10px] uppercase tracking-wide">{h}</th>)}
              </tr></thead>
              <tbody>
                {filteredOrds.map(o => (
                  <tr key={o.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2.5 font-bold text-[#C24D2C] text-[10px]">{o.kodeOrder}</td>
                    <td className="px-3 py-2.5 font-medium">{o.nama}</td>
                    <td className="px-3 py-2.5 text-gray-500">{o.layanan}</td>
                    <td className="px-3 py-2.5 text-center">{o.jumlahSampel}</td>
                    <td className="px-3 py-2.5 font-bold text-[#0A6847]">{formatRp(o.total)}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={o.status} /></td>
                    <td className="px-3 py-2.5 text-gray-400">{formatDate(o.createdAt)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1">
                        {o.status === "pending" && <button onClick={async () => { await orders.update(o.id, { status: "processing" }); reload(); }} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-[10px] font-semibold">Proses</button>}
                        {o.status === "processing" && <button onClick={async () => { await orders.update(o.id, { status: "completed" }); reload(); }} className="px-2 py-1 bg-green-50 text-green-700 rounded text-[10px] font-semibold">Selesai</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredOrds.length === 0 && <div className="text-center py-8 text-gray-300 text-xs">Tidak ada pesanan</div>}
          </div>
        </>}

        {/* SETTINGS */}
        {page === "settings" && <>
          <h1 className="font-display text-lg font-extrabold mb-5">Pengaturan</h1>
          <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
            <div className="text-sm font-bold mb-3">Ganti Password</div>
            <ChangePasswordForm />
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="text-sm font-bold mb-2">Reset Data</div>
            <p className="text-xs text-gray-400 mb-3">Hapus semua data pendaftaran, absensi, dan pesanan.</p>
            <button onClick={async () => {
              if (confirm("PERINGATAN: Semua data akan dihapus permanen!")) {
                await stats.resetAll(); reload();
              }
            }} className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold">Hapus Semua Data</button>
          </div>
        </>}
      </main>

      {/* Detail Modal */}
      {modal?.type === "viewReg" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setModal(null)}>
          <div onClick={e => e.stopPropagation()} className="bg-white rounded-2xl w-[440px] max-h-[80vh] overflow-auto shadow-2xl">
            <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <span className="text-sm font-bold">Detail Pendaftaran</span>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="px-5 py-4">
              {[["ID", modal.data.kodeRegistrasi], ["Nama", modal.data.nama], ["Email", modal.data.email], ["HP", modal.data.hp], ["Institusi", modal.data.institusi || "-"], ["Kategori", modal.data.kategori], ["Layanan", modal.data.layanan], ["Kegiatan", modal.data.jenisKegiatan], ["Catatan", modal.data.catatan || "-"], ["Tanggal", formatDate(modal.data.createdAt)]].map(([l, v]) => (
                <div key={l} className="flex justify-between py-2 border-b border-gray-50">
                  <span className="text-xs text-gray-400">{l}</span>
                  <span className="text-xs font-medium text-right max-w-[240px]">{v}</span>
                </div>
              ))}
              <div className="flex justify-between py-2">
                <span className="text-xs text-gray-400">Status</span>
                <StatusBadge status={modal.data.status} />
              </div>
              {modal.data.status === "pending" && <div className="flex gap-2 mt-4">
                <button onClick={async () => { await registrations.update(modal.data.id, { status: "approved" }); setModal(null); reload(); }} className="flex-1 py-2 bg-[#0A6847] text-white rounded-lg text-xs font-semibold">Setujui</button>
                <button onClick={async () => { await registrations.update(modal.data.id, { status: "rejected" }); setModal(null); reload(); }} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-xs font-semibold">Tolak</button>
              </div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChangePasswordForm() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");

  return <div>
    <div className="mb-2">
      <label className="block text-xs font-semibold text-gray-500 mb-1">Password Baru</label>
      <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Min 6 karakter" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs outline-none" />
    </div>
    <div className="mb-3">
      <label className="block text-xs font-semibold text-gray-500 mb-1">Konfirmasi</label>
      <input type="password" value={pw2} onChange={e => setPw2(e.target.value)} placeholder="Ulangi password" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs outline-none" />
    </div>
    {msg && <div className="text-xs text-[#0A6847] mb-2">{msg}</div>}
    <button disabled={!pw || pw.length < 6 || pw !== pw2} onClick={async () => {
      await auth.changePassword(pw); setPw(""); setPw2(""); setMsg("Password berhasil diubah!");
    }} className="px-4 py-2 bg-[#0A6847] text-white rounded-lg text-xs font-semibold disabled:opacity-40">Simpan</button>
  </div>;
}
