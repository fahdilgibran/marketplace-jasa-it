"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import * as XLSX from "xlsx";

type Order = {
  id: string;
  price: number;
  status: string;
  created_at: string;
  brief: string | null;
  services?: {
    title: string;
  } | null;
  profiles?: {
    full_name: string | null;
  } | null;
};

const statusLabel: Record<string, string> = {
  pending: "Menunggu Pembayaran",
  paid: "Sudah Dibayar",
  accepted: "Diterima",
  rejected: "Ditolak",
  in_progress: "Dikerjakan",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export default function FreelancerAnalyticsPage() {
  const supabase = createClient();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*, services(title), profiles!orders_client_id_fkey(full_name)")
      .eq("freelancer_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as Order[]);
    }
    setLoading(false);
  };

  // Statistik
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const paidOrders = orders.filter((o) =>
    ["paid", "accepted", "in_progress", "completed"].includes(o.status)
  );
  const totalOmzet = paidOrders.reduce((sum, o) => sum + Number(o.price), 0);
  const pendingOrders = orders.filter((o) =>
    ["pending", "paid", "accepted", "in_progress"].includes(o.status)
  ).length;

  // Filter
  const filteredOrders = filterStatus
    ? orders.filter((o) => o.status === filterStatus)
    : orders;

  // Ekspor CSV
  const handleExportExcel = () => {
    const data = filteredOrders.map((o) => ({
      Tanggal: new Date(o.created_at).toLocaleDateString("id-ID"),
      Jasa: o.services?.title || "-",
      Klien: o.profiles?.full_name || "-",
      Harga: Number(o.price),
      Status: statusLabel[o.status] || o.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);

    // Atur lebar kolom
    worksheet["!cols"] = [
      { wch: 14 }, // Tanggal
      { wch: 30 }, // Jasa
      { wch: 20 }, // Klien
      { wch: 14 }, // Harga
      { wch: 20 }, // Status
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Order");

    XLSX.writeFile(
      workbook,
      `laporan-order-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Memuat...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <h1 className="text-2xl font-bold">Analytics & Laporan</h1>
          <button
            onClick={handleExportExcel}
            className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700"
          >
            Export Excel
          </button>
        </div>

        {/* Kartu statistik */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-sm text-gray-500">Total Order</p>
            <p className="text-2xl font-bold mt-1">{totalOrders}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-sm text-gray-500">Selesai</p>
            <p className="text-2xl font-bold mt-1 text-green-600">
              {completedOrders}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-sm text-gray-500">Dalam Proses</p>
            <p className="text-2xl font-bold mt-1 text-blue-600">
              {pendingOrders}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-sm text-gray-500">Total Omzet</p>
            <p className="text-lg font-bold mt-1 text-green-600">
              Rp {totalOmzet.toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          >
            <option value="">Semua Status</option>
            <option value="pending">Menunggu Pembayaran</option>
            <option value="paid">Sudah Dibayar</option>
            <option value="accepted">Diterima</option>
            <option value="in_progress">Dikerjakan</option>
            <option value="completed">Selesai</option>
            <option value="rejected">Ditolak</option>
            <option value="cancelled">Dibatalkan</option>
          </select>
        </div>

        {/* Tabel riwayat */}
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jasa</th>
                <th className="px-4 py-3">Klien</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="border-t">
                    <td className="px-4 py-3">
                      {new Date(order.created_at).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      {order.services?.title || "-"}
                    </td>
                    <td className="px-4 py-3">
                      {order.profiles?.full_name || "-"}
                    </td>
                    <td className="px-4 py-3">
                      Rp {Number(order.price).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      {statusLabel[order.status] || order.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6">
          <Link
            href="/dashboard/freelancer"
            className="text-blue-600 hover:underline text-sm"
          >
            ← Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}