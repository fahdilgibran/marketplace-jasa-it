import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar sederhana */}
      <nav className="bg-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <span className="font-bold text-lg">Marketplace Jasa IT</span>
          <div className="flex gap-4 text-sm">
            <Link href="/katalog" className="text-blue-600 hover:underline">
              Katalog
            </Link>
            <Link href="/login" className="text-blue-600 hover:underline">
              Login
            </Link>
            <Link
              href="/register"
              className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
            >
              Daftar
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Marketplace Penawaran Jasa IT Mahasiswa
        </h1>
        <p className="text-gray-600 max-w-xl mx-auto mb-8">
          Temukan jasa pembuatan website, desain, programming, dan jasa digital
          lainnya dari mahasiswa. Atau tawarkan skill kamu dan dapatkan klien.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/katalog"
            className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 font-medium"
          >
            Lihat Katalog Jasa
          </Link>
          <Link
            href="/register"
            className="border border-blue-600 text-blue-600 px-6 py-3 rounded hover:bg-blue-50 font-medium"
          >
            Daftar Sebagai Freelancer
          </Link>
        </div>
      </div>

      {/* Fitur singkat */}
      <div className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h3 className="font-semibold mb-2">Katalog Jasa</h3>
            <p className="text-sm text-gray-600">
              Cari jasa IT sesuai kebutuhan dengan filter kategori dan pencarian.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h3 className="font-semibold mb-2">Pesan & Bayar Online</h3>
            <p className="text-sm text-gray-600">
              Isi brief, bayar aman lewat Midtrans, lacak status pesanan.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h3 className="font-semibold mb-2">Terima Hasil Digital</h3>
            <p className="text-sm text-gray-600">
              Freelancer kirim file hasil kerja, klien langsung bisa download.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}