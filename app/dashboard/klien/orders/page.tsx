"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";

type Order = {
  id: string;
  brief: string | null;
  price: number;
  status: string;
  created_at: string;
  delivery_file_url: string | null;
  delivery_note: string | null;
  service_id: string;
  freelancer_id: string;
  services?: {
    title: string;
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
  accepted: "Diterima Freelancer",
  rejected: "Ditolak",
  in_progress: "Dikerjakan",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

declare global {
  interface Window {
    snap: {
      pay: (token: string, options?: object) => void;
    };
  }
}

export default function KlienOrdersPage() {
  const supabase = createClient();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [ratingForm, setRatingForm] = useState<
    Record<string, { rating: number; comment: string }>
  >({});
  const [submittingReview, setSubmittingReview] = useState<string | null>(null);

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
      .select("*, services(title)")
      .eq("client_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as Order[]);

      // Ambil review yang sudah ada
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

  const handlePay = async (orderId: string) => {
    setPayingId(orderId);

    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Gagal membuat pembayaran");
        setPayingId(null);
        return;
      }

      window.snap.pay(data.token, {
        onSuccess: async function () {
          await supabase
            .from("orders")
            .update({ status: "paid" })
            .eq("id", orderId);

          alert("Pembayaran berhasil!");
          fetchOrders();
        },
        onPending: function () {
          alert("Menunggu pembayaran...");
        },
        onError: function () {
          alert("Pembayaran gagal.");
        },
        onClose: function () {},
      });
    } catch {
      alert("Terjadi kesalahan.");
    }

    setPayingId(null);
  };

  const handleSubmitReview = async (order: Order) => {
    const form = ratingForm[order.id];
    if (!form || !form.rating) {
      alert("Pilih rating terlebih dahulu");
      return;
    }

    setSubmittingReview(order.id);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from("reviews").insert({
      order_id: order.id,
      service_id: order.service_id,
      client_id: user.id,
      freelancer_id: order.freelancer_id,
      rating: form.rating,
      comment: form.comment || null,
    });

    if (error) {
      alert("Gagal mengirim review: " + error.message);
    } else {
      alert("Terima kasih! Review berhasil dikirim.");
      fetchOrders();
    }

    setSubmittingReview(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Memuat...</p>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="afterInteractive"
      />

      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Pesanan Saya</h1>

          {orders.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              Belum ada pesanan.{" "}
              <Link href="/katalog" className="text-blue-600 hover:underline">
                Lihat katalog
              </Link>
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
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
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

                  {/* Hasil dari freelancer */}
                  {order.status === "completed" && order.delivery_file_url && (
                    <div className="mt-3 p-3 bg-green-50 rounded text-sm">
                      <p className="font-medium text-green-700">
                        Hasil sudah tersedia
                      </p>
                      {order.delivery_note && (
                        <p className="text-gray-600 mt-1">
                          {order.delivery_note}
                        </p>
                      )}
                      <a
                        href={order.delivery_file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-blue-600 hover:underline font-medium"
                      >
                        Download Hasil →
                      </a>
                    </div>
                  )}

                  {/* Form Rating (jika completed & belum review) */}
                  {order.status === "completed" && !reviews[order.id] && (
                    <div className="mt-4 border-t pt-4">
                      <p className="text-sm font-medium mb-2">
                        Beri Rating & Ulasan
                      </p>
                      <div className="flex gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setRatingForm({
                                ...ratingForm,
                                [order.id]: {
                                  rating: star,
                                  comment: ratingForm[order.id]?.comment || "",
                                },
                              })
                            }
                            className={`text-2xl ${
                              (ratingForm[order.id]?.rating || 0) >= star
                                ? "text-yellow-400"
                                : "text-gray-300"
                            }`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <textarea
                        placeholder="Tulis ulasan (opsional)"
                        rows={2}
                        value={ratingForm[order.id]?.comment || ""}
                        onChange={(e) =>
                          setRatingForm({
                            ...ratingForm,
                            [order.id]: {
                              rating: ratingForm[order.id]?.rating || 0,
                              comment: e.target.value,
                            },
                          })
                        }
                        className="w-full border rounded px-3 py-2 text-sm mb-2"
                      />
                      <button
                        onClick={() => handleSubmitReview(order)}
                        disabled={submittingReview === order.id}
                        className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50"
                      >
                        {submittingReview === order.id
                          ? "Mengirim..."
                          : "Kirim Review"}
                      </button>
                    </div>
                  )}

                  {/* Review sudah dikirim */}
                  {reviews[order.id] && (
                    <div className="mt-3 p-3 bg-yellow-50 rounded text-sm">
                      <p className="font-medium">
                        Rating kamu:{" "}
                        <span className="text-yellow-500">
                          {"★".repeat(reviews[order.id].rating)}
                          {"☆".repeat(5 - reviews[order.id].rating)}
                        </span>
                      </p>
                      {reviews[order.id].comment && (
                        <p className="text-gray-600 mt-1">
                          {reviews[order.id].comment}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Tombol Bayar */}
                  {order.status === "pending" && (
                    <button
                      onClick={() => handlePay(order.id)}
                      disabled={payingId === order.id}
                      className="mt-4 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                    >
                      {payingId === order.id
                        ? "Memproses..."
                        : "Bayar Sekarang"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="mt-6">
            <Link
              href="/dashboard/klien"
              className="text-blue-600 hover:underline text-sm"
            >
              ← Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}