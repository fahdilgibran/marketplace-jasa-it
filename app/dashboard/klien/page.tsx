"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardKlien() {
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
          <span className="font-bold">Dashboard Klien</span>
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
        <h1 className="text-2xl font-bold mb-2">Selamat datang, Klien!</h1>
        <p className="text-gray-600 mb-8">
          Kelola pesanan jasa IT kamu dari sini.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            href="/katalog"
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition"
          >
            <h2 className="font-semibold text-lg mb-1">Lihat Katalog</h2>
            <p className="text-sm text-gray-600">
              Cari dan pesan jasa IT dari freelancer.
            </p>
          </Link>

          <Link
            href="/dashboard/klien/orders"
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition"
          >
            <h2 className="font-semibold text-lg mb-1">Pesanan Saya</h2>
            <p className="text-sm text-gray-600">
              Cek status, bayar, dan download hasil kerja.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}