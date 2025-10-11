// PENTING! Ganti alamat IP ini dengan IP Container Backend Anda yang benar.
const API_URL = 'http://<IP_BACKEND_ANDA>:3000/api/transaksi';

// DOM Elements
const listTransaksi = document.getElementById('list-transaksi');
const form = document.getElementById('form-transaksi');
const deskripsiInput = document.getElementById('deskripsi');
const jumlahInput = document.getElementById('jumlah');
const pemasukanSpan = document.getElementById('pemasukan');
const pengeluaranSpan = document.getElementById('pengeluaran');
const saldoSpan = document.getElementById('saldo');

// Fungsi untuk format Rupiah
const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
};

const renderEmptyState = (message, icon) => {
    listTransaksi.innerHTML = `
        <div class="empty-state">
            <div class="icon">${icon}</div>
            <p>${message}</p>
        </div>
    `;
};

// Fungsi utama untuk mengambil data dan render UI
async function loadAndRender() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const transactions = await response.json();

        listTransaksi.innerHTML = '';

        if (transactions.length === 0) {
            renderEmptyState("Belum ada transaksi. Mulai catat keuangan Anda!", "✍️");
            // Set summary to zero if no transactions
            pemasukanSpan.textContent = formatRupiah(0);
            pengeluaranSpan.textContent = formatRupiah(0);
            saldoSpan.textContent = formatRupiah(0);
            return; // Stop execution here
        }

        let totalPemasukan = 0;
        let totalPengeluaran = 0;

        transactions.forEach(t => {
            const item = document.createElement('li');
            item.className = `transaction-item ${t.tipe}`;
            
            const sign = t.tipe === 'pemasukan' ? '+' : '-';
            
            item.innerHTML = `
                <div class="info">
                    <div class="details">
                        <span class="deskripsi">${t.deskripsi}</span>
                        <span class="tanggal">${new Date(t.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric'})}</span>
                    </div>
                </div>
                <div class="amount">${sign} ${formatRupiah(t.jumlah)}</div>
                <button class="btn-delete" onclick="deleteTransaction(${t.id})">✖</button>
            `;
            listTransaksi.appendChild(item);

            if (t.tipe === 'pemasukan') {
                totalPemasukan += t.jumlah;
            } else {
                totalPengeluaran += t.jumlah;
            }
        });

        pemasukanSpan.textContent = formatRupiah(totalPemasukan);
        pengeluaranSpan.textContent = formatRupiah(totalPengeluaran);
        saldoSpan.textContent = formatRupiah(totalPemasukan - totalPengeluaran);

    } catch (error) {
        console.error('Gagal memuat data:', error);
        renderEmptyState("Koneksi ke server gagal. Pastikan backend aktif dan IP sudah benar.", "🔌");
    }
}

// Event listener untuk form submit
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!deskripsiInput.value || !jumlahInput.value) return;

    const deskripsi = deskripsiInput.value;
    const jumlah = jumlahInput.value;
    const tipe = document.querySelector('input[name="tipe"]:checked').value;

    await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deskripsi, jumlah, tipe }),
    });

    form.reset();
    deskripsiInput.focus();
    loadAndRender();
});

// Fungsi untuk hapus transaksi
async function deleteTransaction(id) {
    if (!confirm('Anda yakin ingin menghapus transaksi ini?')) return;
    
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    loadAndRender();
}

// Panggil fungsi saat halaman pertama kali dibuka
loadAndRender();