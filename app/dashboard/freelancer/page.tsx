"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardFreelancer() {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <span className="font-bold">Dashboard Freelancer</span>
          <div className="flex gap-3 text-sm">
            <Link href="/katalog" className="text-blue-600 hover:underline">
              Katalog
            </Link>
            <button
              onClick={handleLogout}
              className="text-red-600 hover:underline"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-2">Selamat datang, Freelancer!</h1>
        <p className="text-gray-600 mb-8">
          Kelola jasa dan pesanan masuk dari sini.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            href="/dashboard/freelancer/services"
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition"
          >
            <h2 className="font-semibold text-lg mb-1">Kelola Jasa Saya</h2>
            <p className="text-sm text-gray-600">
              Tambah, edit, atau hapus paket jasa yang kamu tawarkan.
            </p>
          </Link>

          <Link
            href="/dashboard/freelancer/orders"
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition"
          >
            <h2 className="font-semibold text-lg mb-1">Pesanan Masuk</h2>
            <p className="text-sm text-gray-600">
              Terima pesanan, update status, dan kirim hasil kerja.
            </p>
          </Link>

          <Link
            href="/dashboard/freelancer/analytics"
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition sm:col-span-2"
          >
            <h2 className="font-semibold text-lg mb-1">Analytics & Laporan</h2>
            <p className="text-sm text-gray-600">
              Lihat ringkasan order, omzet, dan export laporan ke Excel.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}