// ==================== GLOBAL VARIABLES ====================
let currentRole = "mhs";
let activeSelectedId = "";
let masterAlat = [];
let dbTransaksi = [];
const hariIni = new Date().toISOString().split('T')[0];

// ==================== LOGIN ====================
function execLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.querySelector('input[name="loginRole"]:checked').value;

    fetch('login.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `username=${username}&password=${password}&role=${role}`
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === 'success') {
            currentRole = data.role;
            document.getElementById('scr-login').style.display = 'none';
            document.getElementById('scr-main-app').style.display = 'flex';
            document.getElementById('txt-topbar-user').innerHTML = currentRole === 'mhs' ? 
                '<i class="fa-solid fa-user"></i> Mahasiswa' : 
                '<i class="fa-solid fa-user-gear"></i> Petugas LAB';
            buildBottomNavigation();
            loadInitialData();
            if(currentRole === 'mhs') changeView('v-mhs-dash');
            else changeView('v-ptg-dash');
        } else {
            alert('Login gagal: ' + data.message);
        }
    });
}

// ==================== LOAD DATA ====================
function loadInitialData() {
    fetch('get_data.php')
        .then(res => res.json())
        .then(data => {
            masterAlat = data.alat.map(a => ({id: a.id, nama: a.nama_alat}));
            dbTransaksi = data.transaksi;
            updateDropdownAlat();
            refreshViewData();
        });
}

function updateDropdownAlat() {
    const select = document.getElementById('in-mhs-alat');
    if(select) {
        select.innerHTML = '';
        masterAlat.forEach(alat => {
            select.innerHTML += `<option value="${alat.id}">${alat.nama}</option>`;
        });
    }
    document.getElementById('in-mhs-tglpinjam').value = hariIni;
    document.getElementById('in-mhs-tglkembali').value = hariIni;
    document.getElementById('in-mhs-tglrealisasi').value = hariIni;
    updateMhsPinjamanDropdown();
}

function updateMhsPinjamanDropdown() {
    const select = document.getElementById('in-mhs-idpinjam');
    if(!select) return;
    select.innerHTML = '';
    let activeLoans = dbTransaksi.filter(t => t.status === 'Disetujui' && t.jenis === 'Peminjaman');
    if(activeLoans.length === 0) {
        select.innerHTML = '<option value="">Tidak ada pinjaman aktif</option>';
        document.getElementById('txt-mhs-alatkembali').value = '';
    } else {
        activeLoans.forEach(t => {
            let alatNama = masterAlat.find(a => a.id == t.id_alat)?.nama || 'Alat';
            select.innerHTML += `<option value="${t.id}">${t.id} - ${alatNama} (${t.nama_peminjam})</option>`;
        });
        fillKembaliAlatName();
    }
}

function fillKembaliAlatName() {
    const idTrx = document.getElementById('in-mhs-idpinjam').value;
    const trx = dbTransaksi.find(t => t.id == idTrx);
    if(trx) {
        let alatNama = masterAlat.find(a => a.id == trx.id_alat)?.nama || 'Alat';
        document.getElementById('txt-mhs-alatkembali').value = alatNama;
    }
}

// ==================== SUBMIT FUNCTIONS ====================
function submitPinjamMhs() {
    const nama = document.getElementById('in-mhs-nama').value;
    const id_alat = document.getElementById('in-mhs-alat').value;
    const tglP = document.getElementById('in-mhs-tglpinjam').value;
    const tglK = document.getElementById('in-mhs-tglkembali').value;
    const keperluan = document.getElementById('in-mhs-keperluan').value;

    if(!nama) { alert("Tolong isi nama Anda dulu ya!"); return; }

    fetch('submit_pinjam.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `nama=${encodeURIComponent(nama)}&id_alat=${id_alat}&tgl_pinjam=${tglP}&tgl_kembali=${tglK}&keperluan=${encodeURIComponent(keperluan)}`
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === 'success') {
            alert("Pengajuan peminjaman berhasil dikirim!");
            document.getElementById('in-mhs-nama').value = '';
            loadInitialData();
            changeView('v-mhs-dash');
        } else {
            alert("Gagal mengirim pengajuan");
        }
    });
}

