/* =========================================================================
   PANTAU SE · MODALS SHELL
   Diekstrak dari index.html agar ukuran index.html < 400 KB dan bebas dari
   batas truncasi diff preview 512 KB. Dimuat sinkron sebelum js/app-*.js
   sehingga seluruh modal sudah ada di DOM sebelum skrip aplikasi berjalan.
   ========================================================================= */
(function () {
    const MODAL_HTML = `
    <!-- ===================================================================== -->
    <!-- 3D. MODAL SINKRONISASI MANPOWER VS ROSTER (BELUM TERDAFTAR & OUT)     -->
    <!-- ===================================================================== -->
    <div id="modal-manpower-reconcile"
        class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4 bg-gray-900/50 backdrop-blur-sm"
        onclick="if(event.target === this) closeManpowerReconcileModal()">
        <div
            class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-[540px] max-h-[85vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-base font-bold text-gray-800 truncate">Perbandingan Data Manpower &amp; Roster</h3>
                    <p id="mp-reconcile-subtitle" class="text-[11px] text-gray-500 mt-0.5 truncate">
                        Daftar selisih karyawan antara Roster dan Data Manpower
                    </p>
                </div>
                <button type="button" onclick="closeManpowerReconcileModal()"
                    class="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors shrink-0">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>

            <div class="px-4 pt-3 pb-2 border-b border-gray-100 space-y-2.5 shrink-0 bg-gray-50/50">
                <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-gray-100">
                    <button type="button" id="btn-mp-rec-tab-unregistered"
                        onclick="switchManpowerReconcileTab('unregistered')"
                        class="py-1.5 px-3 rounded-lg text-xs font-bold bg-white text-amber-700 shadow-sm transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-user-plus text-[10px]"></i>
                        <span>Belum Terdaftar</span>
                        <span id="mp-rec-tab-unreg-count"
                            class="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9.5px] font-mono font-bold leading-none">0</span>
                    </button>
                    <button type="button" id="btn-mp-rec-tab-out" onclick="switchManpowerReconcileTab('out')"
                        class="py-1.5 px-3 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-user-xmark text-[10px]"></i>
                        <span>Sudah Out</span>
                        <span id="mp-rec-tab-out-count"
                            class="px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[9.5px] font-mono font-bold leading-none">0</span>
                    </button>
                </div>
                <div class="relative">
                    <i
                        class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                    <input type="text" id="mp-reconcile-search" oninput="renderManpowerReconcileModalList()"
                        placeholder="Cari NRP, nama, jabatan, atau unit..."
                        class="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                </div>
            </div>

            <div id="mp-reconcile-list" class="flex-1 overflow-y-auto p-3.5 space-y-2 min-h-[180px]">
                <!-- Dirender dinamis oleh renderManpowerReconcileModalList() -->
            </div>

            <div
                class="px-4 py-2.5 border-t border-gray-100 bg-gray-50/70 flex items-center justify-between gap-2 shrink-0">
                <button type="button" id="btn-mp-rec-filter-out" onclick="filterManpowerTableToOut()"
                    class="hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors">
                    <i class="fa-solid fa-filter text-[10px]"></i>
                    <span>Filter "out" di Tabel</span>
                </button>
                <span class="flex-1"></span>
                <button type="button" onclick="closeManpowerReconcileModal()"
                    class="px-4 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 transition-colors">
                    Tutup
                </button>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4. MODAL TAMBAH / DETAIL & EDIT DATA MANPOWER (ISI MANUAL & EXCEL)    -->
    <!-- ===================================================================== -->
    <div id="modal-manpower" onclick="if (event.target === this) closeManpowerModal()"
        class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-[470px] max-h-[90vh] flex flex-col overflow-hidden">
            <!-- Modal Header Default (Hanya saat Tambah Data Baru) -->
            <div id="mp-header-default"
                class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 id="modal-manpower-title" class="text-base font-bold text-gray-800 truncate">Tambah Data
                        Manpower</h3>
                    <p id="modal-manpower-subtitle" class="text-xs text-gray-500 truncate mt-0.5"></p>
                </div>
                <button type="button" onclick="closeManpowerModal()"
                    class="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors shrink-0">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>

            <!-- Tab Switcher 2 Pilihan (Paling Atas Modal): Detail Data vs Edit Data + Tombol Tutup -->
            <div id="mp-detail-tab-switcher"
                class="hidden px-4 py-2.5 bg-[#F7F4EF] border-b border-[#E5DFD5] items-center justify-between gap-2.5 shrink-0">
                <div id="mp-detail-tab-grid" class="flex-1 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EAE5DC]/90">
                    <button type="button" id="btn-mp-tab-detail" onclick="switchManpowerDetailTab('detail')"
                        class="py-1.5 px-3 rounded-lg text-xs font-bold bg-white text-teal-700 shadow-sm transition-all flex items-center justify-center gap-1.5 focus:outline-none">
                        <i class="fa-regular fa-id-card"></i>
                        <span>Detail Data</span>
                    </button>
                    <button type="button" id="btn-mp-tab-edit" onclick="switchManpowerDetailTab('edit')"
                        class="py-1.5 px-3 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 transition-all flex items-center justify-center gap-1.5 focus:outline-none">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span>Edit Data</span>
                    </button>
                </div>
                <button type="button" onclick="closeManpowerModal()" title="Tutup"
                    class="w-8 h-8 rounded-xl bg-[#EAE5DC]/90 hover:bg-[#DFD9CE] text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors shrink-0 focus:outline-none">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>

            <!-- Papan Nama Profil Teal PANTAU SE (Di Bawah Tab Detail/Edit) -->
            <div id="mp-header-profile"
                class="hidden px-5 py-4 bg-gradient-to-r from-[#0F5E4F] via-[#146C5B] to-[#1B7361] text-white items-center gap-3.5 shrink-0">
                <div
                    class="w-14 h-14 rounded-full bg-white/15 border-2 border-teal-200/70 text-teal-50 flex items-center justify-center shrink-0 shadow-inner">
                    <i class="fa-solid fa-user-tie text-[24px]"></i>
                </div>
                <div class="min-w-0 flex-1">
                    <h3 id="mp-profile-name"
                        class="text-[17px] font-extrabold tracking-wide text-white uppercase truncate leading-tight">
                    </h3>
                    <p id="mp-profile-nrp" class="text-[12.5px] font-bold text-teal-200 mt-0.5 font-mono truncate"></p>
                    <p id="mp-profile-role-meta"
                        class="text-[10.5px] font-medium text-teal-50/85 uppercase tracking-wide mt-0.5 truncate">
                    </p>
                    <div id="mp-profile-wa-wrap" class="mt-1"></div>
                </div>
            </div>

            <!-- Panel Detail Data Manpower (Kartu Mine Permit, Kesehatan MCU, K3) -->
            <div id="manpower-detail-panel"
                class="hidden flex-1 flex-col min-h-0 overflow-y-auto bg-white"></div>

            <!-- Mode Switcher: Isi Manual vs Upload Excel (Hanya saat Tambah Data) -->
            <div id="mp-mode-switcher" class="px-5 pt-3 shrink-0">
                <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-gray-100">
                    <button type="button" id="btn-mode-manual" onclick="switchManpowerModalMode('manual')"
                        class="py-1.5 px-3 rounded-lg text-xs font-semibold bg-white text-teal-600 shadow-sm transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-keyboard"></i>
                        <span>Isi Manual</span>
                    </button>
                    <button type="button" id="btn-mode-excel" onclick="switchManpowerModalMode('excel')"
                        class="py-1.5 px-3 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-800 transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-file-excel"></i>
                        <span>Upload Excel</span>
                    </button>
                </div>
            </div>

            <!-- Form Isi Manual & Edit -->
            <form id="form-manpower" onsubmit="handleManpowerSubmit(event)" autocomplete="off" class="flex-1 flex flex-col min-h-0">
                <input type="hidden" id="mp-edit-id" value="">

                <div id="mp-form-scroll-body" class="flex-1 overflow-y-auto px-5 py-3 space-y-2.5">
                    <!-- Baris 1: NRP & Nama Lengkap -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                            <label for="mp-nrp" class="block text-xs font-semibold text-gray-700 mb-1">NRP *</label>
                            <input id="mp-nrp" type="text" required autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" placeholder="Contoh: 21045108"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="mp-nama" class="block text-xs font-semibold text-gray-700 mb-1">Nama Lengkap
                                *</label>
                            <input id="mp-nama" type="text" required autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" placeholder="Contoh: Ahmad Fauzi"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>

                    <!-- Baris 2: Jabatan / Role, Perusahaan, Domisili -->
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                            <label for="mp-jabatan" class="block text-xs font-semibold text-gray-700 mb-1">Jabatan /
                                Role *</label>
                            <select id="mp-jabatan" required onchange="updateDocumentFieldsByRole()"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="">Pilih Jabatan / Role</option>
                                <option value="Section">Section</option>
                                <option value="Group Leader">Group Leader</option>
                                <option value="Admin">Admin</option>
                                <option value="Operator Crane">Operator Crane</option>
                                <option value="Operator Telehandler">Operator Telehandler</option>
                                <option value="Operator Forklift">Operator Forklift</option>
                                <option value="Operator Exca & Dozer">Operator Exca &amp; Dozer</option>
                                <option value="Operator LT & WT">Operator LT &amp; WT</option>
                                <option value="Driver Elf">Driver Elf</option>
                                <option value="Rigger">Rigger</option>
                                <option value="Helper Lowboy">Helper Lowboy</option>
                                <option value="Oilman">Oilman</option>
                                <option value="Washingman">Washingman</option>
                            </select>
                        </div>
                        <div>
                            <label for="mp-perusahaan" class="block text-xs font-semibold text-gray-700 mb-1">Perusahaan
                                *</label>
                            <select id="mp-perusahaan" required
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="PPA">PPA</option>
                                <option value="BJM">BJM</option>
                                <option value="SRJ">SRJ</option>
                            </select>
                        </div>
                        <div>
                            <label for="mp-domisili"
                                class="block text-xs font-semibold text-gray-700 mb-1">Domisili</label>
                            <select id="mp-domisili"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="Mess">Mess</option>
                                <option value="Km 25">Km 25</option>
                                <option value="Angsana">Angsana</option>
                                <option value="Martani">Martani</option>
                            </select>
                        </div>
                    </div>

                    <!-- Baris 3: Kontak & Email -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                            <label for="mp-kontak" class="block text-xs font-semibold text-gray-700 mb-1">Kontak</label>
                            <input id="mp-kontak" type="text" autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" placeholder="Contoh: 0812-5541-8890"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="mp-email" class="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                            <input id="mp-email" type="email" autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" placeholder="Contoh: nama@pantause.id"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>

                    <!-- Baris 4: Password Login Akun -->
                    <div>
                        <label for="mp-password" class="block text-xs font-semibold text-gray-700 mb-1">Password Login
                            Akun</label>
                        <div class="relative">
                            <input id="mp-password" type="text" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off"
                                data-lpignore="true" data-1p-ignore="true" data-form-type="other"
                                placeholder="Kosongkan untuk default menggunakan NRP"
                                class="pantau-masked-input w-full pl-3 pr-9 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <button type="button" onclick="toggleMpPasswordInputVisibility()"
                                title="Tampilkan / sembunyikan password"
                                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-teal-600 focus:outline-none">
                                <i id="mp-password-toggle-icon" class="fa-regular fa-eye text-xs"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Masa Berlaku Dokumen (Exp / ID Card & Sertifikat — selalu tersedia di Edit Data) -->
                    <div id="mp-docs-section"
                        class="hidden pt-2.5 mt-1 border-t border-teal-100 bg-teal-50/30 -mx-1 px-3 py-2.5 rounded-xl space-y-2.5">
                        <div class="flex items-center justify-between gap-2">
                            <h4 class="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                                <i class="fa-regular fa-id-card text-teal-600"></i>
                                <span>Masa Berlaku Dokumen (Exp / ID Card)</span>
                            </h4>
                            <label
                                class="inline-flex items-center gap-1.5 text-[10px] font-semibold text-teal-700 cursor-pointer select-none">
                                <input id="mp-docs-show-all" type="checkbox" onchange="updateDocumentFieldsByRole()"
                                    class="w-3.5 h-3.5 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer accent-teal-600">
                                <span>Semua Dokumen</span>
                            </label>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div data-doc-field="PERMIT_BIB">
                                <label for="mp-exp-permit-bib"
                                    class="block text-[9px] font-semibold text-gray-700 mb-1">Permit BIB (Exp ID
                                    Card)</label>
                                <input id="mp-exp-permit-bib" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div data-doc-field="PERMIT_TIA">
                                <label for="mp-exp-permit-tia"
                                    class="block text-[9px] font-semibold text-gray-700 mb-1">Permit TIA (Exp ID
                                    Card)</label>
                                <input id="mp-exp-permit-tia" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <div id="mp-tia-jenis-wrap" class="hidden mt-1.5">
                                    <label for="mp-tia-jenis"
                                        class="block text-[9px] font-semibold text-blue-700 mb-1">Golongan Simper TIA
                                        (LTWT &amp; Driver Elf)</label>
                                    <select id="mp-tia-jenis" onchange="handleMpTiaJenisUserChange(this)"
                                        class="w-full px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/70 text-xs font-semibold text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="TIA">TIA</option>
                                        <option value="TIA ELF">TIA ELF</option>
                                    </select>
                                </div>
                            </div>
                            <div data-doc-field="MCU">
                                <label for="mp-mcu-awal" class="block text-[9px] font-semibold text-gray-700 mb-1">Awal
                                    MCU</label>
                                <input id="mp-mcu-awal" type="date" onchange="autoFillMcuUlangFromAwal()"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div data-doc-field="MCU">
                                <label for="mp-mcu-ulang" class="block text-[9px] font-semibold text-gray-700 mb-1">MCU
                                    Ulang <span class="text-teal-600 font-normal">(+9 bln)</span></label>
                                <input id="mp-mcu-ulang" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div data-doc-field="LOTOTO">
                                <label for="mp-exp-lototo"
                                    class="block text-[9px] font-semibold text-gray-700 mb-1">LOTOTO</label>
                                <input id="mp-exp-lototo" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div data-doc-field="SIMPOL">
                                <label for="mp-exp-simpol"
                                    class="block text-[9px] font-semibold text-gray-700 mb-1">SIMPOL</label>
                                <input id="mp-exp-simpol" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div data-doc-field="SIO">
                                <label for="mp-exp-sio"
                                    class="block text-[9px] font-semibold text-gray-700 mb-1">SIO</label>
                                <input id="mp-exp-sio" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div data-doc-field="KETINGGIAN" class="sm:col-span-2">
                                <label for="mp-exp-ketinggian"
                                    class="block text-[9px] font-semibold text-gray-700 mb-1">Sertifikat
                                    Ketinggian</label>
                                <input id="mp-exp-ketinggian" type="date"
                                    class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Modal Footer -->
                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-2 shrink-0">
                    <button type="button" id="btn-delete-manpower" onclick="deleteManpowerFromModal()"
                        class="hidden items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                        <span>Hapus</span>
                    </button>
                    <div class="flex items-center gap-2 ml-auto">
                        <button type="button" onclick="closeManpowerModal()"
                            class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                            Batal
                        </button>
                        <button type="submit"
                            class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm shadow-teal-500/30 transition-all inline-flex items-center gap-2">
                            <i class="fa-solid fa-floppy-disk"></i>
                            <span id="btn-submit-manpower-text">Simpan</span>
                        </button>
                    </div>
                </div>
            </form>

            <!-- Panel Upload Excel -->
            <div id="manpower-excel-panel" class="hidden flex-1 flex-col min-h-0">
                <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                    <div
                        class="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 flex items-center justify-between gap-3">
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-teal-900">1. Unduh Template Excel</p>
                            <p class="text-[10px] text-teal-700 mt-0.5">Format kolom sudah disesuaikan dengan tabel Data
                                Manpower.</p>
                        </div>
                        <button type="button" onclick="downloadManpowerExcelTemplate()"
                            class="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-teal-200 hover:bg-teal-600 hover:text-white text-teal-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-download"></i>
                            <span>Download</span>
                        </button>
                    </div>

                    <div>
                        <p class="text-xs font-bold text-gray-800 mb-1.5">2. Pilih File Excel (.xlsx / .xls / .csv)</p>
                        <label for="mp-excel-file"
                            class="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 cursor-pointer transition-colors text-center">
                            <i class="fa-solid fa-file-excel text-2xl text-teal-500 mb-2"></i>
                            <span id="mp-excel-filename" class="text-xs font-semibold text-gray-700">Pilih file Excel
                                (.xlsx / .xls / .csv)</span>
                            <span id="mp-excel-summary"
                                class="hidden mt-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold"></span>
                        </label>
                        <input id="mp-excel-file" type="file" accept=".xlsx,.xls,.csv"
                            onchange="handleManpowerExcelFileChange(event)" class="hidden">
                    </div>

                    <div>
                        <label for="mp-excel-save-mode" class="block text-xs font-bold text-gray-800 mb-1.5">3. Mode
                            Simpan Data</label>
                        <select id="mp-excel-save-mode"
                            class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="overwrite">Timpa Data Lama (Update NRP sama + Tambah baru)</option>
                            <option value="append">Tambah Data Baru Saja (NRP lama dipertahankan)</option>
                            <option value="replace_all">Ganti Semua Data (Hapus NRP lama yang tidak ada di file ini)
                            </option>
                        </select>
                    </div>
                </div>

                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-end gap-2 shrink-0">
                    <button type="button" onclick="closeManpowerModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                        Batal
                    </button>
                    <button type="button" id="btn-import-excel" disabled onclick="handleManpowerExcelImport()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-sm transition-all inline-flex items-center gap-2">
                        <i class="fa-solid fa-file-import"></i>
                        <span>Import Excel</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4A2. MODAL PILIHAN SUMBER UPLOAD DOKUMEN DI HP (KAMERA / DOKUMEN)     -->
    <!-- ===================================================================== -->
    <div id="modal-mp-doc-source" onclick="if (event.target === this) closeManpowerDocSourceSheet()"
        class="fixed inset-0 z-[110] hidden items-end sm:items-center justify-center p-2 sm:p-4 bg-gray-900/55 backdrop-blur-sm">
        <div
            class="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 truncate">Pilih Metode Upload</h3>
                    <p id="mp-doc-source-label" class="text-[11px] text-gray-500 truncate mt-0.5">Foto Dokumen</p>
                </div>
                <button type="button" onclick="closeManpowerDocSourceSheet()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-4 space-y-2.5">
                <label for="mp-doc-mobile-camera-input"
                    class="flex items-center gap-3 p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-teal-50/70 hover:border-teal-300 active:scale-[0.99] transition-all cursor-pointer">
                    <div
                        class="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-camera text-base"></i>
                    </div>
                    <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold text-gray-800">Pakai Kamera</p>
                        <p class="text-[10.5px] text-gray-500 mt-0.5">Ambil foto langsung menggunakan kamera HP</p>
                    </div>
                    <i class="fa-solid fa-chevron-right text-xs text-gray-400 shrink-0"></i>
                    <input id="mp-doc-mobile-camera-input" type="file" accept="image/*" capture="environment"
                        class="hidden">
                </label>

                <label for="mp-doc-mobile-doc-input"
                    class="flex items-center gap-3 p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-sky-50/70 hover:border-sky-300 active:scale-[0.99] transition-all cursor-pointer">
                    <div class="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-folder-open text-base"></i>
                    </div>
                    <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold text-gray-800">Ambil dari Dokumen</p>
                        <p class="text-[10.5px] text-gray-500 mt-0.5">Pilih foto atau dokumen PDF dari penyimpanan HP
                        </p>
                    </div>
                    <i class="fa-solid fa-chevron-right text-xs text-gray-400 shrink-0"></i>
                    <input id="mp-doc-mobile-doc-input" type="file" accept="image/*,application/pdf,.pdf"
                        class="hidden">
                </label>
            </div>
            <div class="px-4 py-3 bg-gray-50/80 border-t border-gray-100">
                <button type="button" onclick="closeManpowerDocSourceSheet()"
                    class="w-full py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-600 transition-colors">
                    Batal
                </button>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4B. MODAL KONFIRMASI HAPUS DATA (REUSABLE UNTUK SEMUA FITUR HAPUS)    -->
    <!-- ===================================================================== -->
    <div id="modal-confirm-delete" onclick="if (event.target === this) closeConfirmDeleteModal()"
        class="fixed inset-0 z-[150] hidden items-center justify-center p-4 bg-gray-900/55 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm overflow-hidden">
            <div class="p-5">
                <div id="confirm-delete-row" class="flex items-start gap-3.5">
                    <div id="confirm-delete-icon-wrap" class="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                        <i id="confirm-delete-lead-icon" class="fa-solid fa-triangle-exclamation text-base"></i>
                    </div>
                    <div class="min-w-0 flex-1">
                        <h3 id="confirm-delete-title" class="text-sm font-bold text-gray-800">Konfirmasi Hapus Data</h3>
                        <p id="confirm-delete-message" class="text-xs text-gray-600 mt-1.5 leading-relaxed">
                            Apakah Anda yakin ingin menghapus data ini?
                        </p>
                    </div>
                </div>
            </div>
            <div class="px-5 py-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-end gap-2">
                <button type="button" onclick="closeConfirmDeleteModal()"
                    class="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-600 transition-colors">
                    Batal
                </button>
                <button type="button" id="btn-confirm-delete-ok" onclick="executeConfirmDelete()"
                    class="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm shadow-red-600/25 transition-colors inline-flex items-center gap-1.5">
                    <i id="btn-confirm-delete-icon" class="fa-solid fa-trash-can"></i>
                    <span id="btn-confirm-delete-text">Ya, Hapus</span>
                </button>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4C. MODAL VALIDASI / EDIT STATUS ABSENSI (NC -> SAKIT / IZIN / ALPHA) -->
    <!-- ===================================================================== -->
    <div id="modal-edit-absensi" onclick="if (event.target === this) closeEditAbsensiModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-sm overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 truncate">Validasi / Edit Absensi</h3>
                    <p id="edit-absensi-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5"></p>
                </div>
                <button type="button" onclick="closeEditAbsensiModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-edit-absensi" onsubmit="handleEditAbsensiSubmit(event)" class="p-5 space-y-3">
                <input type="hidden" id="edit-absensi-mp-id">
                <input type="hidden" id="edit-absensi-date">
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label for="edit-absensi-shift" class="block text-[10px] font-semibold text-gray-700 mb-1">Shift
                            Kerja</label>
                        <select id="edit-absensi-shift"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="S1">Shift 1 (DWS • &le; 06:15)</option>
                            <option value="S2">Shift 2 (NWS • &le; 18:15)</option>
                            <option value="-">- (OFF / Lainnya)</option>
                        </select>
                    </div>
                    <div>
                        <label for="edit-absensi-cekin" class="block text-[10px] font-semibold text-gray-700 mb-1">Jam
                            Cekin (HH:MM:SS)</label>
                        <input id="edit-absensi-cekin" type="text" placeholder="05:45:00"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>
                <div>
                    <label for="edit-absensi-status" class="block text-[10px] font-semibold text-gray-700 mb-1">Status
                        Hasil Validasi Admin</label>
                    <select id="edit-absensi-status"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="Sesuai">Sesuai (Cekin Normal)</option>
                        <option value="Telat Absensi">Telat Absensi (&gt; 06:15 / 18:15)</option>
                        <option value="NC">NC (No Cekin / Belum Validasi)</option>
                        <option value="Sakit">Sakit</option>
                        <option value="Izin">Izin</option>
                        <option value="Cuti">Cuti (CCUTI)</option>
                        <option value="Alpha">Alpha</option>
                        <option value="HR / Dirumahkan">HR / Dirumahkan</option>
                        <option value="-">- (Tidak Wajib / OFF)</option>
                    </select>
                </div>
                <div>
                    <label for="edit-absensi-note" class="block text-[10px] font-semibold text-gray-700 mb-1">Catatan
                        Validasi Grup (Opsional)</label>
                    <input id="edit-absensi-note" type="text"
                        placeholder="Contoh: Surat dokter klinik BIB / Izin disetujui GL"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                </div>
                <div class="pt-2 flex items-center justify-end gap-2 border-t border-gray-100">
                    <button type="button" onclick="closeEditAbsensiModal()"
                        class="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                    <button type="submit"
                        class="px-4 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-floppy-disk"></i>
                        <span>Simpan Validasi</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4D. MODAL DETAIL ALASAN ATR DI BAWAH 100% (NC, S, I, A)               -->
    <!-- ===================================================================== -->
    <div id="modal-atr-detail" onclick="if (event.target === this) closeAtrDetailModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-sm overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 truncate">Detail Alasan Capaian ATR</h3>
                    <p id="atr-detail-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5"></p>
                </div>
                <button type="button" onclick="closeAtrDetailModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-5 space-y-4">
                <div class="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-200">
                    <div>
                        <p class="text-[10px] font-medium text-gray-500">Periode Penilaian</p>
                        <p id="atr-detail-period" class="text-xs font-bold text-gray-800 mt-0.5">-</p>
                    </div>
                    <div class="text-right">
                        <p class="text-[10px] font-medium text-gray-500">Persentase ATR</p>
                        <p id="atr-detail-percent" class="text-lg font-extrabold font-mono mt-0.5">100.0%</p>
                    </div>
                </div>

                <div>
                    <p class="text-[10px] font-bold text-gray-700 mb-2">Rincian Faktor Pengurang ATR (Web Perusahaan)
                    </p>
                    <div class="grid grid-cols-4 gap-2 text-center">
                        <div class="p-2.5 rounded-xl bg-red-50 border border-red-100">
                            <p class="text-[9px] font-semibold text-red-700">NC</p>
                            <p id="atr-detail-nc" class="text-base font-extrabold text-red-700 mt-0.5">0</p>
                            <p class="text-[8px] text-red-500">No Cekin</p>
                        </div>
                        <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                            <p class="text-[9px] font-semibold text-amber-700">S</p>
                            <p id="atr-detail-s" class="text-base font-extrabold text-amber-700 mt-0.5">0</p>
                            <p class="text-[8px] text-amber-600">Sakit</p>
                        </div>
                        <div class="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
                            <p class="text-[9px] font-semibold text-sky-700">I</p>
                            <p id="atr-detail-i" class="text-base font-extrabold text-sky-700 mt-0.5">0</p>
                            <p class="text-[8px] text-sky-600">Izin</p>
                        </div>
                        <div class="p-2.5 rounded-xl bg-gray-100 border border-gray-200">
                            <p class="text-[9px] font-semibold text-gray-700">A</p>
                            <p id="atr-detail-a" class="text-base font-extrabold text-gray-800 mt-0.5">0</p>
                            <p class="text-[8px] text-gray-500">Alpha</p>
                        </div>
                    </div>

                </div>

                <div id="atr-detail-summary-box"
                    class="p-3 rounded-xl text-[10px] leading-relaxed bg-gray-50 border border-gray-200 text-gray-600">
                    -
                </div>

                <!-- Status Pembinaan & Punishment ATR Monthly (Diisi dinamis oleh app-atr-punishment.js) -->
                <div id="atr-detail-punishment-section" class="hidden"></div>
            </div>
            <div class="px-5 py-3 bg-gray-50/80 border-t border-gray-100 flex justify-end">
                <button type="button" onclick="closeAtrDetailModal()"
                    class="px-4 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold transition-colors">Tutup</button>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4E. MODAL TAMBAH / DETAIL, EDIT & HAPUS DATA KOMISIONING UNIT         -->
    <!-- ===================================================================== -->
    <div id="modal-komisioning" onclick="if (event.target === this) closeKomisioningModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 id="modal-komisioning-title" class="text-sm font-bold text-gray-800 truncate">Tambah Unit
                        Komisioning</h3>
                    <p id="modal-komisioning-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5">Isi manual
                        atau import massal dari Excel &bull; Sinkron ke HM &amp; UA</p>
                </div>
                <button type="button" onclick="closeKomisioningModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>

            <!-- Mode Switcher: Isi Manual vs Upload Excel (Hanya saat Tambah Unit) -->
            <div id="kom-mode-switcher" class="px-5 pt-3 shrink-0">
                <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-gray-100">
                    <button type="button" id="btn-kom-mode-manual" onclick="switchKomisioningModalMode('manual')"
                        class="py-1.5 px-3 rounded-lg text-xs font-semibold bg-white text-teal-600 shadow-sm transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-keyboard"></i>
                        <span>Isi Manual</span>
                    </button>
                    <button type="button" id="btn-kom-mode-excel" onclick="switchKomisioningModalMode('excel')"
                        class="py-1.5 px-3 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-800 transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-file-excel"></i>
                        <span>Upload Excel</span>
                    </button>
                </div>
            </div>

            <!-- Form Isi Manual & Edit -->
            <form id="form-komisioning" onsubmit="handleKomisioningSubmit(event)" class="flex-1 flex flex-col min-h-0">
                <input type="hidden" id="kom-edit-id" value="">

                <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="kom-no-unit" class="block text-xs font-semibold text-gray-700 mb-1">No Lambung /
                                No Unit *</label>
                            <input id="kom-no-unit" type="text" required placeholder="Contoh: WT2645 / CR-80A"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="kom-model-tipe" class="block text-xs font-semibold text-gray-700 mb-1">Model /
                                Tipe Unit *</label>
                            <input id="kom-model-tipe" type="text" required placeholder="Contoh: Water Truck Volvo FMX"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>

                    <div class="pt-3 border-t border-gray-100 space-y-2.5">
                        <h4 class="text-xs font-bold text-gray-800">Tanggal Expired Komisioning</h4>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label for="kom-exp-bib"
                                    class="block text-[9px] font-semibold text-gray-600 mb-1">Komisioning BIB</label>
                                <input id="kom-exp-bib" type="date"
                                    class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div>
                                <label for="kom-exp-tia"
                                    class="block text-[9px] font-semibold text-gray-600 mb-1">Komisioning TIA</label>
                                <input id="kom-exp-tia" type="date"
                                    class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                            <div>
                                <label for="kom-exp-tma"
                                    class="block text-[9px] font-semibold text-gray-600 mb-1">Komisioning TMA</label>
                                <input id="kom-exp-tma" type="date"
                                    class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>
                        </div>
                    </div>

                    <!-- Foto Unit (Max 6) & Foto Dokumen Komisioning (BIB, TIA, TMA) -->
                    <div id="kom-photos-section" class="pt-3 border-t border-gray-100 space-y-3"></div>
                </div>

                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-2 shrink-0">
                    <button type="button" id="btn-delete-komisioning" onclick="deleteKomisioningFromModal()"
                        class="hidden items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                        <span>Hapus</span>
                    </button>
                    <div class="flex items-center gap-2 ml-auto">
                        <button type="button" onclick="closeKomisioningModal()"
                            class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
                        <button type="submit"
                            class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm shadow-teal-500/30 transition-all inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-floppy-disk"></i>
                            <span id="btn-submit-komisioning-text">Simpan Unit</span>
                        </button>
                    </div>
                </div>
            </form>

            <!-- Panel Upload Excel Komisioning -->
            <div id="komisioning-excel-panel" class="hidden flex-1 flex-col min-h-0">
                <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                    <div
                        class="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 flex items-center justify-between gap-3">
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-teal-900">1. Unduh Template Excel</p>
                            <p class="text-[10px] text-teal-700 mt-0.5">Format kolom disesuaikan dengan tabel
                                Komisioning
                                Unit (No Unit, Model/Tipe, BIB, TIA, TMA).</p>
                        </div>
                        <button type="button" onclick="downloadKomisioningExcelTemplate()"
                            class="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-teal-200 hover:bg-teal-600 hover:text-white text-teal-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-download"></i>
                            <span>Download</span>
                        </button>
                    </div>

                    <div>
                        <p class="text-xs font-bold text-gray-800 mb-1.5">2. Pilih File Excel (.xlsx / .xls)</p>
                        <label for="kom-excel-file"
                            class="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 cursor-pointer transition-colors text-center">
                            <i class="fa-solid fa-file-excel text-2xl text-teal-500 mb-2"></i>
                            <span id="kom-excel-filename" class="text-xs font-semibold text-gray-700">Pilih file Excel
                                (.xlsx / .xls)</span>
                            <span id="kom-excel-summary"
                                class="hidden mt-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold"></span>
                        </label>
                        <input id="kom-excel-file" type="file" accept=".xlsx,.xls"
                            onchange="handleKomisioningExcelFileChange(event)" class="hidden">
                    </div>

                    <div id="kom-excel-preview" class="hidden rounded-xl border border-gray-200 overflow-hidden"></div>

                    <div>
                        <label for="kom-excel-save-mode" class="block text-xs font-bold text-gray-800 mb-1.5">3. Mode
                            Simpan Data</label>
                        <select id="kom-excel-save-mode"
                            class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="overwrite">Timpa Data Lama (Update No Unit sama + Tambah baru)</option>
                            <option value="append">Tambah Data Baru Saja (No Unit lama dipertahankan)</option>
                        </select>
                    </div>
                </div>

                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-end gap-2 shrink-0">
                    <button type="button" onclick="closeKomisioningModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                        Batal
                    </button>
                    <button type="button" id="btn-import-kom-excel" disabled onclick="handleKomisioningExcelImport()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-sm transition-all inline-flex items-center gap-2">
                        <i class="fa-solid fa-file-import"></i>
                        <span>Import Excel</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4F. MODAL TAMBAH / DETAIL, EDIT & HAPUS SCHEDULE BIG CRANE            -->
    <!-- ===================================================================== -->
    <div id="modal-crane-schedule" onclick="if (event.target === this) closeCraneScheduleModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <h3 id="modal-crane-title" class="text-sm font-bold text-gray-800 truncate">Tambah Schedule Big
                        Crane</h3>
                    <p id="modal-crane-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5">Buat jadwal planning
                        unit MC7001 / GR501</p>
                </div>
                <button type="button" onclick="closeCraneScheduleModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-crane-schedule" onsubmit="handleCraneScheduleSubmit(event)" class="p-5 space-y-3.5">
                <input type="hidden" id="crane-edit-id" value="">

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label for="crane-no-unit" class="block text-xs font-semibold text-gray-700 mb-1">No Unit Big
                            Crane *</label>
                        <select id="crane-no-unit" required
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="MC7001">MC7001</option>
                            <option value="GR501">GR501</option>
                        </select>
                    </div>
                    <div>
                        <label for="crane-user-req" class="block text-xs font-semibold text-gray-700 mb-1">User
                            (Request) *</label>
                        <input id="crane-user-req" type="text" required
                            placeholder="Contoh: Plant Heavy / Coal Processing"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <div>
                    <label for="crane-pekerjaan" class="block text-xs font-semibold text-gray-700 mb-1">Pekerjaan
                        *</label>
                    <input id="crane-pekerjaan" type="text" required
                        placeholder="Contoh: Lifting Engine HD785 / Install Pompa"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label for="crane-lokasi" class="block text-xs font-semibold text-gray-700 mb-1">Lokasi
                            *</label>
                        <input id="crane-lokasi" type="text" required
                            placeholder="Contoh: Workshop Bay 3 BIB / PIT Utara"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div>
                        <label for="crane-status" class="block text-xs font-semibold text-gray-700 mb-1">Status
                            *</label>
                        <select id="crane-status" required
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="Schedule">Schedule</option>
                            <option value="Open">Open</option>
                            <option value="Planning">Planning</option>
                            <option value="Progress">Progress</option>
                            <option value="Done">Done</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                    <div>
                        <label for="crane-sched-month"
                            class="block text-[9px] font-semibold text-gray-600 mb-1">Bulan</label>
                        <select id="crane-sched-month"
                            class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="0">Januari</option>
                            <option value="1">Februari</option>
                            <option value="2">Maret</option>
                            <option value="3">April</option>
                            <option value="4">Mei</option>
                            <option value="5">Juni</option>
                            <option value="6">Juli</option>
                            <option value="7">Agustus</option>
                            <option value="8">September</option>
                            <option value="9">Oktober</option>
                            <option value="10">November</option>
                            <option value="11">Desember</option>
                        </select>
                    </div>
                    <div>
                        <label for="crane-sched-year"
                            class="block text-[9px] font-semibold text-gray-600 mb-1">Tahun</label>
                        <select id="crane-sched-year"
                            class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="2025">2025</option>
                            <option value="2026">2026</option>
                            <option value="2027">2027</option>
                        </select>
                    </div>
                </div>

                <div id="crane-plan-range-wrap" class="grid grid-cols-2 gap-3">
                    <div>
                        <label for="crane-plan-start" class="block text-[9px] font-semibold text-gray-600 mb-1">Tgl
                            Mulai Planning (Opsional)</label>
                        <input id="crane-plan-start" type="number" min="1" max="31" placeholder="1 - 31"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div>
                        <label for="crane-plan-end" class="block text-[9px] font-semibold text-gray-600 mb-1">Tgl
                            Selesai Planning (Opsional)</label>
                        <input id="crane-plan-end" type="number" min="1" max="31" placeholder="1 - 31"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <div class="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <button type="button" id="btn-delete-crane-schedule" onclick="deleteCraneScheduleFromModal()"
                        class="hidden items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                        <span>Hapus</span>
                    </button>
                    <div class="flex items-center gap-2 ml-auto">
                        <button type="button" onclick="closeCraneScheduleModal()"
                            class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
                        <button type="submit"
                            class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm shadow-teal-500/30 transition-all inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-floppy-disk"></i>
                            <span id="btn-submit-crane-text">Simpan Schedule</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4G. MODAL TAMBAH / DETAIL, EDIT & HAPUS RENTAL BIB                    -->
    <!-- ===================================================================== -->
    <div id="modal-rental-bib" onclick="if (event.target === this) closeRentalModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 id="modal-rental-title" class="text-sm font-bold text-gray-800 truncate">Tambah Data Rental BIB
                    </h3>
                    <p id="modal-rental-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5">Catat utilisasi sewa
                        unit lifting area BIB</p>
                </div>
                <button type="button" onclick="closeRentalModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-rental-bib" onsubmit="handleRentalSubmit(event)" class="flex-1 flex flex-col min-h-0">
                <input type="hidden" id="rental-edit-id" value="">
                <datalist id="rental-unit-options"></datalist>
                <datalist id="rental-operator-options"></datalist>

                <div class="flex-1 overflow-y-auto p-5 space-y-3.5">
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label for="rental-tanggal" class="block text-xs font-semibold text-gray-700 mb-1">Tanggal
                                *</label>
                            <input id="rental-tanggal" type="date" required
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="rental-no-unit" class="block text-xs font-semibold text-gray-700 mb-1">No Unit
                                *</label>
                            <input id="rental-no-unit" type="text" list="rental-unit-options"
                                oninput="onRentalUnitInputChange()" required placeholder="Contoh: CR-80A"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="rental-shift" class="block text-xs font-semibold text-gray-700 mb-1">Shift
                                *</label>
                            <select id="rental-shift" required
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="Shift 1">Shift 1</option>
                                <option value="Shift 2">Shift 2</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-gray-100">
                        <div>
                            <label for="rental-hm-awal" class="block text-[9px] font-semibold text-gray-600 mb-1">HM
                                Awal *</label>
                            <input id="rental-hm-awal" type="number" step="0.01" required
                                oninput="recalcRentalModalFields(true)" placeholder="0.00"
                                class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="rental-hm-akhir" class="block text-[9px] font-semibold text-gray-600 mb-1">HM
                                Akhir *</label>
                            <input id="rental-hm-akhir" type="number" step="0.01" required
                                oninput="recalcRentalModalFields(true)" placeholder="0.00"
                                class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="rental-total-hm" class="block text-[9px] font-semibold text-gray-600 mb-1">Total
                                HM</label>
                            <input id="rental-total-hm" type="text" readonly value="0.00"
                                class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-semibold text-gray-700">
                        </div>
                        <div>
                            <label for="rental-hm-charge" class="block text-[9px] font-semibold text-gray-600 mb-1">HM
                                Charge *</label>
                            <input id="rental-hm-charge" type="number" step="0.01" min="0" required
                                oninput="recalcRentalModalFields(false)" placeholder="0.00"
                                class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="rental-rate" class="block text-xs font-semibold text-gray-700 mb-1">Rental Rate
                                (Rp / Jam) *</label>
                            <input id="rental-rate" type="number" step="any" min="0" required
                                oninput="recalcRentalModalFields(false)" placeholder="Contoh: 1500000"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <p id="rental-master-rate-hint" class="text-[9px] text-teal-600 mt-0.5 hidden"></p>
                        </div>
                        <div>
                            <label for="rental-total-biaya" class="block text-xs font-semibold text-gray-700 mb-1">Total
                                (Rp)</label>
                            <input id="rental-total-biaya" type="text" readonly value="Rp 0"
                                class="w-full px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50/50 text-xs font-mono font-bold text-teal-700">
                        </div>
                    </div>

                    <div>
                        <label for="rental-job" class="block text-xs font-semibold text-gray-700 mb-1">Job / Pekerjaan
                            *</label>
                        <input id="rental-job" type="text" required
                            placeholder="Contoh: Lifting Engine & Transmisi HD785"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="rental-operator" class="block text-xs font-semibold text-gray-700 mb-1">Operator
                                *</label>
                            <input id="rental-operator" type="text" list="rental-operator-options" required
                                placeholder="Contoh: Ahmad Fauzi"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="rental-pic-dept" class="block text-xs font-semibold text-gray-700 mb-1">PIC /
                                Dept *</label>
                            <input id="rental-pic-dept" type="text" required placeholder="Contoh: Plant Heavy Equipment"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>

                </div>

                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-2 shrink-0">
                    <button type="button" id="btn-delete-rental" onclick="deleteRentalFromModal()"
                        class="hidden items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                        <span>Hapus</span>
                    </button>
                    <div class="flex items-center gap-2 ml-auto">
                        <button type="button" onclick="closeRentalModal()"
                            class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
                        <button type="submit"
                            class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm shadow-teal-500/30 transition-all inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-floppy-disk"></i>
                            <span id="btn-submit-rental-text">Simpan Data</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4H. MODAL TAMBAH / EDIT INFORMASI & PEMBATASAN CHAT (ADMIN / GL)      -->
    <!-- ===================================================================== -->
    <div id="modal-informasi" onclick="if (event.target === this) closeInformasiModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 id="modal-info-title" class="text-sm font-bold text-gray-800 truncate">Tambah Informasi Baru
                    </h3>
                    <p id="modal-info-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5">Bagikan pengumuman
                        beserta audiens target, foto, &amp; pembatasan chat</p>
                </div>
                <button type="button" onclick="closeInformasiModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>

            <form id="form-informasi" onsubmit="handleInformasiSubmit(event)" class="flex-1 flex flex-col min-h-0 overflow-hidden">
                <input type="hidden" id="info-edit-id" value="">

                <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4">
                    <!-- 1. Audiens yang Boleh Melihat -->
                    <div class="p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                <i class="fa-solid fa-users text-teal-600"></i>
                                Audiens yang Boleh Melihat *
                            </span>
                            <label
                                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-teal-200 text-[10px] font-semibold text-teal-700 cursor-pointer">
                                <input id="info-audience-all" type="checkbox"
                                    onchange="toggleAllInfoAudience(this.checked)"
                                    class="rounded text-teal-600 focus:ring-teal-500">
                                <span>Semua Karyawan</span>
                            </label>
                        </div>
                        <div id="info-audience-list-wrap" class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Section" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Section</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Group Leader" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Group Leader</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Admin" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Admin</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Operator Crane" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Operator Crane</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Operator Telehandler"
                                    onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Operator Telehandler</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Operator Forklift"
                                    onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Operator Forklift</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Operator Exca & Dozer"
                                    onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Operator Exca &amp; Dozer</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Operator LT & WT"
                                    onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Operator LT &amp; WT</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Driver Elf" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Driver Elf</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Rigger" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Rigger</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Oilman" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Oilman</span>
                            </label>
                            <label
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                                <input type="checkbox" value="Washingman" onchange="onSpecificInfoAudienceChange()"
                                    class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                                <span class="truncate">Washingman</span>
                            </label>
                        </div>
                        <p id="info-audience-lock-note"
                            class="hidden text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                            <i class="fa-solid fa-lock mr-1"></i>Pengaturan audiens hanya dapat diubah oleh Admin.
                        </p>
                    </div>

                    <!-- 2. Keterangan & Judul -->
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label for="info-kategori" class="block text-xs font-semibold text-gray-700 mb-1">Keterangan
                                *</label>
                            <select id="info-kategori" required
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="SAFETY ALERT">SAFETY ALERT</option>
                                <option value="OPERASIONAL">OPERASIONAL</option>
                                <option value="ADMINISTRASI">ADMINISTRASI</option>
                                <option value="URGENT">URGENT</option>
                                <option value="UMUM">UMUM</option>
                            </select>
                        </div>
                        <div class="sm:col-span-2">
                            <label for="info-judul" class="block text-xs font-semibold text-gray-700 mb-1">Judul
                                Informasi *</label>
                            <input id="info-judul" type="text" required
                                oninput="if(typeof syncInfoModalPhotoNamesWithTitle==='function') syncInfoModalPhotoNamesWithTitle()"
                                placeholder="Contoh: Wajib P2H & Checklist Lifting Gear..."
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>

                    <!-- 3. Deskripsi -->
                    <div>
                        <label for="info-deskripsi" class="block text-xs font-semibold text-gray-700 mb-1">Deskripsi
                            Informasi *</label>
                        <textarea id="info-deskripsi" rows="4" required
                            placeholder="Tuliskan detail pengumuman atau tempel link (https://..., bit.ly/..., dll.) · link otomatis bisa diklik..."
                            class="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 resize-y"></textarea>
                    </div>

                    <!-- 3B. Lampiran Foto (Opsional — Tersimpan di Google Drive via GAS) -->
                    <div class="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                <i class="fa-regular fa-images text-teal-600"></i>
                                Lampiran Foto (Opsional, maks. 20)
                                <span id="info-photo-count-badge"
                                    class="hidden px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-700 text-[9.5px] font-bold">0/20</span>
                            </span>
                            <div class="inline-flex items-center gap-2">
                                <span class="hidden lg:inline text-[10px] text-gray-400">atau <kbd class="px-1 py-0.5 rounded bg-white border border-gray-200 font-mono text-[9.5px] text-gray-600">Ctrl+V</kbd></span>
                                <label for="info-photo-files"
                                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-[10px] font-semibold cursor-pointer transition-colors">
                                    <i class="fa-solid fa-camera"></i>
                                    <span>Pilih / Tambah Foto</span>
                                </label>
                            </div>
                            <input id="info-photo-files" type="file" accept="image/*" multiple class="hidden"
                                onchange="handleInfoPhotoFilesSelected(event)">
                        </div>
                        <div id="info-photos-preview-grid" class="hidden grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pr-0.5"></div>
                        <p id="info-photo-upload-status"
                            class="hidden text-[10px] text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-2.5 py-1.5">
                        </p>
                    </div>

                    <!-- 4. Pembatasan Chat / Slow Mode ala Telegram (Khusus Admin) -->
                    <div id="info-admin-chat-section"
                        class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                                <i class="fa-brands fa-telegram text-sky-500 text-sm"></i>
                                Pembatasan Chat / Slow Mode (Khusus Admin)
                            </span>
                            <label
                                class="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 cursor-pointer">
                                <input id="info-chat-enabled" type="checkbox" checked
                                    onchange="toggleInfoChatCooldownFields()"
                                    class="rounded text-teal-600 focus:ring-teal-500">
                                <span>Izinkan Komentar Audiens</span>
                            </label>
                        </div>

                        <div id="info-cooldown-wrap" class="space-y-2">
                            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 items-end">
                                <div>
                                    <label for="info-cooldown-value"
                                        class="block text-[10px] font-semibold text-gray-600 mb-1">Jeda Antar
                                        Chat</label>
                                    <input id="info-cooldown-value" type="number" min="0" step="1" value="0"
                                        class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                                </div>
                                <div>
                                    <label for="info-cooldown-unit"
                                        class="block text-[10px] font-semibold text-gray-600 mb-1">Satuan Waktu</label>
                                    <select id="info-cooldown-unit"
                                        class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                                        <option value="minutes">Menit</option>
                                        <option value="hours">Jam</option>
                                    </select>
                                </div>
                                <div class="col-span-2 sm:col-span-1 text-[10px] text-gray-500 pb-1">
                                    Isi <span class="font-mono font-bold text-gray-700">0</span> = tanpa jeda
                                </div>
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5 pt-1">
                                <span class="text-[10px] text-gray-500 mr-1">Preset cepat:</span>
                                <button type="button" onclick="setInfoCooldownPreset(0, 'minutes', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">Bebas</button>
                                <button type="button" onclick="setInfoCooldownPreset(1, 'minutes', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">1
                                    Menit</button>
                                <button type="button" onclick="setInfoCooldownPreset(5, 'minutes', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">5
                                    Menit</button>
                                <button type="button" onclick="setInfoCooldownPreset(15, 'minutes', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">15
                                    Menit</button>
                                <button type="button" onclick="setInfoCooldownPreset(30, 'minutes', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">30
                                    Menit</button>
                                <button type="button" onclick="setInfoCooldownPreset(1, 'hours', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">1
                                    Jam</button>
                                <button type="button" onclick="setInfoCooldownPreset(2, 'hours', true)"
                                    class="px-2 py-0.5 rounded-full bg-white border border-gray-200 hover:border-teal-400 text-[10px] font-medium text-gray-700">2
                                    Jam</button>
                            </div>
                        </div>

                        <p id="info-chat-lock-note"
                            class="hidden text-[10px] text-amber-700 bg-white border border-amber-200 rounded-lg px-2.5 py-1">
                            <i class="fa-solid fa-shield-halved mr-1"></i>Mode Group Leader: pembatasan chat &amp; hapus
                            informasi hanya bisa diatur oleh Admin.
                        </p>
                    </div>
                </div>

                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-2 shrink-0">
                    <button type="button" id="btn-delete-informasi" onclick="deleteInformasiFromModal()"
                        class="hidden items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                        <span>Hapus</span>
                    </button>
                    <div class="flex items-center gap-2 ml-auto">
                        <button type="button" onclick="closeInformasiModal()"
                            class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
                        <button type="submit"
                            class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm shadow-teal-500/30 transition-all inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-paper-plane"></i>
                            <span id="btn-submit-info-text">Bagikan Informasi</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4H-2. MODAL SHARE PILIHAN APLIKASI (WA, FB, TELEGRAM, X, EMAIL, SALIN) -->
    <!-- ===================================================================== -->
    <div id="modal-info-share-sheet" onclick="if(event.target===this) closeInfoShareSheet()"
        class="fixed inset-0 z-[65] hidden items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 truncate">Bagikan Informasi</h3>
                    <p class="text-[10px] text-gray-500 mt-0.5">Pilih aplikasi tujuan untuk membagikan informasi ini</p>
                </div>
                <button type="button" onclick="closeInfoShareSheet()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-4 sm:p-5 space-y-4">
                <div id="info-share-preview"
                    class="p-3 rounded-xl bg-gray-50 border border-gray-200/80 flex items-start gap-2.5"></div>

                <div class="grid grid-cols-3 gap-2.5">
                    <button type="button" onclick="triggerInfoShareTarget('whatsapp')"
                        class="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/70 transition-all group">
                        <span
                            class="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center text-lg shadow-xs group-hover:scale-105 transition-transform">
                            <i class="fa-brands fa-whatsapp"></i>
                        </span>
                        <span class="text-[11px] font-semibold text-gray-700">WhatsApp</span>
                    </button>

                    <button type="button" onclick="triggerInfoShareTarget('facebook')"
                        class="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50/70 transition-all group">
                        <span
                            class="w-10 h-10 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-lg shadow-xs group-hover:scale-105 transition-transform">
                            <i class="fa-brands fa-facebook-f"></i>
                        </span>
                        <span class="text-[11px] font-semibold text-gray-700">Facebook</span>
                    </button>

                    <button type="button" onclick="triggerInfoShareTarget('telegram')"
                        class="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-sky-300 hover:bg-sky-50/70 transition-all group">
                        <span
                            class="w-10 h-10 rounded-full bg-[#229ED9] text-white flex items-center justify-center text-lg shadow-xs group-hover:scale-105 transition-transform">
                            <i class="fa-brands fa-telegram"></i>
                        </span>
                        <span class="text-[11px] font-semibold text-gray-700">Telegram</span>
                    </button>

                    <button type="button" onclick="triggerInfoShareTarget('twitter')"
                        class="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-gray-400 hover:bg-gray-100/80 transition-all group">
                        <span
                            class="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center text-base shadow-xs group-hover:scale-105 transition-transform">
                            <i class="fa-brands fa-x-twitter"></i>
                        </span>
                        <span class="text-[11px] font-semibold text-gray-700">X / Twitter</span>
                    </button>

                    <button type="button" onclick="triggerInfoShareTarget('email')"
                        class="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-rose-300 hover:bg-rose-50/70 transition-all group">
                        <span
                            class="w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center text-base shadow-xs group-hover:scale-105 transition-transform">
                            <i class="fa-solid fa-envelope"></i>
                        </span>
                        <span class="text-[11px] font-semibold text-gray-700">Email</span>
                    </button>

                    <button type="button" onclick="triggerInfoShareTarget('copy')"
                        class="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-teal-300 hover:bg-teal-50/70 transition-all group">
                        <span
                            class="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center text-base shadow-xs group-hover:scale-105 transition-transform">
                            <i class="fa-regular fa-copy"></i>
                        </span>
                        <span class="text-[11px] font-semibold text-gray-700">Salin Teks</span>
                    </button>
                </div>

                <button type="button" id="btn-info-share-native" onclick="triggerInfoShareTarget('native')"
                    class="hidden w-full py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold items-center justify-center gap-2 transition-colors">
                    <i class="fa-solid fa-share-nodes"></i>
                    <span>Pilih Aplikasi Lain di Perangkat Ini...</span>
                </button>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4H-3. LIGHTBOX PREVIEW FOTO INFORMASI BERANDA                         -->
    <!-- ===================================================================== -->
    <div id="modal-info-photo-lightbox" onclick="if(event.target===this) closeInfoPhotoLightbox()"
        class="fixed inset-0 z-[70] hidden flex-col items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xs">
        <div class="w-full max-w-4xl flex items-center justify-between gap-3 mb-2.5 text-white">
            <div class="min-w-0">
                <p id="info-lightbox-title" class="text-xs sm:text-sm font-bold truncate">Foto Informasi</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <a id="info-lightbox-drive-link" href="#" target="_blank" rel="noopener noreferrer"
                    class="hidden items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors">
                    <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    <span>Buka Asli</span>
                </a>
                <button type="button" onclick="closeInfoPhotoLightbox()"
                    class="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>
        </div>
        <div class="relative w-full max-w-4xl flex-1 min-h-0 flex items-center justify-center">
            <button type="button" id="info-lightbox-prev" onclick="stepInfoPhotoLightbox(-1)"
                class="hidden absolute left-1 sm:left-2 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white items-center justify-center transition-colors">
                <i class="fa-solid fa-chevron-left text-sm"></i>
            </button>
            <img id="info-lightbox-img" src="" alt="Lampiran Foto Informasi"
                class="max-w-full max-h-[82vh] rounded-xl shadow-2xl object-contain bg-black/30">
            <button type="button" id="info-lightbox-next" onclick="stepInfoPhotoLightbox(1)"
                class="hidden absolute right-1 sm:right-2 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white items-center justify-center transition-colors">
                <i class="fa-solid fa-chevron-right text-sm"></i>
            </button>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4I. MODAL TAMBAH / EDIT ITEM MASTER DATA (JABATAN/PERUSAHAAN/UNIT/KODE) -->
    <!-- ===================================================================== -->
    <div id="modal-master-item" onclick="if (event.target === this) closeMasterItemModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 id="modal-master-title" class="text-sm font-bold text-gray-800 truncate">Tambah Master Data</h3>
                    <p id="modal-master-subtitle" class="text-[10px] text-gray-500 truncate mt-0.5">Perubahan otomatis
                        tersinkronisasi ke seluruh tabel &amp; filter</p>
                </div>
                <button type="button" onclick="closeMasterItemModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>

            <!-- Mode Switcher: Isi Manual vs Upload Excel (Aktif untuk Kode Roster & Kode SPI saat Tambah) -->
            <div id="master-mode-switcher" class="hidden px-5 pt-3 shrink-0">
                <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-gray-100">
                    <button type="button" id="btn-master-mode-manual" onclick="switchMasterItemModalMode('manual')"
                        class="py-1.5 px-3 rounded-lg text-xs font-semibold bg-white text-teal-600 shadow-sm transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-keyboard"></i>
                        <span>Isi Manual</span>
                    </button>
                    <button type="button" id="btn-master-mode-excel" onclick="switchMasterItemModalMode('excel')"
                        class="py-1.5 px-3 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-800 transition-all flex items-center justify-center gap-1.5">
                        <i class="fa-solid fa-file-excel"></i>
                        <span>Upload Excel</span>
                    </button>
                </div>
            </div>

            <form id="form-master-item" onsubmit="handleMasterItemSubmit(event)"
                class="p-5 space-y-3.5 overflow-y-auto">
                <input type="hidden" id="master-item-type" value="">
                <input type="hidden" id="master-item-edit-id" value="">

                <!-- Fields: Jabatan -->
                <div id="master-fields-jabatan" class="hidden space-y-3">
                    <div>
                        <label for="master-jabatan-nama" class="block text-xs font-semibold text-gray-700 mb-1">Nama
                            Jabatan / Role *</label>
                        <input id="master-jabatan-nama" type="text" placeholder="Contoh: Operator Crane / Mekanik SE"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <!-- Fields: Perusahaan -->
                <div id="master-fields-perusahaan" class="hidden space-y-3">
                    <div>
                        <label for="master-perusahaan-kode" class="block text-xs font-semibold text-gray-700 mb-1">Kode
                            / Singkatan Perusahaan *</label>
                        <input id="master-perusahaan-kode" type="text" placeholder="Contoh: PPA / BJM / SRJ"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div>
                        <label for="master-perusahaan-nama" class="block text-xs font-semibold text-gray-700 mb-1">Nama
                            / Keterangan Perusahaan</label>
                        <input id="master-perusahaan-nama" type="text" placeholder="Contoh: PT Putra Perkasa Abadi"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <!-- Fields: Unit & Area Workshop -->
                <div id="master-fields-unit" class="hidden space-y-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="master-unit-no" class="block text-xs font-semibold text-gray-700 mb-1">Nama / No
                                Unit / Area *</label>
                            <input id="master-unit-no" type="text" placeholder="Contoh: CR-80A atau WORKSHOP WHEEL"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="master-unit-kategori"
                                class="block text-xs font-semibold text-gray-700 mb-1">Kategori *</label>
                            <select id="master-unit-kategori" onchange="onMasterUnitKategoriChange()"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="lifting">Lifting (Crane / Telehandler)</option>
                                <option value="lt_wt">LT &amp; WT (Support Truck)</option>
                                <option value="driver_elf">Driver Elf</option>
                                <option value="area_workshop">Area / Workshop / Pitstop (Lokasi Roster)</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label for="master-unit-type" class="block text-xs font-semibold text-gray-700 mb-1"><span
                                id="master-unit-type-label">Type Unit / Model *</span></label>
                        <input id="master-unit-type" type="text" placeholder="Contoh: Tadano GR-800EX (80T)"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div>
                        <label for="master-unit-lokasi" class="block text-xs font-semibold text-gray-700 mb-1">Lokasi Penempatan / Area <span class="text-gray-400 font-normal">(Otomatis mengisi kolom LOKASI di Roster)</span></label>
                        <input id="master-unit-lokasi" type="text" list="roster-lokasi-datalist" autocomplete="off"
                            placeholder="Contoh: KLUSTER UTARA / LS01 WORKSHOP WHEEL / Area Se"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <!-- Fields: HM Charge & Rental Rate -->
                <div id="master-fields-hm-rental" class="hidden space-y-3">
                    <div id="master-hm-rental-unit-info"
                        class="px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700"></div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="master-hm-rental-hm-rate" class="block text-xs font-semibold text-gray-700 mb-1">HM
                                Charge (Jam) *</label>
                            <input id="master-hm-rental-hm-rate" type="number" step="any" min="0" value="8" placeholder="8"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="master-hm-rental-rental-rate"
                                class="block text-xs font-semibold text-gray-700 mb-1">Rental Rate (Rp / Jam) *</label>
                            <input id="master-hm-rental-rental-rate" type="number" step="any" min="0" value="0"
                                placeholder="1500000"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>
                </div>

                <!-- Fields: Kode Roster -->
                <div id="master-fields-kode-roster" class="hidden space-y-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="master-kode-roster-code"
                                class="block text-xs font-semibold text-gray-700 mb-1">Kode Roster *</label>
                            <input id="master-kode-roster-code" type="text"
                                placeholder="Contoh: DWS / NWS / OFF / CCUTI"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="master-kode-roster-action"
                                class="block text-xs font-semibold text-gray-700 mb-1">Pembacaan Sistem *</label>
                            <select id="master-kode-roster-action"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="SHIFT_1">SHIFT 1 / Siang (Awalan D • Batas 06:15)</option>
                                <option value="SHIFT_2">SHIFT 2 / Malam (Awalan N • Batas 18:15)</option>
                                <option value="LIBUR">LIBUR (OFF)</option>
                                <option value="CUTI">CUTI (CCUTI / CUTI)</option>
                                <option value="INDUKSI">INDUKSI (INDK)</option>
                                <option value="MCU">MCU (Medical Check Up)</option>
                                <option value="TRAINING">TRAINING (TR)</option>
                                <option value="SAKIT">SAKIT (Keterangan Sakit)</option>
                                <option value="IZIN">IZIN (Keterangan Izin)</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label for="master-kode-roster-unit-target"
                            class="block text-xs font-semibold text-gray-700 mb-1">Unit Settingan Khusus <span
                                class="text-gray-400 font-normal">(Opsional · Prioritas Roster Daily)</span></label>
                        <input id="master-kode-roster-unit-target" type="text" list="master-kode-unit-datalist"
                            autocomplete="off"
                            placeholder="Kosongkan untuk kode reguler (DWS/NWS), atau isi No Unit mis. WT2645 / LT2535"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <datalist id="master-kode-unit-datalist"></datalist>
                        <p class="text-[9.5px] text-gray-500 mt-1 leading-relaxed">Jika diisi (mis. kode
                            <strong>DS08</strong> &rarr; Unit <strong>WT2645</strong>), maka personil dengan kode
                            tersebut pada tanggal tertentu akan <strong>diprioritaskan ke unit ini</strong> di Roster
                            Daily, Roster Personal, &amp; Info Settingan (menggantikan unit batangan atau menarik MP
                            SPARE).</p>
                    </div>
                    <div>
                        <label for="master-kode-roster-ket"
                            class="block text-xs font-semibold text-gray-700 mb-1">Keterangan Kode *</label>
                        <input id="master-kode-roster-ket" type="text"
                            placeholder="Contoh: SHIFT 1 / SHIFT 2 / Settingan Khusus Unit 08 / LIBUR / CUTI"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <!-- Fields: Kode SPI (Harian per Tanggal) -->
                <div id="master-fields-kode-spi" class="hidden space-y-3">
                    <div>
                        <label for="master-spi-date" class="block text-xs font-semibold text-gray-700 mb-1">Tanggal
                            Berlaku *</label>
                        <input id="master-spi-date" type="date"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="master-spi-pengawas" class="block text-xs font-semibold text-gray-700 mb-1">Kode
                                SPI Pengawas *</label>
                            <input id="master-spi-pengawas" type="text" placeholder="Contoh: GUNAKAN"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                        <div>
                            <label for="master-spi-operator" class="block text-xs font-semibold text-gray-700 mb-1">Kode
                                SPI Operator *</label>
                            <input id="master-spi-operator" type="text" placeholder="Contoh: APD"
                                class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>
                    </div>
                    <div>
                        <label for="master-spi-ket" class="block text-xs font-semibold text-gray-700 mb-1">Keterangan
                            (Opsional)</label>
                        <input id="master-spi-ket" type="text" placeholder="Contoh: Kode SPI Tgl 01 Des 2026"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>

                <!-- Fields: Tanggal Merah (Hanya Tanggal, Bulan, Tahun — Keterangan otomatis dari Kalender Nasional) -->
                <div id="master-fields-tgl-merah" class="hidden space-y-3">
                    <div>
                        <label for="master-tgl-merah-date"
                            class="block text-xs font-semibold text-gray-700 mb-1">Tanggal Merah (Tanggal / Bulan /
                            Tahun) *</label>
                        <input id="master-tgl-merah-date" type="date" oninput="updateMasterTglMerahAutoPreview()"
                            onchange="updateMasterTglMerahAutoPreview()"
                            class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div id="master-tgl-merah-auto-preview"
                        class="rounded-xl bg-red-50/70 border border-red-100 px-3 py-2.5 text-[11px] text-gray-700 leading-relaxed">
                        <p class="font-semibold text-red-700">Pilih tanggal merah perusahaan untuk tahun berjalan.</p>
                        <p class="text-[10px] text-gray-500 mt-0.5">Keterangan hari libur dibaca otomatis dari Kalender
                            Nasional Indonesia. Hari kerja pada tanggal ini otomatis dihitung <strong>indeks 25</strong>
                            di Roster Personal.</p>
                    </div>
                </div>

                <div class="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeMasterItemModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                    <button type="submit"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-floppy-disk"></i>
                        <span id="btn-submit-master-text">Simpan</span>
                    </button>
                </div>
            </form>

            <!-- Panel Upload Excel Master (Kode Roster & Kode SPI) -->
            <div id="master-item-excel-panel" class="hidden flex-1 flex-col min-h-0">
                <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                    <div
                        class="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 flex items-center justify-between gap-3">
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-teal-900">1. Unduh Template Excel</p>
                            <p id="master-excel-template-desc" class="text-[10px] text-teal-700 mt-0.5">Format kolom
                                sesuai Master Data.</p>
                        </div>
                        <button type="button" onclick="downloadMasterItemExcelTemplate()"
                            class="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-teal-200 hover:bg-teal-600 hover:text-white text-teal-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5">
                            <i class="fa-solid fa-download"></i>
                            <span>Template</span>
                        </button>
                    </div>

                    <div>
                        <p class="text-xs font-bold text-gray-800 mb-1.5">2. Pilih File Excel (.xlsx / .xls / .csv)</p>
                        <label for="master-excel-file"
                            class="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 cursor-pointer transition-colors text-center">
                            <i class="fa-solid fa-file-excel text-2xl text-teal-500 mb-2"></i>
                            <span id="master-excel-filename" class="text-xs font-semibold text-gray-700">Pilih file
                                Excel (.xlsx, .xls, .csv)</span>
                            <span id="master-excel-summary"
                                class="hidden mt-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold"></span>
                        </label>
                        <input id="master-excel-file" type="file" accept=".xlsx,.xls,.csv"
                            onchange="handleMasterItemExcelFileChange(event)" class="hidden">
                    </div>

                    <div id="master-excel-preview" class="hidden rounded-xl border border-gray-200 overflow-hidden">
                    </div>

                    <div>
                        <label for="master-excel-save-mode" class="block text-xs font-bold text-gray-800 mb-1.5">3. Mode
                            Simpan Data</label>
                        <select id="master-excel-save-mode"
                            class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="overwrite">Timpa Data Lama (Update data sama + Tambah baru)</option>
                            <option value="append">Tambah Data Baru Saja (Data lama dipertahankan)</option>
                            <option value="replace_all">Ganti Semua Data (Hapus data lama, ganti isi file ini)</option>
                        </select>
                    </div>
                </div>

                <div
                    class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-end gap-2 shrink-0">
                    <button type="button" onclick="closeMasterItemModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                        Batal
                    </button>
                    <button type="button" id="btn-import-master-excel" disabled onclick="handleMasterItemExcelImport()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-sm transition-all inline-flex items-center gap-2">
                        <i class="fa-solid fa-file-import"></i>
                        <span>Import &amp; Simpan</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4J. MODAL TAMBAH PERSONIL KE ROSTER SE (DARI MASTER DATA)             -->
    <!-- ===================================================================== -->
    <div id="modal-roster-add-row" onclick="if (event.target === this) closeAddRosterRowModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 truncate">Tambah Personil ke Roster SE</h3>
                    <p class="text-[10px] text-gray-500 truncate mt-0.5">Pilih manpower &amp; unit langsung dari Master
                        Data</p>
                </div>
                <button type="button" onclick="closeAddRosterRowModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-roster-add-row" onsubmit="handleAddRosterRowSubmit(event)" class="p-5 space-y-3.5">
                <div>
                    <label for="roster-add-mp" class="block text-xs font-semibold text-gray-700 mb-1">Pilih Manpower
                        (Master Data) *</label>
                    <select id="roster-add-mp" required
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"></select>
                </div>
                <div>
                    <label for="roster-add-unit" class="block text-xs font-semibold text-gray-700 mb-1">Unit (Master
                        Data)</label>
                    <select id="roster-add-unit" onchange="onAddRosterUnitChange()"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"></select>
                </div>
                <div>
                    <label for="roster-add-lokasi" class="block text-xs font-semibold text-gray-700 mb-1">Lokasi</label>
                    <input id="roster-add-lokasi" type="text" list="roster-lokasi-datalist" autocomplete="off"
                        placeholder="Contoh: KGU Utara, KGU Tengah, Workshop..."
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                </div>
                <div>
                    <label for="roster-add-off-day" class="block text-xs font-semibold text-gray-700 mb-1">Hari OFF
                        (Siklus 13 Hari Kerja + 1 OFF) *</label>
                    <select id="roster-add-off-day" required
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="Senin 1">Senin (Awal Bulan)</option>
                        <option value="Senin 2">Senin (Pertengahan)</option>
                        <option value="Selasa 1">Selasa (Awal Bulan)</option>
                        <option value="Selasa 2">Selasa (Pertengahan)</option>
                        <option value="Rabu 1">Rabu (Awal Bulan)</option>
                        <option value="Rabu 2">Rabu (Pertengahan)</option>
                        <option value="Kamis 1">Kamis (Awal Bulan)</option>
                        <option value="Kamis 2">Kamis (Pertengahan)</option>
                        <option value="Jumat 1">Jumat (Awal Bulan)</option>
                        <option value="Jumat 2">Jumat (Pertengahan)</option>
                        <option value="Sabtu 1">Sabtu (Awal Bulan)</option>
                        <option value="Sabtu 2">Sabtu (Pertengahan)</option>
                        <option value="Minggu 1">Minggu (Awal Bulan)</option>
                        <option value="Minggu 2">Minggu (Pertengahan)</option>
                    </select>
                </div>
                <div class="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                    <button type="button" onclick="closeAddRosterRowModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                        Batal
                    </button>
                    <button type="submit"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm transition-colors inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-plus text-[10px]"></i>
                        <span>Tambahkan</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4K. MODAL UPLOAD ROSTER SE (EXCEL)                                    -->
    <!-- ===================================================================== -->
    <div id="modal-roster-upload" onclick="if (event.target === this) closeRosterUploadModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 truncate flex items-center gap-2">
                        <i class="fa-solid fa-file-excel text-emerald-600"></i>
                        <span>Upload Roster SE (Excel)</span>
                    </h3>
                    <p class="text-[10px] text-gray-500 truncate mt-0.5">Import jadwal bulan aktif secara massal dari file .xlsx, .xls, atau .csv</p>
                </div>
                <button type="button" onclick="closeRosterUploadModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-5 overflow-y-auto space-y-4 flex-1">
                <!-- Tahap 1: Download Template Excel Roster -->
                <div class="p-3.5 rounded-xl bg-teal-50/60 border border-teal-100 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <p class="text-xs font-bold text-teal-900">1. Download Template Excel Roster</p>
                        <p class="text-[10px] text-teal-700 mt-0.5">Gunakan template resmi agar kolom NRP, Nama, Unit, Lokasi, OFF &amp; tanggal terbaca akurat.</p>
                    </div>
                    <button type="button" onclick="downloadRosterExcelTemplate()"
                        class="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-teal-200 hover:bg-teal-600 hover:text-white text-teal-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-download"></i>
                        <span>Template</span>
                    </button>
                </div>

                <!-- Tahap 2: Pilih File Excel -->
                <div>
                    <p class="text-xs font-bold text-gray-800 mb-1.5">2. Pilih File Excel (.xlsx / .xls / .csv)</p>
                    <label for="roster-excel-file"
                        class="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 cursor-pointer transition-colors text-center">
                        <i class="fa-solid fa-file-excel text-2xl text-teal-500 mb-2"></i>
                        <span id="roster-excel-filename" class="text-xs font-semibold text-gray-700">Pilih file Excel
                            (.xlsx, .xls, .csv)</span>
                        <span id="roster-excel-summary"
                            class="hidden mt-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold"></span>
                    </label>
                    <input id="roster-excel-file" type="file" accept=".xlsx,.xls,.csv"
                        onchange="handleRosterExcelUpload(event)" class="hidden">
                </div>

                <!-- Ringkasan Review Sebelum Konfirmasi -->
                <div id="roster-upload-review-wrap" class="hidden space-y-2.5">
                    <div id="roster-upload-stats" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>
                    <div id="roster-upload-warnings"
                        class="hidden px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] text-amber-800">
                    </div>
                    <div class="rounded-xl border border-gray-200 overflow-hidden bg-white">
                        <div class="px-3 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between gap-2">
                            <span class="text-[11px] font-bold text-gray-700 inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-table text-teal-600 text-[10px]"></i>
                                <span>Pratinjau Data Roster</span>
                            </span>
                            <span id="roster-upload-preview-meta" class="text-[10px] text-gray-500 font-medium"></span>
                        </div>
                        <div id="roster-upload-preview" class="max-h-52 overflow-auto"></div>
                    </div>
                </div>

                <!-- Tahap 3: Mode Simpan Data -->
                <div>
                    <label for="roster-upload-save-mode" class="block text-xs font-bold text-gray-800 mb-1.5">3. Mode Simpan Data</label>
                    <select id="roster-upload-save-mode" onchange="renderRosterUploadPreview()"
                        class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="overwrite">Timpa Data Lama (Update personil sama + Tambah baru)</option>
                        <option value="append">Tambah Data Baru Saja (Personil lama dipertahankan)</option>
                        <option value="replace_all">Ganti Semua Data Bulan Ini (Kosongkan jadwal bulan ini lalu isi ulang)</option>
                    </select>
                </div>
            </div>
            <div class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-2 shrink-0">
                <span id="roster-upload-footer-hint" class="text-[10.5px] text-gray-500 truncate">Belum ada file dipilih.</span>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="closeRosterUploadModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                    <button type="button" id="btn-apply-roster-upload" disabled
                        onclick="applyPendingRosterExcelUpload()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm">
                        <i class="fa-solid fa-file-import"></i>
                        <span>Import &amp; Simpan</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4K-2. MODAL VERIFIKASI PASSWORD PIC UNTUK IZIN EDIT ROSTER            -->
    <!-- ===================================================================== -->
    <div id="modal-roster-pic-password" onclick="if (event.target === this) closeRosterPicPasswordModal()"
        class="fixed inset-0 z-[65] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <span
                        class="w-7 h-7 rounded-xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-lock text-xs"></i>
                    </span>
                    <span>Izin ke PIC Roster</span>
                </h3>
                <button type="button" onclick="closeRosterPicPasswordModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-roster-pic-password" onsubmit="handleRosterPicPasswordSubmit(event)" autocomplete="off" class="p-5 space-y-3.5">
                <div class="px-3 py-2.5 rounded-xl bg-teal-50/70 border border-teal-100 space-y-0.5">
                    <p id="roster-pic-pwd-scope" class="text-[11px] font-bold text-teal-800 truncate">Roster</p>
                    <p id="roster-pic-pwd-pic-name" class="text-[10.5px] font-medium text-teal-700 truncate">PIC : -</p>
                </div>
                <div id="roster-pic-pwd-error"
                    class="hidden px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-[10.5px] font-semibold text-red-700 flex items-start gap-2">
                    <i class="fa-solid fa-circle-exclamation mt-0.5 shrink-0"></i>
                    <span id="roster-pic-pwd-error-text"></span>
                </div>
                <div>
                    <label for="roster-pic-pwd-input" class="block text-xs font-semibold text-gray-700 mb-1.5">Password
                        PIC</label>
                    <div class="relative">
                        <input id="roster-pic-pwd-input" type="text" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off"
                            data-lpignore="true" data-1p-ignore="true" data-form-type="other" required
                            placeholder="Masukkan password..."
                            class="pantau-masked-input w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white">
                        <button type="button" onclick="toggleRosterPicPwdVisibility()"
                            aria-label="Tampilkan atau sembunyikan password"
                            class="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-teal-600 hover:bg-teal-50/70 transition-colors">
                            <i id="roster-pic-pwd-eye" class="fa-regular fa-eye text-xs"></i>
                        </button>
                    </div>
                </div>
                <div class="pt-2 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeRosterPicPasswordModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                    <button type="submit" id="btn-roster-pic-pwd-submit"
                        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white text-xs font-semibold shadow-sm transition-colors">
                        <i class="fa-solid fa-lock-open text-[10px]"></i>
                        <span id="btn-roster-pic-pwd-label">Buka Edit</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4K-3. MODAL PENGATURAN PIC ROSTER (KHUSUS ADMIN)                      -->
    <!-- ===================================================================== -->
    <div id="modal-roster-pic-manage" onclick="if (event.target === this) closeRosterPicManageModal()"
        class="fixed inset-0 z-[65] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                        <span
                            class="w-7 h-7 rounded-xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center shrink-0">
                            <i class="fa-solid fa-user-shield text-xs"></i>
                        </span>
                        <span>Atur PIC Roster</span>
                    </h3>
                    <p class="text-[10px] text-gray-500 mt-0.5">Tentukan GL penanggung jawab untuk setiap kategori roster.</p>
                </div>
                <button type="button" onclick="closeRosterPicManageModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-roster-pic-manage" onsubmit="handleSaveRosterPicManage(event)" class="flex-1 flex flex-col min-h-0">
                <div id="roster-pic-manage-list" class="flex-1 overflow-y-auto p-5 space-y-2.5"></div>
                <div class="px-5 py-3 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-2 shrink-0">
                    <button type="button" onclick="closeRosterPicManageModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                    <button type="submit"
                        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition-colors">
                        <i class="fa-solid fa-floppy-disk"></i>
                        <span>Simpan PIC Roster</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4L. MODAL TAMBAH / EDIT RIWAYAT PUNISHMENT (ATR & NON-ATR)            -->
    <!-- ===================================================================== -->
    <div id="modal-punishment-manual" onclick="if (event.target === this) closePunishmentModal()"
        class="fixed inset-0 z-[56] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div class="flex items-center gap-2 min-w-0">
                    <h3 id="modal-punish-title"
                        class="text-sm font-bold text-gray-800 flex items-center gap-2 truncate">
                        <i class="fa-solid fa-gavel text-teal-600"></i>
                        <span>Upload Eviden &amp; Punishment</span>
                    </h3>
                    <span id="punish-modal-auto-hint"
                        class="hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-[9px] font-bold shrink-0"></span>
                </div>
                <button type="button" onclick="closePunishmentModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <form id="form-punishment-manual" onsubmit="handlePunishmentFormSubmit(event)" class="p-5 space-y-3">
                <input type="hidden" id="punish-edit-id" value="">
                <div>
                    <label for="punish-mp-id" class="block text-xs font-semibold text-gray-700 mb-1">Karyawan *</label>
                    <select id="punish-mp-id" required onchange="syncPunishModalRecommendation()"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"></select>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label for="punish-kategori" class="block text-xs font-semibold text-gray-700 mb-1">Kategori *</label>
                        <select id="punish-kategori" required onchange="syncPunishModalRecommendation()"
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="ATR">ATR</option>
                            <option value="NON_ATR">Non-ATR</option>
                        </select>
                    </div>
                    <div>
                        <label for="punish-tingkat" class="block text-xs font-semibold text-gray-700 mb-1">Tingkat *</label>
                        <select id="punish-tingkat" required
                            class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="CC">CC</option>
                            <option value="ST">ST</option>
                            <option value="SP1">SP1</option>
                            <option value="SP2">SP2</option>
                            <option value="SP3">SP3</option>
                            <option value="PHK">PHK</option>
                        </select>
                    </div>
                </div>
                <div class="grid grid-cols-3 gap-2.5">
                    <div>
                        <label for="punish-month" class="block text-[10px] font-semibold text-gray-700 mb-1">Bulan
                            *</label>
                        <select id="punish-month" required onchange="syncPunishModalRecommendation()"
                            class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            <option value="0">Januari</option>
                            <option value="1">Februari</option>
                            <option value="2">Maret</option>
                            <option value="3">April</option>
                            <option value="4">Mei</option>
                            <option value="5">Juni</option>
                            <option value="6">Juli</option>
                            <option value="7">Agustus</option>
                            <option value="8">September</option>
                            <option value="9">Oktober</option>
                            <option value="10">November</option>
                            <option value="11">Desember</option>
                        </select>
                    </div>
                    <div>
                        <label for="punish-year" class="block text-[10px] font-semibold text-gray-700 mb-1">Tahun
                            *</label>
                        <input id="punish-year" type="number" min="2024" max="2035" value="2026" required
                            onchange="syncPunishModalRecommendation()"
                            class="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                    <div>
                        <label for="punish-tanggal" class="block text-[10px] font-semibold text-gray-700 mb-1">Tgl
                            Terbit *</label>
                        <input id="punish-tanggal" type="date" required
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                    </div>
                </div>
                <div>
                    <label for="punish-no-surat" class="block text-xs font-semibold text-gray-700 mb-1">No Surat /
                        Dokumen (Opsional)</label>
                    <input id="punish-no-surat" type="text" placeholder="Contoh: ST/SE/2026/002"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500">
                </div>
                <div>
                    <label for="punish-keterangan" class="block text-xs font-semibold text-gray-700 mb-1">Keterangan
                        Punishment *</label>
                    <textarea id="punish-keterangan" rows="2" required
                        placeholder="Tulis keterangan pembinaan / pelanggaran punishment..."
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"></textarea>
                </div>
                <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1">Upload Eviden Foto</label>
                    <label for="punish-modal-photo-file" id="punish-modal-photo-empty"
                        class="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 cursor-pointer transition-colors">
                        <i class="fa-solid fa-camera text-teal-600"></i>
                        <span class="text-xs font-semibold text-teal-800">Pilih Foto Eviden (JPG / PNG)</span>
                    </label>
                    <div id="punish-modal-photo-preview-wrap"
                        class="hidden rounded-xl border border-teal-200 bg-gray-50 p-2 flex items-center gap-2.5">
                        <img id="punish-modal-photo-preview-img" src="" alt="Preview Eviden"
                            class="w-16 h-16 rounded-lg object-cover border border-gray-200 shrink-0 bg-white">
                        <div class="min-w-0 flex-1 space-y-1">
                            <p id="punish-modal-photo-name" class="text-[10.5px] font-semibold text-gray-800 truncate">
                                eviden.jpg</p>
                            <div class="flex items-center gap-1.5">
                                <label for="punish-modal-photo-file"
                                    class="px-2 py-0.5 rounded-lg bg-white border border-gray-200 hover:bg-teal-50 text-teal-700 text-[10px] font-semibold cursor-pointer">Ganti</label>
                                <button type="button" onclick="clearPunishmentPhoto('modal')"
                                    class="px-2 py-0.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-[10px] font-semibold">Hapus</button>
                            </div>
                        </div>
                    </div>
                    <input id="punish-modal-photo-file" type="file" accept="image/*"
                        onchange="handlePunishmentPhotoFileChange(event, 'modal')" class="hidden">
                </div>
                <div class="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closePunishmentModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                    <button type="submit"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-floppy-disk"></i>
                        <span>Simpan Punishment</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4M. MODAL LIGHTBOX PRATINJAU EVIDEN FOTO PUNISHMENT                   -->
    <!-- ===================================================================== -->
    <div id="modal-punishment-eviden-preview" onclick="if(event.target===this) closePunishmentEvidenPreview()"
        class="fixed inset-0 z-[65] hidden items-center justify-center p-4 bg-gray-900/75 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 id="eviden-preview-title" class="text-sm font-bold text-gray-800 truncate">Eviden Foto
                        Punishment</h3>
                    <p id="eviden-preview-meta" class="text-[10px] text-gray-500 truncate mt-0.5">-</p>
                </div>
                <button type="button" onclick="closePunishmentEvidenPreview()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="flex-1 overflow-auto p-4 bg-slate-100 flex items-center justify-center">
                <img id="eviden-preview-img" src="" alt="Eviden Foto Punishment"
                    class="max-w-full max-h-[60vh] rounded-xl shadow-md object-contain bg-white border border-gray-200">
            </div>
            <div
                class="px-5 py-3 bg-white border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <p id="eviden-preview-note" class="text-xs text-gray-700 flex-1 min-w-[180px]"></p>
                <a id="eviden-preview-download" href="#" download="eviden-punishment.jpg"
                    class="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-500 text-teal-700 hover:text-white border border-teal-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0">
                    <i class="fa-solid fa-download"></i>
                    <span>Unduh Foto</span>
                </a>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4N. MODAL UPLOAD HM & UA (3 TAHAP + PRATINJAU FORMAT 12 KOLOM)        -->
    <!-- ===================================================================== -->
    <div id="modal-hmua-upload" onclick="if(event.target===this) closeHmUaUploadModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div
            class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                        <i class="fa-solid fa-file-excel text-teal-600"></i>
                        <span id="modal-hmua-upload-title">Upload HM Daily</span>
                    </h3>
                    <p id="hmua-upload-subtitle" class="text-[10px] text-gray-500 mt-0.5">Format: No, Tanggal, Shift,
                        NRP, Nama Karyawan, Dept, Unit, HM Start, HM Stop, HM Diff, Activity, Parking.</p>
                </div>
                <button type="button" onclick="closeHmUaUploadModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                <input type="hidden" id="hmua-upload-mode" value="hm">

                <!-- 1. Unduh Template Excel -->
                <div
                    class="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <p class="text-xs font-bold text-teal-900">1. Unduh Template Excel</p>
                        <p id="hmua-upload-template-desc" class="text-[10px] text-teal-700 mt-0.5">Diambil untuk HM
                            Daily: Tanggal, Shift, Unit, Nama Karyawan, dan HM Start.</p>
                    </div>
                    <button type="button" onclick="downloadSampleRawHmUaExcel()"
                        class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-white hover:bg-teal-600 text-teal-700 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-download"></i>
                        <span>Template</span>
                    </button>
                </div>

                <div id="hmua-upload-period-row" class="hidden grid-cols-3 gap-2">
                    <div id="hmua-upload-month-wrap" class="hidden">
                        <label for="hmua-upload-month"
                            class="block text-[10px] font-semibold text-gray-700 mb-1">Bulan</label>
                        <select id="hmua-upload-month" onchange="populateHmUaUploadWeekOptions()"
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-700">
                            <option value="0">Jan</option>
                            <option value="1">Feb</option>
                            <option value="2">Mar</option>
                            <option value="3">Apr</option>
                            <option value="4">Mei</option>
                            <option value="5">Jun</option>
                            <option value="6">Jul</option>
                            <option value="7">Agu</option>
                            <option value="8">Sep</option>
                            <option value="9">Okt</option>
                            <option value="10" selected>Nov</option>
                            <option value="11">Des</option>
                        </select>
                    </div>
                    <div id="hmua-upload-year-wrap" class="hidden">
                        <label for="hmua-upload-year"
                            class="block text-[10px] font-semibold text-gray-700 mb-1">Tahun</label>
                        <select id="hmua-upload-year" onchange="populateHmUaUploadWeekOptions()"
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-700">
                            <option value="2025">2025</option>
                            <option value="2026" selected>2026</option>
                            <option value="2027">2027</option>
                        </select>
                    </div>
                    <div id="hmua-upload-week-wrap" class="hidden">
                        <label for="hmua-upload-week"
                            class="block text-[10px] font-semibold text-gray-700 mb-1">Week</label>
                        <select id="hmua-upload-week" onchange="renderHmUaUploadPreview()"
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-700"></select>
                    </div>
                </div>

                <!-- 2. Pilih File Excel -->
                <div>
                    <p class="text-xs font-bold text-gray-800 mb-1.5">2. Pilih File Excel (.xlsx / .xls / .csv)</p>
                    <label for="hmua-raw-file"
                        class="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 cursor-pointer transition-colors text-center">
                        <i class="fa-solid fa-file-excel text-2xl text-teal-500 mb-2"></i>
                        <span id="hmua-raw-filename" class="text-xs font-semibold text-gray-700">Pilih file Excel
                            (.xlsx, .xls, .csv)</span>
                    </label>
                    <input id="hmua-raw-file" type="file" accept=".xlsx,.xls,.csv"
                        onchange="handleHmUaRawFileUpload(event)" class="hidden">
                </div>

                <div id="hmua-upload-stats" class="hidden grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-gray-50 border border-gray-200">
                        <p class="text-[9px] text-gray-500">Total Baris</p>
                        <p id="hmua-stat-total" class="text-xs font-extrabold font-mono text-gray-800">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p class="text-[9px] text-emerald-700">Unit Cocok</p>
                        <p id="hmua-stat-matched" class="text-xs font-extrabold font-mono text-emerald-700">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <p class="text-[9px] text-amber-700">Diabaikan</p>
                        <p id="hmua-stat-ignored" class="text-xs font-extrabold font-mono text-amber-700">0</p>
                    </div>
                </div>

                <!-- Pratinjau Data Sebelum Disimpan -->
                <div id="hmua-upload-preview-wrap" class="hidden rounded-xl border border-gray-200 overflow-hidden">
                    <div class="px-3 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-2">
                        <span id="hmua-upload-preview-title" class="text-[10.5px] font-bold text-gray-700">Pratinjau
                            Data HM Daily</span>
                        <span id="hmua-upload-preview-meta" class="text-[10px] text-gray-500 font-medium"></span>
                    </div>
                    <div class="max-h-52 overflow-auto">
                        <table id="table-hmua-upload-preview" class="w-full text-left border-collapse text-[10px]">
                            <thead id="hmua-upload-preview-thead"></thead>
                            <tbody id="hmua-upload-preview-tbody" class="divide-y divide-gray-100"></tbody>
                        </table>
                    </div>
                </div>

                <!-- 3. Mode Simpan Data -->
                <div>
                    <label for="hmua-upload-save-mode" class="block text-xs font-bold text-gray-800 mb-1.5">3. Mode
                        Simpan Data</label>
                    <select id="hmua-upload-save-mode"
                        class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="overwrite">Timpa Data Lama (Update data sama + Tambah baru)</option>
                        <option value="append">Tambah Data Baru Saja (Data lama dipertahankan)</option>
                    </select>
                </div>
            </div>

            <div class="px-5 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-end gap-2 shrink-0">
                <button type="button" onclick="closeHmUaUploadModal()"
                    class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="button" id="btn-apply-hmua-upload" disabled onclick="applyPendingHmUaUpload()"
                    class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm">
                    <i class="fa-solid fa-check-double"></i>
                    <span id="btn-apply-hmua-upload-text">Update Data</span>
                </button>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4O. MODAL UPLOAD DATA ATR (RINGKAS SEPERTI UPLOAD ROSTER)             -->
    <!-- ===================================================================== -->
    <div id="modal-atr-upload" onclick="if(event.target===this) closeAtrUploadModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <i class="fa-solid fa-file-excel text-teal-600"></i>
                    <span id="modal-atr-upload-title">Upload ATR Weekly</span>
                </h3>
                <button type="button" onclick="closeAtrUploadModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-5 space-y-3">
                <input type="hidden" id="atr-upload-mode" value="weekly">
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <span class="text-xs font-semibold text-gray-700">Template Excel</span>
                    <button type="button" onclick="downloadSampleRawAtrExcel()"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-white hover:bg-teal-500 text-teal-700 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-download"></i>
                        <span>Download Template</span>
                    </button>
                </div>

                <div>
                    <label for="atr-upload-save-mode" class="block text-xs font-semibold text-gray-700 mb-1">Mode
                        Simpan</label>
                    <select id="atr-upload-save-mode"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="overwrite">Timpa Data Lama</option>
                        <option value="append">Tambah Data Baru</option>
                    </select>
                </div>

                <div id="atr-upload-period-row" class="grid grid-cols-3 gap-2">
                    <div>
                        <label for="atr-upload-month"
                            class="block text-[10px] font-semibold text-gray-700 mb-1">Bulan</label>
                        <select id="atr-upload-month" onchange="populateAtrUploadWeekOptions()"
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-700">
                            <option value="0">Jan</option>
                            <option value="1">Feb</option>
                            <option value="2">Mar</option>
                            <option value="3">Apr</option>
                            <option value="4">Mei</option>
                            <option value="5">Jun</option>
                            <option value="6">Jul</option>
                            <option value="7">Agu</option>
                            <option value="8">Sep</option>
                            <option value="9">Okt</option>
                            <option value="10" selected>Nov</option>
                            <option value="11">Des</option>
                        </select>
                    </div>
                    <div>
                        <label for="atr-upload-year"
                            class="block text-[10px] font-semibold text-gray-700 mb-1">Tahun</label>
                        <select id="atr-upload-year" onchange="populateAtrUploadWeekOptions()"
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-700">
                            <option value="2025">2025</option>
                            <option value="2026" selected>2026</option>
                            <option value="2027">2027</option>
                        </select>
                    </div>
                    <div id="atr-upload-week-wrap">
                        <label for="atr-upload-week"
                            class="block text-[10px] font-semibold text-gray-700 mb-1">Week</label>
                        <select id="atr-upload-week" onchange="renderAtrUploadPreview()"
                            class="w-full px-2 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-700"></select>
                    </div>
                </div>

                <label for="atr-raw-file"
                    class="cursor-pointer flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 hover:bg-teal-50 text-center transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-sm">
                        <i class="fa-solid fa-cloud-arrow-up text-base"></i>
                    </div>
                    <span id="atr-raw-filename" class="text-xs font-bold text-teal-800">Pilih File ATR (.xlsx, .xls,
                        .csv)</span>
                </label>
                <input id="atr-raw-file" type="file" accept=".xlsx,.xls,.csv" onchange="handleAtrRawFileUpload(event)"
                    class="hidden">

                <div id="atr-upload-stats" class="hidden grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-gray-50 border border-gray-200">
                        <p class="text-[9px] text-gray-500">Total</p>
                        <p id="atr-stat-total" class="text-xs font-extrabold text-gray-800">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p class="text-[9px] text-emerald-700">Cocok</p>
                        <p id="atr-stat-matched" class="text-xs font-extrabold text-emerald-700">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <p class="text-[9px] text-amber-700">Diabaikan</p>
                        <p id="atr-stat-ignored" class="text-xs font-extrabold text-amber-700">0</p>
                    </div>
                </div>

                <div class="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeAtrUploadModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Tutup</button>
                    <button type="button" id="btn-apply-atr-upload" disabled onclick="applyPendingAtrUpload()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-check-double"></i>
                        <span id="btn-apply-atr-upload-text">Update ATR Weekly</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4P. MODAL UPLOAD DATA ABSENSI (RINGKAS SEPERTI UPLOAD ROSTER)         -->
    <!-- ===================================================================== -->
    <div id="modal-absensi-upload" onclick="if(event.target===this) closeAbsensiUploadModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <i class="fa-solid fa-file-excel text-teal-600"></i>
                    <span>Upload Data Absensi</span>
                </h3>
                <button type="button" onclick="closeAbsensiUploadModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-5 space-y-3">
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <span class="text-xs font-semibold text-gray-700">Template Excel</span>
                    <button type="button" onclick="downloadSampleRawAbsensiExcel()"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-white hover:bg-teal-500 text-teal-700 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-download"></i>
                        <span>Download Template</span>
                    </button>
                </div>

                <div>
                    <label for="absensi-upload-save-mode" class="block text-xs font-semibold text-gray-700 mb-1">Mode
                        Simpan</label>
                    <select id="absensi-upload-save-mode"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="overwrite">Timpa Data Lama</option>
                        <option value="append">Tambah Data Baru</option>
                    </select>
                </div>

                <label for="absensi-raw-file"
                    class="cursor-pointer flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 hover:bg-teal-50 text-center transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-sm">
                        <i class="fa-solid fa-cloud-arrow-up text-base"></i>
                    </div>
                    <span id="absensi-raw-filename" class="text-xs font-bold text-teal-800">Pilih File Absensi (.xlsx,
                        .xls, .csv)</span>
                    <span class="text-[10px] text-gray-500 leading-snug">Otomatis mengambil <strong>NRP</strong>,
                        <strong>Date</strong>, <strong>In</strong>, &amp; <strong>Code</strong> (awalan
                        <strong>D</strong> = Shift 1, <strong>N</strong> = Shift 2, selain itu
                        <strong>-</strong>)</span>
                </label>
                <input id="absensi-raw-file" type="file" accept=".xlsx,.xls,.csv,.tsv"
                    onchange="handleAbsensiRawFileUpload(event)" class="hidden">

                <div id="absensi-upload-stats" class="hidden grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-gray-50 border border-gray-200">
                        <p class="text-[9px] text-gray-500">Total</p>
                        <p id="absensi-stat-total" class="text-xs font-extrabold text-gray-800">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p class="text-[9px] text-emerald-700">Cocok</p>
                        <p id="absensi-stat-matched" class="text-xs font-extrabold text-emerald-700">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <p class="text-[9px] text-amber-700">Diabaikan</p>
                        <p id="absensi-stat-ignored" class="text-xs font-extrabold text-amber-700">0</p>
                    </div>
                </div>

                <div class="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeAbsensiUploadModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Tutup</button>
                    <button type="button" id="btn-apply-absensi-upload" disabled onclick="applyPendingAbsensiUpload()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-check-double"></i>
                        <span>Update Absensi</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4Q. MODAL UPLOAD EXCEL LUBETRUCK / WATERTRUCK (MULTI-SHEET MERGE)     -->
    <!-- ===================================================================== -->
    <div id="modal-ops-ltwt-upload" onclick="if(event.target===this) closeOpsLtWtUploadModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <i class="fa-solid fa-file-excel text-teal-600"></i>
                    <span>Upload Lubetruck / Watertruck</span>
                </h3>
                <button type="button" onclick="closeOpsLtWtUploadModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-5 space-y-3">
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <span class="text-xs font-semibold text-gray-700">Template Excel</span>
                    <button type="button" onclick="downloadSampleOpsLtWtExcel()"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-white hover:bg-teal-500 text-teal-700 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-download"></i>
                        <span>Download Template</span>
                    </button>
                </div>

                <div>
                    <label for="ops-ltwt-upload-save-mode" class="block text-xs font-semibold text-gray-700 mb-1">Mode
                        Simpan</label>
                    <select id="ops-ltwt-upload-save-mode"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="overwrite">Timpa / Update Data Lama</option>
                        <option value="append">Tambah Data Baru Saja</option>
                        <option value="replace_all">Ganti Semua Data</option>
                    </select>
                </div>

                <label for="ops-ltwt-raw-file"
                    class="cursor-pointer flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 hover:bg-teal-50 text-center transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-sm">
                        <i class="fa-solid fa-cloud-arrow-up text-base"></i>
                    </div>
                    <span id="ops-ltwt-raw-filename" class="text-xs font-bold text-teal-800">Pilih File LT/WT
                        Multi-Sheet (.xlsx, .xls, .csv)</span>
                    <span class="text-[10px] text-gray-500">Semua sheet otomatis digabungkan menjadi 1 tabel</span>
                </label>
                <input id="ops-ltwt-raw-file" type="file" accept=".xlsx,.xls,.csv"
                    onchange="handleOpsLtWtFileUpload(event)" class="hidden">

                <div id="ops-ltwt-upload-stats" class="hidden grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-teal-50 border border-teal-200">
                        <p class="text-[9px] text-teal-700">Sheet</p>
                        <p id="ops-ltwt-stat-sheets" class="text-xs font-extrabold text-teal-800">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p class="text-[9px] text-emerald-700">Digabung</p>
                        <p id="ops-ltwt-stat-rows" class="text-xs font-extrabold text-emerald-700">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <p class="text-[9px] text-amber-700">Diabaikan</p>
                        <p id="ops-ltwt-stat-skipped" class="text-xs font-extrabold text-amber-700">0</p>
                    </div>
                </div>
                <div id="ops-ltwt-upload-sheets" class="hidden flex flex-wrap gap-1.5 max-h-20 overflow-y-auto"></div>

                <div class="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeOpsLtWtUploadModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Tutup</button>
                    <button type="button" id="btn-apply-ops-ltwt-upload" disabled onclick="applyPendingOpsLtWtUpload()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-check-double"></i>
                        <span>Simpan Data LT/WT</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4R. MODAL UPLOAD EXCEL LIFTING (SINGLE SHEET)                         -->
    <!-- ===================================================================== -->
    <div id="modal-ops-lifting-upload" onclick="if(event.target===this) closeOpsLiftingUploadModal()"
        class="fixed inset-0 z-[55] hidden items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3">
                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <i class="fa-solid fa-file-excel text-teal-600"></i>
                    <span>Upload Data Lifting</span>
                </h3>
                <button type="button" onclick="closeOpsLiftingUploadModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-5 space-y-3">
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <span class="text-xs font-semibold text-gray-700">Template Excel</span>
                    <button type="button" onclick="downloadSampleOpsLiftingExcel()"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-white hover:bg-teal-500 text-teal-700 hover:text-white text-xs font-semibold transition-colors">
                        <i class="fa-solid fa-download"></i>
                        <span>Download Template</span>
                    </button>
                </div>

                <div>
                    <label for="ops-lifting-upload-save-mode"
                        class="block text-xs font-semibold text-gray-700 mb-1">Mode Simpan</label>
                    <select id="ops-lifting-upload-save-mode"
                        class="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="overwrite">Timpa / Update Data Lama</option>
                        <option value="append">Tambah Data Baru Saja</option>
                        <option value="replace_all">Ganti Semua Data</option>
                    </select>
                </div>

                <label for="ops-lifting-raw-file"
                    class="cursor-pointer flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 hover:bg-teal-50 text-center transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-sm">
                        <i class="fa-solid fa-cloud-arrow-up text-base"></i>
                    </div>
                    <span id="ops-lifting-raw-filename" class="text-xs font-bold text-teal-800">Pilih File Lifting
                        (.xlsx, .xls, .csv)</span>
                </label>
                <input id="ops-lifting-raw-file" type="file" accept=".xlsx,.xls,.csv"
                    onchange="handleOpsLiftingFileUpload(event)" class="hidden">

                <div id="ops-lifting-upload-stats" class="hidden grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-gray-50 border border-gray-200">
                        <p class="text-[9px] text-gray-500">Total</p>
                        <p id="ops-lifting-stat-total" class="text-xs font-extrabold text-gray-800">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p class="text-[9px] text-emerald-700">Valid</p>
                        <p id="ops-lifting-stat-valid" class="text-xs font-extrabold text-emerald-700">0</p>
                    </div>
                    <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <p class="text-[9px] text-amber-700">Diabaikan</p>
                        <p id="ops-lifting-stat-skipped" class="text-xs font-extrabold text-amber-700">0</p>
                    </div>
                </div>

                <div class="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeOpsLiftingUploadModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50">Tutup</button>
                    <button type="button" id="btn-apply-ops-lifting-upload" disabled
                        onclick="applyPendingOpsLiftingUpload()"
                        class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-check-double"></i>
                        <span>Simpan Data Lifting</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- 4C. MODAL KONFIRMASI LOGOUT (CENTERED ENGLISH DIALOG)                 -->
    <!-- ===================================================================== -->
    <div id="modal-confirm-logout"
        class="fixed inset-0 z-[70] hidden items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        onclick="if(event.target === this) closePantauLogoutModal()">
        <div
            class="bg-white rounded-[22px] shadow-2xl border border-gray-200/90 w-full max-w-[320px] p-6 text-center overflow-hidden">
            <div class="w-16 h-16 rounded-full bg-red-50 text-[#E53E3E] mx-auto flex items-center justify-center">
                <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M10 4h6a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-6" />
                    <path d="M14 12H4" />
                    <path d="M8 8l-4 4 4 4" />
                </svg>
            </div>
            <h3 class="text-[20px] font-extrabold text-gray-900 tracking-tight mt-4 leading-tight">Keluar</h3>
            <p class="text-[12.5px] text-gray-500 mt-1.5 leading-snug">Apakah Anda yakin ingin keluar?</p>
            <div class="mt-6 space-y-2.5">
                <button type="button" id="btn-confirm-logout-ok" onclick="executePantauLogout()"
                    class="w-full py-2.5 px-4 rounded-xl bg-[#E53E3E] hover:bg-[#D53333] active:scale-[0.99] text-white text-[13px] font-bold shadow-sm transition-all">
                    Ya, Keluar
                </button>
                <button type="button" onclick="closePantauLogoutModal()"
                    class="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200/80 active:scale-[0.99] text-gray-800 text-[13px] font-bold transition-all">
                    Batal
                </button>
            </div>
        </div>
    </div>

    <!-- Input File Tersembunyi untuk Upload Foto Profil Lokal -->
    <input type="file" id="profil-photo-file-input" accept="image/*" class="hidden"
        onchange="handleProfilPhotoSelected(event)">

    <!-- ===================================================================== -->
    <!-- MODAL EDIT PROFIL SAYA (KHUSUS NO HP, EMAIL & FOTO CACHE LOKAL)       -->
    <!-- ===================================================================== -->
    <div id="modal-profil-edit-contact"
        class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
        onclick="if(event.target === this) closeProfilEditContactModal()">
        <div
            class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-md overflow-hidden flex flex-col max-h-[92dvh]">
            <!-- Tombol Tutup Ringkas -->
            <div class="px-4 pt-3.5 pb-0 flex items-center justify-end shrink-0">
                <button type="button" onclick="closeProfilEditContactModal()" title="Tutup"
                    class="w-7 h-7 rounded-xl bg-white/80 hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>

            <!-- Body Modal -->
            <form id="form-profil-edit-contact" onsubmit="handleSaveProfilContact(event)"
                class="px-5 pt-2.5 pb-5 space-y-4 overflow-y-auto" novalidate>

                <!-- Foto Profil -->
                <div class="flex items-center gap-3.5 p-3 rounded-2xl bg-teal-50/45 border border-teal-100/80">
                    <div id="profil-modal-avatar-preview" onclick="triggerProfilPhotoPicker()"
                        class="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#18181B] to-[#3F3F46] border-2 border-gray-200 text-white flex items-center justify-center shrink-0 overflow-hidden cursor-pointer shadow-sm">
                        <i class="fa-solid fa-user-tie text-2xl"></i>
                    </div>
                    <div class="min-w-0 flex-1 flex flex-wrap items-center gap-1.5">
                        <button type="button" onclick="triggerProfilPhotoPicker()"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-[10.5px] font-semibold shadow-xs transition-colors">
                            <i class="fa-solid fa-camera text-[10px]"></i>
                            <span>Pilih / Ganti Foto</span>
                        </button>
                        <button type="button" id="btn-profil-remove-photo" onclick="handleRemoveProfilPhoto()"
                            class="hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 text-[10.5px] font-semibold transition-colors">
                            <i class="fa-regular fa-trash-can text-[10px]"></i>
                            <span>Hapus</span>
                        </button>
                    </div>
                </div>

                <!-- Identitas Terkunci (Read-Only) -->
                <div class="p-3 rounded-xl bg-gray-50/90 border border-gray-200/80 space-y-0.5">
                    <div class="flex items-center justify-between gap-2">
                        <span id="profil-edit-readonly-name"
                            class="text-xs font-extrabold text-gray-800 uppercase truncate">-</span>
                        <span
                            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-200/80 text-gray-600 text-[9px] font-semibold shrink-0">
                            <i class="fa-solid fa-lock text-[8px]"></i> Terkunci
                        </span>
                    </div>
                    <p id="profil-edit-readonly-meta" class="text-[10px] text-gray-500 font-medium truncate">-</p>
                </div>

                <!-- Alert Error -->
                <div id="profil-edit-error-box"
                    class="hidden px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-[11px] font-medium text-red-700 flex items-start gap-2">
                    <i class="fa-solid fa-circle-exclamation mt-0.5 text-red-500 shrink-0"></i>
                    <span id="profil-edit-error-text"></span>
                </div>

                <!-- Field Edit Kontak (Hanya No HP & Email) -->
                <div id="profil-edit-contact-fields" class="space-y-3">
                    <div>
                        <label for="profil-edit-kontak" class="block text-[11px] font-bold text-gray-700 mb-1">
                            <i class="fa-brands fa-whatsapp text-emerald-600 mr-1"></i>No HP / WhatsApp
                        </label>
                        <input type="tel" id="profil-edit-kontak" autocomplete="tel" placeholder="Contoh: 085828006588"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-mono text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all">
                    </div>

                    <div>
                        <label for="profil-edit-email" class="block text-[11px] font-bold text-gray-700 mb-1">
                            <i class="fa-regular fa-envelope text-teal-600 mr-1"></i>Email
                        </label>
                        <input type="email" id="profil-edit-email" autocomplete="email"
                            placeholder="Contoh: nama@email.com"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all">
                    </div>
                </div>

                <!-- Tombol Aksi -->
                <div class="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button type="button" onclick="closeProfilEditContactModal()"
                        class="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-600 transition-colors">
                        Batal
                    </button>
                    <button type="submit" id="btn-save-profil-contact"
                        class="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1.5 transition-colors">
                        <i class="fa-solid fa-floppy-disk text-[11px]"></i>
                        <span id="btn-save-profil-contact-label">Simpan Perubahan</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ===================================================================== -->
    <!-- MODAL PILIH TEMA TAMPILAN (4 TEMA: COKLAT, HIJAU GLASS, PORCELAIN, ICE) -->
    <!-- ===================================================================== -->
    <div id="modal-pantau-theme"
        class="fixed inset-0 z-[72] hidden items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm"
        onclick="if(event.target === this) closePantauThemeModal()">
        <div
            class="bg-white rounded-2xl shadow-2xl border border-gray-200/90 w-full max-w-xl overflow-hidden flex flex-col max-h-[90dvh]">
            <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span
                        class="pantau-theme-modal-icon w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs">
                        <i class="fa-solid fa-palette text-sm"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-sm font-extrabold text-gray-900 leading-tight truncate">Pilih Tema Tampilan</h3>
                        <p class="text-[10.5px] text-gray-500 mt-0.5 truncate">Ketuk tema untuk langsung mengaktifkan
                            tampilan</p>
                    </div>
                </div>
                <button type="button" onclick="closePantauThemeModal()" title="Tutup"
                    class="w-8 h-8 rounded-xl bg-white/80 hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center shrink-0 transition-colors">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>

            <div id="pantau-theme-options-grid"
                class="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <!-- Dirender dinamis oleh renderPantauThemeModalOptions() -->
            </div>

            <div
                class="px-5 py-3 border-t border-gray-100 flex items-center justify-between gap-2 shrink-0 bg-gray-50/60">
                <span class="text-[10px] text-gray-500 font-medium">Tema tersimpan otomatis di perangkat ini</span>
                <button type="button" onclick="closePantauThemeModal()"
                    class="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-all">
                    Selesai
                </button>
            </div>
        </div>
    </div>

`;
    const mount = document.getElementById('pantau-modals-mount');
    if (mount) {
        mount.insertAdjacentHTML('beforebegin', MODAL_HTML);
        mount.remove();
    } else if (document.currentScript) {
        document.currentScript.insertAdjacentHTML('beforebegin', MODAL_HTML);
    } else if (document.body) {
        document.body.insertAdjacentHTML('beforeend', MODAL_HTML);
    }
})();