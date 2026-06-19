import { useState } from "react";

export default function PeminjamanPage() {
  const [nama, setNama] = useState("");
  const [barang, setBarang] = useState("");
  const [jumlah, setJumlah] = useState("");

  const handleSubmit = () => {
    const data = JSON.parse(
      localStorage.getItem("peminjaman") || "[]"
    );

    data.push({
      id: Date.now(),
      nama,
      barang,
      jumlah,
      status: "Menunggu",
    });

    localStorage.setItem(
      "peminjaman",
      JSON.stringify(data)
    );

    alert("Pengajuan berhasil!");

    setNama("");
    setBarang("");
    setJumlah("");
  };

  const data = JSON.parse(
    localStorage.getItem("peminjaman") || "[]"
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Ajukan Peminjaman
      </h1>

      <div className="space-y-3 mb-8">
        <input
          type="text"
          placeholder="Nama Mahasiswa"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          className="border p-2 w-full"
        />

        <input
          type="text"
          placeholder="Nama Barang"
          value={barang}
          onChange={(e) => setBarang(e.target.value)}
          className="border p-2 w-full"
        />

        <input
          type="number"
          placeholder="Jumlah"
          value={jumlah}
          onChange={(e) => setJumlah(e.target.value)}
          className="border p-2 w-full"
        />

        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Ajukan Peminjaman
        </button>
      </div>

      <table className="w-full border">
        <thead>
          <tr>
            <th className="border p-2">Barang</th>
            <th className="border p-2">Jumlah</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item: any) => (
            <tr key={item.id}>
              <td className="border p-2">{item.barang}</td>
              <td className="border p-2">{item.jumlah}</td>
              <td className="border p-2">{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}