function submitKembaliMhs() {
    const idPinjam = document.getElementById('in-mhs-idpinjam').value;
    const tglReal = document.getElementById('in-mhs-tglrealisasi').value;
    if(!idPinjam) { alert("Tidak ada transaksi pinjam yang dipilih!"); return; }

    fetch('submit_kembali.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `id_pinjam=${idPinjam}&tgl_realisasi=${tglReal}`
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === 'success') {
            alert("Pengajuan pengembalian berhasil dikirim ke petugas!");
            loadInitialData();
            changeView('v-mhs-dash');
        } else {
            alert("Gagal mengirim pengembalian");
        }
    });
}

// ==================== PETUGAS FUNCTIONS ====================
function openKonfirmasiPinjam(id) {
    activeSelectedId = id;
    const trx = dbTransaksi.find(t => t.id == id);
    const alatNama = masterAlat.find(a => a.id == trx.id_alat)?.nama || 'Alat';
    document.getElementById('detail-pinjam-content').innerHTML = `
        <p><strong>ID Pengajuan:</strong> ${trx.id}</p>
        <p><strong>Nama Mahasiswa:</strong> ${trx.nama_peminjam}</p>
        <p><strong>Alat:</strong> ${alatNama}</p>
        <p><strong>Tanggal Pinjam:</strong> ${trx.tgl_pinjam} s/d ${trx.tgl_kembali}</p>
        <div style="display:flex; gap:10px; margin-top:15px;">
            <button class="btn-mini btn-acc" style="flex:1; padding:10px;" onclick="execKeputusanPinjam('Disetujui')">Setujui</button>
            <button class="btn-mini btn-rej" style="flex:1; padding:10px;" onclick="execKeputusanPinjam('Ditolak')">Tolak</button>
        </div>
    `;
    changeView('v-ptg-conf-pinjam');
}

function execKeputusanPinjam(statusHasil) {
    fetch('konfirmasi_pinjam.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `id=${activeSelectedId}&status=${statusHasil}`
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === 'success') {
            alert(`Transaksi ${activeSelectedId} telah ${statusHasil}`);
            loadInitialData();
            changeView('v-ptg-dash');
        }
    });
}

function openKonfirmasiKembali(id) {
    activeSelectedId = id;
    const trx = dbTransaksi.find(t => t.id == id);
    const alatNama = masterAlat.find(a => a.id == trx.id_alat)?.nama || 'Alat';
    document.getElementById('detail-kembali-content').innerHTML = `
        <p><strong>ID Pengembalian:</strong> ${trx.id}</p>
        <p><strong>Nama Mahasiswa:</strong> ${trx.nama_peminjam}</p>
        <p><strong>Alat Lab:</strong> ${alatNama}</p>
        <p><strong>Batas Kembali:</strong> ${trx.tgl_kembali}</p>
        <p><strong>Dikembalikan Pada:</strong> ${trx.tgl_realisasi}</p>
    `;
    document.getElementById('row-denda-input').classList.add('hidden');
    changeView('v-ptg-conf-kembali');
}

// Event listener untuk radio kondisi
if(document.querySelectorAll('input[name="radioKondisi"]').length > 0) {
    document.querySelectorAll('input[name="radioKondisi"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const row = document.getElementById('row-denda-input');
            if(this.value === 'Rusak') row.classList.remove('hidden');
            else row.classList.add('hidden');
        });
    });
}

function execKonfirmasiKembali() {
    const kondisi = document.querySelector('input[name="radioKondisi"]:checked').value;
    const denda = document.getElementById('in-ptg-denda').value;

    fetch('konfirmasi_kembali.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `id=${activeSelectedId}&kondisi=${kondisi}&denda=${denda}`
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === 'success') {
            loadInitialData();
            const resScreen = document.getElementById('v-result-screen');
            const resBox = document.getElementById('result-box');
            document.querySelectorAll('.mhs-view, .ptg-view').forEach(el => el.classList.add('hidden'));
            resScreen.classList.remove('hidden');
            if(kondisi === 'Baik') {
                resBox.innerHTML = `<i class="fa-solid fa-circle-check success"></i><h3>Pengembalian Berhasil!</h3><p>Pengembalian alat telah dikonfirmasi.</p><button class="btn-block btn-maroon" onclick="changeView('v-ptg-dash')">Kembali ke Dashboard</button>`;
            } else {
                resBox.innerHTML = `<i class="fa-solid fa-circle-exclamation danger"></i><h3>Pengembalian dengan Denda</h3><p>Alat dikembalikan dalam kondisi rusak/hilang.</p><div class="price-tag">Rp ${parseInt(denda).toLocaleString('id-ID')}</div><button class="btn-block btn-maroon" onclick="changeView('v-ptg-dash')">Kembali ke Dashboard</button>`;
            }
        }
    });
}

