// app/page.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { registrations, attendance, orders } from "@/lib/api";
import {
  SERVICES, SOP_LIST, KATEGORI_PENGGUNA, BIDANG_LAYANAN,
  JENIS_KEGIATAN, RUANGAN_LAB, APD_LIST, STATUS_MAP,
  formatRp, formatDate, formatDateLong, formatTime,
} from "@/lib/constants";

// ═══════════════════════════════════
// Komponen UI yang di-reuse
// ═══════════════════════════════════
function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold"
      style={{ color: s.color, background: s.bg }}>{s.label}</span>
  );
}

function Card({ children, className = "", onClick, hover }) {
  return (
    <div onClick={onClick}
      className={`bg-white rounded-xl border border-gray-200 p-5 transition-all duration-200 
        ${hover ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/30" : ""} 
        ${className}`}>
      {children}
    </div>
  );
}

function Input({ label, type = "text", value, onChange, placeholder, options, required, textarea }) {
  const base = "w-full px-3.5 py-2.5 rounded-lg border-[1.5px] border-gray-200 text-sm outline-none focus:border-primary/50 transition font-body";
  return (
    <div className="mb-3.5">
      {label && <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}{required && <span className="text-red-500"> *</span>}</label>}
      {options ? (
        <select value={value} onChange={e => onChange(e.target.value)} className={base + " appearance-none bg-white"}>
          <option value="">Pilih...</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : textarea ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} className={base + " resize-y"} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={base} />
      )}
    </div>
  );
}

// ═══════════════════════════════════
// HALAMAN BERANDA
// ═══════════════════════════════════
function HeroSection({ onNav }) {
  return (
    <div className="relative overflow-hidden rounded-2xl p-10 mb-8 text-white"
      style={{ background: "linear-gradient(135deg, #053D2B, #0A6847 60%, #14946B)" }}>
      <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-white/5" />
      <div className="relative z-10 max-w-lg">
        <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-[11px] font-medium tracking-wide mb-4">
          Departemen Proteksi Tanaman · Fakultas Pertanian
        </div>
        <h1 className="font-display text-3xl font-extrabold leading-tight mb-2">
          Laboratorium<br/>Klinik Tanaman
        </h1>
        <p className="text-sm opacity-80 leading-relaxed mb-6">
          Universitas Andalas — Layanan identifikasi OPT, produksi agen hayati & pestisida nabati.
        </p>
        <div className="flex gap-3">
          <button onClick={() => onNav("daftar")} className="px-5 py-2.5 bg-accent text-white rounded-lg text-sm font-semibold">
            Daftar Sekarang
          </button>
          <button onClick={() => onNav("layanan")} className="px-5 py-2.5 bg-white/10 text-white rounded-lg text-sm font-medium border border-white/20">
            Lihat Layanan
          </button>
        </div>
      </div>
    </div>
  );
}

function ServiceCards({ onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Object.entries(SERVICES).map(([key, s]) => (
        <Card key={key} hover onClick={() => onSelect(key)}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-extrabold"
              style={{ background: s.bg, color: s.color }}>{s.title[0]}</div>
            <div>
              <div className="text-sm font-bold">{s.title}</div>
              <div className="text-[11px] font-semibold" style={{ color: s.color }}>{s.sub}</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed mb-2">{s.desc}</p>
          <span className="text-xs font-semibold" style={{ color: s.color }}>Selengkapnya →</span>
        </Card>
      ))}
    </div>
  );
}

