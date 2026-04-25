// app/layout.js
import "./globals.css";

export const metadata = {
  title: "Lab Klinik Tanaman - Universitas Andalas",
  description: "Laboratorium Klinik Tanaman, Departemen Proteksi Tanaman, Fakultas Pertanian, Universitas Andalas",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