function tambahAlatBaru() {
    const nama = document.getElementById('in-ptg-nama-alat').value;
    if(!nama) { alert("Masukkan nama alat!"); return; }

    fetch('tambah_alat.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `nama_alat=${encodeURIComponent(nama)}`
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === 'success') {
            alert("Aset Alat Berhasil Ditambahkan!");
            document.getElementById('in-ptg-nama-alat').value = '';
            loadInitialData();
            changeView('v-ptg-alat');
        }
    });
}

// ==================== UI HELPER ====================
function buildBottomNavigation() {
    const nav = document.getElementById('dynamic-bottom-nav');
    if(currentRole === 'mhs') {
        nav.innerHTML = `
            <div class="nav-tab" id="tab-v-mhs-dash" onclick="changeView('v-mhs-dash')"><i class="fa-solid fa-house"></i>Dashboard</div>
            <div class="nav-tab" id="tab-v-mhs-pinjam" onclick="changeView('v-mhs-pinjam')"><i class="fa-solid fa-cart-plus"></i>Pinjam</div>
            <div class="nav-tab" id="tab-v-mhs-kembali" onclick="changeView('v-mhs-kembali')"><i class="fa-solid fa-right-to-bracket"></i>Kembali</div>
            <div class="nav-tab" id="tab-v-mhs-riwayat" onclick="changeView('v-mhs-riwayat')"><i class="fa-solid fa-clock-rotate-left"></i>Riwayat</div>
            <div class="nav-tab" onclick="triggerLogout()"><i class="fa-solid fa-arrow-right-from-bracket"></i>Keluar</div>
        `;
    } else {
        nav.innerHTML = `
            <div class="nav-tab" id="tab-v-ptg-dash" onclick="changeView('v-ptg-dash')"><i class="fa-solid fa-chart-pie"></i>Dashboard</div>
            <div class="nav-tab" id="tab-v-ptg-alat" onclick="changeView('v-ptg-alat')"><i class="fa-solid fa-boxes-stacked"></i>Data Alat</div>
            <div class="nav-tab" id="tab-v-ptg-lap" onclick="changeView('v-ptg-lap')"><i class="fa-solid fa-file-invoice"></i>Laporan</div>
            <div class="nav-tab" onclick="triggerLogout()"><i class="fa-solid fa-arrow-right-from-bracket"></i>Keluar</div>
        `;
    }
}

function changeView(viewId) {
    document.querySelectorAll('.mhs-view, .ptg-view').forEach(el => el.classList.add('hidden'));
    document.getElementById('v-result-screen').classList.add('hidden');
    const target = document.getElementById(viewId);
    if(target) target.classList.remove('hidden');
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
    const activeTab = document.getElementById(`tab-${viewId}`);
    if(activeTab) activeTab.classList.add('active');
    refreshViewData();
}

