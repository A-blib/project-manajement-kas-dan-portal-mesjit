import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata = {
  title: "Masjid Al Ikhlas | Portal Masjid",
  description: "Portal kegiatan, jadwal sholat, dan transparansi kas masjid.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${poppins.variable} scroll-smooth antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
