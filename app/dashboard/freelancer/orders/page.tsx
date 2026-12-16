"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Order = {
  id: string;
  brief: string | null;
  price: number;
  status: string;
  created_at: string;
  delivery_file_url: string | null;
  delivery_note: string | null;
  services?: {
    title: string;
  } | null;
  profiles?: {
    full_name: string | null;
  } | null;
};

type Review = {
  id: string;
  order_id: string;
  rating: number;
  comment: string | null;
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

export default function FreelancerOrdersPage() {
  const supabase = createClient();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});
  const [reviews, setReviews] = useState<Record<string, Review>>({});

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

      // Ambil review untuk order-order ini
      const orderIds = data.map((o) => o.id);
      if (orderIds.length > 0) {
        const { data: reviewData } = await supabase
          .from("reviews")
          .select("*")
          .in("order_id", orderIds);

        if (reviewData) {
          const map: Record<string, Review> = {};
          reviewData.forEach((r) => {
            map[r.order_id] = r;
          });
          setReviews(map);
        }
      }
    }
    setLoading(false);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (!error) {
      setOrders(
        orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } else {
      alert("Gagal update status: " + error.message);
    }
  };

  

  const handleUpload = async (orderId: string, file: File) => {
    setUploadingId(orderId);

    const fileExt = file.name.split(".").pop();
    const fileName = `${orderId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("order-files")
      .upload(fileName, file);

    if (uploadError) {
      alert("Gagal upload: " + uploadError.message);
      setUploadingId(null);
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("order-files").getPublicUrl(fileName);

    const { error } = await supabase
      .from("orders")
      .update({
        delivery_file_url: publicUrl,
        delivery_note: note[orderId] || null,
        delivered_at: new Date().toISOString(),
        status: "completed",
      })
      .eq("id", orderId);

    if (error) {
      alert("Gagal menyimpan: " + error.message);
    } else {
      alert("Hasil berhasil dikirim!");
      fetchOrders();
    }

    setUploadingId(null);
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
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Pesanan Masuk</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Belum ada pesanan masuk.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-semibold">
                      {order.services?.title || "Jasa"}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      dari {order.profiles?.full_name || "Klien"}
                    </p>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {order.brief || "-"}
                    </p>
                    <p className="text-sm text-green-600 font-medium mt-2">
                      Rp {Number(order.price).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {statusLabel[order.status] || order.status}
                  </span>
                </div>

                {/* Tombol status */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {order.status === "paid" && (
                    <>
                      <button
                        onClick={() => updateStatus(order.id, "accepted")}
                        className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Terima
                      </button>
                      <button
                        onClick={() => updateStatus(order.id, "rejected")}
                        className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        Tolak
                      </button>
                    </>
                  )}
                  {order.status === "accepted" && (
                    <button
                      onClick={() => updateStatus(order.id, "in_progress")}
                      className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                    >
                      Mulai Kerjakan
                    </button>
                  )}
                </div>

                {/* Form upload hasil (saat in_progress) */}
                {order.status === "in_progress" && (
                  <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-medium mb-2">Kirim Hasil Kerja</p>
                    <textarea
                      placeholder="Catatan untuk klien (opsional)"
                      value={note[order.id] || ""}
                      onChange={(e) =>
                        setNote({ ...note, [order.id]: e.target.value })
                      }
                      rows={2}
                      className="w-full border rounded px-3 py-2 text-sm mb-2"
                    />
                    <input
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(order.id, file);
                      }}
                      disabled={uploadingId === order.id}
                      className="text-sm"
                    />
                    {uploadingId === order.id && (
                      <p className="text-sm text-gray-500 mt-1">Mengupload...</p>
                    )}
                  </div>
                )}

                {/* Sudah dikirim */}
                {/* Review dari klien */}
                {order.status === "completed" && reviews[order.id] && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded text-sm">
                    <p className="font-medium">
                      Rating dari klien:{" "}
                      <span className="text-yellow-500">
                        {"★".repeat(reviews[order.id].rating)}
                        {"☆".repeat(5 - reviews[order.id].rating)}
                      </span>
                    </p>
                    {reviews[order.id].comment && (
                      <p className="text-gray-600 mt-1">
                        &quot;{reviews[order.id].comment}&quot;
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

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