function refreshViewData() {
    let pPending = dbTransaksi.filter(t => t.jenis === 'Peminjaman' && t.status === 'Pending').length;
    let kPending = dbTransaksi.filter(t => t.jenis === 'Pengembalian' && t.status === 'Pending').length;

    if(document.getElementById('stat-p-pending')) document.getElementById('stat-p-pending').innerText = pPending;
    if(document.getElementById('stat-k-pending')) document.getElementById('stat-k-pending').innerText = kPending;
    if(document.getElementById('stat-total-alat')) document.getElementById('stat-total-alat').innerText = masterAlat.length;

    // MHS Recent
    const recent = document.getElementById('list-mhs-recent');
    if(recent) {
        recent.innerHTML = '';
        let lastTwo = [...dbTransaksi].reverse().slice(0,2);
        if(lastTwo.length === 0) recent.innerHTML = '<p style="font-size:11px;text-align:center">Belum ada pengajuan</p>';
        lastTwo.forEach(t => {
            let alatNama = masterAlat.find(a => a.id == t.id_alat)?.nama || 'Alat';
            let badgeClass = t.status === 'Pending' ? 'badge-pending' : (t.status === 'Disetujui' || t.status === 'Selesai' ? 'badge-ready' : 'badge-danger');
            recent.innerHTML += `<div class="flow-item"><div><h5>${alatNama} (${t.jenis})</h5><p>${t.id} • ${t.nama_peminjam}</p></div><span class="badge ${badgeClass}">${t.status}</span></div>`;
        });
    }

    // MHS Riwayat
    const riwayat = document.getElementById('list-mhs-riwayat-full');
    if(riwayat) {
        riwayat.innerHTML = '';
        [...dbTransaksi].reverse().forEach(t => {
            let alatNama = masterAlat.find(a => a.id == t.id_alat)?.nama || 'Alat';
            let badgeClass = t.status === 'Pending' ? 'badge-pending' : (t.status === 'Disetujui' || t.status === 'Selesai' ? 'badge-ready' : 'badge-danger');
            riwayat.innerHTML += `<div class="flow-item"><div><h5>${alatNama} (${t.jenis})</h5><p>${t.id} • ${t.nama_peminjam}</p></div><span class="badge ${badgeClass}">${t.status}</span></div>`;
        });
    }

    // PTG Pending Pinjam
    const reqPinjam = document.getElementById('list-ptg-req-pinjam');
    if(reqPinjam) {
        reqPinjam.innerHTML = '';
        let pending = dbTransaksi.filter(t => t.jenis === 'Peminjaman' && t.status === 'Pending');
        if(pending.length === 0) reqPinjam.innerHTML = '<p style="font-size:11px;text-align:center">Tidak ada permintaan baru</p>';
        pending.forEach(t => {
            reqPinjam.innerHTML += `<div class="flow-item"><div><h5>${t.nama_peminjam}</h5><p>Minta: ${masterAlat.find(a=>a.id==t.id_alat)?.nama || 'Alat'}</p></div><button class="btn-mini btn-acc" style="background:#ca2057" onclick="openKonfirmasiPinjam('${t.id}')">Lihat</button></div>`;
        });
    }

    // PTG Pending Kembali
    const reqKembali = document.getElementById('list-ptg-req-kembali');
    if(reqKembali) {
        reqKembali.innerHTML = '';
        let pending = dbTransaksi.filter(t => t.jenis === 'Pengembalian' && t.status === 'Pending');
        if(pending.length === 0) reqKembali.innerHTML = '<p style="font-size:11px;text-align:center">Tidak ada pengembalian baru</p>';
        pending.forEach(t => {
            reqKembali.innerHTML += `<div class="flow-item"><div><h5>${t.nama_peminjam}</h5><p>Balikin: ${masterAlat.find(a=>a.id==t.id_alat)?.nama || 'Alat'}</p></div><button class="btn-mini btn-acc" style="background:#6b0f34" onclick="openKonfirmasiKembali('${t.id}')">Cek Fisik</button></div>`;
        });
    }

    // PTG Inventaris
    const inventaris = document.getElementById('list-ptg-inventaris');
    if(inventaris) {
        inventaris.innerHTML = '';
        masterAlat.forEach(alat => {
            inventaris.innerHTML += `<div class="flow-item"><div><h5>${alat.nama}</h5><p>Aset LAB Komputer</p></div><span class="badge badge-ready">Tersedia</span></div>`;
        });
    }

    // PTG Laporan
    const laporan = document.getElementById('list-ptg-laporan');
    if(laporan) {
        laporan.innerHTML = '';
        if(dbTransaksi.length === 0) laporan.innerHTML = '<p style="font-size:11px;text-align:center">Belum ada transaksi</p>';
        dbTransaksi.forEach(t => {
            let alatNama = masterAlat.find(a => a.id == t.id_alat)?.nama || 'Alat';
            let badgeClass = t.status === 'Pending' ? 'badge-pending' : (t.status === 'Disetujui' || t.status === 'Selesai' ? 'badge-ready' : 'badge-danger');
            laporan.innerHTML += `<div class="flow-item"><div><h5>${t.nama_peminjam} - ${alatNama}</h5><p>${t.id} (${t.jenis})</p></div><span class="badge ${badgeClass}">${t.status}</span></div>`;
        });
    }

    updateMhsPinjamanDropdown();
}

function triggerLogout() {
    fetch('logout.php').then(() => {
        document.getElementById('scr-main-app').style.display = 'none';
        document.getElementById('scr-login').style.display = 'flex';
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    });
}

// Set default date on load
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    if(document.getElementById('in-mhs-tglpinjam')) document.getElementById('in-mhs-tglpinjam').value = today;
    if(document.getElementById('in-mhs-tglkembali')) document.getElementById('in-mhs-tglkembali').value = today;
    if(document.getElementById('in-mhs-tglrealisasi')) document.getElementById('in-mhs-tglrealisasi').value = today;
});