import { useEffect, useState } from "react";

export default function MahasiswaPage() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const peminjaman = JSON.parse(
      localStorage.getItem("peminjaman") || "[]"
    );

    setData(peminjaman);
  };

  const approve = (id: number) => {
    const updated = data.map((item) =>
      item.id === id
        ? { ...item, status: "Disetujui" }
        : item
    );

    localStorage.setItem(
      "peminjaman",
      JSON.stringify(updated)
    );

    setData(updated);
  };

  const reject = (id: number) => {
    const updated = data.map((item) =>
      item.id === id
        ? { ...item, status: "Ditolak" }
        : item
    );

    localStorage.setItem(
      "peminjaman",
      JSON.stringify(updated)
    );

    setData(updated);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Data Pengajuan Mahasiswa
      </h1>

      <table className="w-full border">
        <thead>
          <tr>
            <th className="border p-2">Nama</th>
            <th className="border p-2">Barang</th>
            <th className="border p-2">Jumlah</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Aksi</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td className="border p-2">
                {item.nama}
              </td>

              <td className="border p-2">
                {item.barang}
              </td>

              <td className="border p-2">
                {item.jumlah}
              </td>

              <td className="border p-2">
                {item.status}
              </td>

              <td className="border p-2 space-x-2">
                <button
                  onClick={() => approve(item.id)}
                  className="bg-green-500 text-white px-2 py-1 rounded"
                >
                  Approve
                </button>

                <button
                  onClick={() => reject(item.id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Tolak
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}