// ═══════════════════════════════════
// HALAMAN LAYANAN DETAIL
// ═══════════════════════════════════
function ServiceDetail({ skey, onBack }) {
  const s = SERVICES[skey];
  const [tab, setTab] = useState("jasa");

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-semibold mb-5" style={{ color: s.color }}>
        ← Kembali
      </button>
      <div className="flex items-center gap-4 mb-4">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center text-xl font-extrabold"
          style={{ background: s.bg, color: s.color }}>{s.title[0]}</div>
        <div>
          <h2 className="font-display text-2xl font-extrabold">{s.title}</h2>
          <div className="text-sm font-semibold" style={{ color: s.color }}>{s.sub}</div>
        </div>
      </div>
      <p className="text-sm text-gray-500 leading-relaxed mb-5">{s.desc}</p>

      {skey === "biotek" && <>
        <Card className="mb-4" style={{ background: s.bg, borderColor: s.color + "22" }}>
          <div className="text-xs font-bold mb-2" style={{ color: "#053D2B" }}>Target Gen & Primer</div>
          <div className="grid grid-cols-2 gap-2">
            {s.targets.map((t, i) => {
              const [gen, org] = t.split(" — ");
              return <div key={i} className="bg-white/80 rounded-lg px-3 py-2">
                <div className="text-xs font-bold" style={{ color: "#053D2B" }}>{gen}</div>
                <div className="text-[11px]" style={{ color: s.color }}>{org}</div>
              </div>;
            })}
          </div>
        </Card>

        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-4">
          {[{ k: "jasa", l: "Jasa Uji Eksternal" }, { k: "mhs", l: "Tarif Mahasiswa" }].map(t => (
            <button key={t.k} onClick={() => setTab(t.k)}
              className={`flex-1 py-2 rounded-lg text-xs font-body transition ${tab === t.k ? "bg-white font-bold text-primary shadow-sm" : "text-gray-400"}`}>
              {t.l}
            </button>
          ))}
        </div>

        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-400">Layanan</th>
                <th className="text-center px-2 py-2.5 text-xs font-semibold text-gray-400 w-16">Satuan</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-400 w-28">Tarif</th>
              </tr>
            </thead>
            <tbody>
              {(tab === "jasa" ? s.services : s.mahasiswa).map((item, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.name}</div>
                    {item.desc && <div className="text-[11px] text-gray-400 mt-0.5">{item.desc}</div>}
                  </td>
                  <td className="text-center px-2 py-3 text-gray-400 text-xs">{item.unit}</td>
                  <td className="text-right px-4 py-3 font-bold" style={{ color: s.color }}>{formatRp(item.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </>}

      {skey === "konvensional" && <div className="grid grid-cols-2 gap-3">
        <Card style={{ background: s.bg, borderColor: s.color + "22" }}>
          <div className="text-xs font-bold mb-3" style={{ color: "#3C3489" }}>Jenis OPT</div>
          {s.jenisOPT.map((j, i) => <div key={i} className="flex items-center gap-2 mb-2 text-sm" style={{ color: "#3C3489" }}>
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />{j}
          </div>)}
        </Card>
        <Card>
          <div className="text-xs font-bold text-gray-500 mb-3">Kondisi Sampel</div>
          {s.kondisi.map((k, i) => <div key={i} className="flex items-center gap-2 mb-2 text-sm text-gray-600">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />{k}
          </div>)}
        </Card>
      </div>}

      {skey === "agenHayati" && s.mikroba.map((m, i) => (
        <Card key={i} className="mb-2.5" style={{ background: ["#EFF6FF", s.bg, "#FDF6E8"][i], border: "none" }}>
          <div className="text-xs font-bold mb-2" style={{ color: ["#2563EB", s.color, "#85600B"][i] }}>{m.cat}</div>
          <div className="flex flex-wrap gap-1.5">
            {m.items.map((it, j) => <span key={j} className="bg-white/70 rounded-full px-2.5 py-1 text-xs font-medium italic" style={{ color: ["#2563EB", s.color, "#85600B"][i] }}>{it}</span>)}
          </div>
        </Card>
      ))}

      {skey === "pestisida" && <Card style={{ background: s.bg, borderColor: s.color + "22" }}>
        <div className="text-sm font-bold mb-4" style={{ color: "#1A4971" }}>Alur Produksi</div>
        {s.steps.map((step, i) => <div key={i} className="flex gap-3 mb-4 last:mb-0 relative">
          {i < s.steps.length - 1 && <div className="absolute left-3 top-7 w-0.5 h-full" style={{ background: s.color + "22" }} />}
          <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-xs font-extrabold shrink-0 z-10"
            style={{ border: `2px solid ${s.color}`, color: s.color }}>{i + 1}</div>
          <span className="text-sm font-medium pt-1" style={{ color: "#1A4971" }}>{step}</span>
        </div>)}
      </Card>}

      <Card className="mt-4" style={{ background: "#FAFAF7", border: "none" }}>
        <div className="text-xs font-semibold text-gray-500 mb-1">Pembayaran</div>
        <div className="text-xs text-gray-400">Bank Mandiri · 111-00-0465299-2 · a.n. Universitas Andalas</div>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════
// HALAMAN PENDAFTARAN
// ═══════════════════════════════════
function DaftarPage({ user, setUser, onNav }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ nama: "", email: "", hp: "", institusi: "", kategori: "", layanan: "", jenisKegiatan: "", catatan: "" });
  const [done, setDone] = useState(false);
  const [regData, setRegData] = useState(null);
  const [loading, setLoading] = useState(false);
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  if (user && !done) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-full bg-primary-light flex items-center justify-center mx-auto mb-4 text-2xl">👤</div>
        <h2 className="font-display text-xl font-extrabold mb-1">Anda Sudah Terdaftar</h2>
        <p className="text-sm text-gray-400 mb-5">Selamat datang, {user.nama}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => onNav("absensi")} className="px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold">Absensi</button>
          <button onClick={() => onNav("layanan")} className="px-5 py-2.5 bg-primary-light text-primary rounded-lg text-sm font-semibold">Layanan</button>
        </div>
      </div>
    );
  }

  if (done && regData) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-primary-light flex items-center justify-center mx-auto mb-4 text-2xl">✅</div>
        <h2 className="font-display text-xl font-extrabold mb-1">Pendaftaran Berhasil!</h2>
        <p className="text-sm text-gray-400">ID: <strong className="text-primary">{regData.kodeRegistrasi}</strong></p>
        <Card className="max-w-sm mx-auto my-5 text-left">
          {[["Nama", regData.nama], ["Kategori", regData.kategori], ["Layanan", regData.layanan]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-1.5 border-b border-gray-100 last:border-0">
              <span className="text-xs text-gray-400">{l}</span>
              <span className="text-xs font-semibold">{v}</span>
            </div>
          ))}
        </Card>
        <button onClick={() => onNav("absensi")} className="px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold">
          Lanjut Absensi
        </button>
      </div>
    );
  }

  const stpNames = ["Data Diri", "Kegiatan", "Konfirmasi"];
  const canNext = step === 0 ? form.nama && form.email && form.hp && form.kategori
    : step === 1 ? form.layanan && form.jenisKegiatan : true;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const result = await registrations.create(form);
      setUser({ nama: form.nama, email: form.email, hp: form.hp, kategori: form.kategori });
      // Simpan user ke sessionStorage
      sessionStorage.setItem("lab_user", JSON.stringify({ nama: form.nama, email: form.email, hp: form.hp, kategori: form.kategori }));
      setRegData(result);
      setDone(true);
    } catch (err) {
      alert("Gagal mendaftar: " + err.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="text-center mb-1">
        <h2 className="font-display text-xl font-extrabold mb-1">Pendaftaran Laboratorium</h2>
        <p className="text-sm text-gray-400">Isi formulir untuk mendaftar dan izin masuk lab</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-0 my-6">
        {stpNames.map((s, i) => (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition
                ${i <= step ? "bg-primary text-white" : "bg-gray-200 text-gray-400"}`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-[10px] ${i <= step ? "text-primary-dark font-bold" : "text-gray-400"}`}>{s}</span>
            </div>
            {i < stpNames.length - 1 && <div className={`w-10 h-0.5 mx-1 mb-4 rounded ${i < step ? "bg-primary" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <Card className="max-w-lg mx-auto">
        {step === 0 && <>
          <Input label="Nama Lengkap" value={form.nama} onChange={v => upd("nama", v)} placeholder="Masukkan nama" required />
          <Input label="Email" type="email" value={form.email} onChange={v => upd("email", v)} placeholder="email@contoh.com" required />
          <Input label="No. HP" value={form.hp} onChange={v => upd("hp", v)} placeholder="08xxxxxxxxxx" required />
          <Input label="Institusi" value={form.institusi} onChange={v => upd("institusi", v)} placeholder="Universitas / Instansi" />
          <Input label="Kategori" value={form.kategori} onChange={v => upd("kategori", v)} options={KATEGORI_PENGGUNA} required />
        </>}
        {step === 1 && <>
          <Input label="Bidang Layanan" value={form.layanan} onChange={v => upd("layanan", v)} options={BIDANG_LAYANAN} required />
          <Input label="Jenis Kegiatan" value={form.jenisKegiatan} onChange={v => upd("jenisKegiatan", v)} options={JENIS_KEGIATAN} required />
          <Input label="Catatan" value={form.catatan} onChange={v => upd("catatan", v)} placeholder="Opsional" textarea />
        </>}
        {step === 2 && <div>
          <div className="text-sm font-bold mb-3">Konfirmasi Data</div>
          {[["Nama", form.nama], ["Email", form.email], ["HP", form.hp], ["Institusi", form.institusi || "-"], ["Kategori", form.kategori], ["Layanan", form.layanan], ["Kegiatan", form.jenisKegiatan]].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-xs text-gray-400">{l}</span>
              <span className="text-xs font-medium">{v}</span>
            </div>
          ))}
          <div className="mt-4 p-3 rounded-lg bg-accent-light text-[11px] text-yellow-800 leading-relaxed">
            Dengan mendaftar, Anda menyetujui tata tertib dan POS Lab Klinik Tanaman. Wajib briefing K3.
          </div>
        </div>}

        <div className="flex justify-between mt-5 gap-3">
          {step > 0 ? <button onClick={() => setStep(step - 1)} className="text-sm font-semibold text-primary">← Kembali</button> : <div />}
          {step < 2 ? (
            <button disabled={!canNext} onClick={() => setStep(step + 1)}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold text-white ${canNext ? "bg-primary" : "bg-gray-300 cursor-not-allowed"}`}>
              Lanjut →
            </button>
          ) : (
            <button disabled={loading} onClick={handleSubmit}
              className="px-5 py-2.5 bg-accent text-white rounded-lg text-sm font-semibold">
              {loading ? "Mengirim..." : "Kirim Pendaftaran"}
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════
// HALAMAN ABSENSI
// ═══════════════════════════════════
function AbsensiPage({ user, onNav }) {
  const [records, setRecords] = useState([]);
  const [checkedIn, setCheckedIn] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ kegiatan: "", ruangan: "Lab Bioteknologi", apd: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    attendance.list({ email: user.email }).then(data => {
      setRecords(data);
      const act = data.find(a => a.status === "active");
      if (act) { setCheckedIn(true); setActiveId(act.id); }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const toggleApd = item => setForm(f => ({ ...f, apd: f.apd.includes(item) ? f.apd.filter(a => a !== item) : [...f.apd, item] }));

  const doCheckIn = async () => {
    const now = new Date();
    const rec = await attendance.checkIn({
      nama: user.nama, email: user.email,
      tanggal: formatDateLong(now), masuk: formatTime(now),
      kegiatan: form.kegiatan, ruangan: form.ruangan, apd: form.apd,
    });
    setRecords([rec, ...records]); setCheckedIn(true); setActiveId(rec.id); setShowForm(false);
    setForm({ kegiatan: "", ruangan: "Lab Bioteknologi", apd: [] });
  };

  const doCheckOut = async () => {
    await attendance.checkOut(activeId, { keluar: formatTime(new Date()), status: "done" });
    setRecords(recs => recs.map(r => r.id === activeId ? { ...r, keluar: formatTime(new Date()), status: "done" } : r));
    setCheckedIn(false); setActiveId(null);
  };

  if (!user) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-full bg-accent-light flex items-center justify-center mx-auto mb-4 text-2xl">📋</div>
        <h2 className="font-display text-xl font-extrabold mb-1">Absensi Laboratorium</h2>
        <p className="text-sm text-gray-400 max-w-xs mx-auto mb-5">Daftar terlebih dahulu untuk menggunakan fitur absensi.</p>
        <button onClick={() => onNav("daftar")} className="px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold">Daftar Sekarang</button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-start mb-5">
        <div>
          <h2 className="font-display text-xl font-extrabold mb-0.5">Absensi Laboratorium</h2>
          <p className="text-sm text-gray-400">{formatDateLong(new Date())}</p>
        </div>
        <StatusBadge status={checkedIn ? "active" : "pending"} />
      </div>

      {/* Status card */}
      <Card className={`mb-4 ${checkedIn ? "!bg-primary-light !border-primary/20" : ""}`}>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${checkedIn ? "bg-primary text-white" : "bg-gray-100 text-gray-400"}`}>
              {checkedIn ? "✓" : "⏱"}
            </div>
            <div>
              <div className="text-sm font-semibold">{user.nama}</div>
              <div className="text-xs text-gray-400">{checkedIn ? `Check-in: ${records.find(r => r.id === activeId)?.masuk}` : "Belum check-in"}</div>
            </div>
          </div>
          {checkedIn ? (
            <button onClick={doCheckOut} className="px-4 py-2 bg-red-100 text-red-800 rounded-lg text-xs font-semibold">Check-out</button>
          ) : (
            <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-semibold">{showForm ? "Batal" : "Check-in"}</button>
          )}
        </div>
      </Card>

      {/* Check-in form */}
      {showForm && !checkedIn && (
        <Card className="mb-4 !border-accent/30">
          <div className="text-sm font-bold mb-4">Form Absensi Masuk</div>
          <Input label="Kegiatan Hari Ini" value={form.kegiatan} onChange={v => setForm(f => ({ ...f, kegiatan: v }))} placeholder="Contoh: Ekstraksi DNA sampel padi" required />
          <Input label="Ruangan" value={form.ruangan} onChange={v => setForm(f => ({ ...f, ruangan: v }))} options={RUANGAN_LAB} required />
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-500 mb-2">APD Wajib <span className="text-red-500">*</span></label>
            <div className="flex flex-wrap gap-2">
              {APD_LIST.map(apd => (
                <button key={apd} onClick={() => toggleApd(apd)}
                  className={`px-3.5 py-2 rounded-lg text-xs transition border-[1.5px] ${form.apd.includes(apd) ? "border-primary bg-primary-light text-primary font-bold" : "border-gray-200 text-gray-400"}`}>
                  {form.apd.includes(apd) && "✓ "}{apd}
                </button>
              ))}
            </div>
            {form.apd.length > 0 && form.apd.length < 4 && <div className="text-[11px] text-red-500 mt-1.5">Semua 4 APD wajib sesuai POS</div>}
          </div>
          <button disabled={!form.kegiatan || form.apd.length < 4} onClick={doCheckIn}
            className={`w-full py-2.5 rounded-lg text-sm font-semibold text-white ${form.kegiatan && form.apd.length >= 4 ? "bg-accent" : "bg-gray-300 cursor-not-allowed"}`}>
            ✓ Konfirmasi Check-in
          </button>
        </Card>
      )}

      {/* History */}
      <div className="text-sm font-bold mb-3">Riwayat Absensi</div>
      {loading ? <div className="text-center py-8 text-gray-300 text-sm">Memuat...</div>
       : records.length === 0 ? <div className="text-center py-8 text-gray-300 text-sm">Belum ada riwayat</div>
       : records.map(r => (
        <Card key={r.id} className="mb-2 !p-3.5">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">{r.kegiatan}</div>
              <div className="text-[11px] text-gray-400">{r.ruangan} · {r.tanggal}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold" style={{ color: r.status === "active" ? "#0A6847" : "#555" }}>{r.masuk} — {r.keluar || "..."}</div>
              <StatusBadge status={r.status} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

// ═══════════════════════════════════
// HALAMAN INFO
// ═══════════════════════════════════
function InfoPage() {
  return (
    <>
      <h2 className="font-display text-xl font-extrabold mb-5">Informasi Laboratorium</h2>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card style={{ background: "#E6F2ED", border: "none" }}>
          <div className="text-xs font-bold text-primary-dark mb-1.5">Jam Operasional</div>
          <div className="font-display text-2xl font-extrabold text-primary">08:00–16:00</div>
          <div className="text-xs text-primary-dark">WIB · Senin–Jumat</div>
        </Card>
        <Card>
          <div className="text-xs font-bold text-gray-500 mb-1.5">Kontak</div>
          <div className="text-sm font-semibold mb-1">+62 822 4274 738</div>
          <div className="text-xs text-gray-400 leading-relaxed">Fak. Pertanian UNAND, Limau Manis, Padang 25175</div>
        </Card>
      </div>
      <Card className="mb-4">
        <div className="text-sm font-bold mb-3">Penanggung Jawab</div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-sm font-extrabold text-purple-700">NN</div>
          <div>
            <div className="text-sm font-semibold">Prof. Dr. Ir. Novri Nelly, MP</div>
            <div className="text-xs text-gray-400">Ka. Dep. Proteksi Tanaman</div>
          </div>
        </div>
      </Card>
      <Card className="mb-4">
        <div className="text-sm font-bold mb-3">Dokumen POS</div>
        {SOP_LIST.map((s, i) => (
          <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
            <div className="w-7 h-7 rounded-md bg-primary-light flex items-center justify-center text-[10px] font-extrabold text-primary shrink-0">{s.no}</div>
            <span className="text-xs text-gray-600">{s.title}</span>
          </div>
        ))}
      </Card>
      <Card style={{ background: "#FDF6E8", border: "none" }}>
        <div className="text-xs font-bold text-yellow-800 mb-1">Pembayaran</div>
        <div className="text-xs text-yellow-800">Bank Mandiri · 111-00-0465299-2 · a.n. Universitas Andalas</div>
      </Card>
    </>
  );
}

// ═══════════════════════════════════
// MAIN APP
// ═══════════════════════════════════
export default function Home() {
  const [page, setPage] = useState("beranda");
  const [svcDetail, setSvcDetail] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("lab_user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const nav = useCallback((p) => { setSvcDetail(null); setPage(p); window.scrollTo?.({ top: 0 }); }, []);
  const activeNav = svcDetail ? "layanan" : page;

  const navItems = [
    { key: "beranda", label: "Beranda" },
    { key: "layanan", label: "Layanan" },
    { key: "daftar", label: "Daftar" },
    { key: "absensi", label: "Absensi" },
    { key: "info", label: "Info" },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F5] font-body">
      {/* Navbar */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-200">
        <div className="max-w-3xl mx-auto flex items-center justify-between h-14 px-5">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => nav("beranda")}>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-xs font-extrabold">K</div>
            <div>
              <div className="text-xs font-extrabold text-primary-dark leading-none">Lab Klintan</div>
              <div className="text-[9px] text-gray-400">Proteksi Tanaman UNAND</div>
            </div>
          </div>
          <nav className="flex gap-0.5">
            {navItems.map(it => (
              <button key={it.key} onClick={() => nav(it.key)}
                className={`px-3 py-1.5 rounded-lg text-xs transition font-body
                  ${activeNav === it.key ? "bg-primary-light text-primary font-bold" : "text-gray-400 hover:text-gray-600"}`}>
                {it.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user && <span className="text-[11px] font-semibold text-primary bg-primary-light px-2.5 py-1 rounded-md">{user.nama.split(" ")[0]}</span>}
            <a href="/admin" className="text-[10px] text-gray-300 border border-gray-200 rounded-md px-2 py-1 hover:text-gray-500">Admin</a>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-5 pt-6 pb-10">
        {svcDetail ? <ServiceDetail skey={svcDetail} onBack={() => setSvcDetail(null)} /> :
         page === "beranda" ? <>
           <HeroSection onNav={nav} />
           <div className="flex items-center justify-between mb-3">
             <div className="font-display text-lg font-extrabold">Bidang Layanan</div>
             <button onClick={() => nav("layanan")} className="text-xs text-primary font-semibold">Lihat semua →</button>
           </div>
           <ServiceCards onSelect={k => { setSvcDetail(k); setPage("layanan"); }} />
           <div className="mt-6 rounded-xl p-5 text-white flex justify-between items-center"
             style={{ background: "linear-gradient(135deg, #053D2B, #0A6847)" }}>
             <div>
               <div className="font-display text-base font-bold">Mulai Daftar Sekarang</div>
               <div className="text-xs opacity-70 mt-0.5">Daftar untuk menggunakan fasilitas laboratorium</div>
             </div>
             <button onClick={() => nav("daftar")} className="px-4 py-2 bg-accent text-white rounded-lg text-xs font-semibold">Daftar</button>
           </div>
         </> :
         page === "layanan" ? <>
           <h2 className="font-display text-xl font-extrabold mb-1">Bidang Layanan</h2>
           <p className="text-sm text-gray-400 mb-4">Pilih bidang layanan untuk detail</p>
           <ServiceCards onSelect={k => setSvcDetail(k)} />
         </> :
         page === "daftar" ? <DaftarPage user={user} setUser={setUser} onNav={nav} /> :
         page === "absensi" ? <AbsensiPage user={user} onNav={nav} /> :
         page === "info" ? <InfoPage /> : null}

        <div className="mt-10 pt-4 border-t border-gray-200 text-center">
          <div className="text-xs font-semibold text-gray-500">Lab Klinik Tanaman</div>
          <div className="text-[10px] text-gray-300">Dep. Proteksi Tanaman · Fak. Pertanian · Universitas Andalas · Padang</div>
        </div>
      </main>
    </div>
  );
}
