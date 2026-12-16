"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import Link from "next/link";

type Service = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  duration_days: number;
  category: string | null;
  freelancer_id: string;
  profiles?: {
    full_name: string | null;
  } | null;
};

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  profiles?: {
    full_name: string | null;
  } | null;
};

export default function DetailJasaPage() {
  const supabase = createClient();
  const params = useParams();
  const id = params.id as string;

  const [service, setService] = useState<Service | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*, profiles(full_name)")
      .eq("id", id)
      .eq("is_active", true)
      .single();

    if (error || !data) {
      setService(null);
      setLoading(false);
      return;
    }

    setService(data as Service);

    // Ambil review
    const { data: reviewData } = await supabase
      .from("reviews")
      .select("*, profiles!reviews_client_id_fkey(full_name)")
      .eq("service_id", id)
      .order("created_at", { ascending: false });

    if (reviewData) {
      setReviews(reviewData as Review[]);
      if (reviewData.length > 0) {
        const avg =
          reviewData.reduce((sum, r) => sum + r.rating, 0) / reviewData.length;
        setAvgRating(Math.round(avg * 10) / 10);
      }
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Memuat...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">Jasa tidak ditemukan.</p>
          <Link
            href="/katalog"
            className="text-blue-600 hover:underline mt-2 inline-block"
          >
            ← Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link
            href="/katalog"
            className="text-blue-600 hover:underline text-sm"
          >
            ← Kembali ke Katalog
          </Link>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-2xl font-bold">{service.title}</h1>

          <p className="text-gray-500 mt-1">
            oleh {service.profiles?.full_name || "Freelancer"}
          </p>

          {avgRating !== null && (
            <p className="mt-2 text-sm">
              <span className="text-yellow-500">★</span> {avgRating} (
              {reviews.length} ulasan)
            </p>
          )}

          {service.category && (
            <span className="inline-block mt-3 text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
              {service.category}
            </span>
          )}

          <div className="mt-6 border-t pt-6">
            <h2 className="font-semibold mb-2">Deskripsi</h2>
            <p className="text-gray-700 whitespace-pre-line">
              {service.description || "Tidak ada deskripsi."}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded p-4">
              <p className="text-sm text-gray-500">Harga</p>
              <p className="text-xl font-bold text-green-600">
                Rp {Number(service.price).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="bg-gray-50 rounded p-4">
              <p className="text-sm text-gray-500">Durasi</p>
              <p className="text-xl font-bold">{service.duration_days} hari</p>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href={`/order/${service.id}`}
              className="block w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 font-medium text-center"
            >
              Pesan Jasa Ini
            </Link>
          </div>
        </div>

        {/* Daftar Review */}
        {reviews.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow p-8">
            <h2 className="font-semibold text-lg mb-4">
              Ulasan ({reviews.length})
            </h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b pb-4 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500 text-sm">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {review.profiles?.full_name || "Klien"}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-gray-700 mt-1">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}