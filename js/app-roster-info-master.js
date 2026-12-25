/* =====================================================================
 * 7. ROSTER SE & SORTIR TABEL GENERIK 3-KLIK
 * ===================================================================== */
let activeRosterSubMenu = 'all';

const ROSTER_SUBMENU_CONFIG = {
    'all': {
        label: 'Semua Jabatan',
        roleWord: 'operator',
        defaultJabatan: 'OPERATOR CRANE',
        usesUnit: true,
        match: () => true,
        unitMatch: () => true
    },
    'gl': {
        label: 'GL',
        roleWord: 'GL',
        defaultJabatan: 'GROUP LEADER',
        usesUnit: false,
        match: (j) => j.includes('group leader') || /\bgl\b/.test(j) || j.includes('pengawas') || j.includes('section') || /\bsec\.?\s*head\b/.test(j),
        unitMatch: () => false
    },
    'admin': {
        label: 'Admin',
        roleWord: 'Admin',
        defaultJabatan: 'ADMINISTRASI',
        usesUnit: false,
        match: (j) => j.includes('admin'),
        unitMatch: () => false
    },
    'operator-crane': {
        label: 'Operator Crane',
        roleWord: 'Operator Crane',
        defaultJabatan: 'OPERATOR CRANE',
        usesUnit: true,
        match: (j) => j.includes('crane'),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /\bcrane\b|tadano|kobelco|grove|kato|liebherr|sany|xcmg/.test(txt) || /^cr[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'operator-telehandler': {
        label: 'Operator Telehandler',
        roleWord: 'Operator Telehandler',
        defaultJabatan: 'OPERATOR TELEHANDLER',
        usesUnit: true,
        match: (j) => j.includes('telehandler') || j.includes('telehanlder'),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /telehandler|jcb|manitou|merlo/.test(txt) || /^th[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'operator-forklift': {
        label: 'Operator Forklift',
        roleWord: 'Operator Forklift',
        defaultJabatan: 'OPERATOR FORKLIFT',
        usesUnit: true,
        match: (j) => j.includes('forklift'),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /forklift/.test(txt) || /^(fl|fkl)[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'operator-lt-wt': {
        label: 'Operator LT & WT',
        roleWord: 'Operator LT & WT',
        defaultJabatan: 'OPERATOR LT WT',
        usesUnit: true,
        match: (j) => /\bltwt\b|\blt\s*wt\b|\blt\b|\bwt\b|lube\s*truck|water\s*truck|lt\s*&\s*wt|lt\/wt/.test(j),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return u.kategori_unit === 'lt_wt' || /lube|water/.test(txt) || /^(lt|wt)[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'operator-exca-dozer': {
        label: 'Operator Exca & Dozer',
        roleWord: 'Operator Exca & Dozer',
        defaultJabatan: 'OPERATOR PC200',
        usesUnit: true,
        match: (j) => j.includes('exca') || j.includes('dozer') || /\bpc\s*\d+|\bdz\s*\d+/.test(j),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /\b(exca|excavator|dozer|bulldozer)\b|\bpc\s?\d+/.test(txt) || /^(ex|dz|pc)[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'driver-elf': {
        label: 'Driver Elf',
        roleWord: 'Driver Elf',
        defaultJabatan: 'DRIVER ELF',
        usesUnit: true,
        match: (j) => (j.includes('driver') || /\belf\b/.test(j)) && !/\bdriver\s*lv\b|\bcrane\b|\bltwt\b|\blt\s*wt\b|\blt\b|\bwt\b|lube\s*truck|water\s*truck/.test(j),
        unitMatch: (u) => {
            const cat = (typeof getUnitCategoryGroup === 'function')
                ? getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit)
                : String(u.kategori_unit || '').toLowerCase();
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return cat === 'driver_elf' || /\belf\b|manhaul|microbus|dump\s*truck|flatbed|hiab|prime\s*mover|trailer/.test(txt) || /^(elf|dt|ft|tr|tt|tf|ts|th02)[\s\-0-9]?/i.test(String(u.no_unit || '').trim());
        }
    },
    'rigger-lowboy': {
        label: 'Rigger & Helper Lowboy',
        roleWord: 'Rigger & Helper Lowboy',
        defaultJabatan: 'RIGGER',
        usesUnit: true,
        match: (j) => j.includes('rigger') || j.includes('lowboy') || j.includes('helper'),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /\bcrane\b|lowboy|tadano|kobelco|grove|kato/.test(txt) || /^(cr|lb)[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'oilman': {
        label: 'Oilman',
        roleWord: 'Oilman',
        defaultJabatan: 'OILMAN',
        usesUnit: true,
        match: (j) => /\boil\s*man\b/.test(j) || j.includes('oilman'),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /lube/.test(txt) || /^lt[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    },
    'washingman': {
        label: 'Washingman',
        roleWord: 'Washingman',
        defaultJabatan: 'WASHINGMAN',
        usesUnit: true,
        match: (j) => /\bwash(?:ing)?\s*man\b/.test(j) || j.includes('washing') || j.includes('washman'),
        unitMatch: (u) => {
            const txt = `${u.no_unit || ''} ${u.model_tipe || ''}`.toLowerCase();
            return /water|wash/.test(txt) || /^wt[\s\-0-9]/i.test(String(u.no_unit || '').trim());
        }
    }
};

const DAYS_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/* =====================================================================
 * 7A. SISTEM PIC PER ROSTER & KUNCI HAK AKSES EDIT (ADMIN / GL PIC / PASSWORD PIC)
 * ===================================================================== */
const ROSTER_PIC_STORAGE_KEY = 'pantau_se_roster_pic_v1';
let rosterPicConfigState = {};          // { [subMenuKey]: { nrp, nama } }
let rosterPicConfigLoaded = false;
const rosterPicUnlockedGrants = new Map(); // scopeKey -> { picNrp, picNama, unlockedAt }
let pendingRosterPicUnlock = null;      // { scopeKey, pic, onAuthorized }

function normalizeRosterSubMenuKey(subMenuKey) {
    const clean = String(subMenuKey || '').trim().toLowerCase();
    if (!clean) return 'all';
    if (clean === 'driver-truck') return 'driver-elf';
    return clean;
}

function getRosterPicSubMenuKeys() {
    return Object.keys(ROSTER_SUBMENU_CONFIG).filter(k => k !== 'all');
}

function getRosterPicGlCandidates() {
    const list = (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState)) ? manpowerState : [];
    return list
        .filter(mp => {
            const role = String(mp?.jabatan || '').trim().toLowerCase();
            return role === 'group leader' || role.includes('group leader') || role === 'gl' || role.startsWith('gl ') || role.includes('pengawas') || role.includes('section');
        })
        .sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'id'));
}

function getRosterSubMenuKeyForJabatan(jabatan) {
    const keys = getRosterPicSubMenuKeys();
    for (let i = 0; i < keys.length; i++) {
        if (matchesRosterSubMenu(jabatan, keys[i])) return keys[i];
    }
    return 'all';
}

function saveRosterPicConfigToLocal() {
    try {
        localStorage.setItem(ROSTER_PIC_STORAGE_KEY, JSON.stringify(rosterPicConfigState || {}));
    } catch (_) { /* abaikan bila storage penuh */ }
}

function ensureRosterPicConfigLoaded() {
    if (rosterPicConfigLoaded) return;
    rosterPicConfigLoaded = true;
    try {
        const raw = localStorage.getItem(ROSTER_PIC_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                if (parsed['driver-truck'] && !parsed['driver-elf']) {
                    parsed['driver-elf'] = parsed['driver-truck'];
                }
                delete parsed['driver-truck'];
                rosterPicConfigState = parsed;
            }
        }
    } catch (_) { /* abaikan */ }
}

function hydrateRosterPicFromSupabase(rows) {
    if (!Array.isArray(rows)) return;
    const cfgRows = [];
    const picRows = [];
    rows.forEach(r => {
        const rawKey = String(r?.submenu_key || '').trim();
        if (rawKey.startsWith('__cfg_')) cfgRows.push(r);
        else picRows.push(r);
    });
    if (cfgRows.length && typeof hydrateDocumentLinkAndPermitRecords === 'function') {
        hydrateDocumentLinkAndPermitRecords(cfgRows);
    }
    if (!picRows.length && cfgRows.length) return;

    const next = {};
    picRows.forEach(r => {
        const rawKey = String(r.submenu_key || '').trim();
        const key = normalizeRosterSubMenuKey(rawKey);
        if (!key || key === 'all') return;
        const nrp = String(r.pic_nrp || '').trim();
        const nama = String(r.pic_nama || '').trim();
        if (nrp || nama) {
            if (!next[key] || rawKey === key) {
                next[key] = { nrp, nama };
            }
        }
    });
    rosterPicConfigState = next;
    rosterPicConfigLoaded = true;
    saveRosterPicConfigToLocal();
}

function getRosterPicSupabasePayload() {
    ensureRosterPicConfigLoaded();
    const actor = getCurrentRosterActor();
    const updatedBy = actor.nama || 'Admin SE';
    return getRosterPicSubMenuKeys().map(key => {
        const rec = rosterPicConfigState[key];
        return {
            submenu_key: key,
            pic_nrp: rec?.nrp || '',
            pic_nama: rec?.nama || '',
            updated_by: updatedBy
        };
    });
}

function getCurrentRosterActor() {
    const activeProf = (typeof getActiveUserProfile === 'function') ? getActiveUserProfile() : null;
    const authSess = (typeof getPantauAuthSession === 'function') ? getPantauAuthSession() : null;
    const isRealAdmin = Boolean(authSess && String(authSess.type || '').toLowerCase() === 'admin');
    const src = (isRealAdmin && activeProf) ? activeProf : (authSess || activeProf || { type: 'karyawan', nrp: '', nama: '' });
    const roleType = String(src.type || 'karyawan').toLowerCase();
    return {
        type: roleType,
        nrp: String(src.nrp || '').trim(),
        nama: String(src.nama || '').trim(),
        jabatan: String(src.jabatan || '').trim(),
        isAdmin: roleType === 'admin'
    };
}

function getRosterPicForScope(scopeKey) {
    ensureRosterPicConfigLoaded();
    const normScope = normalizeRosterSubMenuKey(scopeKey);
    const rec = rosterPicConfigState[normScope];
    if (!rec || (!rec.nrp && !rec.nama)) return null;
    const nrpClean = String(rec.nrp || '').trim();
    const mpList = (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState)) ? manpowerState : [];
    const matchedMp = nrpClean
        ? mpList.find(m => String(m.nrp || '').trim().toLowerCase() === nrpClean.toLowerCase())
        : mpList.find(m => String(m.nama || '').trim().toLowerCase() === String(rec.nama || '').trim().toLowerCase());
    return {
        nrp: matchedMp ? String(matchedMp.nrp || '').trim() : nrpClean,
        nama: matchedMp ? String(matchedMp.nama || '').trim() : String(rec.nama || '').trim(),
        mp: matchedMp || null
    };
}

function clearRosterPicUnlockedGrants() {
    rosterPicUnlockedGrants.clear();
    pendingRosterPicUnlock = null;
}

function hasRosterEditAccess(scopeKey = activeRosterSubMenu) {
    const normScope = normalizeRosterSubMenuKey(scopeKey);
    const actor = getCurrentRosterActor();
    if (actor.type === 'karyawan') {
        return { allowed: false, reason: 'view_only', scopeKey: normScope, pic: null, actor };
    }
    const pic = getRosterPicForScope(normScope);
    if (actor.isAdmin) {
        return { allowed: true, reason: 'admin', scopeKey: normScope, pic, actor };
    }
    if (!pic || !pic.nrp) {
        return { allowed: false, reason: 'no_pic', scopeKey: normScope, pic: null, actor };
    }
    if (actor.nrp && actor.nrp.toLowerCase() === pic.nrp.toLowerCase()) {
        return { allowed: true, reason: 'pic_owner', scopeKey: normScope, pic, actor };
    }
    const grant = rosterPicUnlockedGrants.get(normScope);
    if (grant && String(grant.picNrp || '').toLowerCase() === pic.nrp.toLowerCase()) {
        return { allowed: true, reason: 'pic_password', scopeKey: normScope, pic, actor };
    }
    return { allowed: false, reason: 'locked', scopeKey: normScope, pic, actor };
}

function hasRosterRowEditAccess(row) {
    const actor = getCurrentRosterActor();
    if (actor.type === 'karyawan') {
        return { allowed: false, reason: 'view_only', scopeKey: activeRosterSubMenu, pic: null, actor };
    }
    if (actor.isAdmin) {
        const sc = activeRosterSubMenu !== 'all' ? activeRosterSubMenu : getRosterSubMenuKeyForJabatan(row?.jabatan);
        return { allowed: true, reason: 'admin', scopeKey: sc, pic: getRosterPicForScope(sc), actor };
    }
    const targetScope = activeRosterSubMenu !== 'all'
        ? activeRosterSubMenu
        : getRosterSubMenuKeyForJabatan(row?.jabatan);
    return hasRosterEditAccess(targetScope);
}

function requireRosterEditAccess(scopeKey = activeRosterSubMenu, row = null, onAuthorized = null) {
    const check = row ? hasRosterRowEditAccess(row) : hasRosterEditAccess(scopeKey);
    if (check.allowed) {
        return true;
    }
    if (check.reason === 'view_only') {
        return false;
    }
    if (check.reason === 'no_pic') {
        if (check.scopeKey === 'all') {
            showToast('Pada tab Semua, hanya Admin yang memiliki akses penuh. Buka tab kategori roster masing-masing untuk edit sesuai PIC.', 'info');
        } else {
            const subLabel = ROSTER_SUBMENU_CONFIG[check.scopeKey]?.label || check.scopeKey;
            showToast(`PIC Roster ${subLabel} belum ditentukan. Hubungi Admin untuk mengatur PIC terlebih dahulu.`, 'error');
        }
        return false;
    }
    openRosterPicPasswordModal(check.scopeKey, check.pic, onAuthorized);
    return false;
}

function verifyRosterBulkDeleteAccess(rowIdSet, onAuthorized = null) {
    if (!rowIdSet || !rowIdSet.size) return true;
    const actor = getCurrentRosterActor();
    if (actor.isAdmin) return true;
    const targetRows = rosterState.filter(r => rowIdSet.has(Number(r.id)));
    for (let i = 0; i < targetRows.length; i++) {
        const check = hasRosterRowEditAccess(targetRows[i]);
        if (!check.allowed) {
            requireRosterEditAccess(check.scopeKey, targetRows[i], onAuthorized);
            return false;
        }
    }
    return true;
}

function handleLockedRosterCellClick(event, rowId) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    if (!row) return;
    const check = hasRosterRowEditAccess(row);
    if (check.allowed) return;
    if (event) event.preventDefault();
    requireRosterEditAccess(check.scopeKey, row);
}

function lockRosterPicAccess(scopeKey = activeRosterSubMenu) {
    rosterPicUnlockedGrants.delete(scopeKey);
    if (typeof closeRosterPicPasswordModal === 'function') closeRosterPicPasswordModal();
    renderRosterTable();
    const subLabel = ROSTER_SUBMENU_CONFIG[scopeKey]?.label || 'Roster';
    showToast(`Izin edit sementara untuk Roster ${subLabel} dikunci kembali.`, 'info');
}

function openRosterPicPasswordModal(scopeKey = activeRosterSubMenu, picOverride = null, onAuthorized = null) {
    if (getCurrentRosterActor().type === 'karyawan') return;
    const pic = picOverride || getRosterPicForScope(scopeKey);
    const subLabel = ROSTER_SUBMENU_CONFIG[scopeKey]?.label || scopeKey;
    if (!pic || !pic.nrp) {
        showToast(`PIC Roster ${subLabel} belum ditentukan. Hubungi Admin.`, 'error');
        return;
    }

    pendingRosterPicUnlock = { scopeKey, pic, onAuthorized };

    const scopeEl = document.getElementById('roster-pic-pwd-scope');
    const nameEl = document.getElementById('roster-pic-pwd-pic-name');
    const errBox = document.getElementById('roster-pic-pwd-error');
    const errTxt = document.getElementById('roster-pic-pwd-error-text');
    const inp = document.getElementById('roster-pic-pwd-input');
    const eye = document.getElementById('roster-pic-pwd-eye');

    if (scopeEl) scopeEl.textContent = `Roster ${subLabel}`;
    if (nameEl) nameEl.textContent = `PIC : ${pic.nama} (NRP ${pic.nrp})`;
    if (errBox) errBox.classList.add('hidden');
    if (errTxt) errTxt.textContent = '';
    if (inp) {
        inp.value = '';
        inp.type = 'text';
        inp.classList.add('pantau-masked-input');
    }
    if (eye) eye.className = 'fa-regular fa-eye text-xs';

    const modal = document.getElementById('modal-roster-pic-password');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setTimeout(() => inp?.focus(), 40);
    }
}

function closeRosterPicPasswordModal() {
    pendingRosterPicUnlock = null;
    const inp = document.getElementById('roster-pic-pwd-input');
    if (inp) {
        inp.value = '';
        inp.type = 'text';
        inp.classList.add('pantau-masked-input');
    }
    const modal = document.getElementById('modal-roster-pic-password');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function toggleRosterPicPwdVisibility() {
    const inp = document.getElementById('roster-pic-pwd-input');
    const eye = document.getElementById('roster-pic-pwd-eye');
    if (!inp) return;
    inp.type = 'text';
    const isHidden = inp.classList.contains('pantau-masked-input');
    inp.classList.toggle('pantau-masked-input', !isHidden);
    if (eye) eye.className = isHidden ? 'fa-regular fa-eye-slash text-xs text-teal-600' : 'fa-regular fa-eye text-xs';
}

async function resolveExpectedPasswordForNrp(targetNrp) {
    const cleanNrp = String(targetNrp || '').trim();
    if (!cleanNrp) return '';
    const nrpLower = cleanNrp.toLowerCase();

    // 1. Cek data terbaru dari Supabase bila dikonfigurasi (agar reset password terbaru selalu terbaca)
    if (typeof isSupabaseConfigured === 'function' && isSupabaseConfigured() && typeof supabaseSelect === 'function') {
        try {
            const remote = await supabaseSelect('manpower', `select=nrp,password&nrp=eq.${encodeURIComponent(cleanNrp)}&limit=1`);
            if (Array.isArray(remote) && remote.length > 0) {
                const remotePwd = String(remote[0].password || '').trim();
                if (remotePwd) return remotePwd;
            }
        } catch (_) { /* fallback ke lokal */ }
    }

    // 2. Cek override lokal dari fitur Lupa Password
    if (typeof readPasswordOverrides === 'function') {
        const overrides = readPasswordOverrides();
        if (overrides && overrides[nrpLower]) return String(overrides[nrpLower]).trim();
    }

    // 3. Cek dari pool manpower lokal
    const pool = (typeof getManpowerCandidatePool === 'function')
        ? getManpowerCandidatePool()
        : ((typeof manpowerState !== 'undefined' && Array.isArray(manpowerState)) ? manpowerState : []);
    const matched = pool.find(m => String(m.nrp || '').trim().toLowerCase() === nrpLower);
    return String(matched?.password || '').trim() || cleanNrp;
}

async function handleRosterPicPasswordSubmit(event) {
    event.preventDefault();
    if (!pendingRosterPicUnlock) {
        closeRosterPicPasswordModal();
        return;
    }

    const { scopeKey, pic, onAuthorized } = pendingRosterPicUnlock;
    const inputPwd = String(document.getElementById('roster-pic-pwd-input')?.value || '').trim();
    const errBox = document.getElementById('roster-pic-pwd-error');
    const errTxt = document.getElementById('roster-pic-pwd-error-text');
    const btn = document.getElementById('btn-roster-pic-pwd-submit');
    const lbl = document.getElementById('btn-roster-pic-pwd-label');

    const showErr = (msg) => {
        if (errTxt) errTxt.textContent = msg;
        if (errBox) errBox.classList.remove('hidden');
    };

    if (!inputPwd) {
        showErr('Harap masukkan password akun PIC terlebih dahulu.');
        return;
    }

    if (btn) btn.disabled = true;
    if (lbl) lbl.textContent = 'Memeriksa...';

    try {
        const expectedPwd = await resolveExpectedPasswordForNrp(pic.nrp);
        if (!expectedPwd || inputPwd !== expectedPwd) {
            showErr(`Password PIC (${pic.nama}) tidak sesuai. Silakan konfirmasi izin ke PIC terkait.`);
            const inp = document.getElementById('roster-pic-pwd-input');
            if (inp) { inp.select(); inp.focus(); }
            return;
        }

        rosterPicUnlockedGrants.set(scopeKey, {
            picNrp: pic.nrp,
            picNama: pic.nama,
            unlockedAt: Date.now()
        });

        const cb = onAuthorized;
        closeRosterPicPasswordModal();
        renderRosterTable();

        const subLabel = ROSTER_SUBMENU_CONFIG[scopeKey]?.label || scopeKey;
        showToast(`Izin edit disetujui oleh PIC ${pic.nama}. Roster ${subLabel} kini dapat diedit.`, 'success');
        if (typeof cb === 'function') {
            setTimeout(() => cb(), 30);
        }
    } finally {
        if (btn) btn.disabled = false;
        if (lbl) lbl.textContent = 'Buka Edit';
    }
}

function openRosterPicManageModal() {
    const actor = getCurrentRosterActor();
    if (!actor.isAdmin) {
        showToast('Hanya Admin yang dapat mengatur PIC masing-masing Roster.', 'error');
        return;
    }
    ensureRosterPicConfigLoaded();
    const listEl = document.getElementById('roster-pic-manage-list');
    if (!listEl) return;

    const gls = getRosterPicGlCandidates();
    const keys = getRosterPicSubMenuKeys();

    listEl.innerHTML = keys.map(key => {
        const cfg = ROSTER_SUBMENU_CONFIG[key];
        const currentPic = getRosterPicForScope(key);
        const currentNrp = currentPic?.nrp || '';
        const isCurrentTab = key === activeRosterSubMenu;
        const optsHtml = ['<option value="">Belum Ditentukan</option>'].concat(
            gls.map(gl => {
                const sel = String(gl.nrp).trim().toLowerCase() === currentNrp.toLowerCase() ? 'selected' : '';
                return `<option value="${escapeHtml(gl.nrp)}" ${sel}>${escapeHtml(gl.nama)} (${escapeHtml(gl.nrp)})</option>`;
            })
        ).join('');

        return `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border ${isCurrentTab ? 'bg-teal-50/70 border-teal-300' : 'bg-gray-50/70 border-gray-200/80'}">
                <div class="min-w-0">
                    <p class="text-xs font-bold ${isCurrentTab ? 'text-teal-800' : 'text-gray-800'} flex items-center gap-1.5">
                        <span>${escapeHtml(cfg.label)}</span>
                        ${isCurrentTab ? '<span class="px-1.5 py-0.2 rounded-full bg-teal-600 text-white text-[8px] font-bold">Aktif</span>' : ''}
                    </p>
                </div>
                <select data-pic-submenu="${escapeHtml(key)}"
                    class="sm:w-56 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                    ${optsHtml}
                </select>
            </div>
        `;
    }).join('');

    const modal = document.getElementById('modal-roster-pic-manage');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeRosterPicManageModal() {
    const modal = document.getElementById('modal-roster-pic-manage');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function handleSaveRosterPicManage(event) {
    event.preventDefault();
    const actor = getCurrentRosterActor();
    if (!actor.isAdmin) {
        showToast('Hanya Admin yang dapat menyimpan pengaturan PIC Roster.', 'error');
        return;
    }

    const gls = getRosterPicGlCandidates();
    const selects = document.querySelectorAll('#roster-pic-manage-list select[data-pic-submenu]');
    selects.forEach(sel => {
        const key = sel.getAttribute('data-pic-submenu');
        if (!key) return;
        const selectedNrp = String(sel.value || '').trim();
        const prevNrp = String(rosterPicConfigState[key]?.nrp || '').trim();
        if (!selectedNrp) {
            delete rosterPicConfigState[key];
            rosterPicUnlockedGrants.delete(key);
        } else {
            const gl = gls.find(g => String(g.nrp || '').trim().toLowerCase() === selectedNrp.toLowerCase());
            rosterPicConfigState[key] = {
                nrp: gl ? String(gl.nrp).trim() : selectedNrp,
                nama: gl ? String(gl.nama).trim() : selectedNrp
            };
            if (prevNrp.toLowerCase() !== selectedNrp.toLowerCase()) {
                rosterPicUnlockedGrants.delete(key);
            }
        }
    });

    rosterPicConfigLoaded = true;
    saveRosterPicConfigToLocal();
    if (typeof pushRosterPicToSupabase === 'function') {
        pushRosterPicToSupabase();
    }

    closeRosterPicManageModal();
    renderRosterTable();
    showToast('Pengaturan PIC masing-masing Roster berhasil disimpan.', 'success');
}

function buildRosterChangeLogBadgeHtml() {
    return `
        <button type="button" id="btn-roster-change-log" onclick="openRosterChangeLogModal()"
            title="Lihat riwayat perubahan terakhir pada Roster beserta nama pengubahnya"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-indigo-700 text-[9.5px] font-semibold transition-colors cursor-pointer">
            <i class="fa-solid fa-clock-rotate-left text-[9px]"></i>
            <span>Log</span>
        </button>
    `;
}

function renderRosterPicBar() {
    const wrap = document.getElementById('roster-legend-wrap');
    if (!wrap) return;
    ensureRosterPicConfigLoaded();

    const actor = getCurrentRosterActor();
    const isViewOnlyUser = actor.type === 'karyawan';
    const isAllTab = activeRosterSubMenu === 'all';
    const logBtnHtml = buildRosterChangeLogBadgeHtml();

    if (isViewOnlyUser) {
        const pic = getRosterPicForScope(activeRosterSubMenu);
        const picBadgeHtml = pic ? `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-800 shadow-2xs">
                <i class="fa-solid fa-user-tie text-teal-600 text-[10px]"></i>
                <span class="text-gray-500 font-semibold">PIC :</span>
                <span class="font-bold text-gray-900">${escapeHtml(pic.nama)}</span>
            </span>
        ` : '';
        wrap.innerHTML = `
            ${picBadgeHtml}
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[9px] font-bold">
                <i class="fa-regular fa-eye text-[9px]"></i>
                <span>Mode Lihat Saja (View Only)</span>
            </span>
            ${logBtnHtml}
        `;
        return;
    }

    if (isAllTab) {
        const ownedTabs = !actor.isAdmin && actor.nrp
            ? getRosterPicSubMenuKeys().filter(k => {
                const p = getRosterPicForScope(k);
                return p && p.nrp.toLowerCase() === actor.nrp.toLowerCase();
            }).map(k => ROSTER_SUBMENU_CONFIG[k]?.label || k)
            : [];

        const picLabelHtml = `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-800 shadow-2xs">
                <i class="fa-solid fa-user-tie text-teal-600 text-[10px]"></i>
                <span class="text-gray-500 font-semibold">PIC :</span>
                <span class="font-bold text-gray-900">Sesuai Masing-Masing Roster</span>
            </span>
        `;

        let statusHtml = '';
        if (actor.isAdmin) {
            statusHtml = `
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-[9px] font-bold">
                    <i class="fa-solid fa-shield-halved text-[8.5px]"></i>
                    <span>Full Akses Admin</span>
                </span>
                <button type="button" onclick="openRosterPicManageModal()"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-teal-50 border border-gray-200 hover:border-teal-300 text-teal-700 text-[9.5px] font-semibold transition-colors cursor-pointer">
                    <i class="fa-solid fa-sliders text-[9px]"></i>
                    <span>Atur PIC</span>
                </button>
            `;
        } else if (ownedTabs.length > 0) {
            statusHtml = `
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold" title="Anda dapat langsung mengedit baris pada: ${escapeHtml(ownedTabs.join(', '))}">
                    <i class="fa-solid fa-lock-open text-[8.5px]"></i>
                    <span>PIC: ${escapeHtml(ownedTabs.slice(0, 2).join(', '))}${ownedTabs.length > 2 ? ` +${ownedTabs.length - 2}` : ''}</span>
                </span>
            `;
        } else {
            statusHtml = `
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-bold">
                    <i class="fa-solid fa-lock text-[8.5px]"></i>
                    <span>Edit Perlu Izin PIC</span>
                </span>
            `;
        }

        wrap.innerHTML = `${picLabelHtml}${statusHtml}${logBtnHtml}`;
        return;
    }

    const access = hasRosterEditAccess(activeRosterSubMenu);
    const pic = access.pic;
    const picDisplayName = pic ? pic.nama : 'Belum Ditentukan';

    const picBadgeHtml = `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-800 shadow-2xs">
            <i class="fa-solid fa-user-tie text-teal-600 text-[10px]"></i>
            <span class="text-gray-500 font-semibold">PIC :</span>
            <span class="font-bold ${pic ? 'text-gray-900' : 'text-gray-400 italic'}">${escapeHtml(picDisplayName)}</span>
        </span>
    `;

    let rightHtml = '';
    if (actor.isAdmin) {
        rightHtml = `
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-[9px] font-bold">
                <i class="fa-solid fa-shield-halved text-[8.5px]"></i>
                <span>Full Akses Admin</span>
            </span>
            <button type="button" onclick="openRosterPicManageModal()"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-teal-50 border border-gray-200 hover:border-teal-300 text-teal-700 text-[9.5px] font-semibold transition-colors cursor-pointer">
                <i class="fa-solid fa-pen-to-square text-[9px]"></i>
                <span>Atur PIC</span>
            </button>
        `;
    } else if (access.reason === 'pic_owner') {
        rightHtml = `
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold">
                <i class="fa-solid fa-lock-open text-[8.5px]"></i>
                <span>Akses Edit PIC Aktif</span>
            </span>
        `;
    } else if (access.reason === 'pic_password') {
        rightHtml = `
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[9px] font-bold">
                <i class="fa-solid fa-key text-[8.5px]"></i>
                <span>Izin PIC Aktif</span>
            </span>
            <button type="button" onclick="lockRosterPicAccess('${escapeJsString(activeRosterSubMenu)}')"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white hover:bg-red-50 border border-gray-200 hover:border-red-200 text-gray-600 hover:text-red-600 text-[9px] font-semibold transition-colors cursor-pointer">
                <i class="fa-solid fa-lock text-[8.5px]"></i>
                <span>Kunci</span>
            </button>
        `;
    } else if (pic) {
        rightHtml = `
            <button type="button" onclick="openRosterPicPasswordModal('${escapeJsString(activeRosterSubMenu)}')"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-teal-50 border border-gray-200 hover:border-teal-300 text-teal-700 text-[9.5px] font-semibold transition-colors cursor-pointer">
                <i class="fa-solid fa-pen text-[8.5px]"></i>
                <span>Edit</span>
            </button>
        `;
    } else {
        rightHtml = `
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-gray-500 text-[9px] font-semibold">
                <i class="fa-solid fa-lock text-[8.5px]"></i>
                <span>Terkunci · Hubungi Admin</span>
            </span>
        `;
    }

    wrap.innerHTML = `${picBadgeHtml}${rightHtml}${logBtnHtml}`;
}

function syncRosterCategoryBarForUser() {
    const teamInfo = (typeof getManpowerTeamInfo === 'function') ? getManpowerTeamInfo() : null;
    const isScoped = Boolean(teamInfo?.isManpower && Array.isArray(teamInfo.allowedRosterSubTabs));
    if (isScoped && !teamInfo.allowedRosterSubTabs.includes(activeRosterSubMenu)) {
        activeRosterSubMenu = teamInfo.defaultRosterSubTab;
    }

    document.querySelectorAll('.roster-subtab-btn[data-roster-subtab]').forEach(btn => {
        const key = btn.getAttribute('data-roster-subtab');
        const visible = !isScoped || teamInfo.allowedRosterSubTabs.includes(key);
        btn.classList.toggle('hidden', !visible);
        const isAct = key === activeRosterSubMenu;
        btn.className = `${visible ? '' : 'hidden '}roster-subtab-btn shrink-0 px-3 py-1.5 rounded-lg text-xs ${isAct ? 'font-semibold bg-white text-teal-600 shadow-sm' : 'font-medium text-gray-600 hover:text-gray-800'} transition-all`;
    });
}

function closeRosterAllKebabMenu() {
    const menu = document.getElementById('roster-all-kebab-menu');
    const btn = document.getElementById('btn-roster-all-kebab');
    if (menu) menu.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleRosterAllKebabMenu(event) {
    if (event) event.stopPropagation();
    const menu = document.getElementById('roster-all-kebab-menu');
    const btn = document.getElementById('btn-roster-all-kebab');
    if (!menu) return;
    const willOpen = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !willOpen);
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}

if (typeof window !== 'undefined' && !window._rosterAllKebabListenersBound) {
    window._rosterAllKebabListenersBound = true;
    document.addEventListener('click', (event) => {
        const wrap = document.getElementById('roster-all-kebab-wrap');
        if (!wrap || wrap.contains(event.target)) return;
        closeRosterAllKebabMenu();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeRosterAllKebabMenu();
    });
}
window.toggleRosterAllKebabMenu = toggleRosterAllKebabMenu;
window.closeRosterAllKebabMenu = closeRosterAllKebabMenu;

function syncRosterEditToolbarState() {
    const actor = getCurrentRosterActor();
    const isViewOnlyUser = actor.type === 'karyawan';
    const scopeAccess = hasRosterEditAccess(activeRosterSubMenu);
    const canEditActiveScope = !isViewOnlyUser && scopeAccess.allowed;
    const addIcon = document.getElementById('btn-roster-add-person-icon');
    const upIcon = document.getElementById('btn-roster-upload-icon');
    const genSpareIcon = document.getElementById('btn-roster-generate-spare-icon');
    const addBtn = document.getElementById('btn-roster-add-person');
    const upBtn = document.getElementById('btn-roster-upload');
    const genSpareBtn = document.getElementById('btn-roster-generate-spare');
    const blockBtn = document.getElementById('btn-roster-block-mode');
    const undoBtn = document.getElementById('btn-roster-undo');
    const selStatus = document.getElementById('roster-selection-status');
    const infoToggleBtn = document.getElementById('btn-toggle-roster-info');
    const infoDivider = document.getElementById('roster-all-kebab-info-divider');
    const kebabBadge = document.getElementById('roster-all-kebab-badge');
    const infoDrawerWrap = document.getElementById('roster-info-drawer-wrap');
    const activeScopeUsesUnit = activeRosterSubMenu === 'all' || Boolean(ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.usesUnit);

    const setKebabItemVisible = (el, visible) => {
        if (!el) return;
        el.classList.toggle('hidden', !visible);
        el.classList.toggle('flex', visible);
    };
    setKebabItemVisible(addBtn, !isViewOnlyUser);
    setKebabItemVisible(upBtn, !isViewOnlyUser);
    setKebabItemVisible(genSpareBtn, !isViewOnlyUser && activeScopeUsesUnit);
    setKebabItemVisible(infoToggleBtn, !isViewOnlyUser);
    if (infoDivider) infoDivider.classList.toggle('hidden', isViewOnlyUser);
    if (kebabBadge && isViewOnlyUser) {
        kebabBadge.classList.add('hidden');
        kebabBadge.classList.remove('inline-flex');
    }
    if (infoDrawerWrap) infoDrawerWrap.classList.toggle('hidden', isViewOnlyUser);

    if (isViewOnlyUser) {
        if (blockBtn) blockBtn.classList.add('hidden');
        if (undoBtn) undoBtn.classList.add('hidden');
        if (selStatus) selStatus.classList.add('hidden');
        if (typeof rosterTouchBlockMode !== 'undefined' && rosterTouchBlockMode) {
            rosterTouchBlockMode = false;
            document.getElementById('table-roster')?.classList.remove('roster-touch-block-mode');
        }
        return;
    }

    if (addIcon) addIcon.className = canEditActiveScope ? 'fa-solid fa-user-plus text-teal-600 w-4 text-center text-[11px]' : 'fa-solid fa-lock text-gray-400 w-4 text-center text-[10px]';
    if (upIcon) upIcon.className = canEditActiveScope ? 'fa-solid fa-file-excel text-emerald-600 w-4 text-center text-[11px]' : 'fa-solid fa-lock text-gray-400 w-4 text-center text-[10px]';
    if (genSpareIcon) genSpareIcon.className = canEditActiveScope ? 'fa-solid fa-wand-magic-sparkles text-indigo-600 w-4 text-center text-[11px]' : 'fa-solid fa-lock text-gray-400 w-4 text-center text-[10px]';
    if (addBtn) addBtn.title = canEditActiveScope ? 'Tambah personil ke roster' : 'Perlu akses PIC / Password PIC untuk menambah personil';
    if (upBtn) upBtn.title = canEditActiveScope ? 'Upload file Excel roster' : 'Perlu akses PIC / Password PIC untuk upload roster';
    if (genSpareBtn) genSpareBtn.title = canEditActiveScope ? 'Generate otomatis settingan SPARE/STB untuk mengisi unit kosong' : 'Perlu akses PIC / Password PIC untuk generate spare';
    if (blockBtn) {
        blockBtn.classList.add('hidden');
    }
}

function matchesRosterSubMenu(jabatan, subMenuKey) {
    const normKey = normalizeRosterSubMenuKey(subMenuKey);
    const cfg = ROSTER_SUBMENU_CONFIG[normKey] || ROSTER_SUBMENU_CONFIG.all;
    if (normKey === 'all') return true;
    return cfg.match(String(jabatan || '').trim().toLowerCase());
}

const OILMAN_REQUIRED_AREA_UNITS = [
    { no_unit: 'W1', model_tipe: 'Oil Storage / Workshop Wheel 1', minMp: 2, isArea: true },
    { no_unit: 'W2', model_tipe: 'Oil Storage / Workshop Wheel 2', minMp: 2, isArea: true },
    { no_unit: 'HL', model_tipe: 'Workshop Hauling', minMp: 2, isArea: true },
    { no_unit: 'PU', model_tipe: 'Pitstop KGU Utara', minMp: 2, isArea: true },
    { no_unit: 'HU', model_tipe: 'Pitstop Hauling KGU Utara', minMp: 1, isArea: true },
    { no_unit: 'PT', model_tipe: 'Pitstop KGU Tengah', minMp: 2, isArea: true },
    { no_unit: 'PR', model_tipe: 'Pitstop Track KGU Tengah', minMp: 1, isArea: true },
    { no_unit: 'PS', model_tipe: 'Pitstop KGU Selatan', minMp: 1, isArea: true },
    { no_unit: 'SP', model_tipe: 'WS Support Temp', minMp: 1, isArea: true },
    { no_unit: 'TA', model_tipe: 'WS Track Assembly', minMp: 2, isArea: true }
];

function getScopedUnitsForRosterSubMenu(subMenuKey, scopedRoster) {
    const normKey = normalizeRosterSubMenuKey(subMenuKey);
    const cfg = ROSTER_SUBMENU_CONFIG[normKey] || ROSTER_SUBMENU_CONFIG.all;
    if (normKey === 'all') return komisioningState;
    if (!cfg.usesUnit) return [];

    const assignedKeys = new Set(
        (scopedRoster || [])
            .map(r => normalizeUnitKey(r.unit))
            .filter(k => k && k !== '-')
    );

    const matched = komisioningState.filter(u => {
        const uKey = normalizeUnitKey(u.no_unit);
        return assignedKeys.has(uKey) || (typeof cfg.unitMatch === 'function' && cfg.unitMatch(u));
    });

    if (normKey === 'oilman' || normKey === 'washingman') {
        const existingKeys = new Set(matched.map(u => canonicalizeRosterUnitKey(u.no_unit, normKey)));
        const withAreas = [...matched];
        if (normKey === 'oilman') {
            OILMAN_REQUIRED_AREA_UNITS.forEach(area => {
                const aKey = canonicalizeRosterUnitKey(area.no_unit, 'oilman');
                if (!existingKeys.has(aKey)) {
                    existingKeys.add(aKey);
                    withAreas.push(area);
                }
            });
        }
        if (typeof getRosterDailyDynamicAreasForRole === 'function') {
            getRosterDailyDynamicAreasForRole(normKey).forEach(area => {
                const aKey = canonicalizeRosterUnitKey(area.no_unit, normKey);
                if (aKey && !existingKeys.has(aKey)) {
                    existingKeys.add(aKey);
                    withAreas.push(area);
                }
            });
        }
        return withAreas;
    }

    return matched;
}

function getRosterActiveMonthYear() {
    const monthIdx = parseInt(document.getElementById('roster-filter-month')?.value ?? '10', 10);
    const year = parseInt(document.getElementById('roster-filter-year')?.value || '2026', 10);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    return { monthIdx, year, ymKey: `${year}-${monthIdx}`, daysInMonth };
}

function countRosterOffDays(scheduleMap, daysInMonth) {
    if (!scheduleMap) return 0;
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
        const raw = String(scheduleMap[d] || '').trim().toUpperCase();
        if (!raw) continue;
        const rule = resolveRosterCodeRule(raw);
        if (rule?.artiSistem === 'LIBUR' || /^O+FF/.test(raw)) count++;
    }
    return count;
}

/**
 * Palet warna pekat Roster (dipakai seragam di Web & Download Excel .xlsx):
 * - DWS / Shift 1 (Awalan D): Putih (#FFFFFF) teks hitam pekat
 * - NWS / Shift 2 (Awalan N): Hijau pekat (#006740) teks putih
 * - OFF / OOFF (Libur)      : Merah pekat (#FF0000) teks putih
 * - CCUTI / CUTI            : Biru pekat (#00B0F0) teks hitam pekat
 * - INDK (Induksi)          : Kuning-Amber pekat (#FFC000) teks hitam pekat
 * - MCU                     : Ungu pekat (#7030A0) teks putih
 * - TR (Training)           : Kuning pekat (#FFFF00) teks hitam pekat
 * - SAKIT / IZIN            : Oranye pekat (#ED7D31) teks putih
 */
const ROSTER_SHIFT2_HEX = '006740';

function getRosterCodePalette(rawCode, rowOrScope = null) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code || code === '-') {
        return {
            cellCls: 'bg-white text-gray-300',
            fillHex: 'FFFFFF',
            fontHex: '9CA3AF',
            bold: false,
            tooltip: 'Klik untuk isi kode roster'
        };
    }
    const check = typeof validateMasterRosterCode === 'function' ? validateMasterRosterCode(code, rowOrScope) : { valid: true };
    if (!check.valid) {
        const unitInfo = check.unitTargets?.length ? ` (unit ${check.unitTargets.join('/')})` : '';
        const tooltip = check.reason === 'wrong_roster'
            ? `${code} · Tidak sesuai untuk roster ${check.scopeLabel || 'ini'}${unitInfo}`
            : `${code} · Belum terdaftar di Master Data Kode Roster`;
        return {
            cellCls: 'roster-cell-unregistered bg-red-100 text-red-700 font-extrabold',
            fillHex: 'FEE2E2',
            fontHex: 'B91C1C',
            bold: true,
            invalid: true,
            invalidReason: check.reason,
            tooltip
        };
    }
    const rule = check.rule || resolveRosterCodeRule(code);
    const arti = rule?.artiSistem || '';
    const tooltip = rule ? `${code} · ${rule.keterangan}` : code;

    if (arti === 'LIBUR' || /^O+FF/.test(code)) {
        return { cellCls: 'bg-[#FF0000] text-white font-bold', fillHex: 'FF0000', fontHex: 'FFFFFF', bold: true, tooltip };
    }
    if (arti === 'CUTI' || code.startsWith('CCUTI') || code.startsWith('CUTI')) {
        return { cellCls: 'bg-[#00B0F0] text-gray-950 font-bold', fillHex: '00B0F0', fontHex: '000000', bold: true, tooltip };
    }
    if (arti === 'INDUKSI' || code.startsWith('INDK') || code.startsWith('INDUKSI')) {
        return { cellCls: 'bg-[#FFC000] text-gray-950 font-bold', fillHex: 'FFC000', fontHex: '000000', bold: true, tooltip };
    }
    if (arti === 'MCU' || code.startsWith('MCU') || /^[DN]MC(?:U)?(?:\d*)?$/.test(code)) {
        return { cellCls: 'bg-[#7030A0] text-white font-bold', fillHex: '7030A0', fontHex: 'FFFFFF', bold: true, tooltip };
    }
    if (arti === 'TRAINING' || code.startsWith('TR')) {
        return { cellCls: 'bg-[#FFFF00] text-gray-950 font-bold', fillHex: 'FFFF00', fontHex: '000000', bold: true, tooltip };
    }
    if (arti === 'SHIFT_2' || code.startsWith('N') || code === 'S2') {
        return { cellCls: 'bg-[#006740] text-white font-bold', fillHex: ROSTER_SHIFT2_HEX, fontHex: 'FFFFFF', bold: true, tooltip };
    }
    if (arti === 'SHIFT_1' || code.startsWith('D') || code === 'S1') {
        return { cellCls: 'bg-white text-gray-900 font-bold', fillHex: 'FFFFFF', fontHex: '000000', bold: true, tooltip };
    }
    if (arti === 'SAKIT' || arti === 'IZIN') {
        return { cellCls: 'bg-[#ED7D31] text-white font-bold', fillHex: 'ED7D31', fontHex: 'FFFFFF', bold: true, tooltip };
    }
    return { cellCls: 'bg-gray-200 text-gray-900 font-semibold', fillHex: 'E5E7EB', fontHex: '111827', bold: true, tooltip };
}

function getRosterCodeCellStyle(rawCode, rowOrScope = null) {
    const p = getRosterCodePalette(rawCode, rowOrScope);
    return { cellCls: p.cellCls, tooltip: p.tooltip };
}

function getRosterCodeShiftNumber(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code || code === '-') return 0;
    const rule = resolveRosterCodeRule(code);
    const arti = rule?.artiSistem || '';
    if (
        arti === 'LIBUR' || /^O+FF/.test(code) ||
        arti === 'CUTI' || code.startsWith('CCUTI') || code.startsWith('CUTI') ||
        arti === 'INDUKSI' || code.startsWith('INDK') || code.startsWith('INDUKSI') ||
        arti === 'MCU' || code.startsWith('MCU') || /^[DN]MC(?:U)?(?:\d*)?$/.test(code) ||
        arti === 'TRAINING' || code.startsWith('TR') ||
        arti === 'SAKIT' || arti === 'IZIN'
    ) {
        return 0;
    }
    if (arti === 'SHIFT_2' || code.startsWith('N') || code === 'S2') return 2;
    if (arti === 'SHIFT_1' || code.startsWith('D') || code === 'S1') return 1;
    return 0;
}

function getActiveScopeRosterRows() {
    const { ymKey } = getRosterActiveMonthYear();
    const teamInfo = (typeof getManpowerTeamInfo === 'function') ? getManpowerTeamInfo() : null;
    const effectiveSubMenu = (teamInfo?.isManpower && Array.isArray(teamInfo.allowedRosterSubTabs) && !teamInfo.allowedRosterSubTabs.includes(activeRosterSubMenu))
        ? teamInfo.defaultRosterSubTab
        : activeRosterSubMenu;
    return rosterState.filter(r => {
        if (typeof isRosterRowInMonth === 'function' && !isRosterRowInMonth(r, ymKey)) return false;
        if (!matchesRosterSubMenu(r.jabatan, effectiveSubMenu)) return false;
        return true;
    });
}

function getFilteredRosterRows() {
    const query = (document.getElementById('roster-search')?.value || '').trim().toLowerCase();
    const scopedRows = getActiveScopeRosterRows();
    if (!query) return scopedRows;
    return scopedRows.filter(r => {
        const linkedMp = typeof findManpowerForRosterRow === 'function' ? findManpowerForRosterRow(r) : null;
        const domisiliTxt = linkedMp?.domisili || r.domisili || '';
        const mpJabatanTxt = linkedMp?.jabatan || '';
        return `${r.nrp} ${r.nama} ${r.jabatan} ${mpJabatanTxt} ${r.unit} ${r.lokasi || ''} ${domisiliTxt}`.toLowerCase().includes(query);
    });
}

function ensureRosterDayFilterSelect(daysInMonth, monthIdx, year) {
    const yearSel = document.getElementById('roster-filter-year');
    if (!yearSel || !yearSel.parentNode) return null;
    let daySel = document.getElementById('roster-filter-day');
    if (!daySel) {
        daySel = document.createElement('select');
        daySel.id = 'roster-filter-day';
        daySel.title = 'Filter kolom tanggal tertentu di Roster ALL';
        daySel.className = 'rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[10px] font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500';
        daySel.addEventListener('change', () => renderRosterTable());
        yearSel.insertAdjacentElement('afterend', daySel);
    }
    const sig = `${year}-${monthIdx}-${daysInMonth}`;
    if (daySel.dataset.optionsSig !== sig) {
        const prevVal = daySel.value || 'all';
        const dayNames = (typeof DAYS_SHORT_ID !== 'undefined' && Array.isArray(DAYS_SHORT_ID))
            ? DAYS_SHORT_ID
            : ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        let html = '<option value="all">Semua Tgl</option>';
        for (let d = 1; d <= daysInMonth; d++) {
            const dow = new Date(year, monthIdx, d).getDay();
            html += `<option value="${d}">Tgl ${d} (${dayNames[dow] || ''})</option>`;
        }
        daySel.innerHTML = html;
        daySel.dataset.optionsSig = sig;
        const prevNum = parseInt(prevVal, 10);
        if (prevVal !== 'all' && Number.isInteger(prevNum) && prevNum >= 1 && prevNum <= daysInMonth) {
            daySel.value = String(prevNum);
        } else {
            daySel.value = 'all';
        }
    }
    return daySel;
}

function getRosterVisibleDays(daysInMonth) {
    const daySel = document.getElementById('roster-filter-day');
    const raw = daySel ? String(daySel.value || 'all') : 'all';
    if (raw !== 'all') {
        const num = parseInt(raw, 10);
        if (Number.isInteger(num) && num >= 1 && num <= daysInMonth) {
            return [num];
        }
    }
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
}

let _lastRosterFooterCompareData = null;

// Kebutuhan standar Oilman per 1 shift pada masing-masing LS (Lube Station / Oil Storage) untuk Compare Footer
const ROSTER_COMPARE_OILMAN_LS_QUOTA = {
    'W1': 2,
    'W2': 2,
    'TA': 2,
    'PU': 2,
    'PT': 2,
    'PS': 2,
    'HL': 2,
    'PR': 1,
    'HU': 1,
    'SP': 1
};

function isKnownStaticBayQuota(uKey, role) {
    if (role === 'oilman') {
        if (typeof DEFAULT_OIL_STORAGE_BAYS !== 'undefined' && Array.isArray(DEFAULT_OIL_STORAGE_BAYS)) {
            if (DEFAULT_OIL_STORAGE_BAYS.some(b => canonicalizeRosterUnitKey(b.code, 'oilman') === uKey)) return true;
        }
        return Object.prototype.hasOwnProperty.call(ROSTER_UNIT_QUOTA_FALLBACK.oilman, uKey);
    }
    if (role === 'washingman') {
        if (typeof DEFAULT_WASHPAD_BAYS !== 'undefined' && Array.isArray(DEFAULT_WASHPAD_BAYS)) {
            if (DEFAULT_WASHPAD_BAYS.some(b => canonicalizeRosterUnitKey(b.code, 'washingman') === uKey)) return true;
        }
        return Object.prototype.hasOwnProperty.call(ROSTER_UNIT_QUOTA_FALLBACK.washingman, uKey);
    }
    return false;
}

function computeSingleRosterScopeRequirement(scopeKey, scopeRows, allMonthRows = []) {
    const normKey = normalizeRosterSubMenuKey(scopeKey);
    const cfg = ROSTER_SUBMENU_CONFIG[normKey];
    if (!cfg || !cfg.usesUnit) {
        return {
            scopeKey: normKey,
            label: cfg?.label || normKey,
            hasUnits: false,
            unitCount: 0,
            ltCount: 0,
            wtCount: 0,
            lsCount: 0,
            wpCount: 0,
            needS1: 0,
            needS2: 0,
            needDaily: 0,
            items: []
        };
    }

    const quotaRole = normKey === 'oilman'
        ? 'oilman'
        : (normKey === 'washingman'
            ? 'washingman'
            : (normKey === 'rigger-lowboy' ? 'rigger' : 'operator'));

    const haulingWtKeys = (normKey === 'washingman' && typeof getHaulingWtUnitKeysForRosterAlert === 'function')
        ? getHaulingWtUnitKeysForRosterAlert(allMonthRows)
        : new Set();

    const itemMap = new Map();
    (Array.isArray(scopeRows) ? scopeRows : []).forEach(r => {
        const rawUnit = String(r?.unit || '').trim();
        if (!rawUnit || rawUnit === '-' || (typeof isRosterSpareUnit === 'function' && isRosterSpareUnit(rawUnit))) return;
        const uKey = canonicalizeRosterUnitKey(rawUnit, quotaRole);
        if (!uKey) return;

        if (!itemMap.has(uKey)) {
            let kind = 'unit';
            let subType = 'UNIT';
            if (normKey === 'oilman') {
                if (/^LT\d+/i.test(uKey)) {
                    kind = 'unit';
                    subType = 'LT';
                } else {
                    kind = 'ls';
                    subType = 'LS';
                }
            } else if (normKey === 'washingman') {
                if (/^WT\d+/i.test(uKey)) {
                    kind = 'unit';
                    subType = 'WT';
                } else {
                    kind = 'wp';
                    subType = 'WP';
                }
            } else if (normKey === 'operator-lt-wt') {
                if (/^LT\d+/i.test(uKey)) subType = 'LT';
                else if (/^WT\d+/i.test(uKey)) subType = 'WT';
            }

            const cleanLok = String(r?.lokasi || '').trim();
            itemMap.set(uKey, {
                uKey,
                code: rawUnit.toUpperCase(),
                lokasi: (cleanLok && cleanLok !== '-') ? cleanLok : '',
                kind,
                subType,
                assignedRows: 0,
                qS1: 0,
                qS2: 0,
                qDaily: 0,
                scopeKey: normKey,
                scopeLabel: cfg.label
            });
        }
        const entry = itemMap.get(uKey);
        entry.assignedRows++;
        if (!entry.lokasi) {
            const cleanLok = String(r?.lokasi || '').trim();
            if (cleanLok && cleanLok !== '-') entry.lokasi = cleanLok;
        }
    });

    // Fallback bila kolom UNIT di baris roster kategori ini belum diisi sama sekali
    if (itemMap.size === 0 && typeof getScopedUnitsForRosterSubMenu === 'function') {
        const fallbackUnits = getScopedUnitsForRosterSubMenu(normKey, scopeRows);
        (fallbackUnits || []).forEach(u => {
            const rawUnit = String(u?.no_unit || '').trim();
            if (!rawUnit || rawUnit === '-') return;
            const uKey = canonicalizeRosterUnitKey(rawUnit, quotaRole);
            if (!uKey || itemMap.has(uKey)) return;
            const isArea = Boolean(u?.isArea);
            let kind = 'unit';
            let subType = 'UNIT';
            if (normKey === 'oilman') {
                kind = (isArea || !/^LT\d+/i.test(uKey)) ? 'ls' : 'unit';
                subType = kind === 'ls' ? 'LS' : 'LT';
            } else if (normKey === 'washingman') {
                kind = (isArea || !/^WT\d+/i.test(uKey)) ? 'wp' : 'unit';
                subType = kind === 'wp' ? 'WP' : 'WT';
            } else if (normKey === 'operator-lt-wt') {
                if (/^LT\d+/i.test(uKey)) subType = 'LT';
                else if (/^WT\d+/i.test(uKey)) subType = 'WT';
            }
            itemMap.set(uKey, {
                uKey,
                code: rawUnit.toUpperCase(),
                lokasi: String(u?.model_tipe || '').trim(),
                kind,
                subType,
                assignedRows: 0,
                qS1: 0,
                qS2: 0,
                qDaily: 0,
                scopeKey: normKey,
                scopeLabel: cfg.label
            });
        });
    }

    let unitCount = 0;
    let ltCount = 0;
    let wtCount = 0;
    let lsCount = 0;
    let wpCount = 0;
    let needS1 = 0;
    let needS2 = 0;

    const items = Array.from(itemMap.values());
    items.forEach(it => {
        let qBase = 1;
        const dynSlot = (typeof getRosterDailyTemplateSlotCount === 'function')
            ? getRosterDailyTemplateSlotCount(it.uKey, quotaRole)
            : null;
        if (dynSlot !== null) {
            qBase = dynSlot.count === 0 ? 0 : (dynSlot.isWorkshop && dynSlot.count > 2 ? 2 : dynSlot.count);
        } else if (quotaRole === 'operator') {
            qBase = 1;
        } else if (quotaRole === 'oilman') {
            if (it.kind === 'ls') {
                if (Object.prototype.hasOwnProperty.call(ROSTER_COMPARE_OILMAN_LS_QUOTA, it.uKey)) {
                    qBase = ROSTER_COMPARE_OILMAN_LS_QUOTA[it.uKey];
                } else if (it.assignedRows > 0) {
                    qBase = Math.max(1, Math.round(it.assignedRows / 2));
                } else {
                    qBase = typeof getRosterUnitShiftQuota === 'function' ? getRosterUnitShiftQuota(it.uKey, 'oilman') : 2;
                }
            } else {
                qBase = typeof getRosterUnitShiftQuota === 'function' ? getRosterUnitShiftQuota(it.uKey, 'oilman') : 2;
            }
        } else if (quotaRole === 'washingman') {
            if (it.kind === 'wp' && !isKnownStaticBayQuota(it.uKey, 'washingman') && it.assignedRows > 0) {
                qBase = Math.max(1, Math.round(it.assignedRows / 2));
            } else {
                qBase = typeof getRosterUnitShiftQuota === 'function' ? getRosterUnitShiftQuota(it.uKey, 'washingman') : 2;
            }
        } else if (quotaRole === 'rigger') {
            qBase = typeof getRosterUnitShiftQuota === 'function' ? getRosterUnitShiftQuota(it.uKey, 'rigger') : 1;
        }

        const skipShift2 = normKey === 'operator-exca-dozer'
            || (typeof ROSTER_ALERT_SHIFT1_ONLY_UNITS !== 'undefined' && ROSTER_ALERT_SHIFT1_ONLY_UNITS.has(it.uKey))
            || (normKey === 'washingman' && haulingWtKeys.has(it.uKey))
            || (normKey === 'rigger-lowboy' && typeof isHelperLowboyUnitForRosterAlert === 'function' && isHelperLowboyUnitForRosterAlert(null, it.uKey, allMonthRows));

        it.qS1 = Math.max(0, Number(qBase) || 0);
        it.qS2 = skipShift2 ? 0 : it.qS1;
        it.qDaily = it.qS1 + it.qS2;

        if (it.kind === 'ls') lsCount++;
        else if (it.kind === 'wp') wpCount++;
        else {
            unitCount++;
            if (it.subType === 'LT') ltCount++;
            else if (it.subType === 'WT') wtCount++;
        }

        needS1 += it.qS1;
        needS2 += it.qS2;
    });

    items.sort((a, b) => {
        const order = { unit: 0, ls: 1, wp: 2 };
        if (order[a.kind] !== order[b.kind]) return order[a.kind] - order[b.kind];
        return a.code.localeCompare(b.code, 'id', { numeric: true });
    });

    return {
        scopeKey: normKey,
        label: cfg.label,
        hasUnits: items.length > 0,
        unitCount,
        ltCount,
        wtCount,
        lsCount,
        wpCount,
        needS1,
        needS2,
        needDaily: needS1 + needS2,
        items
    };
}

function buildRosterScopeSummaryLabel(req) {
    if (!req || !req.hasUnits) return '';
    const k = req.scopeKey;
    if (k === 'oilman') {
        const parts = [];
        if (req.ltCount > 0) parts.push(`${req.ltCount} LT`);
        if (req.lsCount > 0) parts.push(`${req.lsCount} LS`);
        return parts.join(' + ') || `${req.unitCount} Unit`;
    }
    if (k === 'washingman') {
        const parts = [];
        if (req.wtCount > 0) parts.push(`${req.wtCount} WT`);
        if (req.wpCount > 0) parts.push(`${req.wpCount} WP`);
        return parts.join(' + ') || `${req.unitCount} Unit`;
    }
    if (k === 'operator-lt-wt') {
        const parts = [];
        if (req.ltCount > 0) parts.push(`${req.ltCount} LT`);
        if (req.wtCount > 0) parts.push(`${req.wtCount} WT`);
        if (parts.length === 2) return `${parts.join(' + ')} (${req.unitCount} Unit)`;
        return parts[0] || `${req.unitCount} Unit`;
    }
    if (k === 'operator-forklift') return `${req.unitCount} Unit FL`;
    if (k === 'operator-telehandler') return `${req.unitCount} Unit TH`;
    if (k === 'operator-crane') return `${req.unitCount} Unit Crane`;
    if (k === 'operator-exca-dozer') return `${req.unitCount} Unit Exca/Dozer`;
    if (k === 'driver-elf') return `${req.unitCount} Unit Driver`;
    if (k === 'rigger-lowboy') return `${req.unitCount} Unit Lifting`;
    if (k === 'all') {
        const parts = [];
        if (req.unitCount > 0) parts.push(`${req.unitCount} Unit`);
        if (req.lsCount > 0) parts.push(`${req.lsCount} LS`);
        if (req.wpCount > 0) parts.push(`${req.wpCount} WP`);
        return parts.join(' + ');
    }
    return `${req.unitCount} Unit`;
}

function computeRosterActiveRequirementSummary(rows, ymKey) {
    const scopeKey = normalizeRosterSubMenuKey(activeRosterSubMenu);
    const allMonthRows = (typeof rosterState !== 'undefined' && Array.isArray(rosterState))
        ? rosterState.filter(r => (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true))
        : rows;

    if (scopeKey !== 'all') {
        const single = computeSingleRosterScopeRequirement(scopeKey, rows, allMonthRows);
        single.summaryLabel = buildRosterScopeSummaryLabel(single);
        single.breakdown = [single];
        return single;
    }

    const opScopes = [
        'operator-lt-wt',
        'oilman',
        'washingman',
        'operator-crane',
        'operator-telehandler',
        'operator-forklift',
        'operator-exca-dozer',
        'driver-elf',
        'rigger-lowboy'
    ];
    const uniqueUnits = new Set();
    const uniqueLt = new Set();
    const uniqueWt = new Set();
    const uniqueLs = new Set();
    const uniqueWp = new Set();
    const breakdown = [];
    let needS1 = 0;
    let needS2 = 0;

    opScopes.forEach(sk => {
        const subRows = rows.filter(r => matchesRosterSubMenu(r.jabatan, sk));
        if (!subRows.length) return;
        const subReq = computeSingleRosterScopeRequirement(sk, subRows, allMonthRows);
        if (!subReq.hasUnits) return;
        subReq.summaryLabel = buildRosterScopeSummaryLabel(subReq);
        breakdown.push(subReq);
        needS1 += subReq.needS1;
        needS2 += subReq.needS2;
        subReq.items.forEach(it => {
            if (it.kind === 'ls') uniqueLs.add(it.uKey);
            else if (it.kind === 'wp') uniqueWp.add(it.uKey);
            else {
                uniqueUnits.add(it.uKey);
                if (/^LT\d+/i.test(it.uKey)) uniqueLt.add(it.uKey);
                else if (/^WT\d+/i.test(it.uKey)) uniqueWt.add(it.uKey);
            }
        });
    });

    const combined = {
        scopeKey: 'all',
        label: 'Semua Jabatan Operasional',
        hasUnits: breakdown.length > 0,
        unitCount: uniqueUnits.size,
        ltCount: uniqueLt.size,
        wtCount: uniqueWt.size,
        lsCount: uniqueLs.size,
        wpCount: uniqueWp.size,
        needS1,
        needS2,
        needDaily: needS1 + needS2,
        items: breakdown.flatMap(b => b.items),
        breakdown
    };
    combined.summaryLabel = buildRosterScopeSummaryLabel(combined);
    return combined;
}

function closeRosterUnitCompareModal() {
    const el = document.getElementById('modal-roster-unit-compare');
    if (el) {
        if (el._escHandler) document.removeEventListener('keydown', el._escHandler);
        el.remove();
    }
}
window.closeRosterUnitCompareModal = closeRosterUnitCompareModal;

function openRosterUnitCompareModal() {
    const data = _lastRosterFooterCompareData;
    if (!data || !data.req || !data.req.hasUnits) return;
    closeRosterUnitCompareModal();

    const { req, periodLabel, shortS1Days, shortS2Days, shortDailyDays } = data;
    const isDark = document.documentElement.getAttribute('data-pantau-theme') === 'obsidian-glass';
    const cardBg = isDark
        ? 'linear-gradient(155deg, rgba(32, 32, 36, 0.98) 0%, rgba(22, 22, 26, 0.99) 100%)'
        : '#FFFFFF';
    const cardBorder = isDark ? 'rgba(255, 255, 255, 0.14)' : '#E2E8F0';
    const titleColor = isDark ? '#F5F5F7' : '#0F172A';
    const subColor = isDark ? '#A1A1AA' : '#64748B';
    const statBg = isDark ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC';
    const rowBorder = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0';
    const thBg = isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9';
    const closeBg = isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9';
    const closeColor = isDark ? '#E4E4E7' : '#475569';

    const isAllMode = req.scopeKey === 'all';
    const areaTotal = req.lsCount + req.wpCount;
    const areaTitle = req.lsCount > 0 && req.wpCount > 0
        ? 'LS & Washpad'
        : (req.wpCount > 0 ? 'Total Washpad' : 'Total LS');

    let tableBodyHtml = '';
    if (isAllMode) {
        tableBodyHtml = (req.breakdown || []).map(b => `
            <tr style="border-bottom:1px solid ${rowBorder};">
                <td class="py-2 px-3 font-semibold text-[11.5px]" style="color:${titleColor};">${escapeHtml(b.label)}</td>
                <td class="py-2 px-2.5 text-[11px] font-mono" style="color:${subColor};">${escapeHtml(b.summaryLabel)}</td>
                <td class="py-2 px-2 text-center font-mono font-bold text-[11.5px]" style="color:${titleColor};">${b.needS1}</td>
                <td class="py-2 px-2 text-center font-mono font-bold text-[11.5px]" style="color:${titleColor};">${b.needS2}</td>
                <td class="py-2 px-2.5 text-center font-mono font-extrabold text-[11.5px]" style="color:${isDark ? '#38BDF8' : '#0284C7'};">${b.needDaily}</td>
            </tr>
        `).join('');
    } else {
        tableBodyHtml = (req.items || []).map(it => {
            const typeTag = it.kind === 'ls'
                ? 'LS'
                : (it.kind === 'wp' ? 'WP' : (it.subType || 'UNIT'));
            const tagBg = it.kind === 'ls'
                ? (isDark ? 'rgba(245, 158, 11, 0.18)' : '#FEF3C7')
                : (it.kind === 'wp'
                    ? (isDark ? 'rgba(14, 165, 233, 0.18)' : '#E0F2FE')
                    : (isDark ? 'rgba(16, 185, 129, 0.18)' : '#D1FAE5'));
            const tagColor = it.kind === 'ls'
                ? (isDark ? '#FBBF24' : '#B45309')
                : (it.kind === 'wp'
                    ? (isDark ? '#38BDF8' : '#0369A1')
                    : (isDark ? '#34D399' : '#047857'));
            return `
                <tr style="border-bottom:1px solid ${rowBorder};">
                    <td class="py-2 px-3">
                        <div class="flex items-center gap-1.5">
                            <span class="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono" style="background:${tagBg};color:${tagColor};">${escapeHtml(typeTag)}</span>
                            <span class="font-mono font-bold text-[11.5px]" style="color:${titleColor};">${escapeHtml(it.code)}</span>
                        </div>
                        ${it.lokasi ? `<p class="text-[10px] mt-0.5 truncate max-w-[210px]" style="color:${subColor};">${escapeHtml(it.lokasi)}</p>` : ''}
                    </td>
                    <td class="py-2 px-2 text-center font-mono text-[11px]" style="color:${subColor};">${it.assignedRows}</td>
                    <td class="py-2 px-2 text-center font-mono font-bold text-[11.5px]" style="color:${titleColor};">${it.qS1}</td>
                    <td class="py-2 px-2 text-center font-mono font-bold text-[11.5px]" style="color:${it.qS2 === 0 ? subColor : titleColor};">${it.qS2}</td>
                    <td class="py-2 px-2.5 text-center font-mono font-extrabold text-[11.5px]" style="color:${isDark ? '#38BDF8' : '#0284C7'};">${it.qDaily}</td>
                </tr>
            `;
        }).join('');
    }

    const overlay = document.createElement('div');
    overlay.id = 'modal-roster-unit-compare';
    overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center p-4';
    overlay.style.background = isDark ? 'rgba(8, 9, 12, 0.74)' : 'rgba(15, 23, 42, 0.45)';
    overlay.style.backdropFilter = 'blur(8px)';
    overlay.style.webkitBackdropFilter = 'blur(8px)';

    overlay.innerHTML = `
        <div role="dialog" aria-modal="true" class="w-full max-w-[560px] max-h-[84vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden" style="background:${cardBg};border:1px solid ${cardBorder};">
            <div class="px-4 py-3.5 flex items-start justify-between gap-3 shrink-0" style="border-bottom:1px solid ${cardBorder};">
                <div class="min-w-0">
                    <h3 class="text-[14px] font-extrabold leading-snug" style="color:${titleColor};">Rincian Compare Unit &amp; LS · ${escapeHtml(req.label)}</h3>
                    <p class="text-[11px] mt-0.5" style="color:${subColor};">${escapeHtml(periodLabel)} • ${escapeHtml(req.summaryLabel)}</p>
                </div>
                <button type="button" onclick="closeRosterUnitCompareModal()" class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer" style="background:${closeBg};color:${closeColor};">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-4 space-y-3 overflow-y-auto flex-1">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div class="rounded-xl p-2.5" style="background:${statBg};border:1px solid ${rowBorder};">
                        <p class="text-[9.5px] font-bold uppercase tracking-wide" style="color:${subColor};">Total Unit</p>
                        <p class="text-[16px] font-extrabold font-mono mt-0.5" style="color:${titleColor};">${req.unitCount}</p>
                    </div>
                    <div class="rounded-xl p-2.5" style="background:${statBg};border:1px solid ${rowBorder};">
                        <p class="text-[9.5px] font-bold uppercase tracking-wide" style="color:${subColor};">${escapeHtml(areaTitle)}</p>
                        <p class="text-[16px] font-extrabold font-mono mt-0.5" style="color:${titleColor};">${areaTotal}</p>
                    </div>
                    <div class="rounded-xl p-2.5" style="background:${statBg};border:1px solid ${rowBorder};">
                        <p class="text-[9.5px] font-bold uppercase tracking-wide" style="color:${subColor};">Per Shift (S1 / S2)</p>
                        <p class="text-[15px] font-extrabold font-mono mt-0.5" style="color:${titleColor};">${req.needS1 === req.needS2 ? req.needS1 : `${req.needS1} / ${req.needS2}`}</p>
                    </div>
                    <div class="rounded-xl p-2.5" style="background:${statBg};border:1px solid ${rowBorder};">
                        <p class="text-[9.5px] font-bold uppercase tracking-wide" style="color:${subColor};">Total / Hari</p>
                        <p class="text-[16px] font-extrabold font-mono mt-0.5" style="color:${isDark ? '#38BDF8' : '#0284C7'};">${req.needDaily} <span class="text-[10px] font-semibold">org</span></p>
                    </div>
                </div>
                <div class="rounded-xl px-3 py-2 text-[10.5px] flex flex-wrap items-center gap-x-4 gap-y-1" style="background:${statBg};border:1px solid ${rowBorder};color:${subColor};">
                    <span>Tgl Kurang S1: <strong style="color:${shortS1Days > 0 ? '#EF4444' : '#10B981'};">${shortS1Days} tgl</strong></span>
                    <span>Tgl Kurang S2: <strong style="color:${shortS2Days > 0 ? '#EF4444' : '#10B981'};">${shortS2Days} tgl</strong></span>
                    <span>Tgl Kurang Harian: <strong style="color:${shortDailyDays > 0 ? '#EF4444' : '#10B981'};">${shortDailyDays} tgl</strong></span>
                </div>
                <div class="rounded-xl overflow-hidden" style="border:1px solid ${rowBorder};">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr style="background:${thBg};border-bottom:1px solid ${rowBorder};">
                                <th class="py-2 px-3 text-[10px] font-bold uppercase tracking-wide" style="color:${subColor};">${isAllMode ? 'Kategori Roster' : 'Unit / LS'}</th>
                                <th class="py-2 px-2 text-${isAllMode ? 'left' : 'center'} text-[10px] font-bold uppercase tracking-wide" style="color:${subColor};">${isAllMode ? 'Total Unit &amp; LS' : 'Roster'}</th>
                                <th class="py-2 px-2 text-center text-[10px] font-bold uppercase tracking-wide" style="color:${subColor};">S1</th>
                                <th class="py-2 px-2 text-center text-[10px] font-bold uppercase tracking-wide" style="color:${subColor};">S2</th>
                                <th class="py-2 px-2.5 text-center text-[10px] font-bold uppercase tracking-wide" style="color:${subColor};">Per Hari</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableBodyHtml}
                            <tr style="background:${thBg};">
                                <td colspan="2" class="py-2 px-3 font-extrabold text-[11px] uppercase" style="color:${titleColor};">Total Kebutuhan MP</td>
                                <td class="py-2 px-2 text-center font-mono font-extrabold text-[11.5px]" style="color:${titleColor};">${req.needS1}</td>
                                <td class="py-2 px-2 text-center font-mono font-extrabold text-[11.5px]" style="color:${titleColor};">${req.needS2}</td>
                                <td class="py-2 px-2.5 text-center font-mono font-extrabold text-[12px]" style="color:${isDark ? '#38BDF8' : '#0284C7'};">${req.needDaily}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p class="text-[10px] leading-relaxed" style="color:${subColor};">
                    ${isAllMode
            ? 'Kebutuhan per shift menggabungkan Operator/Driver dan MP pendamping (mis. 1 LT = 1 Operator + 2 Oilman, 1 WT = 1 Operator + 2 Washingman) beserta seluruh LS Oilman dan Washpad. GL dan Admin tidak dihitung dalam kebutuhan unit.'
            : 'Selisih negatif (merah) pada footer tabel menandakan jumlah personil masuk pada tanggal tersebut kurang dari total kebutuhan unit/LS.'}
                </p>
            </div>
        </div>
    `;

    const onKeyDown = (e) => {
        if (e.key === 'Escape') closeRosterUnitCompareModal();
    };
    overlay._escHandler = onKeyDown;
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeRosterUnitCompareModal();
    });
    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(overlay);
}
window.openRosterUnitCompareModal = openRosterUnitCompareModal;

function renderRosterShiftSummaryFooter(displayRows = null) {
    const tfoot = document.getElementById('roster-table-foot');
    if (!tfoot) return;

    const rows = Array.isArray(displayRows) ? displayRows : getFilteredRosterRows();
    if (!rows.length) {
        tfoot.innerHTML = '';
        _lastRosterFooterCompareData = null;
        return;
    }

    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    const monthName = (typeof MONTH_NAMES_ID !== 'undefined' && MONTH_NAMES_ID[monthIdx]) ? MONTH_NAMES_ID[monthIdx] : '';
    const periodLabel = `${monthName ? monthName + ' ' : ''}${year}`;
    const days = getRosterVisibleDays(daysInMonth);

    const shift1Counts = new Array(daysInMonth + 1).fill(0);
    const shift2Counts = new Array(daysInMonth + 1).fill(0);

    rows.forEach(r => {
        const sched = r.scheduleByMonth?.[ymKey] || {};
        for (let d = 1; d <= daysInMonth; d++) {
            const shiftNum = getRosterCodeShiftNumber(sched[d]);
            if (shiftNum === 1) shift1Counts[d]++;
            else if (shiftNum === 2) shift2Counts[d]++;
        }
    });

    const req = computeRosterActiveRequirementSummary(rows, ymKey);
    const hasCompare = Boolean(req.hasUnits && (req.needS1 > 0 || req.needS2 > 0));

    let shortS1Days = 0;
    let shortS2Days = 0;
    let shortDailyDays = 0;
    if (hasCompare) {
        days.forEach(d => {
            if (req.needS1 > 0 && shift1Counts[d] < req.needS1) shortS1Days++;
            if (req.needS2 > 0 && shift2Counts[d] < req.needS2) shortS2Days++;
            if (req.needDaily > 0 && (shift1Counts[d] + shift2Counts[d]) < req.needDaily) shortDailyDays++;
        });
    }

    _lastRosterFooterCompareData = {
        req,
        periodLabel,
        shortS1Days,
        shortS2Days,
        shortDailyDays
    };

    const formatDiffText = (diff) => (diff > 0 ? `+${diff}` : String(diff));

    const shift1Cells = days.map(d => {
        const cnt = shift1Counts[d];
        const diff = hasCompare && req.needS1 > 0 ? (cnt - req.needS1) : null;
        const isShort = diff !== null && diff < 0;
        const diffCls = isShort
            ? 'text-red-600 font-bold'
            : (diff === 0 ? 'text-emerald-600 font-semibold' : 'text-sky-600 font-semibold');
        const cellBgCls = isShort ? 'roster-compare-short-s1 bg-red-50/85' : 'bg-white';
        const titleTxt = hasCompare
            ? `Tgl ${d} ${periodLabel} • Shift 1 (Siang): ${cnt} org vs Kebutuhan ${req.needS1} org (${formatDiffText(cnt - req.needS1)} org)`
            : `Tgl ${d} ${periodLabel} • Shift 1 (Siang): ${cnt} orang`;
        return `<td title="${escapeHtml(titleTxt)}" class="py-1.5 px-1 text-center font-mono text-[10px] leading-tight whitespace-nowrap ${cellBgCls} ${cnt > 0 ? 'font-bold text-gray-800' : 'font-normal text-gray-300'}"><div>${cnt}</div>${diff !== null ? `<div class="text-[8px] leading-none mt-0.5 ${diffCls}">${escapeHtml(formatDiffText(diff))}</div>` : ''}</td>`;
    }).join('');

    const shift2Cells = days.map(d => {
        const cnt = shift2Counts[d];
        const diff = hasCompare && req.needS2 > 0 ? (cnt - req.needS2) : null;
        const isShort = diff !== null && diff < 0;
        const diffCls = isShort
            ? 'text-amber-300 font-extrabold'
            : (diff === 0 ? 'text-emerald-200 font-semibold' : 'text-white/80 font-semibold');
        const cellBgCls = isShort ? 'roster-compare-short-s2 bg-[#991B1B]' : 'bg-[#006740]';
        const titleTxt = hasCompare && req.needS2 > 0
            ? `Tgl ${d} ${periodLabel} • Shift 2 (Malam): ${cnt} org vs Kebutuhan ${req.needS2} org (${formatDiffText(cnt - req.needS2)} org)`
            : (hasCompare && req.needS2 === 0
                ? `Tgl ${d} ${periodLabel} • Shift 2 (Malam): ${cnt} orang (Tidak ada jadwal malam)`
                : `Tgl ${d} ${periodLabel} • Shift 2 (Malam): ${cnt} orang`);
        return `<td title="${escapeHtml(titleTxt)}" class="py-1.5 px-1 text-center font-mono text-[10px] leading-tight whitespace-nowrap ${cellBgCls} ${cnt > 0 ? 'font-bold text-white' : 'font-normal text-white/45'}"><div>${cnt}</div>${diff !== null ? `<div class="text-[8px] leading-none mt-0.5 ${diffCls}">${escapeHtml(formatDiffText(diff))}</div>` : ''}</td>`;
    }).join('');

    const totalDailyCells = days.map(d => {
        const cnt = shift1Counts[d] + shift2Counts[d];
        const diff = hasCompare && req.needDaily > 0 ? (cnt - req.needDaily) : null;
        const isShort = diff !== null && diff < 0;
        const diffCls = isShort
            ? 'text-red-600 font-bold'
            : (diff === 0 ? 'text-emerald-600 font-semibold' : 'text-sky-600 font-semibold');
        const cellBgCls = isShort ? 'roster-compare-short-daily bg-red-50/90' : 'bg-slate-50';
        const titleTxt = hasCompare
            ? `Tgl ${d} ${periodLabel} • Total Harian (S1+S2): ${cnt} org vs Kebutuhan ${req.needDaily} org/hari (${formatDiffText(cnt - req.needDaily)} org)`
            : `Tgl ${d} ${periodLabel} • Total Harian (S1+S2): ${cnt} orang`;
        return `<td title="${escapeHtml(titleTxt)}" class="py-1.5 px-1 text-center font-mono text-[10px] leading-tight whitespace-nowrap ${cellBgCls} ${cnt > 0 ? 'font-bold text-slate-900' : 'font-normal text-slate-300'}"><div>${cnt}</div>${diff !== null ? `<div class="text-[8px] leading-none mt-0.5 ${diffCls}">${escapeHtml(formatDiffText(diff))}</div>` : ''}</td>`;
    }).join('');

    const isCompactMobKaryawan = (typeof getCurrentRosterActor === 'function' && getCurrentRosterActor().type === 'karyawan')
        && (typeof window !== 'undefined' && window.innerWidth < 1024);

    const s1ShortBadge = hasCompare
        ? (shortS1Days > 0
            ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[8.5px] font-bold">${shortS1Days} tgl kurang</span>`
            : `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[8.5px] font-semibold">Terpenuhi</span>`)
        : '';
    const s2ShortBadge = hasCompare
        ? (req.needS2 === 0
            ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-white/15 text-white/85 text-[8.5px] font-medium">Tidak ada Shift 2</span>`
            : (shortS2Days > 0
                ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-red-900/75 text-amber-200 text-[8.5px] font-bold">${shortS2Days} tgl kurang</span>`
                : `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-white/15 text-emerald-100 text-[8.5px] font-semibold">Terpenuhi</span>`))
        : '';
    const dailyShortBadge = hasCompare
        ? (shortDailyDays > 0
            ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[8.5px] font-bold">${shortDailyDays} tgl kurang</span>`
            : `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[8.5px] font-semibold">Terpenuhi</span>`)
        : '';
    const unitInfoPillHtml = hasCompare
        ? `<button type="button" onclick="openRosterUnitCompareModal()" title="Klik untuk melihat rincian Unit, LS &amp; kebutuhan MP" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-100/90 hover:bg-sky-200/80 text-sky-800 text-[8.5px] font-bold transition-colors cursor-pointer"><span>${escapeHtml(req.summaryLabel)}</span><i class="fa-solid fa-circle-info text-[8.5px] text-sky-600"></i></button>`
        : '';

    tfoot.innerHTML = isCompactMobKaryawan ? `
        <tr class="roster-summary-s1 bg-white">
            <td colspan="2" class="py-1.5 px-3 bg-white whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-white border border-gray-500 shrink-0"></span>
                    <span class="font-bold tracking-wide text-gray-900 text-[10px]">SHIFT 1</span>
                    <span class="text-[8.5px] font-medium text-gray-500">Siang (DWS)</span>
                </div>
            </td>
            <td colspan="2" class="py-1.5 px-2 bg-white whitespace-nowrap">${s1ShortBadge}</td>
            ${shift1Cells}
        </tr>
        <tr class="roster-summary-s2 bg-[#006740] text-white">
            <td colspan="2" class="py-1.5 px-3 bg-[#006740] whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-white shrink-0"></span>
                    <span class="font-bold tracking-wide text-white text-[10px]">SHIFT 2</span>
                    <span class="text-[8.5px] font-medium text-white/85">Malam (NWS)</span>
                </div>
            </td>
            <td colspan="2" class="py-1.5 px-2 bg-[#006740] whitespace-nowrap">${s2ShortBadge}</td>
            ${shift2Cells}
        </tr>
        <tr class="roster-summary-total bg-slate-50">
            <td colspan="2" class="py-1.5 px-3 bg-slate-50 whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-slate-600 shrink-0"></span>
                    <span class="font-bold tracking-wide text-slate-900 text-[10px]">TOTAL HARI</span>
                    <span class="text-[8.5px] font-medium text-slate-500">S1 + S2</span>
                </div>
            </td>
            <td colspan="2" class="py-1.5 px-2 bg-slate-50 whitespace-nowrap">
                <div class="flex items-center gap-1.5">${unitInfoPillHtml}${dailyShortBadge}</div>
            </td>
            ${totalDailyCells}
        </tr>
    ` : `
        <tr class="roster-summary-s1 bg-white">
            <td colspan="2" data-bulk-merge-col="1" class="py-1.5 px-3 sticky left-0 z-20 bg-white border-r-0 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] sm:shadow-none whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-white border border-gray-500 shrink-0"></span>
                    <span class="font-bold tracking-wide text-gray-900 text-[10px]">SHIFT 1</span>
                </div>
            </td>
            <td class="py-1.5 px-2.5 sm:sticky sm:left-[188px] z-20 bg-white sm:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] text-right whitespace-nowrap">
                <span class="text-[8.5px] font-medium text-gray-500">Siang (DWS)</span>
            </td>
            <td colspan="4" class="py-1.5 px-2.5 bg-white whitespace-nowrap">
                ${hasCompare ? `<div onclick="openRosterUnitCompareModal()" title="Klik untuk melihat rincian Unit &amp; LS" class="inline-flex items-center gap-2 text-[9px] text-gray-600 cursor-pointer"><span>Target: <strong class="font-mono text-gray-800">${req.needS1}</strong> org</span>${s1ShortBadge}</div>` : ''}
            </td>
            ${shift1Cells}
        </tr>
        <tr class="roster-summary-s2 bg-[#006740] text-white">
            <td colspan="2" data-bulk-merge-col="1" class="py-1.5 px-3 sticky left-0 z-20 bg-[#006740] border-r-0 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] sm:shadow-none whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-white shrink-0"></span>
                    <span class="font-bold tracking-wide text-white text-[10px]">SHIFT 2</span>
                </div>
            </td>
            <td class="py-1.5 px-2.5 sm:sticky sm:left-[188px] z-20 bg-[#006740] sm:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] text-right whitespace-nowrap">
                <span class="text-[8.5px] font-medium text-white/85">Malam (NWS)</span>
            </td>
            <td colspan="4" class="py-1.5 px-2.5 bg-[#006740] whitespace-nowrap">
                ${hasCompare ? `<div onclick="openRosterUnitCompareModal()" title="Klik untuk melihat rincian Unit &amp; LS" class="inline-flex items-center gap-2 text-[9px] text-white/90 cursor-pointer">${req.needS2 > 0 ? `<span>Target: <strong class="font-mono text-white">${req.needS2}</strong> org</span>` : ''}${s2ShortBadge}</div>` : ''}
            </td>
            ${shift2Cells}
        </tr>
        <tr class="roster-summary-total bg-slate-50">
            <td colspan="2" data-bulk-merge-col="1" class="py-1.5 px-3 sticky left-0 z-20 bg-slate-50 border-r-0 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] sm:shadow-none whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-slate-600 shrink-0"></span>
                    <span class="font-bold tracking-wide text-slate-900 text-[10px]">TOTAL HARI</span>
                </div>
            </td>
            <td class="py-1.5 px-2.5 sm:sticky sm:left-[188px] z-20 bg-slate-50 sm:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] text-right whitespace-nowrap">
                <span class="text-[8.5px] font-medium text-slate-500">Siang + Malam</span>
            </td>
            <td colspan="4" class="py-1.5 px-2.5 bg-slate-50 whitespace-nowrap">
                ${hasCompare ? `<div class="flex items-center gap-2 text-[9px] text-slate-600">${unitInfoPillHtml}<span>Target: <strong class="font-mono text-slate-900">${req.needDaily}</strong> org/hari</span>${dailyShortBadge}</div>` : ''}
            </td>
            ${totalDailyCells}
        </tr>
    `;

    const tableEl = document.getElementById('table-roster');
    if (tableEl && typeof decorateTableFooterWithBulkSelect === 'function') {
        decorateTableFooterWithBulkSelect(tableEl);
    }
}

function toggleRosterSort(column) {
    if (rosterSortState.column !== column) rosterSortState = { column, direction: 'desc' };
    else if (rosterSortState.direction === 'desc') rosterSortState.direction = 'asc';
    else rosterSortState = { column: null, direction: 'none' };
    renderRosterTable();
}

let rosterTablePage = 1;
let rosterTablePageSize = (typeof TABLE_PAGE_SIZE !== 'undefined') ? TABLE_PAGE_SIZE : 50;
let rosterTableLastSig = '';
const PANTAU_ROSTER_CUSTOM_ORDER_LS_KEY = 'pantau_se_roster_custom_order_v1';
let _rosterCustomOrderBootApplied = false;
let _rosterRowReorderDrag = null;

function getRosterRowOrderKey(row) {
    const nrp = String(row?.nrp || '').trim().toUpperCase();
    if (nrp && nrp !== '-') return nrp;
    return row?.id !== undefined && row?.id !== null ? `ID:${row.id}` : '';
}

function readRosterCustomOrderLocal() {
    try {
        const raw = localStorage.getItem(PANTAU_ROSTER_CUSTOM_ORDER_LS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.map(x => String(x || '').trim()).filter(Boolean) : [];
    } catch (_) {
        return [];
    }
}

function saveRosterCustomOrderLocal(list = rosterState) {
    if (!Array.isArray(list)) return;
    const seen = new Set();
    const keys = [];
    list.forEach((row) => {
        const k = getRosterRowOrderKey(row);
        if (k && !seen.has(k)) {
            seen.add(k);
            keys.push(k);
        }
    });
    try {
        localStorage.setItem(PANTAU_ROSTER_CUSTOM_ORDER_LS_KEY, JSON.stringify(keys));
    } catch (_) { /* ignore quota */ }
}

function applySavedRosterCustomOrder(list) {
    if (!Array.isArray(list) || list.length <= 1) return list;
    const saved = readRosterCustomOrderLocal();
    if (!saved.length) return list;
    const rankMap = new Map();
    saved.forEach((k, idx) => {
        if (!rankMap.has(k)) rankMap.set(k, idx);
    });
    let matched = false;
    for (let i = 0; i < list.length; i++) {
        if (rankMap.has(getRosterRowOrderKey(list[i]))) {
            matched = true;
            break;
        }
    }
    if (!matched) return list;

    const indexed = list.map((row, origIdx) => {
        const key = getRosterRowOrderKey(row);
        const rank = rankMap.has(key) ? rankMap.get(key) : (1000000 + origIdx);
        return { row, rank, origIdx };
    });
    indexed.sort((a, b) => (a.rank - b.rank) || (a.origIdx - b.origIdx));
    for (let i = 0; i < indexed.length; i++) {
        list[i] = indexed[i].row;
    }
    return list;
}

function syncRosterTbodyRowMetaAfterReorder() {
    const tbody = document.getElementById('roster-table-body');
    if (!tbody) return;
    const trs = Array.from(tbody.querySelectorAll('tr[data-roster-row-id]'));
    const totalRows = Array.isArray(window.rosterFilteredIds) ? window.rosterFilteredIds.length : trs.length;
    const effSize = typeof resolveEffectivePageSize === 'function'
        ? resolveEffectivePageSize(rosterTablePageSize, totalRows)
        : (rosterTablePageSize === 'all' ? Math.max(1, totalRows) : (parseInt(rosterTablePageSize, 10) || 50));
    const startIdx = (Math.max(1, rosterTablePage) - 1) * effSize;

    trs.forEach((tr, idx) => {
        const displayNo = startIdx + idx + 1;
        const isAlt = idx % 2 === 1;
        tr.classList.toggle('bg-gray-50', isAlt);
        tr.classList.toggle('bg-white', !isAlt);

        const stickyTds = tr.querySelectorAll('td.sticky, td[class*="sm:sticky"]');
        stickyTds.forEach((td) => {
            td.classList.toggle('bg-gray-50', isAlt);
            td.classList.toggle('bg-white', !isAlt);
        });

        const selectBtn = tr.querySelector('.roster-row-select-btn');
        if (selectBtn) {
            selectBtn.dataset.rowSelect = String(idx);
            selectBtn.textContent = String(displayNo);
        }

        tr.querySelectorAll('input.roster-grid-input[data-row-idx]').forEach((inp) => {
            inp.dataset.rowIdx = String(idx);
        });
    });
}

function commitRosterRowDragMove(sourceId, targetId, dropPos, sourceTr, targetTr) {
    if (!sourceId || !targetId || Number(sourceId) === Number(targetId)) return false;

    // Jika sedang aktif sort kolom, kunci urutan tampilan saat ini ke rosterState lalu reset sort agar drag manual berlaku
    let hadActiveSort = false;
    if (rosterSortState && rosterSortState.column && rosterSortState.direction !== 'none') {
        hadActiveSort = true;
        const tbody = document.getElementById('roster-table-body');
        if (tbody) {
            const visibleIds = Array.from(tbody.querySelectorAll('tr[data-roster-row-id]'))
                .map(tr => Number(tr.dataset.rosterRowId))
                .filter(Boolean);
            const visSet = new Set(visibleIds);
            const visRowMap = new Map(rosterState.filter(r => visSet.has(Number(r.id))).map(r => [Number(r.id), r]));
            const orderedVisRows = visibleIds.map(id => visRowMap.get(id)).filter(Boolean);
            let vi = 0;
            rosterState = rosterState.map(r => (visSet.has(Number(r.id)) && vi < orderedVisRows.length) ? orderedVisRows[vi++] : r);
        }
        rosterSortState = { column: null, direction: 'none' };
        const thead = document.getElementById('roster-table-head');
        if (thead) {
            thead.querySelectorAll('i.fa-sort-up, i.fa-sort-down').forEach((ic) => {
                ic.classList.remove('fa-sort-up', 'fa-sort-down', 'text-teal-600');
                ic.classList.add('fa-sort', 'text-gray-300');
            });
        }
    }

    const fromIdx = rosterState.findIndex(r => Number(r.id) === Number(sourceId));
    if (fromIdx < 0) return false;
    const [moved] = rosterState.splice(fromIdx, 1);
    const targetIdx = rosterState.findIndex(r => Number(r.id) === Number(targetId));
    if (targetIdx < 0) {
        rosterState.splice(fromIdx, 0, moved);
        return false;
    }
    const insertAt = dropPos === 'after' ? targetIdx + 1 : targetIdx;
    rosterState.splice(insertAt, 0, moved);

    saveRosterCustomOrderLocal(rosterState);
    if (typeof schedulePersistLocalCache === 'function') schedulePersistLocalCache();

    const tbody = document.getElementById('roster-table-body');
    if (tbody && sourceTr && targetTr && sourceTr.parentElement === tbody && targetTr.parentElement === tbody) {
        const refNode = dropPos === 'after' ? targetTr.nextSibling : targetTr;
        if (refNode !== sourceTr) {
            tbody.insertBefore(sourceTr, refNode);
        }
        window.rosterFilteredIds = getFilteredRosterRows().map(r => String(r.id));
        syncRosterTbodyRowMetaAfterReorder();
        rebuildRosterGridCellIndex();
        clearRosterGridSelection(false);

        sourceTr.classList.remove('roster-row-just-moved');
        void sourceTr.offsetWidth;
        sourceTr.classList.add('roster-row-just-moved');
        setTimeout(() => sourceTr.classList.remove('roster-row-just-moved'), 560);
    } else if (hadActiveSort || !tbody) {
        renderRosterTable();
    }

    requestAnimationFrame(() => {
        if (typeof renderRosterInfoPanel === 'function') renderRosterInfoPanel();
        const dailySec = document.getElementById('roster-view-daily');
        if (dailySec && !dailySec.classList.contains('hidden') && typeof renderRosterDailyView === 'function') {
            renderRosterDailyView();
        }
    });
    return true;
}

function handleRosterRowReorderPointerDown(event, rowId) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (typeof getCurrentRosterActor === 'function' && getCurrentRosterActor().type === 'karyawan') return;

    event.stopPropagation();
    event.preventDefault();

    if (typeof activeRosterGridInputEl !== 'undefined' && activeRosterGridInputEl && document.body.contains(activeRosterGridInputEl)) {
        if (typeof commitRosterGridInput === 'function') commitRosterGridInput(activeRosterGridInputEl, false);
    }

    const handleBtn = event.currentTarget;
    const sourceTr = handleBtn?.closest('tr[data-roster-row-id]');
    const tbody = document.getElementById('roster-table-body');
    if (!sourceTr || !tbody) return;

    const scrollWrap = tbody.closest('.overflow-auto, .overflow-x-auto');
    const rowData = rosterState.find(r => Number(r.id) === Number(rowId));
    const cleanName = typeof stripLegacyTiaSuffix === 'function'
        ? stripLegacyTiaSuffix(rowData?.nama || '')
        : String(rowData?.nama || '').trim();
    const rowNoTxt = sourceTr.querySelector('.roster-row-select-btn')?.textContent?.trim() || '';

    const state = {
        sourceId: Number(rowId),
        sourceTr,
        tbody,
        scrollWrap,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        dragging: false,
        ghostEl: null,
        dropTargetTr: null,
        dropPos: 'before',
        rafId: null
    };

    const clearDropIndicators = () => {
        tbody.querySelectorAll('tr.roster-drop-before, tr.roster-drop-after').forEach((tr) => {
            tr.classList.remove('roster-drop-before', 'roster-drop-after');
        });
    };

    const startDragging = () => {
        state.dragging = true;
        document.body.classList.add('roster-row-reordering');
        sourceTr.classList.add('roster-row-is-dragging');

        const ghost = document.createElement('div');
        ghost.className = 'roster-row-drag-ghost';
        const unitLabel = rowData?.unit && rowData.unit !== '-' ? ` • ${escapeHtml(rowData.unit)}` : '';
        ghost.innerHTML = `
            <i class="fa-solid fa-grip-vertical opacity-60"></i>
            ${rowNoTxt ? `<span class="font-mono opacity-70">#${escapeHtml(rowNoTxt)}</span>` : ''}
            <span class="truncate max-w-[190px]">${escapeHtml(cleanName || rowData?.nrp || 'Baris Roster')}</span>
            <span class="text-[9.5px] font-mono opacity-65">${escapeHtml(rowData?.nrp || '')}${unitLabel}</span>
        `;
        ghost.style.transform = `translate3d(${state.lastX + 14}px, ${state.lastY - 18}px, 0)`;
        document.body.appendChild(ghost);
        state.ghostEl = ghost;
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (_) { /* ignore */ }
    };

    const updateDropTarget = () => {
        const rows = Array.from(tbody.querySelectorAll('tr[data-roster-row-id]'));
        if (!rows.length) return;
        let targetTr = null;
        let pos = 'before';
        const y = state.lastY;

        const firstRect = rows[0].getBoundingClientRect();
        const lastRect = rows[rows.length - 1].getBoundingClientRect();
        if (y <= firstRect.top) {
            targetTr = rows[0];
            pos = 'before';
        } else if (y >= lastRect.bottom) {
            targetTr = rows[rows.length - 1];
            pos = 'after';
        } else {
            let bestDist = Infinity;
            for (let i = 0; i < rows.length; i++) {
                const r = rows[i].getBoundingClientRect();
                if (y >= r.top && y <= r.bottom) {
                    targetTr = rows[i];
                    pos = y < (r.top + r.height / 2) ? 'before' : 'after';
                    break;
                }
                const mid = r.top + r.height / 2;
                const d = Math.abs(y - mid);
                if (d < bestDist) {
                    bestDist = d;
                    targetTr = rows[i];
                    pos = y < mid ? 'before' : 'after';
                }
            }
        }

        if (targetTr === sourceTr) {
            if (state.dropTargetTr) clearDropIndicators();
            state.dropTargetTr = null;
            return;
        }
        if (targetTr !== state.dropTargetTr || pos !== state.dropPos) {
            clearDropIndicators();
            state.dropTargetTr = targetTr;
            state.dropPos = pos;
            if (targetTr) {
                targetTr.classList.add(pos === 'before' ? 'roster-drop-before' : 'roster-drop-after');
            }
        }
    };

    const tickDrag = () => {
        state.rafId = null;
        if (!state.dragging || !state.ghostEl) return;
        const maxX = Math.max(20, (window.innerWidth || 1000) - 240);
        const gx = Math.min(maxX, Math.max(8, state.lastX + 14));
        const gy = Math.max(8, state.lastY - 18);
        state.ghostEl.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;

        // Auto-scroll vertikal pada kontainer tabel atau window bila mendekati tepi
        let scrolled = false;
        if (scrollWrap && scrollWrap.scrollHeight > scrollWrap.clientHeight + 4) {
            const wr = scrollWrap.getBoundingClientRect();
            if (state.lastY < wr.top + 56) {
                scrollWrap.scrollTop -= 10;
                scrolled = true;
            } else if (state.lastY > wr.bottom - 56) {
                scrollWrap.scrollTop += 10;
                scrolled = true;
            }
        } else {
            const vh = window.innerHeight || 800;
            if (state.lastY < 64) {
                window.scrollBy(0, -10);
                scrolled = true;
            } else if (state.lastY > vh - 64) {
                window.scrollBy(0, 10);
                scrolled = true;
            }
        }

        updateDropTarget();
        if (scrolled) {
            state.rafId = requestAnimationFrame(tickDrag);
        }
    };

    const onMove = (ev) => {
        if (ev.pointerId !== state.pointerId) return;
        state.lastX = ev.clientX;
        state.lastY = ev.clientY;
        if (!state.dragging) {
            if (Math.abs(ev.clientY - state.startY) < 4 && Math.abs(ev.clientX - state.startX) < 6) return;
            startDragging();
        }
        ev.preventDefault();
        if (!state.rafId) {
            state.rafId = requestAnimationFrame(tickDrag);
        }
    };

    const onEnd = (ev) => {
        if (ev && ev.pointerId !== undefined && ev.pointerId !== state.pointerId) return;
        window.removeEventListener('pointermove', onMove, { capture: true });
        window.removeEventListener('pointerup', onEnd, { capture: true });
        window.removeEventListener('pointercancel', onEnd, { capture: true });

        if (state.rafId) {
            cancelAnimationFrame(state.rafId);
            state.rafId = null;
        }
        const targetTr = state.dropTargetTr;
        const dropPos = state.dropPos;
        const wasDragging = state.dragging;

        clearDropIndicators();
        sourceTr.classList.remove('roster-row-is-dragging');
        document.body.classList.remove('roster-row-reordering');
        if (state.ghostEl) {
            state.ghostEl.remove();
            state.ghostEl = null;
        }
        if (_rosterRowReorderDrag === state) _rosterRowReorderDrag = null;

        if (wasDragging && targetTr && targetTr !== sourceTr) {
            const targetId = Number(targetTr.dataset.rosterRowId);
            commitRosterRowDragMove(state.sourceId, targetId, dropPos, sourceTr, targetTr);
        }
    };

    _rosterRowReorderDrag = state;
    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onEnd, { capture: true });
    window.addEventListener('pointercancel', onEnd, { capture: true });
}

function findRosterAutoGenSourceMonth(targetYear, targetMonthIdx, subMenuKey) {
    if (!Array.isArray(rosterState) || rosterState.length === 0) return null;
    const targetYmKey = `${targetYear}-${targetMonthIdx}`;
    const maxLookbackMonths = 6;
    for (let step = 1; step <= maxLookbackMonths; step++) {
        const d = new Date(targetYear, targetMonthIdx - step, 1);
        const prevYear = d.getFullYear();
        const prevMonthIdx = d.getMonth();
        const prevYmKey = `${prevYear}-${prevMonthIdx}`;
        const sourceRows = rosterState.filter(r => {
            if (!r) return false;
            if (typeof isRosterRowInMonth === 'function') {
                if (!isRosterRowInMonth(r, prevYmKey)) return false;
                if (isRosterRowInMonth(r, targetYmKey)) return false;
            } else {
                const prevSched = r.scheduleByMonth?.[prevYmKey];
                if (!prevSched || typeof prevSched !== 'object' || Object.keys(prevSched).length === 0) return false;
                const tgtSched = r.scheduleByMonth?.[targetYmKey];
                if (tgtSched && typeof tgtSched === 'object' && Object.keys(tgtSched).length > 0) return false;
            }
            if (!matchesRosterSubMenu(r.jabatan, subMenuKey)) return false;
            if (typeof hasRosterRowEditAccess === 'function' && !hasRosterRowEditAccess(r).allowed) return false;
            return true;
        });
        if (sourceRows.length > 0) {
            return { prevYear, prevMonthIdx, prevYmKey, sourceRows };
        }
    }
    return null;
}

function resolveRowCycleAnchorUtcMs(row, prevYear, prevMonthIdx, prevYmKey) {
    const MS_PER_DAY = 86400000;
    const prevSched = row?.scheduleByMonth?.[prevYmKey] || {};
    const prevDaysInMonth = new Date(prevYear, prevMonthIdx + 1, 0).getDate();
    const prevLastDayShift = getRosterCodeShiftNumber(prevSched[prevDaysInMonth]);
    let anchorUtcMs = null;

    // Prioritas 1: Cari tanggal OFF terakhir di bulan sumber
    for (let d = prevDaysInMonth; d >= 1; d--) {
        const code = String(prevSched[d] || '').trim().toUpperCase();
        if (!code || code === '-') continue;
        const rule = typeof resolveRosterCodeRule === 'function' ? resolveRosterCodeRule(code) : null;
        if ((rule && rule.artiSistem === 'LIBUR') || /^O+FF/.test(code)) {
            anchorUtcMs = Date.UTC(prevYear, prevMonthIdx, d);
            break;
        }
    }

    // Prioritas 2: Jika tidak ada OFF (misal sedang cuti saat OFF), cari transisi Shift 1 -> Shift 2 (cyclePos = 7)
    if (anchorUtcMs === null) {
        for (let d = prevDaysInMonth; d >= 2; d--) {
            const curShift = getRosterCodeShiftNumber(prevSched[d]);
            const prevShift = getRosterCodeShiftNumber(prevSched[d - 1]);
            if (prevShift === 1 && curShift === 2) {
                anchorUtcMs = Date.UTC(prevYear, prevMonthIdx, d) - 7 * MS_PER_DAY;
                break;
            }
        }
    }

    // Prioritas 3: Gunakan hari OFF (offDay) yang tersimpan pada baris, dijangkarkan di bulan sumber
    if (anchorUtcMs === null && typeof parseRosterOffDay === 'function') {
        const parsed = parseRosterOffDay(row?.offDay);
        if (parsed) {
            const firstOfMonthDow = new Date(prevYear, prevMonthIdx, 1).getDay();
            const firstDowDay = 1 + ((parsed.dow - firstOfMonthDow + 7) % 7);
            const anchorOffDay = parsed.phase === 2 ? firstDowDay + 7 : firstDowDay;
            anchorUtcMs = Date.UTC(prevYear, prevMonthIdx, anchorOffDay);
        }
    }

    // Prioritas 4: Fallback berdasarkan hari kerja terakhir yang terdeteksi di bulan sumber
    if (anchorUtcMs === null) {
        for (let d = prevDaysInMonth; d >= 1; d--) {
            const sh = getRosterCodeShiftNumber(prevSched[d]);
            if (sh === 1) {
                anchorUtcMs = Date.UTC(prevYear, prevMonthIdx, d) - 6 * MS_PER_DAY;
                break;
            }
            if (sh === 2) {
                anchorUtcMs = Date.UTC(prevYear, prevMonthIdx, d) - 13 * MS_PER_DAY;
                break;
            }
        }
    }

    return { anchorUtcMs, prevLastDayShift };
}

function buildScheduleFromCycleAnchor(anchorUtcMs, targetYear, targetMonthIdx, dwsDays = 6, prevLastDayShift = 0) {
    const MS_PER_DAY = 86400000;
    if (anchorUtcMs === null || anchorUtcMs === undefined) {
        return generateMonthlyRosterFromOffDay(targetYear, targetMonthIdx, 'Minggu 1');
    }
    const safeDwsDays = Number(dwsDays) === 7 ? 7 : 6;
    const targetDaysInMonth = new Date(targetYear, targetMonthIdx + 1, 0).getDate();
    const out = {};
    for (let d = 1; d <= targetDaysInMonth; d++) {
        const diffDays = Math.round((Date.UTC(targetYear, targetMonthIdx, d) - anchorUtcMs) / MS_PER_DAY);
        const cyclePos = ((diffDays % 14) + 14) % 14;
        if (cyclePos === 0) {
            out[d] = 'OFF';
        } else if (d === 1 && prevLastDayShift === 2 && cyclePos >= 7) {
            // Hindari loncatan NWS di akhir bulan lalu ke DWS di tanggal 1 tanpa OFF
            out[d] = 'NWS';
        } else {
            out[d] = cyclePos <= safeDwsDays ? 'DWS' : 'NWS';
        }
    }
    return out;
}

function buildContinuedStandardMonthSchedule(row, prevYear, prevMonthIdx, prevYmKey, targetYear, targetMonthIdx, dwsDays = 6) {
    const { anchorUtcMs, prevLastDayShift } = resolveRowCycleAnchorUtcMs(row, prevYear, prevMonthIdx, prevYmKey);
    return buildScheduleFromCycleAnchor(anchorUtcMs, targetYear, targetMonthIdx, dwsDays, prevLastDayShift);
}

function getRosterUnitAutoGenTargetQuota(uKey, uObj, catKey) {
    const roleKey = String(catKey || '').trim().toLowerCase();
    const isOilman = roleKey === 'oilman';
    const isWashman = roleKey === 'washingman';
    const isRigger = roleKey === 'rigger' || roleKey === 'rigger-lowboy';
    let isWorkshop = Boolean(uObj?.isArea) || (isOilman && !/^LT\d+/i.test(uKey)) || (isWashman && !/^WT\d+/i.test(uKey));
    const dynSlot = (typeof getRosterDailyTemplateSlotCount === 'function')
        ? getRosterDailyTemplateSlotCount(uKey, roleKey)
        : null;
    if (dynSlot !== null) {
        isWorkshop = isWorkshop || Boolean(dynSlot.isWorkshop);
        const maxQuota = Math.max(0, Number(dynSlot.count) || 0);
        const minRequired = maxQuota === 0 ? 0 : (isWorkshop && maxQuota > 2 ? 2 : maxQuota);
        return { minRequired, targetQuota: maxQuota, maxQuota, isWorkshop };
    }
    let rawMin = Number(uObj?.minMp) || 0;
    if (isOilman && rawMin <= 0 && typeof OILMAN_REQUIRED_AREA_UNITS !== 'undefined' && Array.isArray(OILMAN_REQUIRED_AREA_UNITS)) {
        const hit = OILMAN_REQUIRED_AREA_UNITS.find(a => canonicalizeRosterUnitKey(a.no_unit, 'oilman') === uKey);
        if (hit) rawMin = Number(hit.minMp) || 0;
    }
    const rawMax = typeof getRosterUnitShiftQuota === 'function' ? (Number(getRosterUnitShiftQuota(uKey, roleKey)) || 0) : 1;
    if (!isWorkshop) {
        const maxQuota = Math.max(0, rawMax);
        const targetQuota = (isOilman || isWashman || isRigger) ? maxQuota : Math.max(1, maxQuota);
        return { minRequired: targetQuota, targetQuota, maxQuota, isWorkshop: false };
    }
    const maxQuota = Math.max(1, rawMax);
    const minRequired = (isOilman && rawMin > 0) ? Math.min(maxQuota, rawMin) : Math.min(2, maxQuota);
    return { minRequired, targetQuota: maxQuota, maxQuota, isWorkshop: true };
}

function optimizeBatanganShiftPatternsForMonth(year, monthIdx, ymKey, daysInMonth, touchedRows, anchorMetaByRowId) {
    const emptyRes = { adjustedRowsCount: 0, resolvedDoubleSlots: 0, remainingDoubleSlots: 0 };
    if (!Array.isArray(touchedRows) || touchedRows.length === 0) return emptyRes;

    const touchedIds = new Set(touchedRows.map(r => r?.id).filter(id => id !== undefined && id !== null));
    const monthRoster = rosterState.filter(r =>
        r && (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true)
    );
    const haulingWtKeysForWashman = getHaulingWtUnitKeysForRosterAlert(monthRoster);

    // Kelompokkan seluruh baris batangan per (unit + kelompok jabatan kuota)
    const groups = new Map();
    monthRoster.forEach(r => {
        if (!r || !isUnitBasedRole(r.jabatan)) return;
        if (matchesRosterSubMenu(r.jabatan, 'operator-exca-dozer')) return;
        if (typeof isRosterSpareUnit === 'function' ? isRosterSpareUnit(r.unit) : (!String(r.unit || '').trim() || String(r.unit).trim() === '-')) {
            return;
        }
        const roleGroup = getRosterConflictRoleGroup(r.jabatan);
        if (!roleGroup) return;
        const uKey = canonicalizeRosterUnitKey(r.unit, roleGroup.key);
        if (!uKey) return;
        const gKey = `${uKey}::${roleGroup.key}`;
        if (!groups.has(gKey)) {
            groups.set(gKey, { uKey, roleKey: roleGroup.key, rows: [] });
        }
        groups.get(gKey).rows.push(r);
    });

    let adjustedRowsCount = 0;
    let resolvedDoubleSlots = 0;
    let remainingDoubleSlots = 0;

    groups.forEach(grp => {
        if (grp.rows.length < 2) return;

        const editableRows = grp.rows.filter(r => {
            if (!touchedIds.has(r.id)) return false;
            const meta = anchorMetaByRowId?.get(r.id);
            return Boolean(meta && meta.anchorUtcMs !== null && meta.anchorUtcMs !== undefined);
        });
        if (editableRows.length === 0) return;

        const editableIds = new Set(editableRows.map(r => r.id));
        const maxQuota = Math.max(1, getRosterUnitShiftQuota(grp.uKey, grp.roleKey));
        const skipShift2 = ROSTER_ALERT_SHIFT1_ONLY_UNITS.has(grp.uKey)
            || (grp.roleKey === 'washingman' && haulingWtKeysForWashman.has(grp.uKey))
            || (grp.roleKey === 'rigger' && isHelperLowboyUnitForRosterAlert(null, grp.uKey, monthRoster));

        // Cakupan tetap dari baris batangan yang tidak ikut diubah
        const fixedS1 = new Array(daysInMonth + 1).fill(0);
        const fixedS2 = new Array(daysInMonth + 1).fill(0);
        grp.rows.forEach(r => {
            if (editableIds.has(r.id)) return;
            const sched = r.scheduleByMonth?.[ymKey] || {};
            for (let d = 1; d <= daysInMonth; d++) {
                const sh = getRosterCodeShiftNumber(sched[d]);
                if (sh === 1) fixedS1[d] += 1;
                else if (sh === 2) fixedS2[d] += 1;
            }
        });

        // Precompute dua kandidat jadwal per baris: 6-7 (mode 0) dan 7-6 (mode 1)
        const cand6 = editableRows.map(r => {
            const meta = anchorMetaByRowId.get(r.id);
            return buildScheduleFromCycleAnchor(meta.anchorUtcMs, year, monthIdx, 6, meta.prevLastDayShift);
        });
        const cand7 = editableRows.map(r => {
            const meta = anchorMetaByRowId.get(r.id);
            return buildScheduleFromCycleAnchor(meta.anchorUtcMs, year, monthIdx, 7, meta.prevLastDayShift);
        });

        const cand6Shifts = cand6.map(sc => {
            const arr = new Uint8Array(daysInMonth + 1);
            for (let d = 1; d <= daysInMonth; d++) arr[d] = getRosterCodeShiftNumber(sc[d]);
            return arr;
        });
        const cand7Shifts = cand7.map(sc => {
            const arr = new Uint8Array(daysInMonth + 1);
            for (let d = 1; d <= daysInMonth; d++) arr[d] = getRosterCodeShiftNumber(sc[d]);
            return arr;
        });

        const { targetQuota: targetQ } = getRosterUnitAutoGenTargetQuota(grp.uKey, null, grp.roleKey);

        const evaluateModes = (modes) => {
            let excessSlots = 0;
            let excessDays = 0;
            let s1ShortageSlots = 0;
            let s2ShortageSlots = 0;
            let s2OverWhileS1Short = 0;
            let switchedCount = 0;
            for (let i = 0; i < modes.length; i++) {
                if (modes[i] === 1) switchedCount += 1;
            }
            for (let d = 1; d <= daysInMonth; d++) {
                let s1 = fixedS1[d];
                let s2 = fixedS2[d];
                for (let i = 0; i < modes.length; i++) {
                    const sh = modes[i] === 1 ? cand7Shifts[i][d] : cand6Shifts[i][d];
                    if (sh === 1) s1 += 1;
                    else if (sh === 2) s2 += 1;
                }
                if (s1 > maxQuota) {
                    excessSlots += (s1 - maxQuota);
                    excessDays += 1;
                } else if (s1 < targetQ) {
                    s1ShortageSlots += (targetQ - s1);
                }
                if (!skipShift2) {
                    if (s2 > maxQuota) {
                        excessSlots += (s2 - maxQuota);
                        excessDays += 1;
                    } else if (s2 < targetQ) {
                        s2ShortageSlots += (targetQ - s2);
                    }
                    if (s1 < targetQ && s2 > s1) {
                        s2OverWhileS1Short += Math.min(targetQ - s1, s2 - s1);
                    }
                }
            }
            const score = excessSlots * 100000 + excessDays * 10000 + s2OverWhileS1Short * 500 + s1ShortageSlots * 300 + s2ShortageSlots * 80 + switchedCount;
            return { score, excessSlots, excessDays, s1ShortageSlots, s2ShortageSlots, s2OverWhileS1Short, switchedCount };
        };

        const zeroModes = new Array(editableRows.length).fill(0);
        const baselineEval = evaluateModes(zeroModes);
        let bestModes = [...zeroModes];
        let bestEval = baselineEval;

        // Tahap 1: Exact search untuk grup <= 10 baris, coordinate descent untuk grup lebih besar
        if (editableRows.length <= 10) {
            const totalComb = 1 << editableRows.length;
            const probeModes = new Array(editableRows.length).fill(0);
            for (let mask = 1; mask < totalComb; mask++) {
                for (let i = 0; i < editableRows.length; i++) {
                    probeModes[i] = (mask >> i) & 1;
                }
                const ev = evaluateModes(probeModes);
                if (ev.score < bestEval.score) {
                    bestEval = ev;
                    bestModes = [...probeModes];
                }
            }
        } else {
            let improved = true;
            let guard = 0;
            while (improved && guard < 20) {
                improved = false;
                guard += 1;
                for (let i = 0; i < editableRows.length; i++) {
                    bestModes[i] = bestModes[i] === 1 ? 0 : 1;
                    const ev = evaluateModes(bestModes);
                    if (ev.score < bestEval.score) {
                        bestEval = ev;
                        improved = true;
                    } else {
                        bestModes[i] = bestModes[i] === 1 ? 0 : 1;
                    }
                }
            }
        }

        // Terapkan hasil Tahap 1 ke scheduleByMonth
        let groupChangedRows = new Set();
        editableRows.forEach((row, i) => {
            if (!row.scheduleByMonth) row.scheduleByMonth = {};
            const chosenSched = bestModes[i] === 1 ? { ...cand7[i] } : { ...cand6[i] };
            row.scheduleByMonth[ymKey] = chosenSched;
            if (bestModes[i] === 1) {
                groupChangedRows.add(row.id);
            }
        });

        let curExcess = bestEval.excessSlots;

        // Tahap 2: Safeguard residu jika masih terdapat hari double-setting setelah {6, 7}
        if (curExcess > 0 && !skipShift2) {
            const computeDayCounts = (dayNum) => {
                let s1 = fixedS1[dayNum];
                let s2 = fixedS2[dayNum];
                editableRows.forEach(r => {
                    const sh = getRosterCodeShiftNumber(r.scheduleByMonth?.[ymKey]?.[dayNum]);
                    if (sh === 1) s1 += 1;
                    else if (sh === 2) s2 += 1;
                });
                return { s1, s2 };
            };

            for (let d = 1; d <= daysInMonth; d++) {
                let { s1, s2 } = computeDayCounts(d);

                // Jika Shift 1 kelebihan dan Shift 2 kekurangan -> geser DWS terakhir (d+1 sudah NWS) menjadi NWS
                while (s1 > maxQuota && s2 < maxQuota) {
                    const candidate = editableRows.find(r => {
                        const sc = r.scheduleByMonth?.[ymKey] || {};
                        const meta = anchorMetaByRowId.get(r.id);
                        if (getRosterCodeShiftNumber(sc[d]) !== 1) return false;
                        if (d < daysInMonth && getRosterCodeShiftNumber(sc[d + 1]) !== 2) return false;
                        if (d === 1 && meta?.prevLastDayShift === 1 && d < daysInMonth && getRosterCodeShiftNumber(sc[d + 1]) !== 2) return false;
                        return d < daysInMonth;
                    });
                    if (!candidate) break;
                    candidate.scheduleByMonth[ymKey][d] = 'NWS';
                    groupChangedRows.add(candidate.id);
                    s1 -= 1;
                    s2 += 1;
                    curExcess -= 1;
                }

                // Jika Shift 2 kelebihan dan Shift 1 kekurangan -> geser NWS pertama (d-1 sudah DWS) menjadi DWS
                while (s2 > maxQuota && s1 < maxQuota) {
                    const candidate = editableRows.find(r => {
                        const sc = r.scheduleByMonth?.[ymKey] || {};
                        const meta = anchorMetaByRowId.get(r.id);
                        if (getRosterCodeShiftNumber(sc[d]) !== 2) return false;
                        if (d === 1 && meta?.prevLastDayShift === 2) return false;
                        if (d > 1 && getRosterCodeShiftNumber(sc[d - 1]) !== 1) return false;
                        return d > 1;
                    });
                    if (!candidate) break;
                    candidate.scheduleByMonth[ymKey][d] = 'DWS';
                    groupChangedRows.add(candidate.id);
                    s2 -= 1;
                    s1 += 1;
                    curExcess -= 1;
                }
            }
        }

        const safeCurExcess = Math.max(0, curExcess);
        if (baselineEval.excessSlots > safeCurExcess) {
            resolvedDoubleSlots += (baselineEval.excessSlots - safeCurExcess);
        }
        remainingDoubleSlots += safeCurExcess;
        adjustedRowsCount += groupChangedRows.size;
    });

    return { adjustedRowsCount, resolvedDoubleSlots, remainingDoubleSlots };
}

function balanceShift1FirstPatternsForMonth(year, monthIdx, ymKey, daysInMonth, subMenuKey, touchedRows, anchorMetaByRowId) {
    const emptyRes = { balancedRowsCount: 0, switchedTo76Count: 0, boundaryAdjustedDays: 0 };
    if (!Array.isArray(touchedRows) || touchedRows.length === 0) return emptyRes;

    const normScope = ROSTER_SUBMENU_CONFIG[subMenuKey] ? subMenuKey : 'all';
    const targetCategories = normScope === 'all'
        ? Object.keys(ROSTER_SUBMENU_CONFIG).filter(k => k !== 'all')
        : [normScope];
    if (!targetCategories.length) return emptyRes;

    const touchedIds = new Set(touchedRows.map(r => r?.id).filter(id => id !== undefined && id !== null));
    const monthRoster = rosterState.filter(r =>
        r && (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true)
    );

    const isSwappableStdCode = (raw) => {
        const up = String(raw || '').trim().toUpperCase();
        return up === 'DWS' || up === 'NWS' || up === 'OFF' || up === 'OOFF' || up === '' || up === '-';
    };

    const overlayLockedCodes = (baseSched, curSched) => {
        const out = {};
        for (let d = 1; d <= daysInMonth; d++) {
            const cur = curSched?.[d];
            if (cur && !isSwappableStdCode(cur)) out[d] = cur;
            else out[d] = baseSched[d];
        }
        return out;
    };

    const toShiftArr = (sched) => {
        const arr = new Uint8Array(daysInMonth + 1);
        for (let d = 1; d <= daysInMonth; d++) arr[d] = getRosterCodeShiftNumber(sched[d]);
        return arr;
    };

    let balancedRowsCount = 0;
    let switchedTo76Count = 0;
    let boundaryAdjustedDays = 0;

    targetCategories.forEach(catKey => {
        const cfg = ROSTER_SUBMENU_CONFIG[catKey];
        if (!cfg) return;
        const catRows = monthRoster.filter(r => matchesRosterSubMenu(r.jabatan, catKey));
        if (!catRows.length) return;

        const totalS1 = new Array(daysInMonth + 1).fill(0);
        const totalS2 = new Array(daysInMonth + 1).fill(0);
        const unitS1 = new Map();
        const unitS2 = new Map();
        const unitMaxQuota = new Map();
        const rowUnitKeyMap = new Map();

        const ensureUnitBuckets = (uKey, roleKey) => {
            if (!unitS1.has(uKey)) {
                unitS1.set(uKey, new Array(daysInMonth + 1).fill(0));
                unitS2.set(uKey, new Array(daysInMonth + 1).fill(0));
                unitMaxQuota.set(uKey, getRosterUnitAutoGenTargetQuota(uKey, null, roleKey).maxQuota);
            }
        };

        catRows.forEach(r => {
            const sc = r.scheduleByMonth?.[ymKey] || {};
            const isSpare = isExplicitRosterSpareUnit(r.unit)
                || (typeof isRosterSpareUnit === 'function' ? isRosterSpareUnit(r.unit) : (!String(r.unit || '').trim() || String(r.unit).trim() === '-'));
            const rg = cfg.usesUnit ? getRosterConflictRoleGroup(r.jabatan) : null;
            const roleKey = rg ? rg.key : catKey;
            const uKey = (!isSpare && cfg.usesUnit) ? canonicalizeRosterUnitKey(r.unit, roleKey) : '';
            if (uKey) {
                rowUnitKeyMap.set(r.id, uKey);
                ensureUnitBuckets(uKey, roleKey);
            }
            for (let d = 1; d <= daysInMonth; d++) {
                const sh = getRosterCodeShiftNumber(sc[d]);
                if (sh === 1) {
                    totalS1[d] += 1;
                    if (uKey) unitS1.get(uKey)[d] += 1;
                } else if (sh === 2) {
                    totalS2[d] += 1;
                    if (uKey) unitS2.get(uKey)[d] += 1;
                }
            }
        });

        const targetS1 = new Array(daysInMonth + 1).fill(0);
        const targetS2 = new Array(daysInMonth + 1).fill(0);
        if (cfg.usesUnit && typeof computeSingleRosterScopeRequirement === 'function') {
            const req = computeSingleRosterScopeRequirement(catKey, catRows, monthRoster);
            if (req && req.needS1 > 0) {
                for (let d = 1; d <= daysInMonth; d++) {
                    targetS1[d] = req.needS1;
                    targetS2[d] = req.needS2;
                }
            } else {
                for (let d = 1; d <= daysInMonth; d++) {
                    const activeD = totalS1[d] + totalS2[d];
                    targetS1[d] = Math.ceil(activeD / 2);
                    targetS2[d] = Math.floor(activeD / 2);
                }
            }
        } else {
            for (let d = 1; d <= daysInMonth; d++) {
                const activeD = totalS1[d] + totalS2[d];
                targetS1[d] = Math.ceil(activeD / 2);
                targetS2[d] = Math.floor(activeD / 2);
            }
        }

        const adjustableItems = [];
        catRows.forEach(r => {
            if (!touchedIds.has(r.id)) return;
            const meta = anchorMetaByRowId?.get(r.id);
            if (!meta || meta.anchorUtcMs === null || meta.anchorUtcMs === undefined) return;
            const isSpare = isExplicitRosterSpareUnit(r.unit);
            const uKey = rowUnitKeyMap.get(r.id) || '';
            if (!isSpare && !uKey) return;

            const curSched = r.scheduleByMonth?.[ymKey] || {};
            const cand6 = overlayLockedCodes(buildScheduleFromCycleAnchor(meta.anchorUtcMs, year, monthIdx, 6, meta.prevLastDayShift), curSched);
            const cand7 = overlayLockedCodes(buildScheduleFromCycleAnchor(meta.anchorUtcMs, year, monthIdx, 7, meta.prevLastDayShift), curSched);

            let matches6 = true;
            let matches7 = true;
            for (let d = 1; d <= daysInMonth; d++) {
                const cur = String(curSched[d] || '').trim().toUpperCase();
                if (!cur || !isSwappableStdCode(cur)) continue;
                if (cur !== String(cand6[d] || '').trim().toUpperCase()) matches6 = false;
                if (cur !== String(cand7[d] || '').trim().toUpperCase()) matches7 = false;
            }
            if (!isSpare && !matches6 && !matches7) return;

            const cand6Sh = toShiftArr(cand6);
            const cand7Sh = toShiftArr(cand7);
            const curMode = matches7 && !matches6 ? 1 : 0;
            adjustableItems.push({
                row: r,
                isSpare,
                uKey,
                cand6,
                cand7,
                cand6Sh,
                cand7Sh,
                initMode: curMode,
                mode: curMode
            });
        });

        adjustableItems.sort((a, b) => (a.isSpare === b.isSpare ? 0 : (a.isSpare ? -1 : 1)));

        const computeCategoryShiftScore = () => {
            let score = 0;
            for (let d = 1; d <= daysInMonth; d++) {
                const t1 = targetS1[d];
                const t2 = targetS2[d];
                const c1 = totalS1[d];
                const c2 = totalS2[d];
                const s1Short = Math.max(0, t1 - c1);
                const s2Short = t2 > 0 ? Math.max(0, t2 - c2) : 0;
                const s2OverWhileS1Short = (s1Short > 0 && c2 > t2) ? Math.min(s1Short, c2 - t2) : 0;
                const s2Over = t2 > 0 ? Math.max(0, c2 - t2) : 0;
                const s1Over = Math.max(0, c1 - t1);
                score += (s1Short * s1Short * 2000) + (s1Short * 4000)
                    + (s2OverWhileS1Short * 3000)
                    + (s2Short * s2Short * 400) + (s2Short * 800)
                    + (s2Over * 5) + (s1Over * 2);
            }
            return score;
        };

        const applyDelta = (item, fromMode, toMode, sign) => {
            const oldSh = fromMode === 1 ? item.cand7Sh : item.cand6Sh;
            const newSh = toMode === 1 ? item.cand7Sh : item.cand6Sh;
            const u1 = item.uKey ? unitS1.get(item.uKey) : null;
            const u2 = item.uKey ? unitS2.get(item.uKey) : null;
            for (let d = 1; d <= daysInMonth; d++) {
                const o = oldSh[d];
                const n = newSh[d];
                if (o === n) continue;
                if (o === 1) { totalS1[d] -= sign; if (u1) u1[d] -= sign; }
                else if (o === 2) { totalS2[d] -= sign; if (u2) u2[d] -= sign; }
                if (n === 1) { totalS1[d] += sign; if (u1) u1[d] += sign; }
                else if (n === 2) { totalS2[d] += sign; if (u2) u2[d] += sign; }
            }
        };

        const violatesUnitMaxQuota = (item) => {
            if (item.isSpare || !item.uKey) return false;
            const maxQ = unitMaxQuota.get(item.uKey) || 1;
            const u1 = unitS1.get(item.uKey);
            const u2 = unitS2.get(item.uKey);
            for (let d = 1; d <= daysInMonth; d++) {
                if (u1[d] > maxQ || u2[d] > maxQ) return true;
            }
            return false;
        };

        const changedRowIds = new Set();

        // Tahap 1: Coordinate Descent standar {6-7, 7-6} (SPARE lebih dulu, lalu batangan aman)
        if (adjustableItems.length > 0) {
            let bestScore = computeCategoryShiftScore();
            let improved = true;
            let guard = 0;
            while (improved && guard < 8) {
                improved = false;
                guard += 1;
                for (let i = 0; i < adjustableItems.length; i++) {
                    const item = adjustableItems[i];
                    const oldMode = item.mode;
                    const newMode = oldMode === 1 ? 0 : 1;
                    applyDelta(item, oldMode, newMode, 1);
                    if (violatesUnitMaxQuota(item)) {
                        applyDelta(item, oldMode, newMode, -1);
                        continue;
                    }
                    const newScore = computeCategoryShiftScore();
                    if (newScore < bestScore) {
                        bestScore = newScore;
                        item.mode = newMode;
                        improved = true;
                    } else {
                        applyDelta(item, oldMode, newMode, -1);
                    }
                }
            }

            adjustableItems.forEach(item => {
                if (item.mode !== item.initMode) {
                    if (!item.row.scheduleByMonth) item.row.scheduleByMonth = {};
                    item.row.scheduleByMonth[ymKey] = item.mode === 1 ? { ...item.cand7 } : { ...item.cand6 };
                    changedRowIds.add(item.row.id);
                    if (item.mode === 1) switchedTo76Count += 1;
                }
            });
        }

        // Tahap 2: Safeguard perbatasan bersih khusus baris SPARE
        const spareEditableRows = catRows.filter(r => touchedIds.has(r.id) && isExplicitRosterSpareUnit(r.unit));
        if (spareEditableRows.length > 0) {
            const countBackwardDwsRun = (sc, day) => {
                let run = 0;
                for (let k = day - 1; k >= 1; k--) {
                    if (String(sc[k] || '').trim().toUpperCase() === 'DWS') run += 1;
                    else break;
                }
                return run;
            };
            const countFullDwsRun = (sc, day) => {
                let run = 1;
                for (let k = day - 1; k >= 1; k--) {
                    if (String(sc[k] || '').trim().toUpperCase() === 'DWS') run += 1;
                    else break;
                }
                for (let k = day + 1; k <= daysInMonth; k++) {
                    if (String(sc[k] || '').trim().toUpperCase() === 'DWS') run += 1;
                    else break;
                }
                return run;
            };

            for (let d = 1; d <= daysInMonth; d++) {
                let dayAdjusted = false;
                while (totalS1[d] < targetS1[d] && totalS2[d] > targetS2[d]) {
                    const cands = [];
                    spareEditableRows.forEach(r => {
                        const sc = r.scheduleByMonth?.[ymKey] || {};
                        if (d > 1 && String(sc[d] || '').trim().toUpperCase() === 'NWS' && String(sc[d - 1] || '').trim().toUpperCase() === 'DWS') {
                            const runLen = countBackwardDwsRun(sc, d);
                            if (runLen <= 7) cands.push({ row: r, runLen });
                        }
                    });
                    if (!cands.length) break;
                    cands.sort((a, b) => a.runLen - b.runLen);
                    const pick = cands[0].row;
                    pick.scheduleByMonth[ymKey][d] = 'DWS';
                    totalS1[d] += 1;
                    totalS2[d] -= 1;
                    changedRowIds.add(pick.id);
                    dayAdjusted = true;
                }
                while (targetS2[d] > 0 && totalS2[d] < targetS2[d] && totalS1[d] > targetS1[d]) {
                    const cands = [];
                    spareEditableRows.forEach(r => {
                        const sc = r.scheduleByMonth?.[ymKey] || {};
                        if (d < daysInMonth && String(sc[d] || '').trim().toUpperCase() === 'DWS' && String(sc[d + 1] || '').trim().toUpperCase() === 'NWS') {
                            const runLen = countFullDwsRun(sc, d);
                            if (runLen >= 6) cands.push({ row: r, runLen });
                        }
                    });
                    if (!cands.length) break;
                    cands.sort((a, b) => b.runLen - a.runLen);
                    const pick = cands[0].row;
                    pick.scheduleByMonth[ymKey][d] = 'NWS';
                    totalS1[d] -= 1;
                    totalS2[d] += 1;
                    changedRowIds.add(pick.id);
                    dayAdjusted = true;
                }
                if (dayAdjusted) boundaryAdjustedDays += 1;
            }
        }

        balancedRowsCount += changedRowIds.size;
    });

    return { balancedRowsCount, switchedTo76Count, boundaryAdjustedDays };
}

function isExplicitRosterSpareUnit(rawUnit) {
    const clean = String(rawUnit || '').trim().toUpperCase();
    if (!clean || clean === '-') return false;
    return /^(SPARE|CADANGAN|STANDBY|STB|BACKUP|NON[\s\-]?UNIT)(?:\s+.*)?$/.test(clean);
}

function resolveRosterCodeForUnitAndShift(unitNo, shiftNum, jabatan = '', scopeKey = '') {
    const targetShift = Number(shiftNum) === 2 ? 2 : 1;
    const targetArti = targetShift === 2 ? 'SHIFT_2' : 'SHIFT_1';
    const prefix = targetShift === 2 ? 'N' : 'D';
    const targetKey = canonicalizeRosterUnitKey(unitNo, scopeKey);
    if (!targetKey) return '';

    const isValidForTarget = (candidateCode) => {
        const clean = String(candidateCode || '').trim().toUpperCase();
        if (!clean || clean === '-') return false;
        if (getRosterCodeShiftNumber(clean) !== targetShift) return false;
        const resolvedUnit = typeof resolveRosterCodeTargetUnit === 'function'
            ? resolveRosterCodeTargetUnit(clean, jabatan)
            : '';
        if (!resolvedUnit) return false;
        if (typeof validateMasterRosterCode === 'function' && !validateMasterRosterCode(clean, scopeKey || getRosterSubMenuKeyForJabatan(jabatan)).valid) return false;
        return canonicalizeRosterUnitKey(resolvedUnit, scopeKey) === targetKey;
    };

    // Tahap 1: Cari di Master Data Kode Roster (prioritaskan kode kerja berawalan D/N paling singkat)
    if (Array.isArray(masterKodeRosterState) && masterKodeRosterState.length > 0) {
        const candidates = masterKodeRosterState
            .filter(item => {
                if (!item || !item.kode) return false;
                if (item.artiSistem !== targetArti) return false;
                const k = String(item.kode).trim().toUpperCase();
                if (/^(DMC|NMC|MCU|INDK|INDUKSI|OFF|OOFF|CUTI|CCUTI|TR|SAKIT|IZIN)/.test(k)) return false;
                return isValidForTarget(k);
            })
            .map(item => String(item.kode).trim().toUpperCase())
            .sort((a, b) => {
                const aPref = a.startsWith(prefix) ? 0 : 1;
                const bPref = b.startsWith(prefix) ? 0 : 1;
                if (aPref !== bPref) return aPref - bPref;
                return a.length - b.length;
            });
        if (candidates.length > 0) return candidates[0];
    }

    // Tahap 2: Reverse lookup dari ROSTER_CODE_AUTO_UNIT_MAP (termasuk disambiguasi lintas departemen)
    const roleLow = String(jabatan || '').trim().toLowerCase();
    const isDriverRole = /driver/.test(roleLow);
    const isLiftingRole = /crane|rigger|lowboy|helper/.test(roleLow);
    if (targetKey === 'TS07' && isDriverRole && isValidForTarget(`${prefix}S07`)) return `${prefix}S07`;
    if (targetKey === 'CT2514' && isLiftingRole && isValidForTarget(`${prefix}514`)) return `${prefix}514`;
    if (targetKey === 'CT2515' && isLiftingRole && isValidForTarget(`${prefix}515`)) return `${prefix}515`;

    if (typeof ROSTER_CODE_AUTO_UNIT_MAP === 'object' && ROSTER_CODE_AUTO_UNIT_MAP) {
        for (const [suffix, mappedUnit] of Object.entries(ROSTER_CODE_AUTO_UNIT_MAP)) {
            if (canonicalizeRosterUnitKey(mappedUnit, scopeKey) === targetKey) {
                const candidate = `${prefix}${suffix}`;
                if (isValidForTarget(candidate)) return candidate;
            }
        }
    }

    // Tahap 3: Ekstrak 3 atau 4 digit terakhir dari nomor unit (mis. CT52505 -> D505 / N505)
    const cleanUnitUpper = String(unitNo || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const digitsMatch = cleanUnitUpper.match(/(\d{3,4})$/);
    if (digitsMatch) {
        const lastDigits = digitsMatch[1];
        const tryList = lastDigits.length === 4 ? [lastDigits.slice(-3), lastDigits] : [lastDigits];
        for (const dPart of tryList) {
            const candidate = `${prefix}${dPart}`;
            if (isValidForTarget(candidate)) return candidate;
        }
    }

    return '';
}

function isSpareCompatibleWithVacantUnit(spareRow, unitObj, scopeKey) {
    if (!spareRow || !unitObj) return false;
    const role = String(spareRow.jabatan || '').trim().toLowerCase();
    const unitCode = String(unitObj.no_unit || '').trim().toUpperCase();
    const unitText = `${unitCode} ${String(unitObj.model_tipe || '').toUpperCase()}`;

    // Operator LT vs WT bila jabatan menyebut salah satu secara spesifik saja
    if (scopeKey === 'operator-lt-wt') {
        const saysWt = /\bwt\b|water\s*truck/.test(role);
        const saysLt = /\blt\b|lube\s*truck/.test(role);
        if (saysWt && !saysLt && /^LT/i.test(unitCode)) return false;
        if (saysLt && !saysWt && /^WT/i.test(unitCode)) return false;
    }

    // Rigger vs Helper Lowboy bila jabatan spesifik salah satu saja
    if (scopeKey === 'rigger-lowboy') {
        const saysHelper = /\bhelper\b|lowboy/.test(role);
        const saysRigger = /\brigger\b|\bcrane\b/.test(role);
        const isLowboyUnit = /^LB/i.test(unitCode) || /LOWBOY/.test(unitText);
        if (saysHelper && !saysRigger && !isLowboyUnit) return false;
        if (saysRigger && !saysHelper && isLowboyUnit) return false;
    }

    return true;
}

const ROSTER_TIA_CLUSTER_CATEGORIES = new Set(['operator-lt-wt', 'oilman', 'washingman']);
const ROSTER_CLUSTER_RANK_MAP = { SELATAN: 0, TENGAH: 1, UTARA: 2, OTHER: 3 };
const ROSTER_UNIT_CLUSTER_FALLBACK = {
    SELATAN: new Set(['LT2622', 'LT2535', 'LT2530', 'WT2623', 'WT2636', 'WT2620', 'PS']),
    TENGAH: new Set(['LT2514', 'LT2518', 'LT52506', 'WT2645', 'WT2520', 'PT', 'PR']),
    UTARA: new Set(['LT2515', 'LT2510', 'LT2525', 'LT2541', 'WT2640', 'WT52534', 'PU', 'HU'])
};

function resolveLtWtUnitCluster(unitObj, uKey, catRows = [], monthRoster = [], catKey = '') {
    const parseClusterText = (txt) => {
        const up = String(txt || '').toUpperCase();
        if (!up) return '';
        if (/SELATAN|SELTAN/.test(up)) return 'SELATAN';
        if (/TENGAH/.test(up)) return 'TENGAH';
        if (/UTARA/.test(up)) return 'UTARA';
        return '';
    };

    const cleanKey = String(uKey || canonicalizeRosterUnitKey(unitObj?.no_unit || '', catKey) || '').trim().toUpperCase();
    if (!cleanKey) return { cluster: 'OTHER', rank: ROSTER_CLUSTER_RANK_MAP.OTHER };

    // 1. Cek kolom lokasi baris batangan unit pada catRows lalu monthRoster
    const scanSources = [catRows, monthRoster];
    for (const src of scanSources) {
        if (!Array.isArray(src)) continue;
        for (const r of src) {
            if (!r || isExplicitRosterSpareUnit(r.unit)) continue;
            const rk = canonicalizeRosterUnitKey(r.unit, catKey);
            if (rk !== cleanKey) continue;
            const hit = parseClusterText(r.lokasi);
            if (hit) return { cluster: hit, rank: ROSTER_CLUSTER_RANK_MAP[hit] };
        }
    }

    // 2. Cek DEFAULT_LTWT_ZONES
    if (typeof DEFAULT_LTWT_ZONES !== 'undefined' && Array.isArray(DEFAULT_LTWT_ZONES)) {
        for (const zone of DEFAULT_LTWT_ZONES) {
            const zKey = String(zone?.key || '').trim().toUpperCase();
            if (zKey !== 'SELATAN' && zKey !== 'TENGAH' && zKey !== 'UTARA') continue;
            const found = (zone.units || []).some(u => canonicalizeRosterUnitKey(u?.code || '') === cleanKey);
            if (found) return { cluster: zKey, rank: ROSTER_CLUSTER_RANK_MAP[zKey] };
        }
    }

    // 3. Cek fallback daftar unit & bay area bawaan
    for (const clusterName of ['SELATAN', 'TENGAH', 'UTARA']) {
        if (ROSTER_UNIT_CLUSTER_FALLBACK[clusterName].has(cleanKey)) {
            return { cluster: clusterName, rank: ROSTER_CLUSTER_RANK_MAP[clusterName] };
        }
    }

    // 4. Cek deskripsi area unit bila menyebut nama kluster
    const descHit = parseClusterText(unitObj?.model_tipe || unitObj?.area || '');
    if (descHit) return { cluster: descHit, rank: ROSTER_CLUSTER_RANK_MAP[descHit] };

    return { cluster: 'OTHER', rank: ROSTER_CLUSTER_RANK_MAP.OTHER };
}

function getSparePermitTiaRank(spareRow, catKey = '') {
    if (!spareRow) return 2;
    const mp = typeof findManpowerForRosterRow === 'function'
        ? findManpowerForRosterRow(spareRow)
        : (Array.isArray(manpowerState)
            ? manpowerState.find(m => String(m?.nrp || '').trim().toLowerCase() === String(spareRow.nrp || '').trim().toLowerCase())
            : null);
    if (!mp) return 2;

    let badge = '';
    if (typeof getManpowerTiaBadgeType === 'function') {
        badge = String(getManpowerTiaBadgeType(mp, spareRow.jabatan || '') || '').trim().toUpperCase();
    } else if (mp.docs && typeof isActivePermitTiaDate === 'function' && isActivePermitTiaDate(mp.docs.PERMIT_TIA)) {
        badge = String(mp.docs.PERMIT_TIA_JENIS || mp.docs.tia_jenis || 'TIA').trim().toUpperCase();
    }

    if (!badge) return 2; // Non-TIA / expired
    if (badge === 'TIA') return 0; // Prioritas tertinggi: Permit TIA reguler (bukan TIA ELF)
    if (badge.includes('ELF')) return 1; // Prioritas kedua bila tidak ada TIA reguler
    return 0;
}

function autoFillVacantUnitsWithSparesForMonth(year, monthIdx, ymKey, daysInMonth, subMenuKey, touchedRows) {
    const emptyRes = { totalFilledSlots: 0, filledUnitCount: 0, touchedSpareCount: 0 };
    if (!Array.isArray(touchedRows) || touchedRows.length === 0) return emptyRes;

    const normScope = ROSTER_SUBMENU_CONFIG[subMenuKey] ? subMenuKey : 'all';
    const targetCategories = normScope === 'all'
        ? Object.keys(ROSTER_SUBMENU_CONFIG).filter(k => k !== 'all' && ROSTER_SUBMENU_CONFIG[k]?.usesUnit)
        : (ROSTER_SUBMENU_CONFIG[normScope]?.usesUnit ? [normScope] : []);
    if (targetCategories.length === 0) return emptyRes;

    const touchedRowsSet = new Set(touchedRows.map(r => r?.id).filter(id => id !== undefined && id !== null));
    const monthRoster = rosterState.filter(r =>
        r && (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true)
    );

    let totalFilledSlots = 0;
    const filledUnitNames = new Set();
    const touchedSpareIds = new Set();

    targetCategories.forEach(catKey => {
        const cfg = ROSTER_SUBMENU_CONFIG[catKey];
        if (!cfg || !cfg.usesUnit) return;

        const catRows = monthRoster.filter(r => matchesRosterSubMenu(r.jabatan, catKey));
        if (catRows.length === 0) return;

        const scopedUnits = getScopedUnitsForRosterSubMenu(catKey, catRows);
        if (!Array.isArray(scopedUnits) || scopedUnits.length === 0) return;

        const useTiaClusterPriority = ROSTER_TIA_CLUSTER_CATEGORIES.has(catKey);
        const unitClusterByKey = new Map();
        if (useTiaClusterPriority) {
            scopedUnits.forEach(u => {
                const uk = canonicalizeRosterUnitKey(u.no_unit, catKey);
                if (uk) unitClusterByKey.set(uk, resolveLtWtUnitCluster(u, uk, catRows, monthRoster, catKey));
            });
        }

        const spareTiaRankById = new Map();
        if (useTiaClusterPriority) {
            catRows.forEach(r => {
                if (touchedRowsSet.has(r.id) && isExplicitRosterSpareUnit(r.unit)) {
                    spareTiaRankById.set(r.id, getSparePermitTiaRank(r, catKey));
                }
            });
        }

        // Prioritaskan unit yang memiliki operator batangan (yang kemungkinan sedang OFF/cuti),
        // dan untuk LTWT/Oilman/Washingman urutkan kluster Selatan -> Tengah -> Utara
        const batanganUnitKeys = new Set();
        catRows.forEach(r => {
            if (!isExplicitRosterSpareUnit(r.unit)) {
                const bk = canonicalizeRosterUnitKey(r.unit, catKey);
                if (bk) batanganUnitKeys.add(bk);
            }
        });
        const orderedUnits = [...scopedUnits].sort((a, b) => {
            const keyA = canonicalizeRosterUnitKey(a.no_unit, catKey);
            const keyB = canonicalizeRosterUnitKey(b.no_unit, catKey);
            const aHas = batanganUnitKeys.has(keyA) ? 0 : 1;
            const bHas = batanganUnitKeys.has(keyB) ? 0 : 1;
            if (useTiaClusterPriority) {
                const rankA = unitClusterByKey.get(keyA)?.rank ?? ROSTER_CLUSTER_RANK_MAP.OTHER;
                const rankB = unitClusterByKey.get(keyB)?.rank ?? ROSTER_CLUSTER_RANK_MAP.OTHER;
                // Selatan selalu diprioritaskan penuh lebih dulu sebelum Tengah & Utara
                if (rankA !== rankB) return rankA - rankB;
            }
            return aHas - bHas;
        });

        const haulingWtKeysForWashman = catKey === 'washingman'
            ? getHaulingWtUnitKeysForRosterAlert(monthRoster)
            : new Set();

        const rowIndexMap = new Map();
        catRows.forEach((r, idx) => rowIndexMap.set(r.id, idx));

        const assignCountByRowId = new Map();
        const lastAssignedByRowId = new Map(); // id -> { day, shiftNum, uKey }

        for (let d = 1; d <= daysInMonth; d++) {
            const coverageCount = {}; // { [uKey]: { 1: n, 2: n } }
            const availableSparesByShift = { 1: [], 2: [] };
            const usedSpareIdsToday = new Set();

            catRows.forEach(r => {
                const rawCode = String(r.scheduleByMonth?.[ymKey]?.[d] || '').trim().toUpperCase();
                if (!rawCode || rawCode === '-') return;
                const shiftNum = getRosterCodeShiftNumber(rawCode);
                if (shiftNum !== 1 && shiftNum !== 2) return;

                const effUnit = typeof getRosterUnitForDate === 'function'
                    ? getRosterUnitForDate(r, ymKey, d)
                    : (r.unit || '-');
                const effIsSpare = typeof isRosterSpareUnit === 'function'
                    ? (isRosterSpareUnit(effUnit) || isExplicitRosterSpareUnit(effUnit))
                    : (!effUnit || effUnit === '-');

                if (!effIsSpare) {
                    const uKey = canonicalizeRosterUnitKey(effUnit, catKey);
                    if (uKey) {
                        if (!coverageCount[uKey]) coverageCount[uKey] = { 1: 0, 2: 0 };
                        coverageCount[uKey][shiftNum] += 1;
                    }
                    return;
                }

                // Hanya tarik SPARE/STB yang termasuk baris baru hasil generate
                if (touchedRowsSet.has(r.id) && isExplicitRosterSpareUnit(r.unit)) {
                    availableSparesByShift[shiftNum].push(r);
                }
            });

            if (availableSparesByShift[1].length === 0 && availableSparesByShift[2].length === 0) {
                continue;
            }

            const mobileUnits = [];
            const workshopUnits = [];
            let maxUnitSlots = 1;
            let maxWsSlots = 0;
            orderedUnits.forEach(u => {
                const uk = canonicalizeRosterUnitKey(u.no_unit, catKey);
                if (!uk) return;
                const q = getRosterUnitAutoGenTargetQuota(uk, u, catKey);
                if (q.targetQuota <= 0) return;
                if (q.isWorkshop) {
                    workshopUnits.push({ u, uk, q });
                    if (q.targetQuota > maxWsSlots) maxWsSlots = q.targetQuota;
                } else {
                    mobileUnits.push({ u, uk, q });
                    if (q.targetQuota > maxUnitSlots) maxUnitSlots = q.targetQuota;
                }
            });

            const fillBucketToLevel = (entries, levelFn) => {
                if (!entries.length) return;
                // Prioritas Shift 1 di semua entri terlebih dahulu, baru Shift 2
                [1, 2].forEach(shiftNum => {
                    entries.forEach(({ u, uk: uKey, q }) => {
                        const skipShift2 = catKey === 'operator-exca-dozer'
                            || ROSTER_ALERT_SHIFT1_ONLY_UNITS.has(uKey)
                            || (catKey === 'washingman' && haulingWtKeysForWashman.has(uKey))
                            || (catKey === 'rigger-lowboy' && isHelperLowboyUnitForRosterAlert(u, uKey, monthRoster));
                        if (shiftNum === 2 && skipShift2) return;

                        const unitCluster = useTiaClusterPriority ? (unitClusterByKey.get(uKey)?.cluster || 'OTHER') : 'OTHER';
                        const needed = levelFn(q);
                        if (needed <= 0) return;

                        let curCount = coverageCount[uKey]?.[shiftNum] || 0;
                        while (curCount < needed) {
                            const candidates = availableSparesByShift[shiftNum].filter(sp =>
                                !usedSpareIdsToday.has(sp.id) && isSpareCompatibleWithVacantUnit(sp, u, catKey)
                            );
                            if (candidates.length === 0) break;

                            candidates.sort((a, b) => {
                                if (useTiaClusterPriority) {
                                    const tiaA = spareTiaRankById.get(a.id) ?? 2;
                                    const tiaB = spareTiaRankById.get(b.id) ?? 2;
                                    if (unitCluster === 'SELATAN' && tiaA !== tiaB) return tiaA - tiaB;
                                }
                                const lastA = lastAssignedByRowId.get(a.id);
                                const lastB = lastAssignedByRowId.get(b.id);
                                const contA = (lastA && lastA.day === d - 1 && lastA.shiftNum === shiftNum && lastA.uKey === uKey) ? 0 : 1;
                                const contB = (lastB && lastB.day === d - 1 && lastB.shiftNum === shiftNum && lastB.uKey === uKey) ? 0 : 1;
                                if (contA !== contB) return contA - contB;
                                const loadA = assignCountByRowId.get(a.id) || 0;
                                const loadB = assignCountByRowId.get(b.id) || 0;
                                if (loadA !== loadB) return loadA - loadB;
                                if (useTiaClusterPriority && unitCluster !== 'SELATAN') {
                                    const tiaA = spareTiaRankById.get(a.id) ?? 2;
                                    const tiaB = spareTiaRankById.get(b.id) ?? 2;
                                    if (tiaA !== tiaB) return tiaB - tiaA;
                                }
                                return (rowIndexMap.get(a.id) || 0) - (rowIndexMap.get(b.id) || 0);
                            });

                            const chosen = candidates[0];
                            if (!chosen.scheduleByMonth) chosen.scheduleByMonth = {};
                            if (!chosen.scheduleByMonth[ymKey]) chosen.scheduleByMonth[ymKey] = {};

                            const resolvedCode = resolveRosterCodeForUnitAndShift(u.no_unit, shiftNum, chosen.jabatan, catKey);
                            if (resolvedCode) {
                                chosen.scheduleByMonth[ymKey][d] = resolvedCode;
                                if (chosen.unitByMonth?.[ymKey]?.[d] !== undefined) delete chosen.unitByMonth[ymKey][d];
                            } else if (typeof setRosterUnitForDate === 'function') {
                                setRosterUnitForDate(chosen, ymKey, d, u.no_unit);
                            }

                            usedSpareIdsToday.add(chosen.id);
                            if (!coverageCount[uKey]) coverageCount[uKey] = { 1: 0, 2: 0 };
                            coverageCount[uKey][shiftNum] += 1;
                            curCount += 1;
                            assignCountByRowId.set(chosen.id, (assignCountByRowId.get(chosen.id) || 0) + 1);
                            lastAssignedByRowId.set(chosen.id, { day: d, shiftNum, uKey });
                            totalFilledSlots += 1;
                            filledUnitNames.add(String(u.no_unit || uKey).trim().toUpperCase());
                            touchedSpareIds.add(chosen.id);
                        }
                    });
                });
            };

            // Tahap 1: penuhi UNIT bergerak minimal 1 MP terlebih dahulu
            fillBucketToLevel(mobileUnits, (q) => Math.min(1, q.targetQuota));
            // Tahap 2: penuhi UNIT bergerak sampai seluruh slot template terpenuhi (OM1+OM2 / WM1+WM2 / RIG1+RIG2)
            for (let lvl = 2; lvl <= maxUnitSlots; lvl++) {
                fillBucketToLevel(mobileUnits, (q) => Math.min(lvl, q.targetQuota));
            }
            // Tahap 3: setelah UNIT penuh, baru penuhi WORKSHOP/AREA bertahap level demi level
            for (let lvl = 1; lvl <= maxWsSlots; lvl++) {
                fillBucketToLevel(workshopUnits, (q) => Math.min(lvl, q.targetQuota));
            }
        }
    });

    return {
        totalFilledSlots,
        filledUnitCount: filledUnitNames.size,
        touchedSpareCount: touchedSpareIds.size
    };
}

let _pendingRosterAutoGenCtx = null;

const ROSTER_CUTI_MONTH_MAP = {
    jan: 0, januari: 0, january: 0,
    feb: 1, februari: 1, february: 1,
    mar: 2, maret: 2, march: 2,
    apr: 3, april: 3,
    mei: 4, may: 4,
    jun: 5, juni: 5, june: 5,
    jul: 6, juli: 6, july: 6,
    agu: 7, agt: 7, agustus: 7, aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    okt: 9, oktober: 9, oct: 9, october: 9,
    nov: 10, november: 10,
    des: 11, desember: 11, dec: 11, december: 11
};

function normalizeRosterCutiNrp(raw) {
    let s = String(raw === null || raw === undefined ? '' : raw).trim();
    if (/^\d+\.0+$/.test(s)) s = s.replace(/\.0+$/, '');
    return s;
}

function makeRosterCutiDateObj(y, m, d) {
    const yy = Number(y);
    const mm = Number(m);
    const dd = Number(d);
    if (!Number.isInteger(yy) || !Number.isInteger(mm) || !Number.isInteger(dd)) return null;
    if (yy < 1990 || yy > 2100 || mm < 0 || mm > 11 || dd < 1 || dd > 31) return null;
    const utcMs = Date.UTC(yy, mm, dd);
    const check = new Date(utcMs);
    if (check.getUTCFullYear() !== yy || check.getUTCMonth() !== mm || check.getUTCDate() !== dd) return null;
    return {
        y: yy,
        m: mm,
        d: dd,
        utcMs,
        iso: `${yy}-${String(mm + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
    };
}

function parseRosterCutiDateCell(rawVal) {
    if (rawVal === null || rawVal === undefined || rawVal === '') return null;
    if (rawVal instanceof Date && !isNaN(rawVal.getTime())) {
        return makeRosterCutiDateObj(rawVal.getFullYear(), rawVal.getMonth(), rawVal.getDate());
    }
    if (typeof rawVal === 'number' && Number.isFinite(rawVal) && rawVal > 20000) {
        if (typeof XLSX !== 'undefined' && XLSX.SSF && typeof XLSX.SSF.parse_date_code === 'function') {
            const p = XLSX.SSF.parse_date_code(rawVal);
            if (p && p.y && p.m && p.d) return makeRosterCutiDateObj(p.y, p.m - 1, p.d);
        }
        const excelEpochMs = Date.UTC(1899, 11, 30) + Math.floor(rawVal) * 86400000;
        const dt = new Date(excelEpochMs);
        return makeRosterCutiDateObj(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
    }

    const s = String(rawVal).trim();
    if (!s || s === '-') return null;

    // Angka string serial Excel
    if (/^\d{5}(?:\.\d+)?$/.test(s)) {
        const num = Number(s);
        if (num > 20000) return parseRosterCutiDateCell(num);
    }

    // Format ISO: YYYY-MM-DD / YYYY/MM/DD
    let m = s.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})(?:[T\s].*)?$/);
    if (m) return makeRosterCutiDateObj(Number(m[1]), Number(m[2]) - 1, Number(m[3]));

    // Format Indonesia: DD/MM/YYYY atau DD-MM-YYYY atau DD.MM.YYYY
    m = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
    if (m) {
        const dd = Number(m[1]);
        const mm = Number(m[2]);
        let yy = Number(m[3]);
        if (yy < 100) yy += 2000;
        return makeRosterCutiDateObj(yy, mm - 1, dd);
    }

    // Format nama bulan Indonesia / Inggris: "5 Jan 2027", "12 Januari 2027", "15-Des-2026"
    m = s.match(/^(\d{1,2})[\s\-\/\.]+([A-Za-z]+)[\s\-\/\.]+(\d{2,4})$/);
    if (m) {
        const dd = Number(m[1]);
        const monKey = m[2].toLowerCase();
        let yy = Number(m[3]);
        if (yy < 100) yy += 2000;
        if (Object.prototype.hasOwnProperty.call(ROSTER_CUTI_MONTH_MAP, monKey)) {
            return makeRosterCutiDateObj(yy, ROSTER_CUTI_MONTH_MAP[monKey], dd);
        }
    }

    return null;
}

function parseRosterInduksiCell(rawVal, endDateObj) {
    if (rawVal === null || rawVal === undefined || rawVal === '') return [];
    if (rawVal instanceof Date || (typeof rawVal === 'number' && rawVal > 20000)) {
        const parsed = parseRosterCutiDateCell(rawVal);
        return parsed ? [parsed] : [];
    }
    const rawStr = String(rawVal).trim();
    if (!rawStr || /^(-|0|tidak|no|n|false)$/i.test(rawStr)) return [];

    // Format jumlah hari kecil (1..5), mis. "1", "2", "1 hari"
    const countMatch = rawStr.match(/^([1-5])(?:\s*hari)?$/i);
    if (countMatch && endDateObj) {
        const nDays = Number(countMatch[1]);
        const out = [];
        for (let k = 1; k <= nDays; k++) {
            const dt = new Date(endDateObj.utcMs + k * 86400000);
            const obj = makeRosterCutiDateObj(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
            if (obj) out.push(obj);
        }
        return out;
    }

    // Format penanda teks ("YA", "YES", "INDK", "INDUKSI", dll.) -> 1 hari setelah Tgl Akhir cuti
    if (/^(ya|yes|y|true|indk|induksi|ok|ada)$/i.test(rawStr) && endDateObj) {
        const dt = new Date(endDateObj.utcMs + 86400000);
        const obj = makeRosterCutiDateObj(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
        return obj ? [obj] : [];
    }

    // Format satu atau beberapa tanggal eksplisit dipisah koma / titik koma / "&" / baris baru
    const parts = rawStr.split(/[,;&\n|]+/).map(p => p.trim()).filter(Boolean);
    const out = [];
    const seen = new Set();
    parts.forEach(p => {
        const dt = parseRosterCutiDateCell(p);
        if (dt && !seen.has(dt.iso)) {
            seen.add(dt.iso);
            out.push(dt);
        }
    });
    return out;
}

function downloadRosterCutiExcelTemplate() {
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }
    const headers = ['NRP', 'Nama', 'Tgl Mulai', 'Tgl Akhir', 'Induksi'];
    const ws = XLSX.utils.aoa_to_sheet([headers]);
    ws['!cols'] = [{ wch: 14 }, { wch: 28 }, { wch: 15 }, { wch: 15 }, { wch: 18 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Cuti');
    XLSX.writeFile(wb, 'Template_Cuti_Roster_PANTAU_SE.xlsx');
    showToast('Template Excel Cuti (NRP, Nama, Tgl Mulai, Tgl Akhir, Induksi) berhasil diunduh.', 'success');
}
if (typeof window !== 'undefined') window.downloadRosterCutiExcelTemplate = downloadRosterCutiExcelTemplate;

function parseRosterCutiExcelArrayBuffer(arrayBuffer) {
    if (typeof XLSX === 'undefined') {
        throw new Error('Library Excel (SheetJS) belum termuat.');
    }
    const wb = XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' });
    const firstSheetName = wb.SheetNames?.[0];
    if (!firstSheetName) return [];
    const ws = wb.Sheets[firstSheetName];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
    if (!Array.isArray(aoa) || aoa.length === 0) return [];

    // Deteksi baris header & indeks kolom
    let headerIdx = -1;
    let colMap = { nrp: 0, nama: 1, mulai: 2, akhir: 3, induksi: 4 };
    for (let r = 0; r < Math.min(aoa.length, 10); r++) {
        const row = Array.isArray(aoa[r]) ? aoa[r] : [];
        const normCells = row.map(c => String(c || '').trim().toLowerCase().replace(/[\s_\-\.]+/g, ' '));
        const nrpIdx = normCells.findIndex(c => c === 'nrp' || c.includes('nrp'));
        const mulaiIdx = normCells.findIndex(c => c.includes('mulai') || c.includes('start') || c === 'tgl awal');
        const akhirIdx = normCells.findIndex(c => c.includes('akhir') || c.includes('selesai') || c.includes('end'));
        if (nrpIdx >= 0 && (mulaiIdx >= 0 || akhirIdx >= 0)) {
            headerIdx = r;
            colMap = {
                nrp: nrpIdx,
                nama: normCells.findIndex(c => c.includes('nama') || c.includes('name')),
                mulai: mulaiIdx >= 0 ? mulaiIdx : 2,
                akhir: akhirIdx >= 0 ? akhirIdx : 3,
                induksi: normCells.findIndex(c => c.includes('induk') || c === 'indk')
            };
            break;
        }
    }

    const startRow = headerIdx >= 0 ? headerIdx + 1 : 0;
    const entries = [];
    for (let r = startRow; r < aoa.length; r++) {
        const row = Array.isArray(aoa[r]) ? aoa[r] : [];
        const nrp = normalizeRosterCutiNrp(row[colMap.nrp]);
        if (!nrp) continue;
        // Lewati jika ternyata baris header tanpa NRP numerik/kode valid
        if (nrp.toLowerCase() === 'nrp') continue;

        const nama = colMap.nama >= 0 ? String(row[colMap.nama] || '').trim() : '';
        let startDate = parseRosterCutiDateCell(row[colMap.mulai]);
        let endDate = parseRosterCutiDateCell(row[colMap.akhir]);
        if (startDate && !endDate) endDate = startDate;
        if (!startDate && endDate) startDate = endDate;
        if (startDate && endDate && endDate.utcMs < startDate.utcMs) {
            const tmp = startDate;
            startDate = endDate;
            endDate = tmp;
        }

        const rawInduksi = colMap.induksi >= 0 ? row[colMap.induksi] : '';
        const induksiDates = parseRosterInduksiCell(rawInduksi, endDate);
        if (!startDate && !endDate && induksiDates.length === 0) continue;

        entries.push({
            nrp,
            nrpKey: nrp.toLowerCase(),
            nama,
            startDate,
            endDate,
            induksiDates,
            rawInduksi: String(rawInduksi ?? '').trim()
        });
    }
    return entries;
}

function applyRosterCutiEntriesToMonth(year, monthIdx, ymKey, daysInMonth, touchedRows, cutiEntries) {
    const emptyRes = { matchedEmployeesCount: 0, totalCutiDays: 0, totalInduksiDays: 0 };
    if (!Array.isArray(touchedRows) || !touchedRows.length) return emptyRes;
    if (!Array.isArray(cutiEntries) || !cutiEntries.length) return emptyRes;

    const rowsByNrp = new Map();
    touchedRows.forEach(row => {
        const key = normalizeRosterCutiNrp(row?.nrp).toLowerCase();
        if (!key || key === '-') return;
        if (!rowsByNrp.has(key)) rowsByNrp.set(key, []);
        rowsByNrp.get(key).push(row);
    });

    const matchedIds = new Set();
    let totalCutiDays = 0;
    let totalInduksiDays = 0;

    cutiEntries.forEach(entry => {
        const targetRows = rowsByNrp.get(entry.nrpKey);
        if (!targetRows || !targetRows.length) return;

        targetRows.forEach(row => {
            if (!row.scheduleByMonth) row.scheduleByMonth = {};
            if (!row.scheduleByMonth[ymKey]) row.scheduleByMonth[ymKey] = {};
            let touchedThisEntry = false;

            if (entry.startDate && entry.endDate) {
                for (let ms = entry.startDate.utcMs; ms <= entry.endDate.utcMs; ms += 86400000) {
                    const dt = new Date(ms);
                    if (dt.getUTCFullYear() === year && dt.getUTCMonth() === monthIdx) {
                        const day = dt.getUTCDate();
                        if (day >= 1 && day <= daysInMonth) {
                            row.scheduleByMonth[ymKey][day] = 'CUTI';
                            if (row.unitByMonth?.[ymKey]?.[day] !== undefined) {
                                delete row.unitByMonth[ymKey][day];
                            }
                            totalCutiDays += 1;
                            touchedThisEntry = true;
                        }
                    }
                }
            }

            (entry.induksiDates || []).forEach(ind => {
                if (ind && ind.y === year && ind.m === monthIdx && ind.d >= 1 && ind.d <= daysInMonth) {
                    row.scheduleByMonth[ymKey][ind.d] = 'INDK';
                    if (row.unitByMonth?.[ymKey]?.[ind.d] !== undefined) {
                        delete row.unitByMonth[ymKey][ind.d];
                    }
                    totalInduksiDays += 1;
                    touchedThisEntry = true;
                }
            });

            if (touchedThisEntry) matchedIds.add(row.id);
        });
    });

    return {
        matchedEmployeesCount: matchedIds.size,
        totalCutiDays,
        totalInduksiDays
    };
}

function ensureRosterAutoGenModalDom() {
    let modal = document.getElementById('modal-roster-autogen');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-roster-autogen';
    modal.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-black/50 backdrop-blur-[2px] p-3 sm:p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" onclick="event.stopPropagation()">
            <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-wand-magic-sparkles text-sm"></i>
                    </div>
                    <div class="min-w-0">
                        <h3 class="text-sm font-bold text-gray-900 truncate">Buat Roster Otomatis</h3>
                        <p id="roster-autogen-subtitle" class="text-[11px] text-gray-500 truncate mt-0.5">-</p>
                    </div>
                </div>
                <button type="button" onclick="closeRosterAutoGenModal()"
                    class="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors shrink-0">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>

            <div class="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
                <div class="rounded-xl border border-teal-100 bg-teal-50/50 p-3.5 space-y-1.5 text-[11px] text-gray-700 leading-relaxed">
                    <p id="roster-autogen-info-line1">-</p>
                    <p>&bull; Pola fleksibel otomatis: <strong>6 DWS + 7 NWS</strong> atau <strong>7 DWS + 6 NWS</strong> + OFF dengan <strong>prioritas pemenuhan Shift 1 terlebih dahulu sebelum Shift 2</strong> agar Shift 2 tidak over saat Shift 1 kekurangan.</p>
                    <p>&bull; Otomatis isi unit kosong: <strong>SPARE / STB</strong> memprioritaskan <strong>seluruh UNIT bergerak dulu</strong> sesuai slot template Roster Daily (<code>OM</code>/<code>WM</code>/<code>RIG</code>/<code>OPT</code>/<code>DRV</code>), baru kemudian memenuhi <strong>WORKSHOP / AREA</strong> bertahap.</p>
                    <p>&bull; Prioritas Permit TIA (LT &amp; WT, Oilman, Washingman): SPARE ber-Permit <strong>TIA</strong> (bukan TIA ELF) diprioritaskan ke <strong>Kluster Selatan</strong>, lalu sisanya ke Tengah &amp; Utara.</p>
                </div>

                <div class="rounded-xl border border-gray-200 bg-white p-3.5 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h4 class="text-xs font-bold text-gray-800">Upload Data Cuti &amp; Induksi (Opsional)</h4>
                            <p class="text-[10.5px] text-gray-500 mt-0.5">Format kolom: <span class="font-mono font-semibold text-gray-700">NRP, Nama, Tgl Mulai, Tgl Akhir, Induksi</span></p>
                        </div>
                        <button type="button" onclick="downloadRosterCutiExcelTemplate()"
                            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[10.5px] font-semibold transition-colors">
                            <i class="fa-solid fa-download text-teal-600 text-[10px]"></i>
                            <span>Download Template</span>
                        </button>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <label for="roster-autogen-cuti-file"
                            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-[11px] font-semibold cursor-pointer transition-colors">
                            <i class="fa-solid fa-file-excel text-emerald-400"></i>
                            <span id="roster-autogen-cuti-btn-label">Pilih File Excel Cuti</span>
                        </label>
                        <input id="roster-autogen-cuti-file" type="file" accept=".xlsx,.xls,.csv" class="hidden" onchange="handleRosterCutiFileChange(event)">
                        <span id="roster-autogen-cuti-filename" class="text-[11px] text-gray-500 truncate max-w-[230px]">Belum ada file dipilih (lewati jika tanpa cuti)</span>
                        <button type="button" id="btn-roster-autogen-cuti-clear" onclick="confirmClearRosterAutoGenCutiFile()"
                            class="hidden items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-[10.5px] font-semibold transition-colors">
                            <i class="fa-solid fa-trash-can text-[10px]"></i>
                            <span>Hapus</span>
                        </button>
                    </div>

                    <p class="text-[10px] text-gray-400 leading-normal">
                        Kolom <strong class="text-gray-600">Induksi</strong> boleh diisi tanggal (mis. <span class="font-mono">19/01/2027</span>), jumlah hari setelah cuti (mis. <span class="font-mono">1</span> atau <span class="font-mono">2</span>), <span class="font-mono">YA</span>, atau dikosongkan.
                    </p>

                    <div id="roster-autogen-cuti-preview" class="hidden space-y-2"></div>
                </div>

                <div class="rounded-xl border border-gray-200 bg-white p-3.5 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h4 class="text-xs font-bold text-gray-800">Upload Data Training (Opsional)</h4>
                            <p class="text-[10.5px] text-gray-500 mt-0.5">Format kolom: <span class="font-mono font-semibold text-gray-700">NRP, Nama, Tgl Mulai, Tgl Selesai</span></p>
                        </div>
                        <button type="button" onclick="downloadRosterTrainingExcelTemplate()"
                            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[10.5px] font-semibold transition-colors">
                            <i class="fa-solid fa-download text-teal-600 text-[10px]"></i>
                            <span>Download Template</span>
                        </button>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <label for="roster-autogen-training-file"
                            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-[11px] font-semibold cursor-pointer transition-colors">
                            <i class="fa-solid fa-file-excel text-yellow-400"></i>
                            <span id="roster-autogen-training-btn-label">Pilih File Excel Training</span>
                        </label>
                        <input id="roster-autogen-training-file" type="file" accept=".xlsx,.xls,.csv" class="hidden" onchange="handleRosterTrainingFileChange(event)">
                        <span id="roster-autogen-training-filename" class="text-[11px] text-gray-500 truncate max-w-[230px]">Belum ada file dipilih (lewati jika tanpa training)</span>
                        <button type="button" id="btn-roster-autogen-training-clear" onclick="confirmClearRosterAutoGenTrainingFile()"
                            class="hidden items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-[10.5px] font-semibold transition-colors">
                            <i class="fa-solid fa-trash-can text-[10px]"></i>
                            <span>Hapus</span>
                        </button>
                    </div>
                    <div id="roster-autogen-training-preview" class="hidden space-y-2"></div>
                </div>
            </div>

            <div class="px-5 py-3.5 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-2 shrink-0">
                <button type="button" onclick="closeRosterAutoGenModal()"
                    class="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold transition-colors">
                    Batal
                </button>
                <button type="button" id="btn-roster-autogen-confirm" onclick="confirmExecuteRosterAutoGen()"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold shadow-sm transition-colors">
                    <i class="fa-solid fa-wand-magic-sparkles text-[11px]"></i>
                    <span>Ya, Buat Roster</span>
                </button>
            </div>
        </div>
    `;
    modal.addEventListener('click', () => closeRosterAutoGenModal());
    document.body.appendChild(modal);
    return modal;
}

function renderRosterAutoGenCutiPreview() {
    const previewEl = document.getElementById('roster-autogen-cuti-preview');
    const fileNameEl = document.getElementById('roster-autogen-cuti-filename');
    const btnLabelEl = document.getElementById('roster-autogen-cuti-btn-label');
    const clearBtn = document.getElementById('btn-roster-autogen-cuti-clear');
    if (!previewEl) return;

    const ctx = _pendingRosterAutoGenCtx;
    const entries = ctx?.cutiEntries || [];
    const hasFile = Boolean(ctx && ctx.fileName);

    if (fileNameEl) fileNameEl.textContent = hasFile ? ctx.fileName : 'Belum ada file dipilih (lewati jika tanpa cuti)';
    if (btnLabelEl) btnLabelEl.textContent = hasFile ? 'Ganti File Excel Cuti' : 'Pilih File Excel Cuti';
    if (clearBtn) {
        clearBtn.classList.toggle('hidden', !hasFile);
        clearBtn.classList.toggle('inline-flex', hasFile);
    }

    if (!entries.length) {
        previewEl.classList.add('hidden');
        previewEl.innerHTML = '';
        return;
    }

    const sourceNrpSet = new Set(
        (ctx.sourceInfo?.sourceRows || []).map(r => normalizeRosterCutiNrp(r?.nrp).toLowerCase()).filter(Boolean)
    );
    const fmtIsoShort = (dObj) => dObj ? `${String(dObj.d).padStart(2, '0')}/${String(dObj.m + 1).padStart(2, '0')}/${dObj.y}` : '-';

    let matchedCount = 0;
    let totalMonthCutiDays = 0;
    let totalMonthIndkDays = 0;
    const previewRowsHtml = entries.map(e => {
        const isMatched = sourceNrpSet.has(e.nrpKey);
        if (isMatched) matchedCount += 1;
        if (isMatched && e.startDate && e.endDate) {
            for (let ms = e.startDate.utcMs; ms <= e.endDate.utcMs; ms += 86400000) {
                const dt = new Date(ms);
                if (dt.getUTCFullYear() === ctx.year && dt.getUTCMonth() === ctx.monthIdx) {
                    totalMonthCutiDays += 1;
                }
            }
        }
        if (isMatched) {
            (e.induksiDates || []).forEach(ind => {
                if (ind && ind.y === ctx.year && ind.m === ctx.monthIdx) totalMonthIndkDays += 1;
            });
        }
        const indLabel = (e.induksiDates || []).length > 0
            ? e.induksiDates.map(fmtIsoShort).join(', ')
            : '-';
        const statusBadge = isMatched
            ? '<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9.5px] font-bold">Cocok</span>'
            : '<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[9.5px] font-semibold">NRP tdk ditemukan</span>';
        return `
            <tr class="border-t border-gray-100 ${isMatched ? '' : 'bg-amber-50/30'}">
                <td class="py-1.5 px-2 font-mono text-[10px] text-gray-800 whitespace-nowrap">${escapeHtml(e.nrp)}</td>
                <td class="py-1.5 px-2 text-[10px] text-gray-700 truncate max-w-[140px]">${escapeHtml(e.nama || '-')}</td>
                <td class="py-1.5 px-2 font-mono text-[10px] text-gray-600 whitespace-nowrap">${fmtIsoShort(e.startDate)}</td>
                <td class="py-1.5 px-2 font-mono text-[10px] text-gray-600 whitespace-nowrap">${fmtIsoShort(e.endDate)}</td>
                <td class="py-1.5 px-2 font-mono text-[10px] text-amber-700 whitespace-nowrap">${escapeHtml(indLabel)}</td>
                <td class="py-1.5 px-2 text-right whitespace-nowrap">${statusBadge}</td>
            </tr>
        `;
    }).join('');

    previewEl.classList.remove('hidden');
    previewEl.innerHTML = `
        <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-bold">${entries.length} baris dibaca</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">${matchedCount} NRP cocok</span>
            <span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-bold">${totalMonthCutiDays} hari CUTI</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold">${totalMonthIndkDays} hari INDK</span>
        </div>
        <div class="rounded-lg border border-gray-200 overflow-x-auto max-h-40 overflow-y-auto">
            <table class="w-full text-left border-collapse min-w-[460px]">
                <thead class="bg-gray-50 text-[9.5px] font-semibold text-gray-500 sticky top-0">
                    <tr>
                        <th class="py-1.5 px-2">NRP</th>
                        <th class="py-1.5 px-2">Nama</th>
                        <th class="py-1.5 px-2">Mulai</th>
                        <th class="py-1.5 px-2">Akhir</th>
                        <th class="py-1.5 px-2">Induksi</th>
                        <th class="py-1.5 px-2 text-right">Status</th>
                    </tr>
                </thead>
                <tbody>${previewRowsHtml}</tbody>
            </table>
        </div>
    `;
}

function handleRosterCutiFileChange(event) {
    const file = event?.target?.files?.[0];
    if (!file || !_pendingRosterAutoGenCtx) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const entries = parseRosterCutiExcelArrayBuffer(e.target.result);
            if (!entries.length) {
                showToast('Tidak ada data cuti valid di file Excel tersebut. Pastikan kolom NRP, Tgl Mulai, dan Tgl Akhir terisi.', 'warning');
                return;
            }
            _pendingRosterAutoGenCtx.cutiEntries = entries;
            _pendingRosterAutoGenCtx.fileName = file.name;
            renderRosterAutoGenCutiPreview();
            showToast(`Berhasil membaca ${entries.length} baris data cuti dari ${file.name}.`, 'success');
        } catch (err) {
            console.error('Gagal membaca Excel cuti:', err);
            showToast('File Excel cuti gagal dibaca. Gunakan template yang tersedia.', 'error');
        }
    };
    reader.readAsArrayBuffer(file);
}
if (typeof window !== 'undefined') window.handleRosterCutiFileChange = handleRosterCutiFileChange;

function confirmClearRosterAutoGenCutiFile() {
    if (!_pendingRosterAutoGenCtx || !_pendingRosterAutoGenCtx.fileName) return;
    const clearFn = () => {
        if (!_pendingRosterAutoGenCtx) return;
        _pendingRosterAutoGenCtx.cutiEntries = [];
        _pendingRosterAutoGenCtx.fileName = '';
        const inp = document.getElementById('roster-autogen-cuti-file');
        if (inp) inp.value = '';
        renderRosterAutoGenCutiPreview();
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hapus File Cuti?',
            message: `Hapus file cuti <strong>${escapeHtml(_pendingRosterAutoGenCtx.fileName)}</strong> dari daftar generate roster?`,
            confirmText: 'Ya, Hapus',
            onConfirm: clearFn
        });
    } else {
        clearFn();
    }
}
if (typeof window !== 'undefined') window.confirmClearRosterAutoGenCutiFile = confirmClearRosterAutoGenCutiFile;

function openRosterAutoGenModal(ctx) {
    _pendingRosterAutoGenCtx = ctx;
    const modal = ensureRosterAutoGenModalDom();
    const subEl = document.getElementById('roster-autogen-subtitle');
    const line1El = document.getElementById('roster-autogen-info-line1');
    const inp = document.getElementById('roster-autogen-cuti-file');
    if (inp) inp.value = '';
    const trInp = document.getElementById('roster-autogen-training-file');
    if (trInp) trInp.value = '';
    if (subEl) subEl.textContent = `${ctx.targetPeriodLabel} (${ctx.subLabel})`;
    if (line1El) {
        line1El.innerHTML = `&bull; Acuan siklus: <strong>${ctx.sourceInfo.sourceRows.length} personil</strong> dari ${escapeHtml(ctx.prevPeriodLabel)}.`;
    }
    renderRosterAutoGenCutiPreview();
    if (typeof renderRosterAutoGenTrainingPreview === 'function') renderRosterAutoGenTrainingPreview();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeRosterAutoGenModal() {
    const modal = document.getElementById('modal-roster-autogen');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    _pendingRosterAutoGenCtx = null;
}
if (typeof window !== 'undefined') window.closeRosterAutoGenModal = closeRosterAutoGenModal;

async function confirmExecuteRosterAutoGen() {
    const ctx = _pendingRosterAutoGenCtx;
    if (!ctx) return;

    const btn = document.getElementById('btn-roster-autogen-confirm');
    if (btn) btn.disabled = true;

    try {
        const { year, monthIdx, ymKey, daysInMonth, subMenuKey, targetPeriodLabel, sourceInfo, cutiEntries, trainingEntries } = ctx;
        const touchedRows = [];
        const anchorMetaByRowId = new Map();

        sourceInfo.sourceRows.forEach(row => {
            if (!hasRosterRowEditAccess(row).allowed) return;
            if (!row.scheduleByMonth || typeof row.scheduleByMonth !== 'object') {
                row.scheduleByMonth = {};
            }
            if (row.unitByMonth && typeof row.unitByMonth === 'object' && row.unitByMonth[ymKey]) {
                delete row.unitByMonth[ymKey];
            }
            const anchorMeta = resolveRowCycleAnchorUtcMs(
                row,
                sourceInfo.prevYear,
                sourceInfo.prevMonthIdx,
                sourceInfo.prevYmKey
            );
            anchorMetaByRowId.set(row.id, anchorMeta);
            const newSched = buildScheduleFromCycleAnchor(
                anchorMeta.anchorUtcMs,
                year,
                monthIdx,
                6,
                anchorMeta.prevLastDayShift
            );
            row.scheduleByMonth[ymKey] = newSched;
            if (typeof detectOffDayFromSchedule === 'function') {
                const detectedOff = detectOffDayFromSchedule(year, monthIdx, newSched, daysInMonth);
                if (detectedOff && detectedOff !== '-') {
                    row.offDay = detectedOff;
                }
            }
            touchedRows.push(row);
        });

        if (!touchedRows.length) {
            showToast('Tidak ada baris dengan hak edit pada sub-menu ini.', 'warning');
            return;
        }

        // Urutan pipeline wajib: Optimasi Batangan -> Overlay Cuti/Induksi -> Penyeimbangan Shift 1 Dulu -> Auto-Isi SPARE/STB (2-Pass)
        const optRes = optimizeBatanganShiftPatternsForMonth(
            year,
            monthIdx,
            ymKey,
            daysInMonth,
            touchedRows,
            anchorMetaByRowId
        );

        const cutiRes = applyRosterCutiEntriesToMonth(
            year,
            monthIdx,
            ymKey,
            daysInMonth,
            touchedRows,
            cutiEntries || []
        );

        const trainingRes = (typeof applyRosterTrainingEntriesToMonth === 'function')
            ? applyRosterTrainingEntriesToMonth(year, monthIdx, ymKey, daysInMonth, touchedRows, trainingEntries || [])
            : { matchedEmployeesCount: 0, totalTrainingDays: 0 };

        const balRes = balanceShift1FirstPatternsForMonth(
            year,
            monthIdx,
            ymKey,
            daysInMonth,
            subMenuKey,
            touchedRows,
            anchorMetaByRowId
        );

        const autoFillRes = autoFillVacantUnitsWithSparesForMonth(
            year,
            monthIdx,
            ymKey,
            daysInMonth,
            subMenuKey,
            touchedRows
        );

        closeRosterAutoGenModal();

        if (typeof schedulePersistLocalCache === 'function') {
            schedulePersistLocalCache();
        }
        renderRosterTable();
        if (typeof scheduleRosterPostEditRefresh === 'function') {
            scheduleRosterPostEditRefresh();
        }

        if (typeof pushRosterRowsToSupabase === 'function' && touchedRows.length > 0) {
            try {
                await pushRosterRowsToSupabase(touchedRows);
            } catch (err) {
                console.warn('Auto-generate roster sync error:', err);
            }
        }

        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: 'cells',
                targetNrp: '',
                targetNama: `${touchedRows.length} personil`,
                summary: `Buat Roster Otomatis · ${targetPeriodLabel}: ${touchedRows.length} personil, ${cutiRes.totalCutiDays} hr cuti, ${trainingRes.totalTrainingDays} hr TR, ${balRes.balancedRowsCount} baris seimbang S1, ${autoFillRes.totalFilledSlots} slot SPARE`,
                details: { count: touchedRows.length, cutiDays: cutiRes.totalCutiDays, trainingDays: trainingRes.totalTrainingDays, balancedRows: balRes.balancedRowsCount, filledSlots: autoFillRes.totalFilledSlots }
            });
        }

        const cutiSuffix = (cutiRes.totalCutiDays > 0 || cutiRes.totalInduksiDays > 0)
            ? ` · Cuti ${cutiRes.totalCutiDays} hr & Induksi ${cutiRes.totalInduksiDays} hr (${cutiRes.matchedEmployeesCount} MP)`
            : '';
        const trSuffix = trainingRes.totalTrainingDays > 0
            ? ` · Training ${trainingRes.totalTrainingDays} hr (${trainingRes.matchedEmployeesCount} MP)`
            : '';
        const optSuffix = optRes.resolvedDoubleSlots > 0
            ? ` · ${optRes.resolvedDoubleSlots} bentrok double setting dihindari (${optRes.adjustedRowsCount} pola disesuaikan 7-6)`
            : '';
        const balSuffix = balRes.balancedRowsCount > 0
            ? ` · ${balRes.balancedRowsCount} baris diseimbangkan ke Shift 1 (${balRes.switchedTo76Count} pola 7-6)`
            : '';
        const fillSuffix = autoFillRes.totalFilledSlots > 0
            ? ` · ${autoFillRes.totalFilledSlots} slot unit kosong (${autoFillRes.filledUnitCount} unit) otomatis diisi oleh ${autoFillRes.touchedSpareCount} SPARE/STB`
            : '';
        showToast(`Roster ${targetPeriodLabel} (${touchedRows.length} personil) berhasil dibuat otomatis${cutiSuffix}${trSuffix}${optSuffix}${balSuffix}${fillSuffix}.`, 'success');
    } finally {
        if (btn) btn.disabled = false;
    }
}
if (typeof window !== 'undefined') window.confirmExecuteRosterAutoGen = confirmExecuteRosterAutoGen;

async function promptAutoGenerateRosterForActiveMonth() {
    const actor = getCurrentRosterActor();
    if (actor.type === 'karyawan') {
        showToast('Akses terbatas: hanya Admin, GL, atau PIC Roster yang dapat membuat roster otomatis.', 'warning');
        return;
    }

    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    if (typeof isRosterMonthAllowedForCurrentUser === 'function' && !isRosterMonthAllowedForCurrentUser(year, monthIdx).allowed) {
        showToast(getManpowerLockedRosterMessage(year, monthIdx), 'info');
        return;
    }
    const subLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'Semua';
    const targetPeriodLabel = `${MONTH_NAMES_ID[monthIdx] || ''} ${year}`.trim();
    const sourceInfo = findRosterAutoGenSourceMonth(year, monthIdx, activeRosterSubMenu);

    if (!sourceInfo || !sourceInfo.sourceRows.length) {
        showToast(`Tidak ditemukan data roster bulan sebelumnya sebagai acuan untuk ${targetPeriodLabel}.`, 'warning');
        return;
    }

    const prevPeriodLabel = `${MONTH_NAMES_ID[sourceInfo.prevMonthIdx] || ''} ${sourceInfo.prevYear}`.trim();
    openRosterAutoGenModal({
        year,
        monthIdx,
        ymKey,
        daysInMonth,
        subMenuKey: activeRosterSubMenu,
        subLabel,
        targetPeriodLabel,
        prevPeriodLabel,
        sourceInfo,
        cutiEntries: [],
        fileName: '',
        trainingEntries: [],
        trainingFileName: ''
    });
}
window.promptAutoGenerateRosterForActiveMonth = promptAutoGenerateRosterForActiveMonth;

let _pendingRosterGenSpareCtx = null;

function analyzeRosterSpareStatusForMonth(year, monthIdx, ymKey, daysInMonth, subMenuKey, editableSpareRows = []) {
    const normScope = ROSTER_SUBMENU_CONFIG[subMenuKey] ? subMenuKey : 'all';
    const targetCategories = normScope === 'all'
        ? Object.keys(ROSTER_SUBMENU_CONFIG).filter(k => k !== 'all' && ROSTER_SUBMENU_CONFIG[k]?.usesUnit)
        : (ROSTER_SUBMENU_CONFIG[normScope]?.usesUnit ? [normScope] : []);

    const spareSet = new Set((editableSpareRows || []).map(r => r?.id).filter(id => id !== undefined && id !== null));
    const monthRoster = rosterState.filter(r =>
        r && (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true)
    );

    let vacantSlots = 0;
    const vacantUnitKeys = new Set();
    let spareWorkingDays = 0;
    let spareAssignedDays = 0;
    let spareStandbyDays = 0;
    let spareDoubleSlots = 0;

    targetCategories.forEach(catKey => {
        const cfg = ROSTER_SUBMENU_CONFIG[catKey];
        if (!cfg || !cfg.usesUnit) return;

        const catRows = monthRoster.filter(r => matchesRosterSubMenu(r.jabatan, catKey));
        if (!catRows.length) return;

        const scopedUnits = getScopedUnitsForRosterSubMenu(catKey, catRows);
        if (!Array.isArray(scopedUnits) || !scopedUnits.length) return;

        const haulingWtKeysForWashman = catKey === 'washingman'
            ? getHaulingWtUnitKeysForRosterAlert(monthRoster)
            : new Set();

        for (let d = 1; d <= daysInMonth; d++) {
            const coverageCount = {};
            const spareAssignedUnitKeys = new Set();

            catRows.forEach(r => {
                const rawCode = String(r.scheduleByMonth?.[ymKey]?.[d] || '').trim().toUpperCase();
                if (!rawCode || rawCode === '-') return;
                const shiftNum = getRosterCodeShiftNumber(rawCode);
                if (shiftNum !== 1 && shiftNum !== 2) return;

                const effUnit = typeof getRosterUnitForDate === 'function'
                    ? getRosterUnitForDate(r, ymKey, d)
                    : (r.unit || '-');
                const effIsSpare = typeof isRosterSpareUnit === 'function'
                    ? (isRosterSpareUnit(effUnit) || isExplicitRosterSpareUnit(effUnit))
                    : (!effUnit || effUnit === '-');

                const isTrackedSpare = spareSet.has(r.id);
                if (isTrackedSpare) {
                    spareWorkingDays += 1;
                    if (effIsSpare) spareStandbyDays += 1;
                    else spareAssignedDays += 1;
                }

                if (!effIsSpare) {
                    const uKey = canonicalizeRosterUnitKey(effUnit, catKey);
                    if (uKey) {
                        if (!coverageCount[uKey]) coverageCount[uKey] = { 1: 0, 2: 0 };
                        coverageCount[uKey][shiftNum] += 1;
                        if (isTrackedSpare) spareAssignedUnitKeys.add(`${uKey}::${shiftNum}`);
                    }
                }
            });

            scopedUnits.forEach(u => {
                const uKey = canonicalizeRosterUnitKey(u.no_unit, catKey);
                if (!uKey) return;
                const skipShift2 = catKey === 'operator-exca-dozer'
                    || ROSTER_ALERT_SHIFT1_ONLY_UNITS.has(uKey)
                    || (catKey === 'washingman' && haulingWtKeysForWashman.has(uKey))
                    || (catKey === 'rigger-lowboy' && isHelperLowboyUnitForRosterAlert(u, uKey, monthRoster));
                const { minRequired, maxQuota } = getRosterUnitAutoGenTargetQuota(uKey, u, catKey);
                const shiftsToCheck = skipShift2 ? [1] : [1, 2];

                shiftsToCheck.forEach(shiftNum => {
                    const curCount = coverageCount[uKey]?.[shiftNum] || 0;
                    if (minRequired > 0 && curCount < minRequired) {
                        vacantSlots += (minRequired - curCount);
                        vacantUnitKeys.add(String(u.no_unit || uKey).trim().toUpperCase());
                    } else if (curCount > maxQuota && spareAssignedUnitKeys.has(`${uKey}::${shiftNum}`)) {
                        spareDoubleSlots += (curCount - maxQuota);
                    }
                });
            });
        }
    });

    return {
        vacantSlots,
        vacantUnitsCount: vacantUnitKeys.size,
        spareWorkingDays,
        spareAssignedDays,
        spareStandbyDays,
        spareDoubleSlots
    };
}

function ensureGenerateRosterSpareModalDom() {
    let modal = document.getElementById('modal-roster-generate-spare');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-roster-generate-spare';
    modal.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-black/50 backdrop-blur-[2px] p-3 sm:p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden" onclick="event.stopPropagation()">
            <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-wand-magic-sparkles text-sm"></i>
                    </div>
                    <div class="min-w-0">
                        <h3 class="text-sm font-bold text-gray-900 truncate">Generate Settingan Spare</h3>
                        <p id="roster-genspare-subtitle" class="text-[11px] text-gray-500 truncate mt-0.5">-</p>
                    </div>
                </div>
                <button type="button" onclick="closeGenerateRosterSpareModal()"
                    class="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>

            <div class="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
                <div id="roster-genspare-summary" class="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 space-y-1.5 text-[11px] text-gray-700 leading-relaxed"></div>

                <div class="space-y-2.5">
                    <div class="text-[11px] font-bold text-gray-800">Pilih Mode Generate</div>

                    <label class="flex items-start gap-3 p-3 rounded-xl border border-gray-200 hover:border-indigo-300 bg-white cursor-pointer transition-colors has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50/40">
                        <input type="radio" name="roster-genspare-mode" value="reset_all" checked
                            class="mt-0.5 text-indigo-600 focus:ring-indigo-500">
                        <div class="min-w-0 space-y-0.5">
                            <div class="text-[11.5px] font-bold text-gray-900">Atur Ulang Semua SPARE &amp; Isi Kekosongan (Rekomendasi)</div>
                            <p class="text-[10.5px] text-gray-600 leading-snug">Mereset kode kerja SPARE ke standby (DWS/NWS) lalu mendistribusikan ulang seluruh SPARE secara rapi dan merata ke semua unit kosong (memperbaiki settingan SPARE hasil upload Excel yang berantakan/double).</p>
                        </div>
                    </label>

                    <label class="flex items-start gap-3 p-3 rounded-xl border border-gray-200 hover:border-indigo-300 bg-white cursor-pointer transition-colors has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50/40">
                        <input type="radio" name="roster-genspare-mode" value="fill_only"
                            class="mt-0.5 text-indigo-600 focus:ring-indigo-500">
                        <div class="min-w-0 space-y-0.5">
                            <div class="text-[11.5px] font-bold text-gray-900">Hanya Isi Unit Kosong (Pertahankan Settingan SPARE Lama)</div>
                            <p class="text-[10.5px] text-gray-600 leading-snug">Tidak mengubah kode unit SPARE yang sudah terisi. Hanya memakai SPARE standby (DWS/NWS) untuk mengisi unit yang masih kosong.</p>
                        </div>
                    </label>
                </div>

                <div class="rounded-xl border border-gray-100 bg-gray-50 p-3 text-[10.5px] text-gray-600 leading-relaxed">
                    <strong>Catatan:</strong> Jadwal <span class="font-semibold text-gray-800">OFF, CUTI, INDK, MCU, TR, SAKIT, IZIN</span> dan seluruh operator batangan tidak akan diubah. Perubahan dapat dibatalkan kapan saja dengan <span class="font-mono font-semibold text-gray-800">Ctrl+Z</span>.
                </div>
            </div>

            <div class="px-5 py-3.5 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-2 shrink-0">
                <button type="button" onclick="closeGenerateRosterSpareModal()"
                    class="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold transition-colors cursor-pointer">
                    Batal
                </button>
                <button type="button" id="btn-roster-genspare-confirm" onclick="confirmExecuteGenerateRosterSpare()"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer">
                    <i class="fa-solid fa-wand-magic-sparkles text-[11px]"></i>
                    <span>Ya, Generate Spare</span>
                </button>
            </div>
        </div>
    `;
    modal.addEventListener('click', () => closeGenerateRosterSpareModal());
    document.body.appendChild(modal);
    return modal;
}

function closeGenerateRosterSpareModal() {
    const modal = document.getElementById('modal-roster-generate-spare');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    _pendingRosterGenSpareCtx = null;
}

function openGenerateRosterSpareModal() {
    if (!requireRosterEditAccess(activeRosterSubMenu, null, () => openGenerateRosterSpareModal())) return;

    const usesUnit = activeRosterSubMenu === 'all' || Boolean(ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.usesUnit);
    if (!usesUnit) {
        showToast('Sub-menu ini tidak menggunakan settingan unit/spare.', 'warning');
        return;
    }

    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    const monthRows = rosterState.filter(r =>
        r &&
        (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true) &&
        matchesRosterSubMenu(r.jabatan, activeRosterSubMenu)
    );
    if (!monthRows.length) {
        showToast('Belum ada data roster pada periode ini. Upload Excel atau buat roster terlebih dahulu.', 'warning');
        return;
    }

    const editableSpareRows = monthRows.filter(r =>
        hasRosterRowEditAccess(r).allowed && isExplicitRosterSpareUnit(r.unit)
    );
    if (!editableSpareRows.length) {
        showToast('Tidak ditemukan personil berstatus SPARE / STB yang dapat diedit pada roster ini.', 'warning');
        return;
    }

    const scopeLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'Semua';
    const periodLabel = `${MONTH_NAMES_ID[monthIdx] || ''} ${year}`.trim();
    const stats = analyzeRosterSpareStatusForMonth(year, monthIdx, ymKey, daysInMonth, activeRosterSubMenu, editableSpareRows);

    _pendingRosterGenSpareCtx = {
        year,
        monthIdx,
        ymKey,
        daysInMonth,
        subMenuKey: activeRosterSubMenu,
        scopeLabel,
        periodLabel,
        editableSpareRowIds: editableSpareRows.map(r => Number(r.id))
    };

    const modal = ensureGenerateRosterSpareModalDom();
    const subtitleEl = document.getElementById('roster-genspare-subtitle');
    const summaryEl = document.getElementById('roster-genspare-summary');
    if (subtitleEl) subtitleEl.textContent = `${scopeLabel} · ${periodLabel}`;

    if (summaryEl) {
        const lines = [
            `<p>&bull; Personil SPARE/STB dapat diatur: <strong>${editableSpareRows.length} orang</strong> (${stats.spareWorkingDays} hari kerja shift).</p>`,
            `<p>&bull; Kekosongan terdeteksi saat ini: <strong>${stats.vacantSlots} slot</strong> pada <strong>${stats.vacantUnitsCount} unit</strong>.</p>`,
            `<p>&bull; Status SPARE saat ini: <strong>${stats.spareAssignedDays} hari terisi unit</strong>, <strong>${stats.spareStandbyDays} hari standby (DWS/NWS)</strong>.</p>`
        ];
        if (stats.spareDoubleSlots > 0) {
            lines.push(`<p class="text-amber-800">&bull; Terdeteksi <strong>${stats.spareDoubleSlots} slot SPARE berlebih/double</strong> pada unit yang sudah cukup.</p>`);
        }
        lines.push(`<p>&bull; Prioritas Permit <strong>TIA</strong> (bukan TIA ELF) di <strong>Kluster Selatan</strong> untuk LT &amp; WT, Oilman, dan Washingman otomatis diterapkan.</p>`);
        summaryEl.innerHTML = lines.join('');
    }

    const defaultRadio = modal.querySelector('input[name="roster-genspare-mode"][value="reset_all"]');
    if (defaultRadio) defaultRadio.checked = true;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

async function confirmExecuteGenerateRosterSpare() {
    const ctx = _pendingRosterGenSpareCtx;
    if (!ctx) return;

    const btn = document.getElementById('btn-roster-genspare-confirm');
    if (btn) btn.disabled = true;

    try {
        const modal = document.getElementById('modal-roster-generate-spare');
        const mode = modal?.querySelector('input[name="roster-genspare-mode"]:checked')?.value || 'reset_all';
        const { year, monthIdx, ymKey, daysInMonth, subMenuKey, scopeLabel, periodLabel, editableSpareRowIds } = ctx;
        const spareIdSet = new Set((editableSpareRowIds || []).map(Number));
        const editableSpareRows = rosterState.filter(r =>
            r && spareIdSet.has(Number(r.id)) && hasRosterRowEditAccess(r).allowed && isExplicitRosterSpareUnit(r.unit)
        );
        if (!editableSpareRows.length) {
            closeGenerateRosterSpareModal();
            showToast('Data personil SPARE berubah sebelum eksekusi. Silakan buka kembali Generate Spare.', 'warning');
            return;
        }

        // Simpan snapshot sebelum mutasi untuk kebutuhan Undo/Redo dan log perubahan
        const beforeSnap = new Map();
        editableSpareRows.forEach(r => {
            const perDay = {};
            for (let d = 1; d <= daysInMonth; d++) {
                perDay[d] = {
                    code: String(r.scheduleByMonth?.[ymKey]?.[d] || '').trim().toUpperCase(),
                    unit: String(r.unitByMonth?.[ymKey]?.[d] || '').trim()
                };
            }
            beforeSnap.set(r.id, perDay);
        });

        if (mode === 'reset_all') {
            editableSpareRows.forEach(r => {
                for (let d = 1; d <= daysInMonth; d++) {
                    const rawCode = String(r.scheduleByMonth?.[ymKey]?.[d] || '').trim().toUpperCase();
                    const shiftNum = getRosterCodeShiftNumber(rawCode);
                    if (shiftNum === 1 || shiftNum === 2) {
                        if (!r.scheduleByMonth) r.scheduleByMonth = {};
                        if (!r.scheduleByMonth[ymKey]) r.scheduleByMonth[ymKey] = {};
                        r.scheduleByMonth[ymKey][d] = shiftNum === 2 ? 'NWS' : 'DWS';
                        if (r.unitByMonth?.[ymKey]?.[d] !== undefined) {
                            delete r.unitByMonth[ymKey][d];
                        }
                    }
                }
            });
        }

        const autoFillRes = autoFillVacantUnitsWithSparesForMonth(
            year,
            monthIdx,
            ymKey,
            daysInMonth,
            subMenuKey,
            editableSpareRows
        );

        const changes = [];
        const changedRows = [];
        const samples = [];

        editableSpareRows.forEach(r => {
            const perDay = beforeSnap.get(r.id);
            let rowChanged = false;
            for (let d = 1; d <= daysInMonth; d++) {
                const bef = perDay[d];
                const afterCode = String(r.scheduleByMonth?.[ymKey]?.[d] || '').trim().toUpperCase();
                const afterUnit = String(r.unitByMonth?.[ymKey]?.[d] || '').trim();
                if (bef.code !== afterCode || bef.unit !== afterUnit) {
                    rowChanged = true;
                    changes.push({
                        rowId: r.id,
                        ymKey,
                        dayNum: d,
                        beforeCode: bef.code,
                        afterCode,
                        beforeUnit: bef.unit,
                        afterUnit
                    });
                    if (samples.length < 8) {
                        const befDisp = bef.unit ? `${bef.code || '-'}[${bef.unit}]` : (bef.code || '-');
                        const aftDisp = afterUnit ? `${afterCode || '-'}[${afterUnit}]` : (afterCode || '-');
                        samples.push(`${r.nama || r.nrp} Tgl ${d}: ${befDisp} -> ${aftDisp}`);
                    }
                }
            }
            if (rowChanged) changedRows.push(r);
        });

        closeGenerateRosterSpareModal();

        if (!changes.length) {
            showToast('Tidak ada perubahan settingan SPARE (semua unit sudah terisi atau belum ada SPARE standby yang cocok).', 'info');
            return;
        }

        rosterUndoStack.push({
            kind: 'spare_generate',
            periodLabel,
            scopeLabel,
            mode,
            changes
        });
        if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
        rosterRedoStack.length = 0;
        updateRosterUndoButton();

        if (typeof schedulePersistLocalCache === 'function') schedulePersistLocalCache();
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();

        if (typeof pushRosterRowsToSupabase === 'function' && changedRows.length > 0) {
            try {
                await pushRosterRowsToSupabase(changedRows);
            } catch (err) {
                console.warn('Generate spare sync error:', err);
            }
        }

        if (typeof recordRosterChangeLog === 'function') {
            const modeLabel = mode === 'reset_all' ? 'Atur Ulang Semua SPARE' : 'Isi Unit Kosong';
            recordRosterChangeLog({
                actionType: 'spare_generate',
                targetNrp: '',
                targetNama: `${changedRows.length} personil SPARE`,
                summary: `Generate Spare (${modeLabel}) · ${scopeLabel} ${periodLabel}: ${autoFillRes.totalFilledSlots} slot (${autoFillRes.filledUnitCount} unit), ${changes.length} sel diubah`,
                details: { mode, scopeLabel, periodLabel, count: changes.length, filledSlots: autoFillRes.totalFilledSlots, samples }
            });
        }

        const afterStats = analyzeRosterSpareStatusForMonth(year, monthIdx, ymKey, daysInMonth, subMenuKey, editableSpareRows);
        const remainSuffix = afterStats.vacantSlots > 0 ? ` · Sisa ${afterStats.vacantSlots} slot kosong` : ' · Semua unit terisi';
        showToast(
            `Generate Spare selesai: ${autoFillRes.totalFilledSlots} slot (${autoFillRes.filledUnitCount} unit) diisi oleh ${autoFillRes.touchedSpareCount} SPARE/STB, ${changes.length} sel diperbarui${remainSuffix}. Gunakan Ctrl+Z untuk membatalkan.`,
            'success'
        );
    } finally {
        if (btn) btn.disabled = false;
    }
}

window.openGenerateRosterSpareModal = openGenerateRosterSpareModal;
window.closeGenerateRosterSpareModal = closeGenerateRosterSpareModal;
window.confirmExecuteGenerateRosterSpare = confirmExecuteGenerateRosterSpare;

function renderRosterTable() {
    const thead = document.getElementById('roster-table-head');
    const tbody = document.getElementById('roster-table-body');
    const tableEl = document.getElementById('table-roster');
    if (!thead || !tbody) return;
    if (tableEl) tableEl.dataset.manualPagination = 'true';

    if (typeof syncRosterMonthYearControlsForUser === 'function') {
        syncRosterMonthYearControlsForUser('roster-filter-month', 'roster-filter-year', { notifyOnClamp: true });
    }
    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    const periodHeadingEl = document.getElementById('roster-all-period-text');
    if (periodHeadingEl) {
        periodHeadingEl.textContent = `${(MONTH_NAMES_ID[monthIdx] || '').toUpperCase()} ${year}`.trim();
    }
    ensureRosterDayFilterSelect(daysInMonth, monthIdx, year);
    const days = getRosterVisibleDays(daysInMonth);

    renderRosterLegend();

    const nrpDatalist = document.getElementById('roster-nrp-datalist');
    if (nrpDatalist) {
        const seenNrps = new Set();
        const nrpEntries = [];
        (Array.isArray(manpowerState) ? manpowerState : []).forEach(mp => {
            const nrp = String(mp?.nrp || '').trim();
            if (!nrp || nrp === '-') return;
            const key = nrp.toLowerCase();
            if (seenNrps.has(key)) return;
            seenNrps.add(key);
            const clean = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(mp?.nama) : String(mp?.nama || '').trim();
            nrpEntries.push({
                nrp,
                nama: clean || '-',
                jabatan: String(mp?.jabatan || '').trim()
            });
        });
        nrpEntries.sort((a, b) => a.nrp.localeCompare(b.nrp, 'id', { numeric: true }));
        nrpDatalist.innerHTML = nrpEntries.map(p => {
            const meta = [p.nama, p.jabatan].filter(Boolean).join(' · ');
            return `<option value="${escapeHtml(p.nrp)}">${escapeHtml(meta)}</option>`;
        }).join('');
    }

    const namaDatalist = document.getElementById('roster-nama-datalist');
    if (namaDatalist) {
        const seenNames = new Set();
        const nameEntries = [];
        const addPersonOption = (rawNama, rawNrp, rawJab) => {
            const clean = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(rawNama) : String(rawNama || '').trim();
            if (!clean || clean === '-') return;
            const key = clean.toLowerCase();
            if (seenNames.has(key)) return;
            seenNames.add(key);
            nameEntries.push({
                nama: clean,
                nrp: String(rawNrp || '').trim(),
                jabatan: String(rawJab || '').trim()
            });
        };
        const scopedRows = getActiveScopeRosterRows();
        scopedRows.forEach(r => {
            const linkedMp = typeof findManpowerForRosterRow === 'function' ? findManpowerForRosterRow(r) : null;
            addPersonOption(r?.nama, r?.nrp, linkedMp?.jabatan || r?.jabatan);
        });
        nameEntries.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        namaDatalist.innerHTML = nameEntries.map(p => {
            const meta = [p.nrp, p.jabatan].filter(Boolean).join(' · ');
            return `<option value="${escapeHtml(p.nama)}">${escapeHtml(meta)}</option>`;
        }).join('');
    }

    const lokasiDatalist = document.getElementById('roster-lokasi-datalist');
    if (lokasiDatalist) {
        const uniqLokasi = Array.from(new Set(
            rosterState.map(r => String(r.lokasi || '').trim()).filter(v => v && v !== '-')
        )).sort((a, b) => a.localeCompare(b, 'id'));
        lokasiDatalist.innerHTML = uniqLokasi.map(v => `<option value="${escapeHtml(v)}"></option>`).join('');
    }

    const getIconCls = (col) => {
        if (rosterSortState.column === col && rosterSortState.direction === 'desc') return 'fa-sort-down text-teal-600';
        if (rosterSortState.column === col && rosterSortState.direction === 'asc') return 'fa-sort-up text-teal-600';
        return 'fa-sort text-gray-300';
    };

    const isViewOnlyUser = getCurrentRosterActor().type === 'karyawan';
    if (tableEl) tableEl.dataset.rosterViewOnly = isViewOnlyUser ? '1' : '0';
    syncRosterCategoryBarForUser();

    thead.innerHTML = `
                <tr class="bg-gray-50 text-[10px] font-semibold text-gray-600">
                    <th rowspan="2" data-roster-col="no" class="py-2 px-2 text-center sticky left-0 z-20 bg-gray-50 w-[44px] min-w-[44px] max-w-[44px] whitespace-nowrap">NO</th>
                    <th rowspan="2" data-roster-col="nrp" onclick="toggleRosterSort('nrp')" class="py-2 px-2.5 cursor-pointer select-none hover:bg-gray-100 sticky left-[44px] z-20 bg-gray-50 w-[144px] min-w-[144px] max-w-[144px] whitespace-nowrap">
                        <div class="flex items-center justify-between gap-1"><span>NRP</span><i class="fa-solid ${getIconCls('nrp')} text-[8px]"></i></div>
                    </th>
                    <th rowspan="2" data-roster-col="nama" onclick="toggleRosterSort('nama')" class="py-2 px-2.5 cursor-pointer select-none hover:bg-gray-100 sm:sticky sm:left-[188px] z-20 bg-gray-50 w-[196px] min-w-[196px] max-w-[196px] shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] whitespace-nowrap">
                        <div class="flex items-center justify-between gap-1"><span>NAMA</span><i class="fa-solid ${getIconCls('nama')} text-[8px]"></i></div>
                    </th>
                    <th rowspan="2" data-roster-col="jabatan" onclick="toggleRosterSort('jabatan')" class="py-2 px-2.5 cursor-pointer select-none hover:bg-gray-100 bg-gray-50 min-w-[130px] whitespace-nowrap">
                        <div class="flex items-center justify-between gap-1"><span>JABATAN</span><i class="fa-solid ${getIconCls('jabatan')} text-[8px]"></i></div>
                    </th>
                    <th rowspan="2" onclick="toggleRosterSort('unit')" class="py-2 px-2.5 cursor-pointer select-none hover:bg-gray-100 bg-gray-50 min-w-[92px] whitespace-nowrap">
                        <div class="flex items-center justify-between gap-1"><span>UNIT</span><i class="fa-solid ${getIconCls('unit')} text-[8px]"></i></div>
                    </th>
                    <th rowspan="2" onclick="toggleRosterSort('lokasi')" class="py-2 px-2.5 cursor-pointer select-none hover:bg-gray-100 bg-gray-50 min-w-[116px] whitespace-nowrap">
                        <div class="flex items-center justify-between gap-1"><span>LOKASI</span><i class="fa-solid ${getIconCls('lokasi')} text-[8px]"></i></div>
                    </th>
                    <th rowspan="2" onclick="toggleRosterSort('off')" class="roster-th-off py-2 px-2 text-center cursor-pointer select-none hover:bg-red-100 bg-red-50 text-red-700 min-w-[78px] whitespace-nowrap">
                        <div class="flex items-center justify-center gap-1"><span>OFF</span><i class="fa-solid ${getIconCls('off')} text-[8px]"></i></div>
                    </th>
                    ${days.map(d => {
        const dow = new Date(year, monthIdx, d).getDay();
        const isWknd = dow === 0 || dow === 6;
        const thAttrs = isViewOnlyUser
            ? `class="roster-col-select-th ${isWknd ? 'roster-th-wknd bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'} py-1.5 px-1 text-center font-mono min-w-[48px] whitespace-nowrap"`
            : `onmousedown="handleRosterColHeaderMouseDown(event, ${d})" ontouchstart="handleRosterColHeaderTouchStart(event, ${d})" title="Klik atau seret (kursor/jari) untuk blok kolom tgl ${d} (Ctrl/Shift untuk gabung)" class="roster-col-select-th ${isWknd ? 'roster-th-wknd bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'} py-1.5 px-1 text-center font-mono cursor-pointer hover:bg-sky-100 transition-colors min-w-[48px] whitespace-nowrap"`;
        return `<th data-col-day="${d}" ${thAttrs}>${d}</th>`;
    }).join('')}
                </tr>
                <tr class="text-[8.5px] font-medium">
                    ${days.map(d => {
        const dow = new Date(year, monthIdx, d).getDay();
        const isWknd = dow === 0 || dow === 6;
        const thAttrs = isViewOnlyUser
            ? `class="roster-col-select-th ${isWknd ? 'roster-th-wknd bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'} py-1 px-1 text-center whitespace-nowrap"`
            : `onmousedown="handleRosterColHeaderMouseDown(event, ${d})" ontouchstart="handleRosterColHeaderTouchStart(event, ${d})" title="Klik atau seret (kursor/jari) untuk blok kolom tgl ${d}" class="roster-col-select-th ${isWknd ? 'roster-th-wknd bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'} py-1 px-1 text-center cursor-pointer hover:bg-sky-100 transition-colors whitespace-nowrap"`;
        return `<th data-col-day="${d}" ${thAttrs}>${DAYS_SHORT_ID[dow]}</th>`;
    }).join('')}
                </tr>
            `;

    if (!_rosterCustomOrderBootApplied && Array.isArray(rosterState) && rosterState.length > 1) {
        _rosterCustomOrderBootApplied = true;
        applySavedRosterCustomOrder(rosterState);
    }

    let rows = getFilteredRosterRows();

    if (rosterSortState.column && rosterSortState.direction !== 'none') {
        const col = rosterSortState.column;
        const dir = rosterSortState.direction === 'asc' ? 1 : -1;
        rows = [...rows].sort((a, b) => {
            if (col === 'off') {
                const idxA = ROSTER_OFF_DAY_OPTIONS.findIndex(o => o.value === (a.offDay || ''));
                const idxB = ROSTER_OFF_DAY_OPTIONS.findIndex(o => o.value === (b.offDay || ''));
                const vA = idxA >= 0 ? idxA : 999;
                const vB = idxB >= 0 ? idxB : 999;
                return (vA - vB) * dir;
            }
            return String(a[col] || '').toLowerCase().localeCompare(String(b[col] || '').toLowerCase(), 'id') * dir;
        });
    }

    window.rosterFilteredIds = rows.map(r => String(r.id));

    if (rows.length === 0) {
        rosterTablePage = 1;
        const subLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'kategori ini';
        const periodLabel = `${MONTH_NAMES_ID[monthIdx] || ''} ${year}`.trim();
        const emptySearchQuery = (document.getElementById('roster-search')?.value || '').trim();
        const autoGenSource = (!isViewOnlyUser && !emptySearchQuery)
            ? findRosterAutoGenSourceMonth(year, monthIdx, activeRosterSubMenu)
            : null;
        const prevPeriodLabel = autoGenSource
            ? `${MONTH_NAMES_ID[autoGenSource.prevMonthIdx] || ''} ${autoGenSource.prevYear}`.trim()
            : '';

        if (autoGenSource && autoGenSource.sourceRows.length > 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="${days.length + 7}" class="py-10 px-4 text-left align-middle">
                        <div class="sticky left-4 sm:left-8 w-[min(calc(100vw-3rem),540px)] flex flex-col items-center justify-center text-center gap-3 py-5 px-6 rounded-2xl border border-dashed border-teal-300 bg-teal-50/40">
                            <div class="w-10 h-10 rounded-xl bg-teal-600/10 text-teal-700 flex items-center justify-center text-base">
                                <i class="fa-solid fa-calendar-plus"></i>
                            </div>
                            <div class="space-y-1">
                                <p class="text-xs font-semibold text-gray-700">
                                    Roster <strong>${escapeHtml(subLabel)}</strong> bulan <strong>${escapeHtml(periodLabel)}</strong> masih kosong.
                                </p>
                                <p class="text-[11px] text-gray-500">
                                    Lanjutkan siklus kerja standar (<strong>6 DWS + 7 NWS / 7 DWS + 6 NWS + OFF</strong>) dari <strong>${escapeHtml(prevPeriodLabel)}</strong> (${autoGenSource.sourceRows.length} personil). Cuti &amp; kode lain dapat diedit manual.
                                </p>
                            </div>
                            <button type="button" onclick="promptAutoGenerateRosterForActiveMonth()"
                                class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer">
                                <i class="fa-solid fa-wand-magic-sparkles text-[11px]"></i>
                                <span>Buat Roster Otomatis ${escapeHtml(periodLabel)}</span>
                            </button>
                            <p class="text-[10px] text-gray-400">
                                Atau gunakan tombol <strong>Tambah Personil</strong> / <strong>Upload Roster</strong> di atas.
                            </p>
                        </div>
                    </td>
                </tr>`;
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="${days.length + 7}" class="py-10 px-4 text-left align-middle">
                        <div class="sticky left-4 sm:left-8 w-[min(calc(100vw-3rem),540px)] text-center text-xs text-gray-400">
                            Belum ada personil pada Roster <strong>${escapeHtml(subLabel)}</strong> untuk bulan <strong>${escapeHtml(periodLabel)}</strong>.${isViewOnlyUser ? '' : ' Klik <strong>Tambah Personil</strong> atau <strong>Upload Roster</strong>.'}
                        </div>
                    </td>
                </tr>`;
        }
        renderRosterShiftSummaryFooter([]);
        if (tableEl && typeof renderSharedPaginationBar === 'function') {
            renderSharedPaginationBar(tableEl, 0, 1, rosterTablePageSize, () => { });
        }
        syncRosterEditToolbarState();
        tbody.dataset.renderedSubMenu = activeRosterSubMenu;
        if (rosterDragState.active) finishRosterDrag();
        activeRosterGridInputEl = null;
        rosterCopiedCells.clear();
        rebuildRosterGridCellIndex();
        clearRosterGridSelection(false);
        if (!isViewOnlyUser) renderRosterInfoPanel();
        return;
    }

    const searchQuery = (document.getElementById('roster-search')?.value || '').trim().toLowerCase();
    const daySig = days.length === 1 ? `d${days[0]}` : 'all';
    const pageSig = `${ymKey}|${daySig}|${activeRosterSubMenu}|${searchQuery}|${rosterSortState.column || ''}|${rosterSortState.direction || ''}|${rows.length}`;
    if (pageSig !== rosterTableLastSig) {
        rosterTablePage = 1;
        rosterTableLastSig = pageSig;
    }
    const effSize = typeof resolveEffectivePageSize === 'function'
        ? resolveEffectivePageSize(rosterTablePageSize, rows.length)
        : (rosterTablePageSize === 'all' ? Math.max(1, rows.length) : (parseInt(rosterTablePageSize, 10) || 50));
    const totalPages = Math.max(1, Math.ceil(rows.length / effSize));
    if (rosterTablePage > totalPages) rosterTablePage = totalPages;
    if (rosterTablePage < 1) rosterTablePage = 1;
    const startIdx = (rosterTablePage - 1) * effSize;
    const pageRows = rows.slice(startIdx, startIdx + effSize);

    tbody.innerHTML = pageRows.map((r, idx) => {
        const displayNo = startIdx + idx + 1;
        const rowBg = idx % 2 === 1 ? 'bg-gray-50' : 'bg-white';
        const sched = r.scheduleByMonth?.[ymKey] || {};
        const offRaw = r.offDay || detectOffDayFromSchedule(year, monthIdx, sched, daysInMonth) || '-';
        const offDisplay = typeof formatRosterOffDayShort === 'function' ? formatRosterOffDayShort(offRaw) : offRaw;
        const offTitle = typeof formatRosterOffDayLabel === 'function' ? formatRosterOffDayLabel(offRaw) : offRaw;
        const rowAccess = hasRosterRowEditAccess(r);
        const canEditRow = rowAccess.allowed;
        const lockedHint = isViewOnlyUser
            ? 'Mode lihat saja (View Only)'
            : (rowAccess.pic
                ? `Terkunci · hanya PIC (${rowAccess.pic.nama}) atau Admin. Klik untuk masukkan Password PIC.`
                : 'Terkunci · PIC roster belum ditentukan. Hubungi Admin.');

        const cleanNama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(r.nama) : String(r.nama || '').trim();
        const noCellHtml = isViewOnlyUser
            ? `<span class="font-mono text-gray-500 px-1">${displayNo}</span>`
            : `<div class="inline-flex items-center justify-center gap-0.5 w-full"><button type="button" data-roster-drag-handle="1" data-roster-row-id="${Number(r.id)}" onpointerdown="handleRosterRowReorderPointerDown(event, ${Number(r.id)})" title="Tahan &amp; seret naik/turun untuk memindahkan urutan ${escapeHtml(cleanNama)}" aria-label="Geser urutan ${escapeHtml(cleanNama)}" class="roster-row-drag-handle inline-flex items-center justify-center w-3.5 h-5 rounded text-gray-400 hover:text-teal-600 hover:bg-gray-100/80 cursor-grab active:cursor-grabbing touch-none shrink-0"><i class="fa-solid fa-grip-vertical text-[8.5px] pointer-events-none"></i></button><button type="button" data-row-select="${idx}" onmousedown="handleRosterRowHeaderMouseDown(event, Number(this.dataset.rowSelect))" ontouchstart="handleRosterRowHeaderTouchStart(event, Number(this.dataset.rowSelect))" title="Klik atau seret (kursor/jari) untuk blok baris milik ${escapeHtml(r.nama)} (Ctrl/Shift untuk gabung)" class="roster-row-select-btn font-mono text-gray-500 hover:text-sky-700 hover:font-bold cursor-pointer px-0.5">${displayNo}</button></div>`;

        const linkedMp = typeof findManpowerForRosterRow === 'function'
            ? findManpowerForRosterRow(r)
            : (Array.isArray(manpowerState) ? manpowerState.find(m => String(m.nrp || '').trim() === String(r.nrp || '').trim()) : null);
        const syncedJabatan = String(linkedMp?.jabatan || '').trim();
        const rosterJabatan = String(r.jabatan || '').trim();
        // Jangan timpa r.jabatan dengan jabatan terbaru di Data Manpower agar karyawan tetap berada di roster asalnya
        const resolvedJabatan = syncedJabatan || rosterJabatan || '-';
        const rosterScopeKey = typeof getRosterSubMenuKeyForJabatan === 'function' ? getRosterSubMenuKeyForJabatan(rosterJabatan) : '';
        const rosterScopeLabel = (rosterScopeKey && ROSTER_SUBMENU_CONFIG[rosterScopeKey]?.label) || rosterJabatan || '';
        const isJabatanDiffFromRoster = Boolean(syncedJabatan && rosterJabatan && syncedJabatan.toLowerCase() !== rosterJabatan.toLowerCase());
        const jabatanTitleText = isJabatanDiffFromRoster
            ? `Jabatan Data Manpower: ${syncedJabatan} · Tetap di roster ${rosterScopeLabel}`
            : 'Jabatan terkunci · menampilkan Data Manpower tanpa memindahkan roster';
        const domisiliVal = String(linkedMp?.domisili || r.domisili || '').trim();
        const domisiliBadgeHtml = (domisiliVal && domisiliVal !== '-')
            ? `<span class="domisili-badge-gray inline-flex items-center px-1.5 py-0.5 rounded bg-gray-500 text-white text-[8.5px] font-bold tracking-wide uppercase shrink-0 leading-none" title="Domisili: ${escapeHtml(domisiliVal)}">${escapeHtml(domisiliVal)}</span>`
            : '';

        const readonlyAttr = canEditRow ? '' : (isViewOnlyUser ? 'readonly tabindex="-1"' : 'readonly');
        const lockedClickAttr = (!canEditRow && !isViewOnlyUser) ? `onclick="handleLockedRosterCellClick(event, ${Number(r.id)})"` : '';
        const lockedCursorCls = isViewOnlyUser ? 'cursor-default' : 'cursor-not-allowed select-none';

        // Kolom NRP dapat diedit untuk menyesuaikan dengan Data Manpower (+ autocomplete datalist)
        const nrpCellHtml = isViewOnlyUser
            ? `<div class="flex items-center gap-1.5 max-w-full min-w-0 select-none"><span class="font-mono text-teal-700 text-left truncate min-w-0">${escapeHtml(r.nrp || '-')}</span>${domisiliBadgeHtml}</div>`
            : `<div class="flex items-center gap-1 max-w-full min-w-0 h-full ${domisiliBadgeHtml ? 'pr-1.5' : ''}">
                    <input
                        type="text"
                        id="roster-nrp-input-${r.id}"
                        list="roster-nrp-datalist"
                        data-row-id="${Number(r.id)}"
                        data-prev="${escapeHtml(r.nrp || '')}"
                        value="${escapeHtml(r.nrp || '')}"
                        autocomplete="off"
                        autocorrect="off"
                        autocapitalize="off"
                        spellcheck="false"
                        data-lpignore="true"
                        data-1p-ignore="true"
                        data-form-type="other"
                        ${readonlyAttr}
                        title="${escapeHtml(canEditRow ? 'Klik & ketik NRP sesuai Data Manpower (Enter/Tab untuk simpan)' : lockedHint)}"
                        ${canEditRow ? 'onmousedown="event.stopPropagation()" onfocus="handleRosterNrpDirectFocus(this)"' : lockedClickAttr}
                        oninput="handleRosterNrpDirectInput(this)"
                        onkeydown="handleRosterNrpDirectKeydown(event, this)"
                        onblur="commitRosterNrpDirectInput(this)"
                        class="roster-grid-input flex-1 min-w-0 h-full min-h-[28px] px-2.5 py-1.5 font-mono text-[10px] bg-transparent text-teal-700 border-0 focus:outline-none ${canEditRow ? 'focus:bg-white focus:text-gray-900 focus:ring-2 focus:ring-inset focus:ring-teal-500 cursor-text select-text' : lockedCursorCls}"
                    >${domisiliBadgeHtml}
               </div>`;

        const tiaType = typeof getManpowerTiaBadgeType === 'function' ? getManpowerTiaBadgeType(linkedMp, resolvedJabatan) : '';
        const tiaBadgeHtml = tiaType
            ? `<span class="tia-badge-blue inline-flex items-center px-1.5 py-0.5 rounded bg-blue-600 text-white text-[8.5px] font-bold tracking-wide uppercase shrink-0 leading-none">${escapeHtml(tiaType)}</span>`
            : '';

        const namaCellHtml = isViewOnlyUser
            ? `<div class="flex items-center gap-1.5 max-w-full min-w-0 px-2.5 py-2"><p class="text-gray-800 font-medium truncate min-w-0">${escapeHtml(cleanNama)}</p>${tiaBadgeHtml}</div>`
            : `<div class="flex items-center gap-1 max-w-full min-w-0 h-full ${tiaBadgeHtml ? 'pr-1.5' : ''}">
                    <input
                        type="text"
                        id="roster-nama-input-${r.id}"
                        list="roster-nama-datalist"
                        data-row-id="${Number(r.id)}"
                        data-prev="${escapeHtml(cleanNama)}"
                        data-prev-nrp="${escapeHtml(r.nrp || '')}"
                        value="${escapeHtml(cleanNama)}"
                        autocomplete="off"
                        autocorrect="off"
                        autocapitalize="off"
                        spellcheck="false"
                        data-lpignore="true"
                        data-1p-ignore="true"
                        data-form-type="other"
                        ${readonlyAttr}
                        title="${escapeHtml(canEditRow ? 'Klik & ketik nama dari Data Manpower · otomatis tukar (swap) jika nama sudah ada di roster tanpa mengubah jadwal' : lockedHint)}"
                        ${canEditRow ? 'onmousedown="event.stopPropagation()" onfocus="handleRosterNamaDirectFocus(this)"' : lockedClickAttr}
                        oninput="handleRosterNamaDirectInput(this)"
                        onkeydown="handleRosterNamaDirectKeydown(event, this)"
                        onblur="commitRosterNamaDirectInput(this)"
                        class="roster-grid-input flex-1 min-w-0 h-full min-h-[28px] px-2.5 py-1.5 text-[10px] font-medium bg-transparent text-gray-800 border-0 focus:outline-none ${canEditRow ? 'focus:bg-white focus:text-gray-900 focus:ring-2 focus:ring-inset focus:ring-teal-500 cursor-text select-text' : lockedCursorCls}"
                    >${tiaBadgeHtml}
               </div>`;

        // Kolom JABATAN terkunci: menampilkan jabatan Data Manpower tanpa memindahkan kategori roster
        const jabatanCellHtml = `<span title="${escapeHtml(jabatanTitleText)}" class="text-left text-[10px] text-gray-700 truncate max-w-full block select-none">${escapeHtml(resolvedJabatan)}</span>`;

        const offCellHtml = isViewOnlyUser
            ? `<span class="text-[10px] font-semibold ${offDisplay !== '-' ? 'text-red-700' : 'text-gray-400'}">${escapeHtml(offDisplay)}</span>`
            : `<button type="button" onclick="openRosterOffInlineEdit(${Number(r.id)})" title="${escapeHtml(canEditRow ? `${offTitle} · Klik untuk ubah Hari OFF (Awal Bulan / Pertengahan). Otomatis membentuk 6 hari DWS + 7 hari NWS + OFF.` : lockedHint)}" class="text-[10px] font-semibold ${offDisplay !== '-' ? 'text-red-700' : 'text-gray-400'} ${canEditRow ? 'hover:text-teal-700 hover:underline cursor-pointer' : 'cursor-not-allowed'} focus:outline-none">${escapeHtml(offDisplay)}</button>`;

        return `
                    <tr data-roster-row-id="${Number(r.id)}" data-roster-nrp="${escapeHtml(r.nrp || '')}" class="group ${rowBg} hover:bg-teal-50/40 transition-colors">
                        <td data-roster-col="no" class="py-2 px-0.5 text-center sticky left-0 z-10 ${rowBg} group-hover:bg-teal-50 w-[44px] min-w-[44px] max-w-[44px] whitespace-nowrap">
                            ${noCellHtml}
                        </td>
                        <td data-roster-col="nrp" id="roster-nrp-cell-${r.id}" class="${isViewOnlyUser ? 'py-2 px-2.5' : 'p-0'} sticky left-[44px] z-10 ${rowBg} group-hover:bg-teal-50 w-[144px] min-w-[144px] max-w-[144px] whitespace-nowrap">
                            ${nrpCellHtml}
                        </td>
                        <td data-roster-col="nama" id="roster-nama-cell-${r.id}" class="p-0 sm:sticky sm:left-[188px] z-10 ${rowBg} group-hover:bg-teal-50 w-[196px] min-w-[196px] max-w-[196px] shadow-[4px_0_8px_-4px_rgba(0,0,0,0.06)] whitespace-nowrap">
                            ${namaCellHtml}
                        </td>
                        <td data-roster-col="jabatan" id="roster-jabatan-cell-${r.id}" class="py-2 px-2.5 whitespace-nowrap max-w-[170px]">
                            ${jabatanCellHtml}
                        </td>
                        <td id="roster-unit-cell-${r.id}" class="p-0 whitespace-nowrap">
                            <input
                                type="text"
                                id="roster-unit-input-${r.id}"
                                list="roster-unit-datalist"
                                data-row-id="${Number(r.id)}"
                                data-prev="${escapeHtml(r.unit || '-')}"
                                value="${escapeHtml(r.unit || '-')}"
                                autocomplete="off"
                                spellcheck="false"
                                ${readonlyAttr}
                                title="${escapeHtml(canEditRow ? "Ketik langsung No Unit sesuai Master Data Unit (atau '-' untuk tanpa unit)" : lockedHint)}"
                                ${canEditRow ? 'onmousedown="event.stopPropagation()" onfocus="this.select()"' : lockedClickAttr}
                                oninput="handleRosterUnitDirectInput(this)"
                                onkeydown="handleRosterUnitDirectKeydown(event, this)"
                                onblur="commitRosterUnitDirectInput(this)"
                                class="roster-grid-input w-full min-w-[88px] h-full min-h-[28px] px-2.5 py-1.5 font-mono text-[10px] uppercase bg-transparent text-gray-700 border-0 focus:outline-none ${canEditRow ? 'focus:bg-white focus:text-gray-900 focus:ring-2 focus:ring-inset focus:ring-teal-500 cursor-text select-text' : lockedCursorCls}"
                            >
                        </td>
                        <td id="roster-lokasi-cell-${r.id}" class="p-0 whitespace-nowrap">
                            <input
                                type="text"
                                id="roster-lokasi-input-${r.id}"
                                list="roster-lokasi-datalist"
                                data-row-id="${Number(r.id)}"
                                data-prev="${escapeHtml(r.lokasi || '-')}"
                                value="${escapeHtml(r.lokasi || '-')}"
                                autocomplete="off"
                                spellcheck="false"
                                ${readonlyAttr}
                                title="${escapeHtml(canEditRow ? "Ketik langsung Lokasi penempatan (Enter/Panah Bawah ke baris berikutnya)" : lockedHint)}"
                                ${canEditRow ? 'onmousedown="event.stopPropagation()" onfocus="this.select()"' : lockedClickAttr}
                                onkeydown="handleRosterLokasiDirectKeydown(event, this)"
                                onblur="commitRosterLokasiDirectInput(this)"
                                class="roster-grid-input w-full min-w-[112px] h-full min-h-[28px] px-2.5 py-1.5 text-[10px] bg-transparent text-gray-700 border-0 focus:outline-none ${canEditRow ? 'focus:bg-white focus:text-gray-900 focus:ring-2 focus:ring-inset focus:ring-teal-500 cursor-text select-text' : lockedCursorCls}"
                            >
                        </td>
                        <td id="roster-off-cell-${r.id}" class="py-2 px-2 text-center whitespace-nowrap ${offDisplay !== '-' ? 'bg-red-50/70' : ''}">
                            ${offCellHtml}
                        </td>
                        ${days.map(d => {
            const code = String(sched[d] || '').trim().toUpperCase();
            const st = getRosterCodeCellStyle(code, r);
            const assign = typeof getRosterUnitAssignmentForDate === 'function' ? getRosterUnitAssignmentForDate(r, ymKey, d) : null;
            const hasCustomUnit = Boolean(assign ? assign.isCustom : (typeof hasCustomRosterUnitForDate === 'function' && hasCustomRosterUnitForDate(r, ymKey, d)));
            const unitOnDay = assign ? assign.unit : (hasCustomUnit ? getRosterUnitForDate(r, ymKey, d) : '');
            const customLabel = assign?.source === 'code'
                ? `Settingan Khusus Kode ${code} → Unit ${unitOnDay}`
                : `Settingan Unit Tgl ${d}: ${unitOnDay}`;
            const baseCellTitle = hasCustomUnit ? `${st.tooltip} • ${customLabel}` : st.tooltip;
            const cellTitle = (canEditRow || isViewOnlyUser) ? baseCellTitle : `${baseCellTitle} · ${lockedHint}`;
            return `
                                <td id="roster-day-cell-${r.id}-${d}" class="p-0 text-center whitespace-nowrap relative ${st.cellCls}">
                                    <input
                                        type="text"
                                        id="roster-day-input-${r.id}-${d}"
                                        data-row-id="${Number(r.id)}"
                                        data-row-idx="${idx}"
                                        data-ym-key="${ymKey}"
                                        data-day="${d}"
                                        data-prev="${escapeHtml(code)}"
                                        value="${escapeHtml(code)}"
                                        placeholder="-"
                                        autocomplete="off"
                                        spellcheck="false"
                                        ${readonlyAttr}
                                        title="${escapeHtml(cellTitle)}"
                                        ${canEditRow ? '' : lockedClickAttr}
                                        onmousedown="handleRosterGridMouseDown(event, this)"
                                        onmouseenter="handleRosterGridMouseEnter(event, this)"
                                        ondblclick="handleRosterGridDblClick(this)"
                                        ontouchstart="handleRosterGridTouchStart(event, this)"
                                        onfocus="handleRosterGridFocus(this)"
                                        oninput="handleRosterGridInput(this)"
                                        onkeydown="handleRosterGridKeydown(event, this)"
                                        onblur="handleRosterGridBlur(this)"
                                        oncopy="handleRosterGridCopy(event, this)"
                                        oncut="handleRosterGridCut(event, this)"
                                        onpaste="handleRosterGridPaste(event, this)"
                                        class="roster-grid-input w-full h-full min-h-[28px] px-0.5 py-1.5 text-center font-mono text-[9.5px] uppercase bg-transparent text-inherit placeholder:text-gray-300 border-0 focus:outline-none ${canEditRow ? 'cursor-cell' : lockedCursorCls}"
                                    >${hasCustomUnit ? `<span data-custom-unit-dot="1" class="pointer-events-none absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500" title="${escapeHtml(customLabel)}"></span>` : ''}
                                </td>
                            `;
        }).join('')}
                    </tr>
                `;
    }).join('');

    renderRosterShiftSummaryFooter(rows);
    if (tableEl && typeof renderSharedPaginationBar === 'function') {
        renderSharedPaginationBar(tableEl, rows.length, rosterTablePage, rosterTablePageSize, (nextPage) => {
            rosterTablePage = nextPage;
            renderRosterTable();
            if (typeof syncBulkCheckboxesState === 'function') syncBulkCheckboxesState(tableEl);
            if (typeof scrollTableContainerTop === 'function') scrollTableContainerTop(tableEl);
        }, (nextSize) => {
            rosterTablePageSize = nextSize;
            rosterTablePage = 1;
            renderRosterTable();
            if (typeof syncBulkCheckboxesState === 'function') syncBulkCheckboxesState(tableEl);
            if (typeof scrollTableContainerTop === 'function') scrollTableContainerTop(tableEl);
        });
    }
    syncRosterEditToolbarState();
    tbody.dataset.renderedSubMenu = activeRosterSubMenu;
    if (rosterDragState.active) finishRosterDrag();
    activeRosterGridInputEl = null;
    rosterCopiedCells.clear();
    rebuildRosterGridCellIndex();
    clearRosterGridSelection(false);
    updateRosterUndoButton();
    syncRosterStickyHeaderHeight();
    // Tunda kalkulasi berat panel info (double settingan 385x31 sel) ke idle setelah tabel tergambar
    if (typeof _rosterInfoIdleTimer !== 'undefined' && _rosterInfoIdleTimer) clearTimeout(_rosterInfoIdleTimer);
    window._rosterInfoIdleTimer = setTimeout(() => {
        if (!isViewOnlyUser) renderRosterInfoPanel();
        if (typeof updateManpowerSyncBadges === 'function') updateManpowerSyncBadges();
    }, 35);
}

function syncRosterStickyHeaderHeight() {
    const tableEl = document.getElementById('table-roster');
    const dayTh = tableEl?.querySelector('thead#roster-table-head tr:first-child th[data-col-day]');
    if (!tableEl || !dayTh) return;
    requestAnimationFrame(() => {
        const h = dayTh.offsetHeight || dayTh.getBoundingClientRect().height;
        if (h > 0) {
            tableEl.style.setProperty('--roster-thead-r1-h', `${Math.floor(h)}px`);
        }
    });
}

/* ----- LAYAR INFORMASI SETTINGAN ROSTER (UNIT KOSONG, DOUBLE SETTING, BELUM SETTING) ----- */
const dismissedRosterAlertKeys = new Set();
let lastVisibleRosterAlertKeys = [];

function isOperatorOrDriverRole(jabatan) {
    const role = String(jabatan || '').trim().toLowerCase();
    return role.includes('operator') || role.includes('driver');
}

function isSectionHeadRole(jabatan) {
    const role = String(jabatan || '').trim().toLowerCase();
    if (!role) return false;
    return role === 'section' || role.includes('section') || /\bsec\.?\s*head\b/.test(role);
}

function isUnitBasedRole(jabatan) {
    return !matchesRosterSubMenu(jabatan, 'gl') && !matchesRosterSubMenu(jabatan, 'admin') && !isSectionHeadRole(jabatan);
}

function getRosterConflictRoleGroup(jabatan) {
    if (isOperatorOrDriverRole(jabatan)) return { key: 'operator', label: 'Operator' };
    if (matchesRosterSubMenu(jabatan, 'rigger-lowboy')) return { key: 'rigger', label: 'Rigger & Helper Lowboy' };
    if (matchesRosterSubMenu(jabatan, 'oilman')) return { key: 'oilman', label: 'Oilman' };
    if (matchesRosterSubMenu(jabatan, 'washingman')) return { key: 'washingman', label: 'Washingman' };
    return null;
}

const ROSTER_ALERT_UNIT_ALIASES = {
    'LT2506': 'LT52506',
    'LT2507': 'LT52507',
    'WA52534': 'WT52534',
    'WT2654': 'WT52654',
    'CT25508': 'CT52508'
};

// Unit parkir pada Shift 2 (hanya beroperasi Shift 1, sehingga tidak ada keterangan Unit Kosong Shift 2)
const ROSTER_ALERT_SHIFT1_ONLY_UNITS = new Set(['GR501', 'MC7001']);

/**
 * Mendeteksi unit Lowboy (Helper Lowboy hanya ada di Shift 1 / siang, tidak ada manpower malam Shift 2)
 * sehingga keterangan Unit Kosong Shift 2 tidak dimunculkan di Layar Informasi Settingan Rigger & Helper Lowboy.
 */
function isHelperLowboyUnitForRosterAlert(unitObj, uKey, monthRoster = []) {
    const cleanKey = String(uKey || '').trim().toUpperCase();
    if (/^LB\d*/i.test(cleanKey)) return true;
    const txt = `${unitObj?.no_unit || ''} ${unitObj?.model_tipe || ''}`.toLowerCase();
    if (txt.includes('lowboy')) return true;
    return (Array.isArray(monthRoster) ? monthRoster : []).some(r => {
        const role = String(r?.jabatan || '').trim().toLowerCase();
        if (!role.includes('lowboy') && !role.includes('helper')) return false;
        return canonicalizeRosterUnitKey(r?.unit, 'rigger-lowboy') === cleanKey;
    });
}

/**
 * Mendeteksi unit Water Truck (WT) yang disetting di area HAULING (mis. WS HAULING / BACKUP HAULING) secara dinamis.
 * Bila unit WT2638 suatu saat diganti dengan unit WT lain di area HAULING, unit penggantinya otomatis terbaca
 * sehingga Washingman Shift 2 pada unit WT Hauling tidak dimunculkan di Layar Informasi Settingan.
 */
function getHaulingWtUnitKeysForRosterAlert(monthRoster = []) {
    const haulingKeys = new Set();
    const nonHaulingExplicitKeys = new Set();
    const isHaulingAreaText = (txt) => /\bHAULING\b/i.test(String(txt || ''));

    // 1. Baca langsung dari kolom UNIT & LOKASI pada Roster bulan aktif
    (Array.isArray(monthRoster) ? monthRoster : []).forEach(r => {
        const uKey = canonicalizeRosterUnitKey(r?.unit, 'washingman');
        if (!/^WT\d+/i.test(uKey)) return;
        const lok = String(r?.lokasi || '').trim();
        if (!lok || lok === '-') return;
        if (isHaulingAreaText(lok)) {
            haulingKeys.add(uKey);
        } else {
            nonHaulingExplicitKeys.add(uKey);
        }
    });

    // 2. Baca dari template default kustom Roster Daily LT & WT bila user pernah mengganti unit WT di baris HAULING
    let foundInCustomDaily = false;
    if (typeof rosterDailyState !== 'undefined' && rosterDailyState?.customDefaults?.ltwt) {
        const lines = String(rosterDailyState.customDefaults.ltwt).split(/\r?\n/);
        lines.forEach(line => {
            const m = line.match(/^\s*(?:▪️|▪|•|-\s+)\s*[*_]*(WT[A-Za-z0-9._-]*)[*_]*(.*)$/i);
            if (!m) return;
            const uKey = canonicalizeRosterUnitKey(m[1], 'washingman');
            if (!/^WT\d+/i.test(uKey)) return;
            if (isHaulingAreaText(m[2])) {
                foundInCustomDaily = true;
                if (!nonHaulingExplicitKeys.has(uKey)) {
                    haulingKeys.add(uKey);
                }
            }
        });
    }

    // 3. Cek metadata lokasi/keterangan di komisioningState bila ada
    if (typeof komisioningState !== 'undefined' && Array.isArray(komisioningState)) {
        komisioningState.forEach(u => {
            const uKey = canonicalizeRosterUnitKey(u?.no_unit, 'washingman');
            if (!/^WT\d+/i.test(uKey)) return;
            if (isHaulingAreaText(`${u?.lokasi || ''} ${u?.area || ''} ${u?.keterangan || ''}`) && !nonHaulingExplicitKeys.has(uKey)) {
                haulingKeys.add(uKey);
            }
        });
    }

    // 4. Fallback ke konfigurasi bawaan DEFAULT_LTWT_ZONES (mis. WT2638 {BACKUP HAULING})
    //    hanya jika belum ditemukan unit WT Hauling dari sumber dinamis di atas dan unit tsb belum dipindah ke lokasi lain
    if (haulingKeys.size === 0 && !foundInCustomDaily) {
        if (typeof DEFAULT_LTWT_ZONES !== 'undefined' && Array.isArray(DEFAULT_LTWT_ZONES)) {
            DEFAULT_LTWT_ZONES.forEach(zone => {
                (zone.units || []).forEach(u => {
                    if (u.type !== 'WT') return;
                    if (!isHaulingAreaText(u.task)) return;
                    const uKey = canonicalizeRosterUnitKey(u.code, 'washingman');
                    if (uKey && !nonHaulingExplicitKeys.has(uKey)) {
                        haulingKeys.add(uKey);
                    }
                });
            });
        } else if (!nonHaulingExplicitKeys.has('WT2638')) {
            haulingKeys.add('WT2638');
        }
    }

    return haulingKeys;
}

// Kuota maksimal MP per 1 shift sesuai Settingan Roster Daily (fallback jika array di app-roster-views.js belum dimuat)
const ROSTER_UNIT_QUOTA_FALLBACK = {
    oilman: {
        'LT2515': 2, 'LT2510': 2, 'LT2525': 2, 'LT2541': 2, 'LT2514': 2, 'LT2518': 2, 'LT52506': 2,
        'LT2622': 2, 'LT2535': 2, 'LT2530': 2, 'LT2536': 2, 'LT52507': 2,
        'LT52605': 1, 'LT2540': 1, 'LT52604': 1, 'LT2612': 1, 'LT2615': 1,
        'W1': 4, 'W2': 4, 'HL': 2, 'PU': 3, 'HU': 2, 'PT': 3, 'PR': 2, 'PS': 2, 'SP': 2, 'TA': 2
    },
    washingman: {
        'WT2640': 2, 'WT52534': 2, 'WT2645': 2, 'WT2520': 2, 'WT2623': 2, 'WT2636': 2, 'WT2620': 2, 'WT2638': 2, 'WT2644': 2,
        'WT52654': 1,
        'HS': 4, 'PU': 2, 'PT': 2, 'PS': 2, 'WB': 3, 'TF': 2
    },
    rigger: {
        'MC7001': 2, 'GR501': 2, 'LB5801': 1,
        'CT52503': 1, 'CT52505': 1, 'CT52508': 1, 'CT2514': 1, 'CT2515': 1
    }
};

function normalizeRosterQuotaRole(roleGroupKey) {
    const k = String(roleGroupKey || '').trim().toLowerCase();
    if (k === 'oilman') return 'oilman';
    if (k === 'washingman') return 'washingman';
    if (k === 'rigger' || k === 'rigger-lowboy') return 'rigger';
    return 'operator';
}

function canonicalizeRosterUnitKey(unitStr, roleGroupKey = '') {
    const rawUpper = String(unitStr || '').trim().toUpperCase();
    if (!rawUpper || rawUpper === '-') return '';

    // Tangani penulisan gabungan seperti "LT52605 & SP" -> ambil no lambung unit utama
    const primaryToken = rawUpper.includes('&') && /^(LT|WT|CT|MC|GR|LB)\d+/i.test(rawUpper)
        ? rawUpper.split('&')[0].trim()
        : rawUpper;

    const clean = primaryToken.replace(/[\s\-_\.]+/g, '');
    const aliasMap = (typeof ROSTER_UNIT_HULL_ALIASES === 'object' && ROSTER_UNIT_HULL_ALIASES)
        ? ROSTER_UNIT_HULL_ALIASES
        : ROSTER_ALERT_UNIT_ALIASES;
    if (aliasMap[clean]) return aliasMap[clean];

    // Samakan penulisan nama panjang area Pitstop / Workshop ke kode area baku
    const role = normalizeRosterQuotaRole(roleGroupKey);
    if (role === 'washingman' || role === 'oilman') {
        if (/^(WHS|HAULING&?SUPP|WORKSHOPHAULING&?SUPP|WASHPADHAULING)/.test(clean)) return 'HS';
        if (/^(WSBARU|WORKSHOPBARU|WASHPADWORKSHOPBARU)/.test(clean)) return 'WB';
        if (/^(PITSTOP(?:KGU)?UTARA|WASHPADPITSTOPUTARA)$/.test(clean)) return 'PU';
        if (/^(PITSTOP(?:KGU)?TENGAH|WASHPADPITSTOPTENGAH)$/.test(clean)) return 'PT';
        if (/^(PITSTOP(?:KGU)?SELATAN|WASHPADPITSTOPSELATAN)$/.test(clean)) return 'PS';
        if (/^(PITSTOPHAULING(?:KGU)?UTARA)$/.test(clean)) return 'HU';
        if (/^(PITSTOPTRACK(?:KGU)?TENGAH)$/.test(clean)) return 'PR';
        if (/^(?:WORKSHOP|WS)?WHEEL0?1/.test(clean)) return 'W1';
        if (/^(?:WORKSHOP|WS)?WHEEL0?2/.test(clean)) return 'W2';
        if (role === 'washingman' && /^(TRACK|WORKSHOPTRACK|WASHPADTRACK)/.test(clean)) return 'TF';
        if (role === 'oilman' && /^(WORKSHOPHAULING|WSHAULING)$/.test(clean)) return 'HL';
        if (role === 'oilman' && /^(?:WS)?SUPPORTTEMP/.test(clean)) return 'SP';
        if (role === 'oilman' && /^(?:WS)?TRACKASSEMBL/.test(clean)) return 'TA';
    }

    return clean;
}

/**
 * Menentukan kuota maksimal manpower per 1 shift pada sebuah unit/area sesuai Settingan Roster Daily:
 * - Operator & Driver : 1 orang / shift
 * - Oilman            : sesuai slot OM pada LT (standar 2, khusus WS Support/Hauling/FMC 1) & Oil Storage (2–4)
 * - Washingman        : sesuai slot WM pada WT (standar 2, khusus FMC 1) & Washpad (2–4)
 * - Rigger & Lowboy   : sesuai slot RIG pada Lifting (Big Crane MC7001/GR501 = 2, Crane Truck/Lowboy = 1, Telehandler/Forklift = 0)
 * Double Settingan hanya terbaca jika jumlah personil pada shift tersebut MELEBIHI kuota ini.
 */
function getRosterUnitShiftQuota(unitKey, roleGroupKey) {
    const role = normalizeRosterQuotaRole(roleGroupKey);
    const uKey = canonicalizeRosterUnitKey(unitKey, role);
    if (uKey && typeof getRosterDailyTemplateSlotCount === 'function') {
        const dyn = getRosterDailyTemplateSlotCount(uKey, role);
        if (dyn !== null) return Math.max(0, Number(dyn.count) || 0);
    }
    if (role === 'operator') return 1;
    if (!uKey) return 1;

    if (role === 'oilman') {
        if (typeof DEFAULT_LTWT_ZONES !== 'undefined' && Array.isArray(DEFAULT_LTWT_ZONES)) {
            for (const zone of DEFAULT_LTWT_ZONES) {
                for (const u of (zone.units || [])) {
                    if (u.type === 'LT' && canonicalizeRosterUnitKey(u.code, 'oilman') === uKey) {
                        return Math.max(1, Number(u.slots) || 1);
                    }
                }
            }
        }
        if (typeof DEFAULT_OIL_STORAGE_BAYS !== 'undefined' && Array.isArray(DEFAULT_OIL_STORAGE_BAYS)) {
            for (const bay of DEFAULT_OIL_STORAGE_BAYS) {
                if (canonicalizeRosterUnitKey(bay.code, 'oilman') === uKey) {
                    return Math.max(1, Number(bay.slots) || 1);
                }
            }
        }
        if (Object.prototype.hasOwnProperty.call(ROSTER_UNIT_QUOTA_FALLBACK.oilman, uKey)) {
            return ROSTER_UNIT_QUOTA_FALLBACK.oilman[uKey];
        }
        if (/^LT52605/.test(uKey)) return 1;
        if (/^LT\d+/.test(uKey)) return 2;
        return 1;
    }

    if (role === 'washingman') {
        if (typeof DEFAULT_LTWT_ZONES !== 'undefined' && Array.isArray(DEFAULT_LTWT_ZONES)) {
            for (const zone of DEFAULT_LTWT_ZONES) {
                for (const u of (zone.units || [])) {
                    if (u.type === 'WT' && canonicalizeRosterUnitKey(u.code, 'washingman') === uKey) {
                        return Math.max(1, Number(u.slots) || 1);
                    }
                }
            }
        }
        if (typeof DEFAULT_WASHPAD_BAYS !== 'undefined' && Array.isArray(DEFAULT_WASHPAD_BAYS)) {
            for (const bay of DEFAULT_WASHPAD_BAYS) {
                if (canonicalizeRosterUnitKey(bay.code, 'washingman') === uKey) {
                    return Math.max(1, Number(bay.slots) || 1);
                }
            }
        }
        if (Object.prototype.hasOwnProperty.call(ROSTER_UNIT_QUOTA_FALLBACK.washingman, uKey)) {
            return ROSTER_UNIT_QUOTA_FALLBACK.washingman[uKey];
        }
        if (/^WT\d+/.test(uKey)) return 2;
        return 1;
    }

    if (role === 'rigger') {
        if (typeof DEFAULT_LIFTING_GROUPS !== 'undefined' && Array.isArray(DEFAULT_LIFTING_GROUPS)) {
            for (const grp of DEFAULT_LIFTING_GROUPS) {
                for (const u of (grp.units || [])) {
                    if (canonicalizeRosterUnitKey(u.code, 'rigger') === uKey) {
                        return Math.max(0, Number(u.rigSlots ?? 1));
                    }
                }
            }
        }
        if (Object.prototype.hasOwnProperty.call(ROSTER_UNIT_QUOTA_FALLBACK.rigger, uKey)) {
            return ROSTER_UNIT_QUOTA_FALLBACK.rigger[uKey];
        }
        if (/^(MC|GR)\d+/.test(uKey)) return 2;
        if (/^(THD|FL)\d*/.test(uKey)) return 0;
        return 1;
    }

    return 1;
}

let rosterInfoPanelOpen = true;
const rosterInfoSwipeState = { active: false, startX: 0, moved: false, suppressClick: false };

function setRosterInfoPanelOpen(isOpen) {
    rosterInfoPanelOpen = Boolean(isOpen);
    const wrap = document.getElementById('roster-info-drawer-wrap');
    const icon = document.getElementById('roster-info-slide-icon');
    const handle = document.getElementById('roster-info-slide-handle');
    const handleBadge = document.getElementById('roster-info-handle-badge');
    const toggleBtn = document.getElementById('btn-toggle-roster-info');

    if (wrap) {
        wrap.classList.toggle('is-collapsed', !rosterInfoPanelOpen);
    }
    if (icon) {
        icon.classList.toggle('rotate-180', !rosterInfoPanelOpen);
    }
    if (handle) {
        handle.title = rosterInfoPanelOpen
            ? 'Klik atau geser ke kanan untuk menutup Layar Informasi Settingan'
            : 'Klik atau geser ke kiri untuk membuka Layar Informasi Settingan';
        handle.classList.toggle('bg-amber-50', !rosterInfoPanelOpen);
        handle.classList.toggle('border-amber-300', !rosterInfoPanelOpen);
        handle.classList.toggle('text-amber-700', !rosterInfoPanelOpen);
    }
    if (handleBadge) {
        const count = Number(handleBadge.textContent || '0') || 0;
        handleBadge.classList.toggle('hidden', rosterInfoPanelOpen || count <= 0);
    }
    if (toggleBtn) {
        toggleBtn.classList.toggle('bg-amber-50', rosterInfoPanelOpen);
    }
}

function toggleRosterInfoPanel() {
    setRosterInfoPanelOpen(!rosterInfoPanelOpen);
}

function handleRosterInfoSlideStart(event) {
    if (event.target?.closest('button[onclick*="setRosterInfoPanelOpen"]')) return;
    const pt = event.touches ? event.touches[0] : event;
    if (!pt) return;
    rosterInfoSwipeState.active = true;
    rosterInfoSwipeState.startX = pt.clientX;
    rosterInfoSwipeState.moved = false;
}

function handleRosterInfoSlideClick(event) {
    if (rosterInfoSwipeState.suppressClick) {
        rosterInfoSwipeState.suppressClick = false;
        event.preventDefault();
        return;
    }
    toggleRosterInfoPanel();
}

function processRosterInfoSwipeMove(clientX) {
    if (!rosterInfoSwipeState.active) return;
    const dx = clientX - rosterInfoSwipeState.startX;
    if (Math.abs(dx) < 30) return;

    rosterInfoSwipeState.moved = true;
    rosterInfoSwipeState.active = false;
    rosterInfoSwipeState.suppressClick = true;
    setTimeout(() => { rosterInfoSwipeState.suppressClick = false; }, 120);

    if (dx > 0 && rosterInfoPanelOpen) {
        // Geser ke kanan -> tutup panel
        setRosterInfoPanelOpen(false);
    } else if (dx < 0 && !rosterInfoPanelOpen) {
        // Geser ke kiri -> buka panel
        setRosterInfoPanelOpen(true);
    }
}

document.addEventListener('mousemove', (event) => {
    if (!rosterInfoSwipeState.active) return;
    if ((event.buttons & 1) === 0) { rosterInfoSwipeState.active = false; return; }
    processRosterInfoSwipeMove(event.clientX);
});

document.addEventListener('mouseup', () => {
    rosterInfoSwipeState.active = false;
});

document.addEventListener('touchmove', (event) => {
    if (!rosterInfoSwipeState.active) return;
    const touch = event.touches && event.touches[0];
    if (touch) processRosterInfoSwipeMove(touch.clientX);
}, { passive: true });

document.addEventListener('touchend', () => {
    rosterInfoSwipeState.active = false;
});

function setRosterAlertTypeFilter(typeKey) {
    const sel = document.getElementById('roster-alert-type-filter');
    if (!sel) return;
    sel.value = sel.value === typeKey ? 'all' : typeKey;
    renderRosterInfoPanel();
}

function setRosterAlertToday() {
    const { daysInMonth } = getRosterActiveMonthYear();
    const sel = document.getElementById('roster-alert-day-filter');
    if (!sel) return;
    const todayNum = new Date().getDate();
    sel.value = String(Math.min(todayNum, daysInMonth));
    renderRosterInfoPanel();
}

function dismissRosterAlert(alertKey) {
    if (!alertKey) return;
    const performDismiss = () => {
        dismissedRosterAlertKeys.add(alertKey);
        renderRosterInfoPanel();
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hilangkan Keterangan Settingan?',
            message: 'Keterangan settingan ini akan dihilangkan dari daftar informasi roster. Lanjutkan?',
            confirmText: 'Ya, Hilangkan',
            confirmIcon: 'fa-eye-slash',
            onConfirm: performDismiss
        });
    } else if (window.confirm('Hilangkan keterangan settingan ini dari daftar informasi roster?')) {
        performDismiss();
    }
}

function dismissVisibleRosterAlerts() {
    if (!lastVisibleRosterAlertKeys.length) return;
    const keysToDismiss = lastVisibleRosterAlertKeys.slice();
    const count = keysToDismiss.length;
    const performDismissAll = () => {
        keysToDismiss.forEach(k => dismissedRosterAlertKeys.add(k));
        renderRosterInfoPanel();
        showToast(`${count} keterangan settingan dihapus dari layar informasi.`, 'info');
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hilangkan Semua Keterangan?',
            message: `Apakah Anda yakin ingin menghilangkan <strong>${count} keterangan settingan</strong> dari layar informasi roster?`,
            confirmText: 'Ya, Hilangkan',
            confirmIcon: 'fa-eye-slash',
            onConfirm: performDismissAll
        });
    } else if (window.confirm(`Hilangkan ${count} keterangan settingan dari layar informasi roster?`)) {
        performDismissAll();
    }
}

function restoreDismissedRosterAlerts() {
    const { ymKey } = getRosterActiveMonthYear();
    const scopeKey = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu] ? activeRosterSubMenu : 'all';
    const prefix = `${ymKey}::${scopeKey}::`;
    let restored = 0;
    Array.from(dismissedRosterAlertKeys).forEach(k => {
        if (k.startsWith(prefix)) {
            dismissedRosterAlertKeys.delete(k);
            restored++;
        }
    });
    renderRosterInfoPanel();
    if (restored > 0) showToast(`${restored} keterangan yang dihapus ditampilkan kembali.`, 'success');
}

function syncRosterAlertFilterOptions(year, monthIdx, daysInMonth, scopedUnits = komisioningState, cfg = ROSTER_SUBMENU_CONFIG.all) {
    const daySel = document.getElementById('roster-alert-day-filter');
    if (daySel) {
        const prevDay = daySel.value || 'all';
        const dayOpts = Array.from({ length: daysInMonth }, (_, i) => {
            const d = i + 1;
            const dow = DAYS_SHORT_ID[new Date(year, monthIdx, d).getDay()];
            return `<option value="${d}">Tgl ${d} (${dow})</option>`;
        }).join('');
        daySel.innerHTML = `<option value="all">Semua Tgl (1–${daysInMonth})</option>${dayOpts}`;
        if (prevDay && Array.from(daySel.options).some(o => o.value === prevDay)) {
            daySel.value = prevDay;
        }
    }

    const unitSel = document.getElementById('roster-alert-unit-filter');
    if (unitSel) {
        const prevUnit = unitSel.value || 'all';
        const unitsArr = Array.isArray(scopedUnits) ? scopedUnits : [];
        if (cfg && cfg.usesUnit === false) {
            unitSel.innerHTML = `<option value="all">Non-Unit (${escapeHtml(cfg.label)})</option>`;
            unitSel.value = 'all';
            unitSel.disabled = true;
        } else {
            unitSel.disabled = false;
            const unitOpts = unitsArr
                .map(u => `<option value="${escapeHtml(u.no_unit)}">${escapeHtml(u.no_unit)}</option>`)
                .join('');
            const allLabel = unitsArr.length ? `Semua Unit (${unitsArr.length})` : 'Semua Unit';
            unitSel.innerHTML = `<option value="all">${allLabel}</option>${unitOpts}`;
            if (prevUnit && Array.from(unitSel.options).some(o => o.value === prevUnit)) {
                unitSel.value = prevUnit;
            } else {
                unitSel.value = 'all';
            }
        }
    }
}

function computeRosterSettingAlerts(year, monthIdx, ymKey, daysInMonth, subMenuKey = activeRosterSubMenu) {
    const alerts = [];
    const monthShort = MONTH_SHORT_ID[monthIdx] || '';
    const scopeKey = ROSTER_SUBMENU_CONFIG[subMenuKey] ? subMenuKey : 'all';
    const cfg = ROSTER_SUBMENU_CONFIG[scopeKey];
    const isAll = scopeKey === 'all';
    const roleWord = cfg.roleWord || cfg.label;

    const scopedManpower = isAll
        ? manpowerState
        : manpowerState.filter(mp => matchesRosterSubMenu(mp.jabatan, scopeKey));
    const monthRoster = rosterState.filter(r =>
        typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true
    );
    const scopedRoster = isAll
        ? monthRoster
        : monthRoster.filter(r => matchesRosterSubMenu(r.jabatan, scopeKey));
    const scopedUnits = getScopedUnitsForRosterSubMenu(scopeKey, scopedRoster);

    // Jika tabel roster pada bar menu & bulan aktif masih kosong (belum ada personil atau belum ada kode jadwal sama sekali),
    // maka layar informasi settingan ikut kosong hingga roster diisi atau diupload.
    const hasAnyScheduleForMonth = scopedRoster.some(r => {
        const sched = r.scheduleByMonth?.[ymKey];
        if (!sched) return false;
        for (let d = 1; d <= daysInMonth; d++) {
            const code = String(sched[d] || '').trim();
            if (code && code !== '-') return true;
        }
        return false;
    });

    if (scopedRoster.length === 0 || !hasAnyScheduleForMonth) {
        return {
            alerts: [],
            scopedUnits: scopedRoster.length === 0 ? [] : scopedUnits,
            cfg,
            isRosterEmpty: true
        };
    }

    // 1. Cek personil pada kategori aktif di Master Manpower yang belum masuk daftar Roster bulan aktif
    scopedManpower.forEach(mp => {
        const inRoster = monthRoster.some(r =>
            String(r.nrp).trim().toLowerCase() === String(mp.nrp).trim().toLowerCase() ||
            String(r.nama).trim().toLowerCase() === String(mp.nama).trim().toLowerCase()
        );
        if (!inRoster) {
            alerts.push({
                key: `${ymKey}::${scopeKey}::belum_roster::${mp.nrp}`,
                type: 'belum_setting',
                day: 0,
                dayLabel: `1–${daysInMonth} ${monthShort}`,
                unit: '-',
                shift: 'Semua',
                title: `${mp.nama}`,
                desc: `NRP ${mp.nrp} (${mp.jabatan}) terdaftar di Master Data namun belum masuk daftar Roster bulan ini.`
            });
        }
    });

    // Unit WT yang disetting di area HAULING (Washingman Shift 2 memang tidak ada -> tidak ditampilkan di Layar Informasi)
    const haulingWtKeysForWashman = scopeKey === 'washingman'
        ? getHaulingWtUnitKeysForRosterAlert(monthRoster)
        : new Set();

    // 2. Analisis harian dari Tgl 1 s/d akhir bulan sesuai bar menu aktif
    for (let d = 1; d <= daysInMonth; d++) {
        const dow = DAYS_SHORT_ID[new Date(year, monthIdx, d).getDay()];
        const dayLabel = `Tgl ${String(d).padStart(2, '0')} ${monthShort} (${dow})`;

        const unitCoverageByShift = {};   // { [unitKey]: { unitNo, 'Shift 1': [], 'Shift 2': [] } }
        const unitConflictByGroup = {};   // { [unitKey::groupKey]: { unitNo, groupKey, groupLabel, 'Shift 1': [], 'Shift 2': [] } }
        const nrpRowsOnDay = {};          // { [nrpKey]: row[] }

        scopedRoster.forEach(r => {
            const nrpKey = String(r.nrp || '').trim().toLowerCase();
            if (nrpKey && nrpKey !== '-') {
                if (!nrpRowsOnDay[nrpKey]) nrpRowsOnDay[nrpKey] = [];
                nrpRowsOnDay[nrpKey].push(r);
            }

            const rawCode = String(r.scheduleByMonth?.[ymKey]?.[d] || '').trim().toUpperCase();
            if (!rawCode || rawCode === '-') {
                alerts.push({
                    key: `${ymKey}::${scopeKey}::belum_jadwal::${d}::${r.id}`,
                    type: 'belum_setting',
                    day: d,
                    dayLabel,
                    unit: r.unit || '-',
                    shift: 'Semua',
                    title: `${r.nama}`,
                    desc: `${r.jabatan} (${r.nrp}) belum memiliki kode shift pada ${dayLabel}.`
                });
                return;
            }

            const rule = resolveRosterCodeRule(rawCode);
            const arti = rule?.artiSistem || '';
            const shiftName = arti === 'SHIFT_1' ? 'Shift 1' : (arti === 'SHIFT_2' ? 'Shift 2' : '');
            if (!shiftName) return;

            const needsUnit = isAll ? isUnitBasedRole(r.jabatan) : Boolean(cfg.usesUnit);
            if (!needsUnit) return;

            const effectiveUnit = (typeof getRosterUnitForDate === 'function')
                ? getRosterUnitForDate(r, ymKey, d)
                : (r.unit || '-');
            const cleanUnit = String(effectiveUnit || '').trim();
            const isSpare = typeof isRosterSpareUnit === 'function' ? isRosterSpareUnit(cleanUnit) : (!cleanUnit || cleanUnit === '-');
            if (isSpare) {
                const rawBaseUnit = String(r.unit || '').trim().toUpperCase();
                // MP dengan unit eksplisit SPARE/CADANGAN/STANDBY tidak dianggap error 'belum isi unit'
                // (jika di tanggal tsb tidak ada kode khusus, otomatis masuk daftar STANDBY di Roster Daily)
                if (!rawBaseUnit || rawBaseUnit === '-') {
                    alerts.push({
                        key: `${ymKey}::${scopeKey}::belum_unit::${d}::${r.id}`,
                        type: 'belum_setting',
                        day: d,
                        dayLabel,
                        unit: '-',
                        shift: shiftName,
                        title: `${r.nama}`,
                        desc: `${r.jabatan} masuk ${shiftName} (${rawCode}), tetapi kolom UNIT masih kosong (-). Isi Unit Batangan atau SPARE.`
                    });
                }
                return;
            }

            const conflictGrp = isAll
                ? getRosterConflictRoleGroup(r.jabatan)
                : { key: scopeKey, label: roleWord };
            const uKey = canonicalizeRosterUnitKey(cleanUnit, conflictGrp?.key || scopeKey);
            if (!uKey) return;

            const countsForUnitCoverage = isAll ? isOperatorOrDriverRole(r.jabatan) : true;
            if (countsForUnitCoverage) {
                if (!unitCoverageByShift[uKey]) {
                    unitCoverageByShift[uKey] = { unitNo: cleanUnit, 'Shift 1': [], 'Shift 2': [] };
                }
                unitCoverageByShift[uKey][shiftName].push(r);
            }

            // Operator Exca & Dozer tidak memakai no lambung spesifik unit (mis. PC200/D85), sehingga tidak perlu alert Double Settingan
            const skipDoubleSettingForRole = scopeKey === 'operator-exca-dozer'
                || matchesRosterSubMenu(r.jabatan, 'operator-exca-dozer');
            if (conflictGrp && !skipDoubleSettingForRole) {
                const cKey = `${uKey}::${conflictGrp.key}`;
                if (!unitConflictByGroup[cKey]) {
                    unitConflictByGroup[cKey] = {
                        uKey,
                        unitNo: cleanUnit,
                        groupKey: conflictGrp.key,
                        groupLabel: conflictGrp.label,
                        'Shift 1': [],
                        'Shift 2': []
                    };
                }
                unitConflictByGroup[cKey][shiftName].push(r);
            }
        });

        // Cek 2A: Unit / Area Kosong atau Kurang Manpower sesuai kategori menu bar aktif
        if (isAll || cfg.usesUnit) {
            scopedUnits.forEach(u => {
                const uKey = canonicalizeRosterUnitKey(u.no_unit, scopeKey);
                const skipShift2 = scopeKey === 'operator-exca-dozer'
                    || (isAll && ROSTER_SUBMENU_CONFIG['operator-exca-dozer']?.unitMatch?.(u))
                    || ROSTER_ALERT_SHIFT1_ONLY_UNITS.has(uKey)
                    || (scopeKey === 'washingman' && haulingWtKeysForWashman.has(uKey))
                    || (scopeKey === 'rigger-lowboy' && isHelperLowboyUnitForRosterAlert(u, uKey, monthRoster));
                const quotaRoleForAlert = isAll ? 'operator' : scopeKey;
                const { minRequired } = getRosterUnitAutoGenTargetQuota(uKey, u, quotaRoleForAlert);
                if (minRequired <= 0) return;
                const s1List = unitCoverageByShift[uKey]?.['Shift 1'] || [];
                const s2List = unitCoverageByShift[uKey]?.['Shift 2'] || [];
                const countS1 = s1List.length;
                const countS2 = s2List.length;
                const hasS1 = countS1 >= minRequired;
                const hasS2 = skipShift2 ? true : (countS2 >= minRequired);
                const entityNoun = u.isArea ? 'area' : 'unit';
                const reqSuffix = minRequired >= 2 ? ` (wajib ${minRequired} MP/shift)` : '';

                if (!hasS1 && !hasS2) {
                    const isPartial = minRequired >= 2 && (countS1 > 0 || countS2 > 0);
                    const desc = isPartial
                        ? `Manpower ${roleWord} di ${entityNoun} ${u.no_unit} (${u.model_tipe}) kurang dari wajib ${minRequired} orang · Shift 1: ${countS1}/${minRequired} MP, Shift 2: ${countS2}/${minRequired} MP.`
                        : `Tidak ada ${roleWord} di ${entityNoun} ${u.no_unit} (${u.model_tipe}) pada Shift 1 & Shift 2${reqSuffix}.`;
                    alerts.push({
                        key: `${ymKey}::${scopeKey}::unit_kosong::${d}::ALL::${uKey}`,
                        type: 'unit_kosong',
                        isPartial,
                        quotaCount: minRequired >= 2 ? Math.min(countS1, countS2) : undefined,
                        quotaMax: minRequired >= 2 ? minRequired : undefined,
                        subInfo: isPartial ? `S1: ${countS1}/${minRequired} MP • S2: ${countS2}/${minRequired} MP (wajib ${minRequired} MP/shift)` : '',
                        day: d,
                        dayLabel,
                        unit: u.no_unit,
                        shift: 'Shift 1 & 2',
                        title: `${u.no_unit}`,
                        desc
                    });
                } else if (!hasS1) {
                    const isPartial = minRequired >= 2 && countS1 > 0;
                    const namesS1 = s1List.map(o => o.nama).join(', ');
                    const desc = isPartial
                        ? `Kurang ${roleWord} di ${entityNoun} ${u.no_unit} (${u.model_tipe}) pada Shift 1 (Siang): baru ${countS1}/${minRequired} MP (${namesS1}) · wajib ${minRequired} orang.`
                        : `Belum ada ${roleWord} aktif di ${entityNoun} ${u.no_unit} (${u.model_tipe}) pada Shift 1 (Siang)${minRequired >= 2 ? ` (wajib ${minRequired} MP)` : ''}.`;
                    alerts.push({
                        key: `${ymKey}::${scopeKey}::unit_kosong::${d}::S1::${uKey}`,
                        type: 'unit_kosong',
                        isPartial,
                        quotaCount: minRequired >= 2 ? countS1 : undefined,
                        quotaMax: minRequired >= 2 ? minRequired : undefined,
                        subInfo: isPartial ? `Terisi: ${namesS1} (kurang ${minRequired - countS1} MP)` : '',
                        day: d,
                        dayLabel,
                        unit: u.no_unit,
                        shift: 'Shift 1',
                        title: `${u.no_unit}`,
                        desc
                    });
                } else if (!hasS2) {
                    const isPartial = minRequired >= 2 && countS2 > 0;
                    const namesS2 = s2List.map(o => o.nama).join(', ');
                    const desc = isPartial
                        ? `Kurang ${roleWord} di ${entityNoun} ${u.no_unit} (${u.model_tipe}) pada Shift 2 (Malam): baru ${countS2}/${minRequired} MP (${namesS2}) · wajib ${minRequired} orang.`
                        : `Belum ada ${roleWord} aktif di ${entityNoun} ${u.no_unit} (${u.model_tipe}) pada Shift 2 (Malam)${minRequired >= 2 ? ` (wajib ${minRequired} MP)` : ''}.`;
                    alerts.push({
                        key: `${ymKey}::${scopeKey}::unit_kosong::${d}::S2::${uKey}`,
                        type: 'unit_kosong',
                        isPartial,
                        quotaCount: minRequired >= 2 ? countS2 : undefined,
                        quotaMax: minRequired >= 2 ? minRequired : undefined,
                        subInfo: isPartial ? `Terisi: ${namesS2} (kurang ${minRequired - countS2} MP)` : '',
                        day: d,
                        dayLabel,
                        unit: u.no_unit,
                        shift: 'Shift 2',
                        title: `${u.no_unit}`,
                        desc
                    });
                }
            });

            // Cek 2B: Double Settingan (terbaca hanya jika jumlah MP pada unit & shift tsb MELEBIHI kuota)
            Object.values(unitConflictByGroup).forEach(info => {
                const maxQuota = getRosterUnitShiftQuota(info.uKey, info.groupKey);
                ['Shift 1', 'Shift 2'].forEach(shiftName => {
                    const ops = info[shiftName];
                    if (ops.length > maxQuota) {
                        alerts.push({
                            key: `${ymKey}::${scopeKey}::double_unit::${d}::${info.groupKey}::${shiftName}::${info.uKey}`,
                            type: 'double_setting',
                            day: d,
                            dayLabel,
                            unit: info.unitNo,
                            shift: shiftName,
                            quotaCount: ops.length,
                            quotaMax: maxQuota,
                            title: `${info.unitNo}`,
                            desc: `Melebihi kuota ${info.groupLabel} (${ops.length}/${maxQuota} MP) pada ${shiftName}: ${ops.map(o => `${o.nama} (${o.jabatan})`).join(', ')}.`
                        });
                    }
                });
            });
        }

        // Cek 2C: Personil yang sama tercatat ganda di roster pada kategori aktif
        Object.entries(nrpRowsOnDay).forEach(([nrpKey, dupRows]) => {
            if (dupRows.length >= 2) {
                alerts.push({
                    key: `${ymKey}::${scopeKey}::double_nrp::${d}::${nrpKey}`,
                    type: 'double_setting',
                    day: d,
                    dayLabel,
                    unit: dupRows.map(x => x.unit || '-').join('/'),
                    shift: 'Shift 1 & 2',
                    title: `${dupRows[0].nama}`,
                    desc: `NRP ${dupRows[0].nrp} muncul ganda di ${dupRows.length} baris roster pada ${dayLabel}.`
                });
            }
        });
    }

    return { alerts, scopedUnits, cfg, isRosterEmpty: false };
}

function renderRosterInfoPanel() {
    const listEl = document.getElementById('roster-info-alert-list');
    if (!listEl) return;

    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    const scopeKey = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu] ? activeRosterSubMenu : 'all';
    const { alerts: allAlerts, scopedUnits, cfg, isRosterEmpty } = computeRosterSettingAlerts(year, monthIdx, ymKey, daysInMonth, scopeKey);

    syncRosterAlertFilterOptions(year, monthIdx, daysInMonth, scopedUnits, cfg);

    const periodLabelEl = document.getElementById('roster-info-period-label');
    if (periodLabelEl) {
        periodLabelEl.textContent = `${cfg.label} • Tgl 1–${daysInMonth} ${MONTH_NAMES_ID[monthIdx]} ${year}`;
    }

    const activeAlerts = allAlerts.filter(a => !dismissedRosterAlertKeys.has(a.key));
    const dismissedCountForMonth = allAlerts.length - activeAlerts.length;

    const countKosong = activeAlerts.filter(a => a.type === 'unit_kosong').length;
    const countDouble = activeAlerts.filter(a => a.type === 'double_setting').length;
    const countBelum = activeAlerts.filter(a => a.type === 'belum_setting').length;

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
    setTxt('roster-alert-count-kosong', countKosong);
    setTxt('roster-alert-count-double', countDouble);
    setTxt('roster-alert-count-belum', countBelum);
    setTxt('roster-info-total-badge', activeAlerts.length);
    setTxt('roster-info-toggle-badge', activeAlerts.length);
    const kebabBadgeEl = document.getElementById('roster-all-kebab-badge');
    if (kebabBadgeEl) {
        const isViewOnly = getCurrentRosterActor().type === 'karyawan';
        kebabBadgeEl.textContent = activeAlerts.length > 99 ? '99+' : String(activeAlerts.length);
        const showKebabBadge = !isViewOnly && activeAlerts.length > 0;
        kebabBadgeEl.classList.toggle('hidden', !showKebabBadge);
        kebabBadgeEl.classList.toggle('inline-flex', showKebabBadge);
    }
    setTxt('roster-info-handle-badge', activeAlerts.length);
    const handleBadgeEl = document.getElementById('roster-info-handle-badge');
    if (handleBadgeEl) {
        handleBadgeEl.classList.toggle('hidden', rosterInfoPanelOpen || activeAlerts.length <= 0);
    }
    setTxt('roster-dismissed-count', dismissedCountForMonth);

    const restoreBtn = document.getElementById('btn-restore-roster-alerts');
    if (restoreBtn) restoreBtn.classList.toggle('hidden', dismissedCountForMonth === 0);

    const typeFilter = document.getElementById('roster-alert-type-filter')?.value || 'all';
    const dayFilter = document.getElementById('roster-alert-day-filter')?.value || 'all';
    const unitFilter = document.getElementById('roster-alert-unit-filter')?.value || 'all';
    const shiftFilter = document.getElementById('roster-alert-shift-filter')?.value || 'all';

    const filtered = activeAlerts.filter(a => {
        if (typeFilter !== 'all' && a.type !== typeFilter) return false;
        if (dayFilter !== 'all' && a.day !== 0 && String(a.day) !== String(dayFilter)) return false;
        if (unitFilter !== 'all' && canonicalizeRosterUnitKey(a.unit, scopeKey) !== canonicalizeRosterUnitKey(unitFilter, scopeKey)) return false;
        if (shiftFilter !== 'all') {
            if (a.shift !== shiftFilter && a.shift !== 'Shift 1 & 2' && a.shift !== 'Semua') return false;
        }
        return true;
    });

    lastVisibleRosterAlertKeys = filtered.map(a => a.key);

    const dismissAllBtn = document.getElementById('btn-dismiss-visible-alerts');
    if (dismissAllBtn) dismissAllBtn.disabled = filtered.length === 0;

    const showingEl = document.getElementById('roster-info-showing-label');
    if (showingEl) {
        showingEl.textContent = isRosterEmpty
            ? '0 keterangan (Roster kosong)'
            : `Menampilkan ${filtered.length} dari ${activeAlerts.length} keterangan`;
    }

    if (isRosterEmpty) {
        listEl.innerHTML = `
                    <div class="py-10 px-4 text-center space-y-2">
                        <div class="w-9 h-9 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                            <i class="fa-solid fa-calendar-xmark"></i>
                        </div>
                        <p class="text-xs font-bold text-gray-600">Roster ${escapeHtml(cfg.label)} Kosong</p>
                    </div>
                `;
        return;
    }

    if (!filtered.length) {
        listEl.innerHTML = `
                    <div class="py-10 px-4 text-center space-y-2">
                        <div class="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                            <i class="fa-solid fa-circle-check"></i>
                        </div>
                        <p class="text-xs font-bold text-gray-700">Settingan ${escapeHtml(cfg.label)} Aman</p>
                    </div>
                `;
        return;
    }

    const ALERT_STYLE = {
        unit_kosong: {
            card: 'bg-red-50 border-red-200 border-l-red-500',
            badge: 'bg-red-200/80 text-red-800',
            title: 'text-red-950',
            sub: 'text-red-800/80',
            label: 'Unit Kosong'
        },
        double_setting: {
            card: 'bg-amber-50 border-amber-200 border-l-amber-500',
            badge: 'bg-amber-200/80 text-amber-900',
            title: 'text-amber-950',
            sub: 'text-amber-900/80',
            label: 'Double Settingan'
        },
        belum_setting: {
            card: 'bg-blue-50 border-blue-200 border-l-blue-500',
            badge: 'bg-blue-200/80 text-blue-800',
            title: 'text-blue-950',
            sub: 'text-blue-800/80',
            label: 'Belum Settingan'
        }
    };

    const MAX_RENDER = 120;
    const visibleSlice = filtered.slice(0, MAX_RENDER);

    listEl.innerHTML = visibleSlice.map(a => {
        const st = ALERT_STYLE[a.type] || ALERT_STYLE.unit_kosong;
        const badgeLabel = (a.type === 'unit_kosong' && a.isPartial) ? 'Kurang MP' : st.label;
        const quotaBadge = Number.isFinite(a.quotaCount) && Number.isFinite(a.quotaMax)
            ? (a.type === 'double_setting'
                ? `<span class="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300/70 text-amber-900 font-mono text-[8.5px] font-bold">${a.quotaCount}/${a.quotaMax} MP</span>`
                : `<span class="px-1.5 py-0.5 rounded bg-red-100 border border-red-300/70 text-red-900 font-mono text-[8.5px] font-bold">${a.quotaCount}/${a.quotaMax} MP</span>`)
            : '';
        const compactSub = a.type === 'double_setting' && a.desc
            ? `<p class="text-[9.5px] ${st.sub} truncate">${escapeHtml(String(a.desc).replace(/^(?:Bentrok|Melebihi kuota[^:]*)\s*(?:pada [^:]+)?:\s*/i, ''))}</p>`
            : (a.subInfo
                ? `<p class="text-[9.5px] ${st.sub} truncate">${escapeHtml(a.subInfo)}</p>`
                : '');
        return `
                    <div title="${escapeHtml(a.desc || '')}" class="p-2 rounded-xl border border-l-4 ${st.card} shadow-xs space-y-1">
                        <div class="flex items-start justify-between gap-1.5">
                            <div class="flex flex-wrap items-center gap-1 min-w-0">
                                <span class="px-1.5 py-0.5 rounded text-[8.5px] font-bold ${st.badge}">${badgeLabel}</span>
                                <span class="px-1.5 py-0.5 rounded bg-white/80 border border-black/5 text-gray-600 font-mono text-[8.5px]">${escapeHtml(a.dayLabel)}</span>
                                <span class="px-1.5 py-0.5 rounded bg-white/85 border border-teal-200/60 text-teal-700 text-[8.5px] font-semibold">${escapeHtml(a.shift)}</span>
                                ${quotaBadge}
                            </div>
                            <button
                                type="button"
                                onclick="dismissRosterAlert('${escapeJsString(a.key)}')"
                                title="Hapus"
                                class="w-5 h-5 rounded-lg text-gray-500 hover:bg-white/80 hover:text-red-600 flex items-center justify-center shrink-0 transition-colors"
                            >
                                <i class="fa-solid fa-xmark text-[10px]"></i>
                            </button>
                        </div>
                        <p class="text-[11px] font-bold ${st.title} leading-snug">${escapeHtml(a.title)}</p>
                        ${compactSub}
                    </div>
                `;
    }).join('') + (filtered.length > MAX_RENDER ? `
                <div class="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-center text-[9px] text-amber-800">
                    Menampilkan ${MAX_RENDER} dari ${filtered.length}
                </div>
            ` : '');
}

function openRosterPersonInlineEdit(rowId) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    const cell = document.getElementById(`roster-nama-cell-${rowId}`);
    if (!row || !cell) return;
    if (!requireRosterEditAccess(null, row, () => openRosterPersonInlineEdit(rowId))) return;

    const opts = manpowerState.map(mp => {
        const selected = String(mp.nrp) === String(row.nrp) ? 'selected' : '';
        return `<option value="${Number(mp.id)}" ${selected}>${escapeHtml(mp.nama)} (${escapeHtml(mp.nrp)})</option>`;
    }).join('');

    cell.innerHTML = `
                <select
                    id="roster-person-select-${rowId}"
                    onchange="commitRosterPersonEdit(${Number(rowId)}, this.value)"
                    onblur="renderRosterTable()"
                    class="w-full px-1.5 py-1 rounded-lg border border-teal-400 bg-white text-[10px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >${opts}</select>
            `;
    document.getElementById(`roster-person-select-${rowId}`)?.focus();
}

function commitRosterPersonEdit(rowId, mpId) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    const mp = manpowerState.find(m => Number(m.id) === Number(mpId));
    if (!row || !mp) { renderRosterTable(); return; }
    if (!hasRosterRowEditAccess(row).allowed) { renderRosterTable(); return; }
    const cleanNama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(mp.nama) : mp.nama;
    row.nrp = mp.nrp;
    row.nama = cleanNama;
    // Pertahankan kategori roster baris agar tidak otomatis berpindah tab saat ganti personil
    const curRowJabatan = String(row.jabatan || '').trim();
    if (!curRowJabatan || curRowJabatan === '-') {
        row.jabatan = mp.jabatan;
    }
    if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
    renderRosterTable();
    renderManpowerTable();
    showToast(`Baris roster diubah ke ${cleanNama} (${mp.nrp}).`, 'success');
}

function openRosterJabatanInlineEdit(rowId) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    const cell = document.getElementById(`roster-jabatan-cell-${rowId}`);
    if (!row || !cell) return;
    if (!requireRosterEditAccess(null, row, () => openRosterJabatanInlineEdit(rowId))) return;

    const currentJab = String(row.jabatan || '').trim();
    const jabatanList = Array.isArray(masterJabatanState)
        ? masterJabatanState.map(j => String(j?.nama || j || '').trim()).filter(Boolean)
        : [];
    if (currentJab && !jabatanList.some(j => j.toLowerCase() === currentJab.toLowerCase())) {
        jabatanList.unshift(currentJab);
    }
    const opts = ['<option value="">-</option>'].concat(
        jabatanList.map(j => {
            const selected = j.toLowerCase() === currentJab.toLowerCase() ? 'selected' : '';
            return `<option value="${escapeHtml(j)}" ${selected}>${escapeHtml(j)}</option>`;
        })
    ).join('');

    cell.innerHTML = `
                <select
                    id="roster-jabatan-select-${rowId}"
                    onchange="commitRosterJabatanEdit(${Number(rowId)}, this.value)"
                    onblur="renderRosterTable()"
                    class="w-40 px-1.5 py-1 rounded-lg border border-teal-400 bg-white text-[10px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >${opts}</select>
            `;
    document.getElementById(`roster-jabatan-select-${rowId}`)?.focus();
}

function commitRosterJabatanEdit(rowId, jabatanVal) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    if (row && !hasRosterRowEditAccess(row).allowed) { renderRosterTable(); return; }
    if (row) {
        const oldJabatan = String(row.jabatan || '').trim();
        const newJabatan = String(jabatanVal || '').trim();
        row.jabatan = newJabatan;
        if (typeof isDriverElfRole === 'function' && isDriverElfRole(oldJabatan) && !isDriverElfRole(newJabatan)) {
            const linkedMp = typeof findManpowerForRosterRow === 'function'
                ? findManpowerForRosterRow(row)
                : (Array.isArray(manpowerState) ? manpowerState.find(m => String(m.nrp || '').trim() === String(row.nrp || '').trim()) : null);
            if (linkedMp && typeof isActivePermitTiaDate === 'function' && isActivePermitTiaDate(linkedMp.docs?.PERMIT_TIA)) {
                const currentExplicit = typeof normalizeTiaJenisValue === 'function'
                    ? normalizeTiaJenisValue(linkedMp.docs?.PERMIT_TIA_JENIS || linkedMp.docs?.tia_jenis || '')
                    : '';
                if (!currentExplicit) {
                    linkedMp.docs = { ...(linkedMp.docs || {}), PERMIT_TIA_JENIS: 'TIA ELF' };
                    if (typeof pushManpowerRowsToSupabase === 'function') pushManpowerRowsToSupabase([linkedMp]);
                }
            }
        }
        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
    }
    renderRosterTable();
}

function openRosterUnitInlineEdit(rowId) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    const cell = document.getElementById(`roster-unit-cell-${rowId}`);
    if (!row || !cell) return;
    if (!requireRosterEditAccess(null, row, () => openRosterUnitInlineEdit(rowId))) return;

    const opts = ['<option value="-">-</option>', '<option value="SPARE">SPARE (MP Cadangan)</option>'].concat(
        komisioningState.map(u => {
            const selected = normalizeUnitKey(u.no_unit) === normalizeUnitKey(row.unit) ? 'selected' : '';
            return `<option value="${escapeHtml(u.no_unit)}" ${selected}>${escapeHtml(u.no_unit)} (${escapeHtml(u.model_tipe)})</option>`;
        })
    ).join('');

    cell.innerHTML = `
                <select
                    id="roster-unit-select-${rowId}"
                    onchange="commitRosterUnitEdit(${Number(rowId)}, this.value)"
                    onblur="renderRosterTable()"
                    class="w-28 px-1.5 py-1 rounded-lg border border-teal-400 bg-white text-[10px] font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >${opts}</select>
            `;
    document.getElementById(`roster-unit-select-${rowId}`)?.focus();
}

function commitRosterUnitEdit(rowId, unitVal) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    if (row && !hasRosterRowEditAccess(row).allowed) { renderRosterTable(); return; }
    if (row) {
        row.unit = unitVal || '-';
        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
    }
    renderRosterTable();
}

function openRosterOffInlineEdit(rowId) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    const cell = document.getElementById(`roster-off-cell-${rowId}`);
    if (!row || !cell) return;
    if (!requireRosterEditAccess(null, row, () => openRosterOffInlineEdit(rowId))) return;

    const currentOff = row.offDay || '-';
    const opts = ['<option value="-">- (Manual)</option>'].concat(
        ROSTER_OFF_DAY_OPTIONS.map(o => {
            const selected = o.value === currentOff ? 'selected' : '';
            return `<option value="${escapeHtml(o.value)}" ${selected}>${escapeHtml(o.label)}</option>`;
        })
    ).join('');

    cell.innerHTML = `
                <select
                    id="roster-off-select-${rowId}"
                    onchange="commitRosterOffEdit(${Number(rowId)}, this.value)"
                    onblur="renderRosterTable()"
                    class="w-32 px-1.5 py-1 rounded-lg border border-red-400 bg-white text-[10px] font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >${opts}</select>
            `;
    document.getElementById(`roster-off-select-${rowId}`)?.focus();
}

function commitRosterOffEdit(rowId, offVal) {
    const row = rosterState.find(r => Number(r.id) === Number(rowId));
    if (!row) { renderRosterTable(); return; }
    if (!hasRosterRowEditAccess(row).allowed) { renderRosterTable(); return; }

    const { monthIdx, year, ymKey } = getRosterActiveMonthYear();
    const prevOff = String(row.offDay || '-').trim() || '-';
    const parsed = parseRosterOffDay(offVal);
    if (!parsed) {
        if (prevOff === '-') { renderRosterTable(); return; }
        const applyManualOff = () => {
            row.offDay = '-';
            if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
            if (prevOff !== '-' && typeof recordRosterChangeLog === 'function') {
                recordRosterChangeLog({
                    actionType: 'off',
                    targetNrp: row.nrp,
                    targetNama: row.nama,
                    summary: `Ubah OFF · ${row.nama}: ${prevOff} -> Manual (-)`,
                    details: { field: 'off', before: prevOff, after: '-' }
                });
            }
            renderRosterTable();
            showToast(`Hari OFF ${row.nama} diatur ke mode manual.`, 'info');
        };
        if (typeof openConfirmDeleteModal === 'function') {
            openConfirmDeleteModal({
                title: 'Atur Hari OFF Manual?',
                message: `Hari OFF untuk <strong>${escapeHtml(row.nama || '-')}</strong> akan diubah ke mode manual (-) tanpa generate ulang.`,
                confirmText: 'Ya, Terapkan',
                confirmIcon: 'fa-check',
                danger: false,
                onConfirm: applyManualOff,
                onCancel: () => renderRosterTable()
            });
        } else {
            applyManualOff();
        }
        return;
    }

    if (prevOff === parsed.value) { renderRosterTable(); return; }
    const offLabel = typeof formatRosterOffDayLabel === 'function' ? formatRosterOffDayLabel(parsed.value) : parsed.value;
    const applyAutoOff = () => {
        row.offDay = parsed.value;
        if (!row.scheduleByMonth) row.scheduleByMonth = {};
        const existingMonthSched = row.scheduleByMonth[ymKey] || null;
        row.scheduleByMonth[ymKey] = generateMonthlyRosterFromOffDay(year, monthIdx, parsed.value, {}, existingMonthSched);
        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);

        if (prevOff !== parsed.value && typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: 'off',
                targetNrp: row.nrp,
                targetNama: row.nama,
                summary: `Ubah OFF · ${row.nama}: ${prevOff} -> ${offLabel}`,
                details: { field: 'off', before: prevOff, after: parsed.value }
            });
        }

        renderRosterTable();
        showToast(`OFF ${row.nama} diubah ke ${offLabel} · jadwal ${MONTH_NAMES_ID[monthIdx]} ${year} otomatis dibuat (6 DWS + 7 NWS + OFF).`, 'success');
    };

    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Ubah Hari OFF & Generate Jadwal?',
            message: `Hari OFF <strong>${escapeHtml(row.nama || '-')}</strong> akan diubah menjadi <strong>${escapeHtml(offLabel)}</strong> dan jadwal ${escapeHtml(MONTH_NAMES_ID[monthIdx] || '')} ${year} pada baris ini akan di-generate ulang.`,
            confirmText: 'Ya, Ubah OFF',
            confirmIcon: 'fa-calendar-check',
            danger: false,
            onConfirm: applyAutoOff,
            onCancel: () => renderRosterTable()
        });
    } else if (window.confirm(`Ubah OFF ${row.nama} ke ${offLabel} dan generate ulang jadwal bulan ini?`)) {
        applyAutoOff();
    } else {
        renderRosterTable();
    }
}

let activeRosterGridInputEl = null;
let rosterEditingInputEl = null;
const rosterGridSelection = new Set(); // key: "${rowIdx}:${dayNum}"
const rosterCopiedCells = new Set();   // key: "${rowIdx}:${dayNum}" untuk border putus-putus Copy ala Excel
const rosterFillPreviewCells = new Set();
let rosterFillSourceBounds = null;     // { rMin, rMax, dMin, dMax }
let rosterFillTargetBounds = null;     // { rMin, rMax, dMin, dMax }
let rosterGridAnchor = null;           // { rowIdx, day }
let rosterGridCursor = null;           // { rowIdx, day }
let isRosterGridDragging = false;
let rosterGridDragBase = new Set();
let rosterTouchBlockMode = false;      // Dipertahankan untuk kompatibilitas, blok kursor sekarang selalu aktif ala Excel
let rosterInternalClipboard = '';
let rosterTouchHoldTimer = null;
let rosterTouchPending = null;         // { inputEl, pos, startX, startY }
let rosterAutoScrollTimer = null;
let rosterLastPointerPos = { x: 0, y: 0 };
const rosterDragState = {
    active: false,
    viaTouch: false,
    mode: null,       // 'cell' | 'col' | 'row' | 'fill'
    moved: false,
    startX: 0,
    startY: 0,
    anchorDay: null,
    anchorRow: null
};
const rosterUndoStack = [];            // Array<Array<{ rowId, ymKey, dayNum, before, after }>>
const rosterRedoStack = [];            // Array<Array<{ rowId, ymKey, dayNum, before, after }>>
const ROSTER_UNDO_MAX = 40;

function cancelRosterTouchHoldTimer() {
    if (rosterTouchHoldTimer) {
        clearTimeout(rosterTouchHoldTimer);
        rosterTouchHoldTimer = null;
    }
    rosterTouchPending = null;
}

function stopRosterAutoScrollLoop() {
    if (rosterAutoScrollTimer) {
        clearInterval(rosterAutoScrollTimer);
        rosterAutoScrollTimer = null;
    }
    if (rosterAutoScrollRafId) {
        cancelAnimationFrame(rosterAutoScrollRafId);
        rosterAutoScrollRafId = 0;
    }
    if (rosterDragRafId) {
        cancelAnimationFrame(rosterDragRafId);
        rosterDragRafId = 0;
    }
    rosterDragPendingAction = null;
}

function enterRosterCellTextEditMode(inputEl, clearExisting = false) {
    if (!inputEl || inputEl.readOnly) return;
    if (rosterEditingInputEl && rosterEditingInputEl !== inputEl) {
        rosterEditingInputEl.classList.remove('roster-cell-editing');
    }
    rosterEditingInputEl = inputEl;
    inputEl.classList.add('roster-cell-editing');
    inputEl.focus({ preventScroll: true });
    if (clearExisting) {
        inputEl.select();
    } else {
        const len = String(inputEl.value || '').length;
        try { inputEl.setSelectionRange(len, len); } catch (_) { }
    }
}

function exitRosterCellTextEditMode() {
    if (rosterEditingInputEl) {
        rosterEditingInputEl.classList.remove('roster-cell-editing');
        rosterEditingInputEl = null;
    }
}

function setRosterDraggingVisual(isDragging, mode = null) {
    const tbl = document.getElementById('table-roster');
    if (!tbl) return;
    tbl.classList.toggle('roster-grid-dragging', Boolean(isDragging) && mode !== 'fill');
    tbl.classList.toggle('roster-grid-filling', Boolean(isDragging) && mode === 'fill');
}

function toggleRosterTouchBlockMode() {
    // Mode Blok sudah digantikan dengan blok kursor langsung ala Excel/Spreadsheet
    rosterTouchBlockMode = false;
    const btn = document.getElementById('btn-roster-block-mode');
    if (btn) btn.classList.add('hidden');
}

function autoScrollRosterContainer(clientX, clientY) {
    const scroller = document.getElementById('roster-table-scroll-wrap') || document.getElementById('table-roster')?.parentElement;
    if (!scroller) return false;
    const rect = scroller.getBoundingClientRect();
    const edgeX = 48;
    const edgeY = 44;
    let scrolled = false;
    if (clientX > rect.right - edgeX) {
        const speed = Math.min(28, Math.max(8, Math.round((clientX - (rect.right - edgeX)) * 0.45)));
        scroller.scrollLeft += speed;
        scrolled = true;
    } else if (clientX < rect.left + edgeX) {
        const speed = Math.min(28, Math.max(8, Math.round(((rect.left + edgeX) - clientX) * 0.45)));
        scroller.scrollLeft -= speed;
        scrolled = true;
    }
    if (typeof clientY === 'number') {
        if (clientY > rect.bottom - edgeY) {
            const speed = Math.min(24, Math.max(8, Math.round((clientY - (rect.bottom - edgeY)) * 0.45)));
            scroller.scrollTop += speed;
            scrolled = true;
        } else if (clientY < rect.top + edgeY + 56) {
            const speed = Math.min(24, Math.max(8, Math.round(((rect.top + edgeY + 56) - clientY) * 0.45)));
            scroller.scrollTop -= speed;
            scrolled = true;
        }
    }
    return scrolled;
}

function ensureRosterAutoScrollLoop() {
    if (rosterAutoScrollRafId) return;
    const step = () => {
        if (!rosterDragState.active) {
            rosterAutoScrollRafId = 0;
            return;
        }
        const didScroll = autoScrollRosterContainer(rosterLastPointerPos.x, rosterLastPointerPos.y);
        if (didScroll) {
            applyRosterDragPoint(rosterLastPointerPos.x, rosterLastPointerPos.y);
        }
        rosterAutoScrollRafId = requestAnimationFrame(step);
    };
    rosterAutoScrollRafId = requestAnimationFrame(step);
}

function getRosterMaxRowAndDay() {
    if (rosterGridCellList.length === 0 || !rosterGridCellList[0]?.inputEl?.isConnected) {
        rebuildRosterGridCellIndex();
    }
    return { maxRow: rosterGridMaxRow, maxDay: rosterGridMaxDay };
}

function selectRosterColumnRange(dayA, dayB, mergeBaseSet = null) {
    const { maxRow } = getRosterMaxRowAndDay();
    if (maxRow < 0) return;
    const dMin = Math.min(Number(dayA), Number(dayB));
    const dMax = Math.max(Number(dayA), Number(dayB));
    rosterGridAnchor = { rowIdx: 0, day: Number(dayA) };
    rosterGridCursor = { rowIdx: maxRow, day: Number(dayB) };
    setRosterSelectionRect({ rowIdx: 0, day: dMin }, { rowIdx: maxRow, day: dMax }, mergeBaseSet);
}

function selectRosterRowRange(rowA, rowB, mergeBaseSet = null) {
    const { maxDay } = getRosterMaxRowAndDay();
    if (maxDay <= 0) return;
    const minDay = (rosterGridMinDay > 0 && rosterGridMinDay <= maxDay) ? rosterGridMinDay : 1;
    const rMin = Math.min(Number(rowA), Number(rowB));
    const rMax = Math.max(Number(rowA), Number(rowB));
    rosterGridAnchor = { rowIdx: Number(rowA), day: minDay };
    rosterGridCursor = { rowIdx: Number(rowB), day: maxDay };
    setRosterSelectionRect({ rowIdx: rMin, day: minDay }, { rowIdx: rMax, day: maxDay }, mergeBaseSet);
}

function computeRosterFillPreview(targetRow, targetDay) {
    rosterFillPreviewCells.clear();
    rosterFillTargetBounds = null;
    if (!rosterFillSourceBounds) return;
    const { rMin, rMax, dMin, dMax } = rosterFillSourceBounds;

    // Tentukan arah dominan (vertikal vs horizontal) persis Excel
    const distDown = targetRow > rMax ? targetRow - rMax : 0;
    const distUp = targetRow < rMin ? rMin - targetRow : 0;
    const distRight = targetDay > dMax ? targetDay - dMax : 0;
    const distLeft = targetDay < dMin ? dMin - targetDay : 0;
    const vDist = Math.max(distDown, distUp);
    const hDist = Math.max(distRight, distLeft);

    if (vDist === 0 && hDist === 0) {
        refreshRosterSelectionStyles();
        return;
    }

    let tRMin = rMin, tRMax = rMax, tDMin = dMin, tDMax = dMax;
    if (vDist >= hDist) {
        if (distDown >= distUp) {
            tRMin = rMax + 1;
            tRMax = targetRow;
        } else {
            tRMin = targetRow;
            tRMax = rMin - 1;
        }
    } else {
        if (distRight >= distLeft) {
            tDMin = dMax + 1;
            tDMax = targetDay;
        } else {
            tDMin = targetDay;
            tDMax = dMin - 1;
        }
    }

    rosterFillTargetBounds = { rMin: tRMin, rMax: tRMax, dMin: tDMin, dMax: tDMax };
    for (let r = tRMin; r <= tRMax; r++) {
        for (let d = tDMin; d <= tDMax; d++) {
            if (getRosterGridInputByPos(r, d)) {
                rosterFillPreviewCells.add(rosterCellKey(r, d));
            }
        }
    }
    refreshRosterSelectionStyles();
}

function commitRosterFillHandleDrag() {
    if (!rosterFillSourceBounds || !rosterFillTargetBounds || rosterFillPreviewCells.size === 0) {
        rosterFillPreviewCells.clear();
        rosterFillSourceBounds = null;
        rosterFillTargetBounds = null;
        refreshRosterSelectionStyles();
        return;
    }

    const src = rosterFillSourceBounds;
    const dst = rosterFillTargetBounds;
    const srcRows = src.rMax - src.rMin + 1;
    const srcCols = src.dMax - src.dMin + 1;
    const srcMatrix = [];
    for (let r = src.rMin; r <= src.rMax; r++) {
        const line = [];
        for (let d = src.dMin; d <= src.dMax; d++) {
            const inp = getRosterGridInputByPos(r, d);
            line.push(inp ? String(inp.value || '').trim().toUpperCase() : '');
        }
        srcMatrix.push(line);
    }

    const specs = [];
    let rejectedCount = 0;
    for (let r = dst.rMin; r <= dst.rMax; r++) {
        for (let d = dst.dMin; d <= dst.dMax; d++) {
            const targetInp = getRosterGridInputByPos(r, d);
            if (!targetInp || targetInp.readOnly) continue;
            const rOff = (((r - src.rMin) % srcRows) + srcRows) % srcRows;
            const dOff = (((d - src.dMin) % srcCols) + srcCols) % srcCols;
            const val = srcMatrix[rOff][dOff];
            const dstRow = rosterState.find(rr => Number(rr.id) === Number(targetInp.dataset.rowId));
            const check = validateMasterRosterCode(val, dstRow);
            if (!check.valid) {
                rejectedCount++;
                flashRosterCellRejected(targetInp.closest('td'));
                continue;
            }
            specs.push({
                inputEl: targetInp,
                rowId: Number(targetInp.dataset.rowId),
                ymKey: targetInp.dataset.ymKey,
                dayNum: Number(targetInp.dataset.day),
                newVal: check.normalized
            });
        }
    }

    const finalRMin = Math.min(src.rMin, dst.rMin);
    const finalRMax = Math.max(src.rMax, dst.rMax);
    const finalDMin = Math.min(src.dMin, dst.dMin);
    const finalDMax = Math.max(src.dMax, dst.dMax);

    rosterFillPreviewCells.clear();
    rosterFillSourceBounds = null;
    rosterFillTargetBounds = null;

    if (specs.length > 0) {
        applyRosterBatchChanges(specs, true);
        rosterGridAnchor = { rowIdx: finalRMin, day: finalDMin };
        rosterGridCursor = { rowIdx: finalRMax, day: finalDMax };
        setRosterSelectionRect(rosterGridAnchor, rosterGridCursor);
        const firstEl = getRosterGridInputByPos(finalRMin, finalDMin);
        if (firstEl) {
            activeRosterGridInputEl = firstEl;
            firstEl.focus({ preventScroll: true });
            firstEl.select();
        }
        showToast(rejectedCount > 0 ? `Auto-Fill: ${specs.length} sel diisi, ${rejectedCount} sel ditolak (kode tidak valid/beda roster).` : `Auto-Fill: ${specs.length} sel berhasil diisi.`, rejectedCount > 0 ? 'warning' : 'success');
    } else {
        if (rejectedCount > 0) showToast(`Auto-Fill ditolak: ${rejectedCount} sel berisi kode tidak valid/beda roster.`, 'error');
        refreshRosterSelectionStyles();
    }
}

function handleRosterFillHandleMouseDown(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const selectedItems = getSelectedRosterInputsOrdered();
    if (!selectedItems.length && activeRosterGridInputEl) {
        selectedItems.push({
            rowIdx: Number(activeRosterGridInputEl.dataset.rowIdx),
            day: Number(activeRosterGridInputEl.dataset.day),
            inputEl: activeRosterGridInputEl
        });
    }
    if (!selectedItems.length) return;

    if (activeRosterGridInputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }
    exitRosterCellTextEditMode();

    rosterFillSourceBounds = {
        rMin: Math.min(...selectedItems.map(it => it.rowIdx)),
        rMax: Math.max(...selectedItems.map(it => it.rowIdx)),
        dMin: Math.min(...selectedItems.map(it => it.day)),
        dMax: Math.max(...selectedItems.map(it => it.day))
    };
    rosterFillTargetBounds = null;
    rosterFillPreviewCells.clear();

    isRosterGridDragging = true;
    rosterDragState.active = true;
    rosterDragState.viaTouch = false;
    rosterDragState.mode = 'fill';
    rosterDragState.moved = true;
    rosterDragState.startX = event.clientX;
    rosterDragState.startY = event.clientY;
    rosterLastPointerPos = { x: event.clientX, y: event.clientY };
    setRosterDraggingVisual(true, 'fill');
    ensureRosterAutoScrollLoop();
}

function applyRosterDragPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return;
    const base = rosterGridDragBase.size ? rosterGridDragBase : null;

    if (rosterDragState.mode === 'fill') {
        const targetInput = el.matches?.('input.roster-grid-input[data-day]')
            ? el
            : el.closest('td')?.querySelector('input.roster-grid-input[data-day]');
        if (targetInput) {
            computeRosterFillPreview(Number(targetInput.dataset.rowIdx), Number(targetInput.dataset.day));
        }
        return;
    }

    if (rosterDragState.mode === 'col') {
        const th = el.closest('th[data-col-day]');
        const tdInput = el.closest('td')?.querySelector('input.roster-grid-input[data-day]');
        const targetDay = th ? Number(th.dataset.colDay) : (tdInput ? Number(tdInput.dataset.day) : null);
        if (targetDay && rosterDragState.anchorDay) {
            selectRosterColumnRange(rosterDragState.anchorDay, targetDay, base);
        }
        return;
    }

    if (rosterDragState.mode === 'row') {
        const rowBtn = el.closest('[data-row-select]');
        const trInput = el.closest('tr')?.querySelector('input.roster-grid-input[data-row-idx]');
        const targetRow = rowBtn ? Number(rowBtn.dataset.rowSelect) : (trInput ? Number(trInput.dataset.rowIdx) : null);
        if (targetRow !== null && !isNaN(targetRow) && rosterDragState.anchorRow !== null) {
            selectRosterRowRange(rosterDragState.anchorRow, targetRow, base);
        }
        return;
    }

    if (rosterDragState.mode === 'cell') {
        const targetInput = el.matches?.('input.roster-grid-input[data-day]')
            ? el
            : el.closest('td')?.querySelector('input.roster-grid-input[data-day]');
        if (targetInput && rosterGridAnchor) {
            const pos = { rowIdx: Number(targetInput.dataset.rowIdx), day: Number(targetInput.dataset.day) };
            rosterGridCursor = pos;
            setRosterSelectionRect(rosterGridAnchor, pos, base);
        }
    }
}

function scheduleRosterDragPoint(clientX, clientY) {
    rosterDragPendingAction = { x: clientX, y: clientY };
    if (rosterDragRafId) return;
    rosterDragRafId = requestAnimationFrame(() => {
        rosterDragRafId = 0;
        const pt = rosterDragPendingAction;
        rosterDragPendingAction = null;
        if (!pt || !rosterDragState.active) return;
        applyRosterDragPoint(pt.x, pt.y);
    });
}

function finishRosterDrag() {
    cancelRosterTouchHoldTimer();
    stopRosterAutoScrollLoop();
    rosterLastSelectionRectSig = '';
    const wasActive = rosterDragState.active || isRosterGridDragging;
    const prevMode = rosterDragState.mode;
    const wasMoved = rosterDragState.moved;
    isRosterGridDragging = false;
    rosterDragState.active = false;
    rosterDragState.viaTouch = false;
    rosterDragState.mode = null;
    rosterDragState.moved = false;
    setRosterDraggingVisual(false);

    if (wasActive && prevMode === 'fill') {
        commitRosterFillHandleDrag();
        return;
    }

    if (wasActive && rosterGridSelection.size > 0) {
        const ordered = getSelectedRosterInputsOrdered();
        const anchorEl = rosterGridAnchor ? getRosterGridInputByPos(rosterGridAnchor.rowIdx, rosterGridAnchor.day) : null;
        const focusEl = (anchorEl && rosterGridSelection.has(rosterCellKey(rosterGridAnchor.rowIdx, rosterGridAnchor.day)))
            ? anchorEl
            : ordered[0]?.inputEl;
        if (focusEl) {
            activeRosterGridInputEl = focusEl;
            const shouldImmediateEdit = Boolean(!wasMoved && prevMode === 'cell' && rosterGridSelection.size === 1 && !focusEl.readOnly);
            if (shouldImmediateEdit) {
                enterRosterCellTextEditMode(focusEl, true);
            } else if (!rosterEditingInputEl) {
                focusEl.focus({ preventScroll: true });
                if (wasMoved || rosterGridSelection.size >= 1) {
                    try { focusEl.select(); } catch (_) { }
                }
            }
        }
    }
}

document.addEventListener('mousemove', (event) => {
    if (!rosterDragState.active || rosterDragState.viaTouch) return;
    rosterLastPointerPos = { x: event.clientX, y: event.clientY };
    if ((event.buttons & 1) === 0) {
        finishRosterDrag();
        return;
    }
    const dist = Math.hypot(event.clientX - rosterDragState.startX, event.clientY - rosterDragState.startY);
    if (!rosterDragState.moved && dist < 3) return;

    if (!rosterDragState.moved) {
        rosterDragState.moved = true;
        exitRosterCellTextEditMode();
        setRosterDraggingVisual(true, rosterDragState.mode);
        ensureRosterAutoScrollLoop();
        if (window.getSelection) {
            try { window.getSelection().removeAllRanges(); } catch (_) { }
        }
    }

    autoScrollRosterContainer(event.clientX, event.clientY);
    scheduleRosterDragPoint(event.clientX, event.clientY);
});

document.addEventListener('mouseup', () => {
    finishRosterDrag();
});

document.addEventListener('touchmove', (event) => {
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    rosterLastPointerPos = { x: touch.clientX, y: touch.clientY };

    // Jika sedang menunggu long-press 250ms pada sel dan jari bergeser -> batalkan hold agar scroll tabel tetap lancar
    if (rosterTouchPending && !rosterDragState.active) {
        const dist = Math.hypot(touch.clientX - rosterTouchPending.startX, touch.clientY - rosterTouchPending.startY);
        if (dist > 10) cancelRosterTouchHoldTimer();
        return;
    }

    if (!rosterDragState.active || !rosterDragState.viaTouch) return;
    event.preventDefault();
    rosterDragState.moved = true;
    setRosterDraggingVisual(true, rosterDragState.mode);
    autoScrollRosterContainer(touch.clientX, touch.clientY);
    scheduleRosterDragPoint(touch.clientX, touch.clientY);
}, { passive: false });

document.addEventListener('touchend', () => {
    finishRosterDrag();
});

document.addEventListener('touchcancel', () => {
    finishRosterDrag();
});

let rosterGridCellMap = new Map();
let rosterGridCellList = [];
let rosterGridMaxRow = -1;
let rosterGridMinDay = 1;
let rosterGridMaxDay = 0;
let rosterPrevStyledKeys = new Set();
let rosterCurrentFillHandleKey = '';
let rosterFillHandleEl = null;
let rosterLastSelectionRectSig = '';
let rosterDragRafId = 0;
let rosterDragPendingAction = null;
let rosterAutoScrollRafId = 0;
let rosterFooterRefreshTimer = 0;
let rosterInfoRefreshTimer = 0;
let rosterSupabasePushTimer = 0;
const rosterPendingSupabaseRowIds = new Set();

function rosterCellKey(rowIdx, dayNum) {
    return `${Number(rowIdx)}:${Number(dayNum)}`;
}

function parseRosterCellKey(key) {
    const [rStr, dStr] = String(key).split(':');
    return { rowIdx: Number(rStr), day: Number(dStr) };
}

function rebuildRosterGridCellIndex() {
    rosterGridCellMap.clear();
    rosterGridCellList = [];
    rosterGridMaxRow = -1;
    rosterGridMinDay = Infinity;
    rosterGridMaxDay = 0;
    rosterPrevStyledKeys.clear();
    rosterLastSelectionRectSig = '';
    rosterCurrentFillHandleKey = '';
    if (rosterFillHandleEl && rosterFillHandleEl.parentNode) {
        rosterFillHandleEl.remove();
    }

    const tbody = document.getElementById('roster-table-body');
    if (!tbody) return;
    const inputs = tbody.querySelectorAll('input.roster-grid-input[data-day]');
    for (let i = 0; i < inputs.length; i++) {
        const inputEl = inputs[i];
        const rowIdx = Number(inputEl.dataset.rowIdx);
        const day = Number(inputEl.dataset.day);
        const rowId = Number(inputEl.dataset.rowId);
        const tdEl = inputEl.closest('td');
        const key = `${rowIdx}:${day}`;
        const entry = { key, inputEl, tdEl, rowIdx, day, rowId };
        rosterGridCellMap.set(key, entry);
        rosterGridCellList.push(entry);
        if (rowIdx > rosterGridMaxRow) rosterGridMaxRow = rowIdx;
        if (day < rosterGridMinDay) rosterGridMinDay = day;
        if (day > rosterGridMaxDay) rosterGridMaxDay = day;
    }
    if (!Number.isFinite(rosterGridMinDay)) rosterGridMinDay = 1;
}

function getRosterGridInputByPos(rowIdx, dayNum) {
    const key = rosterCellKey(rowIdx, dayNum);
    const entry = rosterGridCellMap.get(key);
    if (entry && entry.inputEl?.isConnected) return entry.inputEl;
    const fallback = document.querySelector(`#roster-table-body input.roster-grid-input[data-row-idx="${Number(rowIdx)}"][data-day="${Number(dayNum)}"]`);
    if (fallback && entry) {
        entry.inputEl = fallback;
        entry.tdEl = fallback.closest('td');
    }
    return fallback;
}

function getAllVisibleRosterDayInputs() {
    if (rosterGridCellList.length === 0 || !rosterGridCellList[0]?.inputEl?.isConnected) {
        rebuildRosterGridCellIndex();
    }
    return rosterGridCellList.map(c => c.inputEl);
}

function updateRosterUndoButton() {
    const btn = document.getElementById('btn-roster-undo');
    if (!btn) return;
    btn.classList.toggle('hidden', rosterUndoStack.length === 0);
    btn.title = rosterUndoStack.length > 0
        ? `Batalkan perubahan terakhir (Ctrl+Z) · ${rosterUndoStack.length} riwayat siap dikembalikan`
        : 'Batalkan perubahan terakhir (Ctrl+Z)';
}

function refreshRosterSelectionStyles() {
    if (rosterGridCellList.length === 0 || !rosterGridCellList[0]?.inputEl?.isConnected) {
        rebuildRosterGridCellIndex();
    }
    const anchorKey = rosterGridAnchor ? rosterCellKey(rosterGridAnchor.rowIdx, rosterGridAnchor.day) : '';
    const hasSelection = rosterGridSelection.size > 0;
    const isMulti = rosterGridSelection.size > 1;

    // Cari sudut kanan-bawah untuk menempel Fill Handle (hanya bila user punya akses edit)
    let handleTargetKey = '';
    if (hasSelection) {
        let maxR = -1;
        let maxD = -1;
        rosterGridSelection.forEach(k => {
            const { rowIdx, day } = parseRosterCellKey(k);
            if (rowIdx > maxR || (rowIdx === maxR && day > maxD)) {
                maxR = rowIdx;
                maxD = day;
            }
        });
        if (maxR >= 0 && maxD >= 0) {
            const handleInp = getRosterGridInputByPos(maxR, maxD);
            if (handleInp && !handleInp.readOnly) {
                handleTargetKey = rosterCellKey(maxR, maxD);
            }
        }
    }

    // Dirty-diff rendering: hanya perbarui sel yang status visualnya berubah
    const dirtyKeys = new Set(rosterPrevStyledKeys);
    if (anchorKey) dirtyKeys.add(anchorKey);
    rosterGridSelection.forEach(k => dirtyKeys.add(k));
    rosterCopiedCells.forEach(k => dirtyKeys.add(k));
    rosterFillPreviewCells.forEach(k => dirtyKeys.add(k));

    const nextStyledKeys = new Set();
    dirtyKeys.forEach(key => {
        const cell = rosterGridCellMap.get(key);
        if (!cell || !cell.tdEl || !cell.tdEl.isConnected) return;
        const td = cell.tdEl;
        const r = cell.rowIdx;
        const d = cell.day;

        const inSel = hasSelection && rosterGridSelection.has(key);
        const isActive = hasSelection && key === anchorKey;
        const inCopy = rosterCopiedCells.has(key);
        const inFillPreview = rosterFillPreviewCells.has(key);

        td.classList.toggle('roster-cell-selected', isMulti && inSel);
        td.classList.toggle('roster-cell-active', isActive);
        td.classList.toggle('roster-cell-single', isActive && !isMulti);
        td.classList.toggle('roster-cell-anchor', isMulti && isActive);

        // Outline luar persegi panjang persis Microsoft Excel / Google Sheets
        const showEdge = isMulti && inSel;
        td.classList.toggle('roster-sel-top', showEdge && !rosterGridSelection.has(`${r - 1}:${d}`));
        td.classList.toggle('roster-sel-bottom', showEdge && !rosterGridSelection.has(`${r + 1}:${d}`));
        td.classList.toggle('roster-sel-left', showEdge && !rosterGridSelection.has(`${r}:${d - 1}`));
        td.classList.toggle('roster-sel-right', showEdge && !rosterGridSelection.has(`${r}:${d + 1}`));

        // Outline putus-putus untuk area sumber yang baru di-Copy (Ctrl+C)
        td.classList.toggle('roster-cell-copied', inCopy);
        td.classList.toggle('roster-copy-top', inCopy && !rosterCopiedCells.has(`${r - 1}:${d}`));
        td.classList.toggle('roster-copy-bottom', inCopy && !rosterCopiedCells.has(`${r + 1}:${d}`));
        td.classList.toggle('roster-copy-left', inCopy && !rosterCopiedCells.has(`${r}:${d - 1}`));
        td.classList.toggle('roster-copy-right', inCopy && !rosterCopiedCells.has(`${r}:${d + 1}`));

        // Preview Fill Handle
        td.classList.toggle('roster-cell-fill-preview', inFillPreview);

        if (inSel || isActive || inCopy || inFillPreview) {
            nextStyledKeys.add(key);
        }
    });

    // Satu elemen Fill Handle yang dipindahkan langsung tanpa querySelector massal
    if (handleTargetKey && !rosterEditingInputEl) {
        const targetCell = rosterGridCellMap.get(handleTargetKey);
        const targetTd = targetCell?.tdEl;
        if (targetTd && targetTd.isConnected) {
            if (!rosterFillHandleEl) {
                rosterFillHandleEl = document.createElement('span');
                rosterFillHandleEl.className = 'roster-fill-handle';
                rosterFillHandleEl.dataset.fillHandle = '1';
                rosterFillHandleEl.title = 'Tarik untuk isi otomatis (Auto-Fill seperti Excel)';
                rosterFillHandleEl.addEventListener('mousedown', handleRosterFillHandleMouseDown);
            }
            if (rosterCurrentFillHandleKey !== handleTargetKey || rosterFillHandleEl.parentNode !== targetTd) {
                targetTd.appendChild(rosterFillHandleEl);
                rosterCurrentFillHandleKey = handleTargetKey;
            }
        }
    } else if (rosterFillHandleEl && rosterFillHandleEl.parentNode) {
        rosterFillHandleEl.remove();
        rosterCurrentFillHandleKey = '';
    }

    rosterPrevStyledKeys = nextStyledKeys;

    const statusEl = document.getElementById('roster-selection-status');
    const labelEl = document.getElementById('roster-selection-count-label');
    if (statusEl && labelEl) {
        if (rosterGridSelection.size > 1) {
            statusEl.classList.remove('hidden');
            labelEl.textContent = `${rosterGridSelection.size} sel terblok`;
        } else {
            statusEl.classList.add('hidden');
        }
    }
}

function clearRosterGridSelection(keepAnchor = false) {
    rosterLastSelectionRectSig = '';
    rosterGridSelection.clear();
    rosterFillPreviewCells.clear();
    if (keepAnchor && rosterGridAnchor) {
        rosterGridSelection.add(rosterCellKey(rosterGridAnchor.rowIdx, rosterGridAnchor.day));
        rosterGridCursor = { ...rosterGridAnchor };
    } else {
        rosterGridAnchor = null;
        rosterGridCursor = null;
        exitRosterCellTextEditMode();
    }
    refreshRosterSelectionStyles();
}

function setRosterSelectionRect(fromPos, toPos, mergeBaseSet = null) {
    if (rosterGridCellList.length === 0 || !rosterGridCellList[0]?.inputEl?.isConnected) {
        rebuildRosterGridCellIndex();
    }
    const sig = `${fromPos.rowIdx}:${fromPos.day}|${toPos.rowIdx}:${toPos.day}|${mergeBaseSet ? mergeBaseSet.size : 0}`;
    if (sig === rosterLastSelectionRectSig && rosterGridSelection.size > 0) return;
    rosterLastSelectionRectSig = sig;

    rosterGridSelection.clear();
    if (mergeBaseSet) {
        mergeBaseSet.forEach(k => rosterGridSelection.add(k));
    }
    const rMin = Math.min(fromPos.rowIdx, toPos.rowIdx);
    const rMax = Math.max(fromPos.rowIdx, toPos.rowIdx);
    const dMin = Math.min(fromPos.day, toPos.day);
    const dMax = Math.max(fromPos.day, toPos.day);

    for (let r = rMin; r <= rMax; r++) {
        for (let d = dMin; d <= dMax; d++) {
            const key = `${r}:${d}`;
            if (rosterGridCellMap.has(key)) {
                rosterGridSelection.add(key);
            }
        }
    }
    refreshRosterSelectionStyles();
}

function getSelectedRosterInputsOrdered() {
    const items = [];
    rosterGridSelection.forEach(k => {
        const { rowIdx, day } = parseRosterCellKey(k);
        const inp = getRosterGridInputByPos(rowIdx, day);
        if (inp) items.push({ rowIdx, day, inputEl: inp });
    });
    items.sort((a, b) => (a.rowIdx - b.rowIdx) || (a.day - b.day));
    return items;
}

function selectRosterColumn(dayNum, event) {
    const colInputs = Array.from(document.querySelectorAll(`#roster-table-body input.roster-grid-input[data-day="${Number(dayNum)}"]`));
    if (!colInputs.length) return;
    const isCtrl = Boolean(event?.ctrlKey || event?.metaKey);
    const isShift = Boolean(event?.shiftKey);

    if (isShift && rosterGridAnchor) {
        selectRosterColumnRange(rosterGridAnchor.day, Number(dayNum), null);
    } else {
        const base = isCtrl ? new Set(rosterGridSelection) : null;
        selectRosterColumnRange(Number(dayNum), Number(dayNum), base);
    }

    activeRosterGridInputEl = colInputs[0];
    colInputs[0].focus({ preventScroll: true });
    try { colInputs[0].select(); } catch (_) { }
}

function handleRosterColHeaderMouseDown(event, dayNum) {
    if (event.button !== 0) return;
    event.preventDefault();
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const isShift = Boolean(event.shiftKey);

    if (activeRosterGridInputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }
    exitRosterCellTextEditMode();

    // Klik & seret langsung di header tanggal untuk memblok 1 atau beberapa kolom sekaligus (ala Excel)
    rosterLastSelectionRectSig = '';
    if (isShift && rosterGridAnchor) {
        selectRosterColumnRange(rosterGridAnchor.day, Number(dayNum), null);
    } else {
        rosterGridDragBase = isCtrl ? new Set(rosterGridSelection) : new Set();
        selectRosterColumnRange(Number(dayNum), Number(dayNum), rosterGridDragBase.size ? rosterGridDragBase : null);
    }
    isRosterGridDragging = true;
    rosterDragState.active = true;
    rosterDragState.viaTouch = false;
    rosterDragState.mode = 'col';
    rosterDragState.moved = false;
    rosterDragState.startX = event.clientX;
    rosterDragState.startY = event.clientY;
    rosterDragState.anchorDay = Number(dayNum);
    rosterDragState.anchorRow = null;
    rosterLastPointerPos = { x: event.clientX, y: event.clientY };

    const firstCell = getRosterGridInputByPos(0, dayNum);
    if (firstCell) {
        activeRosterGridInputEl = firstCell;
        firstCell.focus({ preventScroll: true });
        try { firstCell.select(); } catch (_) { }
    }
}

function handleRosterColHeaderTouchStart(event, dayNum) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    event.preventDefault();
    if (activeRosterGridInputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }
    exitRosterCellTextEditMode();
    rosterGridDragBase = new Set();
    selectRosterColumnRange(Number(dayNum), Number(dayNum), null);
    isRosterGridDragging = true;
    rosterDragState.active = true;
    rosterDragState.viaTouch = true;
    rosterDragState.mode = 'col';
    rosterDragState.moved = false;
    rosterDragState.startX = touch.clientX;
    rosterDragState.startY = touch.clientY;
    rosterDragState.anchorDay = Number(dayNum);
    rosterDragState.anchorRow = null;
    setRosterDraggingVisual(true, 'col');
    const firstCell = getRosterGridInputByPos(0, dayNum);
    if (firstCell) activeRosterGridInputEl = firstCell;
}

function selectRosterRow(rowIdx, event) {
    const rowInputs = Array.from(document.querySelectorAll(`#roster-table-body input.roster-grid-input[data-row-idx="${Number(rowIdx)}"][data-day]`));
    if (!rowInputs.length) return;
    const isCtrl = Boolean(event?.ctrlKey || event?.metaKey);
    const isShift = Boolean(event?.shiftKey);

    if (isShift && rosterGridAnchor) {
        selectRosterRowRange(rosterGridAnchor.rowIdx, Number(rowIdx), null);
    } else {
        const base = isCtrl ? new Set(rosterGridSelection) : null;
        selectRosterRowRange(Number(rowIdx), Number(rowIdx), base);
    }

    activeRosterGridInputEl = rowInputs[0];
    rowInputs[0].focus({ preventScroll: true });
    try { rowInputs[0].select(); } catch (_) { }
}

function handleRosterRowHeaderMouseDown(event, rowIdx) {
    if (event.button !== 0) return;
    event.preventDefault();
    if (activeRosterGridInputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }
    exitRosterCellTextEditMode();
    rosterLastSelectionRectSig = '';
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const isShift = Boolean(event.shiftKey);
    if (isShift && rosterGridAnchor) {
        selectRosterRowRange(rosterGridAnchor.rowIdx, Number(rowIdx), null);
    } else {
        rosterGridDragBase = isCtrl ? new Set(rosterGridSelection) : new Set();
        selectRosterRowRange(Number(rowIdx), Number(rowIdx), rosterGridDragBase.size ? rosterGridDragBase : null);
    }
    isRosterGridDragging = true;
    rosterDragState.active = true;
    rosterDragState.viaTouch = false;
    rosterDragState.mode = 'row';
    rosterDragState.moved = false;
    rosterDragState.startX = event.clientX;
    rosterDragState.startY = event.clientY;
    rosterDragState.anchorDay = null;
    rosterDragState.anchorRow = Number(rowIdx);
    rosterLastPointerPos = { x: event.clientX, y: event.clientY };

    const firstCell = getRosterGridInputByPos(rowIdx, rosterGridMinDay > 0 ? rosterGridMinDay : 1);
    if (firstCell) {
        activeRosterGridInputEl = firstCell;
        firstCell.focus({ preventScroll: true });
        try { firstCell.select(); } catch (_) { }
    }
}

function handleRosterRowHeaderTouchStart(event, rowIdx) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    event.preventDefault();
    if (activeRosterGridInputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }
    exitRosterCellTextEditMode();
    rosterGridDragBase = new Set();
    selectRosterRowRange(Number(rowIdx), Number(rowIdx), null);
    isRosterGridDragging = true;
    rosterDragState.active = true;
    rosterDragState.viaTouch = true;
    rosterDragState.mode = 'row';
    rosterDragState.moved = false;
    rosterDragState.startX = touch.clientX;
    rosterDragState.startY = touch.clientY;
    rosterDragState.anchorDay = null;
    rosterDragState.anchorRow = Number(rowIdx);
    setRosterDraggingVisual(true, 'row');
    const firstCell = getRosterGridInputByPos(rowIdx, rosterGridMinDay > 0 ? rosterGridMinDay : 1);
    if (firstCell) activeRosterGridInputEl = firstCell;
}

function handleRosterGridDblClick(inputEl) {
    if (!inputEl || inputEl.readOnly) return;
    const pos = { rowIdx: Number(inputEl.dataset.rowIdx), day: Number(inputEl.dataset.day) };
    rosterGridSelection.clear();
    rosterGridSelection.add(rosterCellKey(pos.rowIdx, pos.day));
    rosterGridAnchor = pos;
    rosterGridCursor = pos;
    activeRosterGridInputEl = inputEl;
    enterRosterCellTextEditMode(inputEl, false);
    refreshRosterSelectionStyles();
}

function handleRosterGridMouseDown(event, inputEl) {
    if (event.button !== 0 || inputEl?.readOnly) return;

    // Jika sel ini sudah dalam mode edit teks (hasil double-click / F2), biarkan kursor teks bekerja normal
    if (rosterEditingInputEl === inputEl) {
        return;
    }

    const pos = { rowIdx: Number(inputEl.dataset.rowIdx), day: Number(inputEl.dataset.day) };
    const key = rosterCellKey(pos.rowIdx, pos.day);
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const isShift = Boolean(event.shiftKey);

    // Simpan sel sebelumnya terlebih dahulu bila sedang diedit
    if (activeRosterGridInputEl && activeRosterGridInputEl !== inputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }
    exitRosterCellTextEditMode();

    // Cegah text-selection drag bawaan input agar seret kursor langsung memblok sel seperti Excel/Spreadsheet
    event.preventDefault();

    if (isShift && rosterGridAnchor) {
        rosterGridCursor = pos;
        setRosterSelectionRect(rosterGridAnchor, pos);
        activeRosterGridInputEl = inputEl;
        inputEl.focus({ preventScroll: true });
        try { inputEl.select(); } catch (_) { }
        return;
    }

    if (isCtrl) {
        if (rosterGridSelection.has(key) && rosterGridSelection.size > 1) {
            rosterGridSelection.delete(key);
        } else {
            rosterGridSelection.add(key);
        }
        rosterGridAnchor = pos;
        rosterGridCursor = pos;
        rosterGridDragBase = new Set(rosterGridSelection);
        isRosterGridDragging = true;
        rosterDragState.active = true;
        rosterDragState.viaTouch = false;
        rosterDragState.mode = 'cell';
        rosterDragState.moved = false;
        rosterDragState.startX = event.clientX;
        rosterDragState.startY = event.clientY;
        rosterLastPointerPos = { x: event.clientX, y: event.clientY };
        activeRosterGridInputEl = inputEl;
        refreshRosterSelectionStyles();
        inputEl.focus({ preventScroll: true });
        try { inputEl.select(); } catch (_) { }
        return;
    }

    // Mode Excel / Spreadsheet langsung: klik 1x memilih & fokus sel; tahan + seret langsung memblok area sel
    rosterLastSelectionRectSig = '';
    rosterGridSelection.clear();
    rosterGridSelection.add(key);
    rosterGridAnchor = pos;
    rosterGridCursor = pos;
    rosterGridDragBase = new Set();
    isRosterGridDragging = true;
    rosterDragState.active = true;
    rosterDragState.viaTouch = false;
    rosterDragState.mode = 'cell';
    rosterDragState.moved = false;
    rosterDragState.startX = event.clientX;
    rosterDragState.startY = event.clientY;
    rosterLastPointerPos = { x: event.clientX, y: event.clientY };
    activeRosterGridInputEl = inputEl;
    refreshRosterSelectionStyles();
    inputEl.focus({ preventScroll: true });
    try { inputEl.select(); } catch (_) { }
}

function handleRosterGridMouseEnter(event, inputEl) {
    if (!isRosterGridDragging || !rosterDragState.active) return;
    if ((event.buttons & 1) === 0) {
        finishRosterDrag();
        return;
    }
    const pos = { rowIdx: Number(inputEl.dataset.rowIdx), day: Number(inputEl.dataset.day) };
    if (rosterDragState.mode === 'fill') {
        computeRosterFillPreview(pos.rowIdx, pos.day);
        return;
    }
    if (rosterDragState.mode !== 'cell' || !rosterGridAnchor) return;
    if (pos.rowIdx !== rosterGridAnchor.rowIdx || pos.day !== rosterGridAnchor.day) {
        if (!rosterDragState.moved) {
            rosterDragState.moved = true;
            ensureRosterAutoScrollLoop();
        }
        exitRosterCellTextEditMode();
        setRosterDraggingVisual(true, 'cell');
        if (window.getSelection) {
            try { window.getSelection().removeAllRanges(); } catch (_) { }
        }
    }
    rosterGridCursor = pos;
    setRosterSelectionRect(rosterGridAnchor, pos, rosterGridDragBase.size ? rosterGridDragBase : null);
}

function handleRosterGridTouchStart(event, inputEl) {
    if (inputEl?.readOnly) return;
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    const pos = { rowIdx: Number(inputEl.dataset.rowIdx), day: Number(inputEl.dataset.day) };
    const key = rosterCellKey(pos.rowIdx, pos.day);

    if (activeRosterGridInputEl && activeRosterGridInputEl !== inputEl && document.body.contains(activeRosterGridInputEl)) {
        commitRosterGridInput(activeRosterGridInputEl, false);
    }

    const startCellTouchDrag = () => {
        exitRosterCellTextEditMode();
        rosterGridSelection.clear();
        rosterGridSelection.add(key);
        rosterGridAnchor = pos;
        rosterGridCursor = pos;
        rosterGridDragBase = new Set();
        isRosterGridDragging = true;
        rosterDragState.active = true;
        rosterDragState.viaTouch = true;
        rosterDragState.mode = 'cell';
        rosterDragState.moved = true;
        rosterDragState.startX = touch.clientX;
        rosterDragState.startY = touch.clientY;
        activeRosterGridInputEl = inputEl;
        setRosterDraggingVisual(true, 'cell');
        refreshRosterSelectionStyles();
        if (document.activeElement && document.activeElement.classList?.contains('roster-grid-input')) {
            document.activeElement.blur();
        }
        if (navigator.vibrate && navigator.userActivation?.hasBeenActive) {
            try { navigator.vibrate(15); } catch (_) { }
        }
    };

    // Pada perangkat sentuh: tahan singkat 250ms lalu geser jari untuk memblok sel (tanpa mengganggu scroll biasa)
    cancelRosterTouchHoldTimer();
    rosterTouchPending = { inputEl, pos, startX: touch.clientX, startY: touch.clientY };
    rosterTouchHoldTimer = setTimeout(() => {
        if (!rosterTouchPending) return;
        rosterTouchPending = null;
        rosterTouchHoldTimer = null;
        startCellTouchDrag();
    }, 250);
}

function scheduleRosterPostEditRefresh() {
    if (rosterFooterRefreshTimer) clearTimeout(rosterFooterRefreshTimer);
    rosterFooterRefreshTimer = setTimeout(() => {
        rosterFooterRefreshTimer = 0;
        renderRosterShiftSummaryFooter();
    }, 70);

    if (rosterInfoRefreshTimer) clearTimeout(rosterInfoRefreshTimer);
    rosterInfoRefreshTimer = setTimeout(() => {
        rosterInfoRefreshTimer = 0;
        renderRosterInfoPanel();
    }, 260);

    const personalView = document.getElementById('roster-view-personal');
    if (personalView && !personalView.classList.contains('hidden') && typeof renderRosterPersonalCalendar === 'function') {
        renderRosterPersonalCalendar();
    }
    const dailyView = document.getElementById('roster-view-daily');
    if (dailyView && !dailyView.classList.contains('hidden') && typeof renderRosterDailyView === 'function') {
        renderRosterDailyView();
    }
}

function flushRosterPendingSupabasePush(useKeepalive = false) {
    if (rosterSupabasePushTimer) {
        clearTimeout(rosterSupabasePushTimer);
        rosterSupabasePushTimer = 0;
    }
    if (rosterPendingSupabaseRowIds.size === 0 || typeof pushRosterRowsToSupabase !== 'function') return;
    const ids = new Set(rosterPendingSupabaseRowIds);
    rosterPendingSupabaseRowIds.clear();
    const rowsToPush = rosterState.filter(r => ids.has(Number(r.id)));
    if (rowsToPush.length) pushRosterRowsToSupabase(rowsToPush, useKeepalive ? { keepalive: true } : undefined);
}

function scheduleRosterRowsSupabasePush(rows) {
    if (!Array.isArray(rows) || !rows.length || typeof pushRosterRowsToSupabase !== 'function') return;
    rows.forEach(r => {
        if (r && r.id !== undefined && r.id !== null) {
            rosterPendingSupabaseRowIds.add(Number(r.id));
        }
    });
    if (rosterSupabasePushTimer) clearTimeout(rosterSupabasePushTimer);
    rosterSupabasePushTimer = setTimeout(() => {
        flushRosterPendingSupabasePush(false);
    }, 350);
}

if (typeof window !== 'undefined' && !window._rosterFlushListenersBound) {
    window._rosterFlushListenersBound = true;
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flushRosterPendingSupabasePush(true);
    });
    window.addEventListener('pagehide', () => flushRosterPendingSupabasePush(true));
}

function applyRosterBatchChanges(changeSpecs, recordUndo = true) {
    const undoBatch = [];
    let blockedRow = null;
    const rowByIdMap = new Map(rosterState.map(r => [Number(r.id), r]));
    const accessCache = new Map();
    const styleCache = new Map();
    const touchedIds = new Set();

    changeSpecs.forEach(spec => {
        const rowIdNum = Number(spec.rowId);
        const row = rowByIdMap.get(rowIdNum);
        if (!row) return;
        let allowed = accessCache.get(rowIdNum);
        if (allowed === undefined) {
            allowed = hasRosterRowEditAccess(row).allowed;
            accessCache.set(rowIdNum, allowed);
        }
        if (!allowed) {
            if (!blockedRow) blockedRow = row;
            return;
        }
        if (!row.scheduleByMonth) row.scheduleByMonth = {};
        if (!row.scheduleByMonth[spec.ymKey]) row.scheduleByMonth[spec.ymKey] = {};

        const before = String(row.scheduleByMonth[spec.ymKey][spec.dayNum] || '').trim().toUpperCase();
        const after = String(spec.newVal || '').trim().toUpperCase();

        if (before !== after) {
            undoBatch.push({ rowId: row.id, ymKey: spec.ymKey, dayNum: spec.dayNum, before, after });
            touchedIds.add(rowIdNum);
            if (!after) delete row.scheduleByMonth[spec.ymKey][spec.dayNum];
            else row.scheduleByMonth[spec.ymKey][spec.dayNum] = after;
        }

        const styleKey = `${getRosterSubMenuKeyForJabatan(row.jabatan)}|${after}`;
        let cachedStyle = styleCache.get(styleKey);
        if (!cachedStyle) {
            cachedStyle = getRosterCodeCellStyle(after, row);
            styleCache.set(styleKey, cachedStyle);
        }
        let inp = spec.inputEl || document.getElementById(`roster-day-input-${row.id}-${spec.dayNum}`);
        if (inp && inp.dataset.ymKey !== String(spec.ymKey)) inp = null;
        if (inp) updateRosterDayCellVisual(inp.closest('td'), inp, row, spec.ymKey, spec.dayNum, after, cachedStyle);
    });

    if (blockedRow && undoBatch.length === 0) {
        requireRosterEditAccess(null, blockedRow);
        return 0;
    }

    if (recordUndo && undoBatch.length > 0) {
        rosterUndoStack.push({ kind: 'cells', changes: undoBatch });
        if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
        rosterRedoStack.length = 0;
        updateRosterUndoButton();
    }

    if (undoBatch.length > 0) {
        if (typeof schedulePersistLocalCache === 'function') schedulePersistLocalCache();
        const touchedRows = Array.from(touchedIds).map(id => rowByIdMap.get(id)).filter(Boolean);
        if (touchedRows.length) {
            if (touchedRows.length >= 25 && typeof pushRosterRowsToSupabase === 'function') {
                touchedIds.forEach(id => rosterPendingSupabaseRowIds.delete(Number(id)));
                pushRosterRowsToSupabase(touchedRows);
            } else {
                scheduleRosterRowsSupabasePush(touchedRows);
            }
        }
    }

    if (recordUndo && undoBatch.length > 0 && typeof recordRosterChangeLog === 'function') {
        const first = undoBatch[0];
        const firstRow = rowByIdMap.get(Number(first.rowId));
        const firstNama = String(firstRow?.nama || first.rowId || '-');
        const samples = undoBatch.slice(0, 6).map(u => {
            const rw = rowByIdMap.get(Number(u.rowId));
            const nm = String(rw?.nama || u.rowId);
            return `${nm} Tgl ${u.dayNum}: ${u.before || '-'} -> ${u.after || '-'}`;
        });
        const summary = undoBatch.length === 1
            ? `Ubah Jadwal · ${firstNama} Tgl ${first.dayNum}: ${first.before || '-'} -> ${first.after || '-'}`
            : `Ubah ${undoBatch.length} Sel Jadwal (${firstNama}${undoBatch.length > 1 ? ', ...' : ''})`;
        recordRosterChangeLog({
            actionType: 'cells',
            targetNrp: firstRow?.nrp || '',
            targetNama: undoBatch.length === 1 ? firstNama : `${undoBatch.length} sel roster`,
            summary,
            details: { count: undoBatch.length, samples }
        });
    }

    refreshRosterSelectionStyles();
    scheduleRosterPostEditRefresh();
    return undoBatch.length;
}

function normalizeRosterUndoEntry(entry) {
    if (!entry) return null;
    if (Array.isArray(entry)) return { kind: 'cells', changes: entry };
    if (entry.kind) return entry;
    return null;
}

function syncRosterInputDomValue(inputId, val) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.value = val;
    el.dataset.prev = val;
    el.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
}

function applyRosterUndoRedoAction(rawEntry, direction = 'undo') {
    const entry = normalizeRosterUndoEntry(rawEntry);
    if (!entry) return false;
    const isUndo = direction === 'undo';
    const prefix = isUndo ? 'Undo' : 'Redo';

    if (entry.kind === 'cells') {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        if (!changes.length) return false;
        const specs = changes.map(ch => ({
            rowId: ch.rowId,
            ymKey: ch.ymKey,
            dayNum: ch.dayNum,
            newVal: isUndo ? ch.before : ch.after
        }));
        applyRosterBatchChanges(specs, false);
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: isUndo ? 'undo' : 'redo',
                targetNrp: '',
                targetNama: `${changes.length} sel jadwal`,
                summary: `${prefix} Jadwal · ${changes.length} sel dikembalikan`,
                details: { kind: 'cells', count: changes.length }
            });
        }
        showToast(
            isUndo
                ? `Undo: ${changes.length} sel jadwal dikembalikan ke kode sebelumnya.`
                : `Redo: ${changes.length} sel jadwal diterapkan kembali.`,
            'info'
        );
        return true;
    }

    if (entry.kind === 'field') {
        const row = rosterState.find(r => Number(r.id) === Number(entry.rowId));
        if (!row) return false;
        if (!hasRosterRowEditAccess(row).allowed) {
            showToast(`Tidak memiliki izin ${prefix} untuk ${row.nama || '-'}.`, 'warning');
            return false;
        }
        const nextVal = isUndo ? entry.before : entry.after;
        if (entry.field === 'unit') {
            row.unit = nextVal;
            syncRosterInputDomValue(`roster-unit-input-${row.id}`, nextVal);
            renderRosterShiftSummaryFooter();
            renderRosterInfoPanel();
        } else if (entry.field === 'lokasi') {
            row.lokasi = nextVal;
            syncRosterInputDomValue(`roster-lokasi-input-${row.id}`, nextVal);
        }
        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        const fieldLabel = entry.field === 'unit' ? 'Unit' : 'Lokasi';
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: isUndo ? 'undo' : 'redo',
                targetNrp: row.nrp || entry.nrp || '',
                targetNama: row.nama || entry.nama || '',
                summary: `${prefix} ${fieldLabel} · ${row.nama || '-'}: ${isUndo ? entry.after : entry.before} -> ${nextVal}`,
                details: { kind: 'field', field: entry.field, before: entry.before, after: entry.after }
            });
        }
        showToast(`${prefix} ${fieldLabel} ${row.nama || '-'}: kembali ke "${nextVal}".`, 'info');
        return true;
    }

    if (entry.kind === 'swap_person') {
        const rowA = rosterState.find(r => Number(r.id) === Number(entry.rowAId));
        const rowB = rosterState.find(r => Number(r.id) === Number(entry.rowBId));
        if (!rowA || !rowB) return false;
        if (!hasRosterRowEditAccess(rowA).allowed || !hasRosterRowEditAccess(rowB).allowed) {
            showToast(`Tidak memiliki izin ${prefix} tukar nama antar baris ini.`, 'warning');
            return false;
        }
        const activeYm = entry.ymKey || getRosterActiveMonthYear().ymKey;
        const targetForA = isUndo ? entry.beforeA : entry.beforeB;
        const targetForB = isUndo ? entry.beforeB : entry.beforeA;
        rowA.nrp = targetForA.nrp;
        rowA.nama = targetForA.nama;
        rowA.jabatan = targetForA.jabatan;
        if (targetForA.domisili !== undefined) rowA.domisili = targetForA.domisili;
        rowB.nrp = targetForB.nrp;
        rowB.nama = targetForB.nama;
        rowB.jabatan = targetForB.jabatan;
        if (targetForB.domisili !== undefined) rowB.domisili = targetForB.domisili;

        // Pertahankan jadwal & unit bulan-bulan selain activeYm tetap melekat pada masing-masing NRP
        if (!rowA.scheduleByMonth) rowA.scheduleByMonth = {};
        if (!rowB.scheduleByMonth) rowB.scheduleByMonth = {};
        const otherMonthsSched = new Set([
            ...Object.keys(rowA.scheduleByMonth),
            ...Object.keys(rowB.scheduleByMonth)
        ]);
        otherMonthsSched.forEach(mk => {
            if (mk === activeYm) return;
            const tmpA = rowA.scheduleByMonth[mk];
            const tmpB = rowB.scheduleByMonth[mk];
            if (tmpB !== undefined) rowA.scheduleByMonth[mk] = tmpB; else delete rowA.scheduleByMonth[mk];
            if (tmpA !== undefined) rowB.scheduleByMonth[mk] = tmpA; else delete rowB.scheduleByMonth[mk];
        });
        if (!rowA.unitByMonth) rowA.unitByMonth = {};
        if (!rowB.unitByMonth) rowB.unitByMonth = {};
        const otherMonthsUnit = new Set([
            ...Object.keys(rowA.unitByMonth),
            ...Object.keys(rowB.unitByMonth)
        ]);
        otherMonthsUnit.forEach(mk => {
            if (mk === activeYm) return;
            const tmpA = rowA.unitByMonth[mk];
            const tmpB = rowB.unitByMonth[mk];
            if (tmpB !== undefined) rowA.unitByMonth[mk] = tmpB; else delete rowA.unitByMonth[mk];
            if (tmpA !== undefined) rowB.unitByMonth[mk] = tmpA; else delete rowB.unitByMonth[mk];
        });

        saveRosterCustomOrderLocal(rosterState);
        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([rowA, rowB]);
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        if (typeof renderManpowerTable === 'function') renderManpowerTable();
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: isUndo ? 'undo' : 'redo',
                targetNrp: `${rowA.nrp},${rowB.nrp}`,
                targetNama: `${rowA.nama} <-> ${rowB.nama}`,
                summary: `${prefix} Tukar Nama · ${rowA.nama} <-> ${rowB.nama}`,
                details: { kind: 'swap_person', a: entry.beforeA, b: entry.beforeB }
            });
        }
        showToast(`${prefix} tukar nama: ${rowA.nama} <-> ${rowB.nama} (roster tetap dipertahankan).`, 'info');
        return true;
    }

    if (entry.kind === 'replace_person') {
        const row = rosterState.find(r => Number(r.id) === Number(entry.rowId));
        if (!row) return false;
        if (!hasRosterRowEditAccess(row).allowed) {
            showToast(`Tidak memiliki izin ${prefix} untuk ${row.nama || '-'}.`, 'warning');
            return false;
        }
        const applyTarget = isUndo ? entry.before : entry.after;
        const removedNrp = isUndo ? entry.after?.nrp : entry.before?.nrp;
        row.nrp = applyTarget.nrp;
        row.nama = applyTarget.nama;
        row.jabatan = applyTarget.jabatan;
        if (applyTarget.domisili !== undefined) row.domisili = applyTarget.domisili;

        saveRosterCustomOrderLocal(rosterState);
        if (typeof pushRosterRowsToSupabase === 'function') {
            pushRosterRowsToSupabase([row]).then((ok) => {
                if (ok !== null && removedNrp && removedNrp !== applyTarget.nrp && typeof deleteRosterRowsFromSupabase === 'function') {
                    deleteRosterRowsFromSupabase([removedNrp]);
                }
            });
        } else if (removedNrp && removedNrp !== applyTarget.nrp && typeof deleteRosterRowsFromSupabase === 'function') {
            deleteRosterRowsFromSupabase([removedNrp]);
        }
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        if (typeof renderManpowerTable === 'function') renderManpowerTable();
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: isUndo ? 'undo' : 'redo',
                targetNrp: row.nrp,
                targetNama: row.nama,
                summary: `${prefix} Ganti Nama · ${isUndo ? entry.after?.nama : entry.before?.nama} -> ${applyTarget.nama}`,
                details: { kind: 'replace_person', before: entry.before, after: entry.after }
            });
        }
        showToast(`${prefix} ganti nama: kembali ke ${applyTarget.nama} (${applyTarget.nrp}).`, 'info');
        return true;
    }

    if (entry.kind === 'edit_nrp') {
        const row = rosterState.find(r => Number(r.id) === Number(entry.rowId));
        if (!row) return false;
        if (!hasRosterRowEditAccess(row).allowed) {
            showToast(`Tidak memiliki izin ${prefix} NRP untuk ${row.nama || '-'}.`, 'warning');
            return false;
        }
        const applyTarget = isUndo ? entry.before : entry.after;
        const removedNrp = isUndo ? entry.after?.nrp : entry.before?.nrp;
        const targetNrpLower = String(applyTarget?.nrp || '').trim().toLowerCase();
        const conflictRow = targetNrpLower
            ? rosterState.find(r => Number(r.id) !== Number(row.id) && String(r?.nrp || '').trim().toLowerCase() === targetNrpLower)
            : null;
        if (conflictRow) {
            showToast(`Tidak bisa ${prefix}: NRP ${applyTarget.nrp} sedang dipakai oleh ${conflictRow.nama}.`, 'error');
            return false;
        }

        row.nrp = applyTarget.nrp;
        if (applyTarget.jabatan !== undefined) row.jabatan = applyTarget.jabatan;
        if (applyTarget.domisili !== undefined) row.domisili = applyTarget.domisili;

        saveRosterCustomOrderLocal(rosterState);
        if (typeof pushRosterRowsToSupabase === 'function') {
            pushRosterRowsToSupabase([row]).then((ok) => {
                if (ok !== null && removedNrp && removedNrp !== '-' && removedNrp.toLowerCase() !== targetNrpLower && typeof deleteRosterRowsFromSupabase === 'function') {
                    deleteRosterRowsFromSupabase([removedNrp]);
                }
            });
        }
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        if (typeof renderManpowerTable === 'function') renderManpowerTable();
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: isUndo ? 'undo' : 'redo',
                targetNrp: row.nrp,
                targetNama: row.nama,
                summary: `${prefix} Ubah NRP · ${row.nama || '-'}: ${removedNrp || '-'} -> ${row.nrp}`,
                details: { kind: 'edit_nrp', before: entry.before, after: entry.after }
            });
        }
        showToast(`${prefix} ubah NRP ${row.nama || '-'}: kembali ke ${row.nrp}.`, 'info');
        return true;
    }

    if (entry.kind === 'spare_generate') {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        if (!changes.length) return false;
        const touchedMap = new Map();
        changes.forEach(ch => {
            const row = rosterState.find(r => Number(r.id) === Number(ch.rowId));
            if (!row || !hasRosterRowEditAccess(row).allowed) return;
            const targetCode = isUndo ? ch.beforeCode : ch.afterCode;
            const targetUnit = isUndo ? ch.beforeUnit : ch.afterUnit;

            if (!row.scheduleByMonth) row.scheduleByMonth = {};
            if (!row.scheduleByMonth[ch.ymKey]) row.scheduleByMonth[ch.ymKey] = {};
            if (!targetCode) delete row.scheduleByMonth[ch.ymKey][ch.dayNum];
            else row.scheduleByMonth[ch.ymKey][ch.dayNum] = targetCode;

            if (!row.unitByMonth) row.unitByMonth = {};
            if (!row.unitByMonth[ch.ymKey]) row.unitByMonth[ch.ymKey] = {};
            if (!targetUnit) delete row.unitByMonth[ch.ymKey][ch.dayNum];
            else row.unitByMonth[ch.ymKey][ch.dayNum] = targetUnit;

            touchedMap.set(Number(row.id), row);
        });
        const touchedRows = Array.from(touchedMap.values());
        if (!touchedRows.length) return false;

        if (typeof schedulePersistLocalCache === 'function') schedulePersistLocalCache();
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        if (typeof pushRosterRowsToSupabase === 'function') {
            pushRosterRowsToSupabase(touchedRows);
        }
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: isUndo ? 'undo' : 'redo',
                targetNrp: '',
                targetNama: `${touchedRows.length} personil SPARE`,
                summary: `${prefix} Generate Spare · ${entry.scopeLabel || ''} ${entry.periodLabel || ''}: ${changes.length} sel dikembalikan`,
                details: { kind: 'spare_generate', count: changes.length }
            });
        }
        showToast(
            isUndo
                ? `Undo Generate Spare: ${changes.length} sel pada ${touchedRows.length} SPARE dikembalikan.`
                : `Redo Generate Spare: ${changes.length} sel pada ${touchedRows.length} SPARE diterapkan kembali.`,
            'info'
        );
        return true;
    }

    return false;
}

function undoRosterGridChange() {
    if (!rosterUndoStack.length) {
        showToast('Tidak ada perubahan untuk dibatalkan.', 'info');
        return false;
    }
    const lastEntry = rosterUndoStack.pop();
    const ok = applyRosterUndoRedoAction(lastEntry, 'undo');
    if (ok) {
        rosterRedoStack.push(lastEntry);
        if (rosterRedoStack.length > ROSTER_UNDO_MAX) rosterRedoStack.shift();
    } else {
        rosterUndoStack.push(lastEntry);
    }
    updateRosterUndoButton();
    return ok;
}

function redoRosterGridChange() {
    if (!rosterRedoStack.length) {
        showToast('Tidak ada perubahan untuk diulang (Redo).', 'info');
        return false;
    }
    const nextEntry = rosterRedoStack.pop();
    const ok = applyRosterUndoRedoAction(nextEntry, 'redo');
    if (ok) {
        rosterUndoStack.push(nextEntry);
        if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
    } else {
        rosterRedoStack.push(nextEntry);
    }
    updateRosterUndoButton();
    return ok;
}

function getValidMasterRosterCodesList(rowOrScope = null) {
    const src = typeof getAllowedMasterRosterItemsForScope === 'function'
        ? getAllowedMasterRosterItemsForScope(rowOrScope)
        : masterKodeRosterState;
    return src.map(item => String(item.kode || '').trim().toUpperCase()).filter(Boolean);
}

function validateMasterRosterCode(rawCode, rowOrScope = null) {
    if (typeof validateScopedMasterRosterCode === 'function') {
        return validateScopedMasterRosterCode(rawCode, rowOrScope);
    }
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean || clean === '-') return { valid: true, normalized: '', rule: null, reason: '' };
    const exact = masterKodeRosterState.find(item => String(item.kode || '').trim().toUpperCase() === clean);
    return exact
        ? { valid: true, normalized: clean, rule: exact, reason: '' }
        : { valid: false, normalized: clean, rule: null, reason: 'not_registered' };
}

function isValidMasterRosterPrefix(rawCode, rowOrScope = null) {
    if (typeof isScopedMasterRosterPrefixValid === 'function') {
        return isScopedMasterRosterPrefixValid(rawCode, rowOrScope);
    }
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean || clean === '-') return true;
    return getValidMasterRosterCodesList(rowOrScope).some(k => k.startsWith(clean));
}

function isRosterSpareUnit(rawUnit) {
    const clean = String(rawUnit || '').trim().toUpperCase();
    if (!clean || clean === '-') return true;
    return /^(SPARE|CADANGAN|STANDBY|STB|BACKUP|NON[\s\-]?UNIT)$/.test(clean);
}

function getKnownRosterBayCodes() {
    const set = new Set();
    if (typeof DEFAULT_OIL_STORAGE_BAYS !== 'undefined' && Array.isArray(DEFAULT_OIL_STORAGE_BAYS)) {
        DEFAULT_OIL_STORAGE_BAYS.forEach(b => { if (b?.code) set.add(String(b.code).trim().toUpperCase()); });
    }
    if (typeof DEFAULT_WASHPAD_BAYS !== 'undefined' && Array.isArray(DEFAULT_WASHPAD_BAYS)) {
        DEFAULT_WASHPAD_BAYS.forEach(b => { if (b?.code) set.add(String(b.code).trim().toUpperCase()); });
    }
    return set;
}

function validateMasterUnitCode(rawUnit) {
    const clean = String(rawUnit || '').trim().toUpperCase();
    if (!clean || clean === '-') {
        return { valid: true, canonical: '-' };
    }
    if (/^(SPARE|CADANGAN|STANDBY|STB|BACKUP)$/.test(clean)) {
        return { valid: true, canonical: 'SPARE' };
    }
    const bayCodes = getKnownRosterBayCodes();
    if (bayCodes.has(clean)) {
        return { valid: true, canonical: clean };
    }
    const targetKey = normalizeUnitKey(clean);
    const matched = komisioningState.find(u => normalizeUnitKey(u.no_unit) === targetKey);
    if (matched) {
        return { valid: true, canonical: matched.no_unit };
    }
    return { valid: false, canonical: clean };
}

function flashRosterCellRejected(cellEl) {
    if (!cellEl) return;
    cellEl.classList.remove('roster-cell-rejected');
    void cellEl.offsetWidth; // trigger reflow agar animasi selalu berjalan
    cellEl.classList.add('roster-cell-rejected');
    setTimeout(() => cellEl.classList.remove('roster-cell-rejected'), 550);
}

function findRosterTargetPersonByInput(rawText) {
    const cleanInput = typeof stripLegacyTiaSuffix === 'function'
        ? stripLegacyTiaSuffix(rawText)
        : String(rawText || '').trim();
    const q = cleanInput.toLowerCase();
    if (!q || q === '-') return null;

    const normalizeName = (val) => (typeof stripLegacyTiaSuffix === 'function'
        ? stripLegacyTiaSuffix(val)
        : String(val || '').trim());

    const scopedRows = getActiveScopeRosterRows();
    const existingRow = scopedRows.find(r => String(r?.nrp || '').trim().toLowerCase() === q)
        || scopedRows.find(r => normalizeName(r?.nama).toLowerCase() === q)
        || null;
    if (!existingRow) return null;

    const linkedMp = typeof findManpowerForRosterRow === 'function'
        ? findManpowerForRosterRow(existingRow)
        : null;
    return {
        nrp: String(existingRow.nrp || '').trim(),
        nama: normalizeName(existingRow.nama),
        jabatan: String(linkedMp?.jabatan || existingRow.jabatan || '-').trim() || '-',
        domisili: String(linkedMp?.domisili || existingRow.domisili || '').trim(),
        mp: linkedMp,
        existingRow
    };
}

function handleRosterNrpDirectFocus(inputEl) {
    if (!inputEl || inputEl.readOnly) return;
    if (!inputEl.dataset.prev) inputEl.dataset.prev = String(inputEl.value || '').trim();
    try { inputEl.select(); } catch (_) { }
}

function handleRosterNrpDirectInput(inputEl) {
    if (!inputEl) return;
    const raw = String(inputEl.value || '').trim().toLowerCase();
    if (!raw || raw === '-') {
        inputEl.classList.remove('!bg-amber-50', '!text-amber-800', '!ring-amber-400');
        return;
    }
    const list = Array.isArray(manpowerState) ? manpowerState : [];
    const hasMatch = list.some(m => String(m?.nrp || '').trim().toLowerCase().startsWith(raw));
    inputEl.classList.toggle('!bg-amber-50', !hasMatch);
    inputEl.classList.toggle('!text-amber-800', !hasMatch);
}

function handleRosterNrpDirectKeydown(event, inputEl) {
    event.stopPropagation();
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const lowerKey = String(event.key || '').toLowerCase();
    const prevClean = String(inputEl.dataset.prev || '').trim();
    const curClean = String(inputEl.value || '').trim();

    if (isCtrl && (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey)) && curClean === prevClean) {
        event.preventDefault();
        redoRosterGridChange();
        return;
    }
    if (isCtrl && lowerKey === 'z' && curClean === prevClean) {
        event.preventDefault();
        undoRosterGridChange();
        return;
    }

    const moveVertical = (delta) => {
        const curRowId = String(inputEl.dataset.rowId || '');
        const allInputs = Array.from(document.querySelectorAll('#roster-table-body input[id^="roster-nrp-input-"]'));
        const curIdx = allInputs.findIndex(el => el === inputEl || (curRowId && String(el.dataset.rowId || '') === curRowId));
        if (curIdx >= 0 && allInputs[curIdx + delta]) {
            const nextEl = allInputs[curIdx + delta];
            nextEl.focus();
            nextEl.select();
            return true;
        }
        return false;
    };

    if (event.key === 'Enter' || event.key === 'ArrowDown') {
        event.preventDefault();
        if (commitRosterNrpDirectInput(inputEl)) {
            if (!moveVertical(1)) inputEl.blur();
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (commitRosterNrpDirectInput(inputEl)) {
            moveVertical(-1);
        }
    } else if (event.key === 'Tab') {
        if (!commitRosterNrpDirectInput(inputEl)) {
            event.preventDefault();
            return;
        }
        if (!event.shiftKey) {
            const rowId = Number(inputEl.dataset.rowId);
            const namaEl = document.getElementById(`roster-nama-input-${rowId}`);
            if (namaEl && !namaEl.readOnly) {
                event.preventDefault();
                namaEl.focus();
                namaEl.select();
            }
        }
    } else if (event.key === 'Escape') {
        event.preventDefault();
        inputEl.value = inputEl.dataset.prev || '';
        inputEl.classList.remove('!bg-amber-50', '!text-amber-800', '!ring-amber-400');
        inputEl.blur();
    }
}

function commitRosterNrpDirectInput(inputEl) {
    if (!inputEl || inputEl.readOnly) return false;
    if (inputEl.dataset.committing === '1') return false;
    inputEl.classList.remove('!bg-amber-50', '!text-amber-800', '!ring-amber-400');

    const rowId = Number(inputEl.dataset.rowId);
    const row = rosterState.find(r => Number(r.id) === rowId);
    if (!row) return false;

    const prevNrp = String(row.nrp || inputEl.dataset.prev || '').trim();
    const nextNrp = String(inputEl.value || '').trim();

    if (!hasRosterRowEditAccess(row).allowed) {
        inputEl.value = prevNrp;
        return false;
    }

    if (!nextNrp || nextNrp === '-') {
        inputEl.value = prevNrp;
        flashRosterCellRejected(inputEl.closest('td'));
        showToast('NRP tidak boleh kosong.', 'warning');
        return false;
    }

    if (nextNrp === prevNrp) {
        inputEl.value = prevNrp;
        return true;
    }

    const nextLower = nextNrp.toLowerCase();
    const dupRow = rosterState.find(r => Number(r.id) !== Number(row.id) && String(r?.nrp || '').trim().toLowerCase() === nextLower);
    if (dupRow) {
        inputEl.value = prevNrp;
        flashRosterCellRejected(inputEl.closest('td'));
        showToast(`NRP "${nextNrp}" sudah digunakan oleh ${dupRow.nama || '-'} di Roster.`, 'error');
        return false;
    }

    inputEl.dataset.committing = '1';
    try {
        const matchedMp = (Array.isArray(manpowerState) ? manpowerState : [])
            .find(m => String(m?.nrp || '').trim().toLowerCase() === nextLower) || null;
        const finalNrp = matchedMp ? String(matchedMp.nrp || nextNrp).trim() : nextNrp;
        const cleanNama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(row.nama) : String(row.nama || '').trim();

        const before = {
            nrp: prevNrp,
            jabatan: String(row.jabatan || '-').trim() || '-',
            domisili: String(row.domisili || '').trim()
        };

        row.nrp = finalNrp;
        if (matchedMp) {
            const curRowJab = String(row.jabatan || '').trim();
            if ((!curRowJab || curRowJab === '-') && matchedMp.jabatan) {
                row.jabatan = String(matchedMp.jabatan).trim();
            }
            if (matchedMp.domisili !== undefined) row.domisili = String(matchedMp.domisili || '').trim();
            if (!cleanNama || cleanNama === '-') {
                row.nama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(matchedMp.nama) : String(matchedMp.nama || '').trim();
            }
        }

        const after = {
            nrp: row.nrp,
            jabatan: String(row.jabatan || '-').trim() || '-',
            domisili: String(row.domisili || '').trim()
        };

        rosterUndoStack.push({
            kind: 'edit_nrp',
            rowId: row.id,
            nama: cleanNama || row.nama || '-',
            before,
            after
        });
        if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
        rosterRedoStack.length = 0;
        updateRosterUndoButton();

        saveRosterCustomOrderLocal(rosterState);
        if (typeof pushRosterRowsToSupabase === 'function') {
            pushRosterRowsToSupabase([row]).then((ok) => {
                if (ok !== null && prevNrp && prevNrp !== '-' && prevNrp.toLowerCase() !== finalNrp.toLowerCase() && typeof deleteRosterRowsFromSupabase === 'function') {
                    deleteRosterRowsFromSupabase([prevNrp]);
                }
            });
        }
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: 'nrp',
                targetNrp: finalNrp,
                targetNama: cleanNama || row.nama || '-',
                summary: `Ubah NRP · ${cleanNama || row.nama || '-'}: ${prevNrp || '-'} -> ${finalNrp}`,
                details: {
                    kind: 'edit_nrp',
                    before,
                    after,
                    matchedManpower: matchedMp ? (matchedMp.nama || '') : ''
                }
            });
        }

        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        if (typeof renderManpowerTable === 'function') renderManpowerTable();

        if (matchedMp) {
            showToast(`NRP ${cleanNama || row.nama} diubah ke ${finalNrp} (tersinkron dengan Data Manpower: ${matchedMp.nama}). Tekan Ctrl+Z untuk mengembalikan.`, 'success');
        } else {
            showToast(`NRP ${cleanNama || row.nama} diubah ke ${finalNrp} (belum terdaftar di Data Manpower).`, 'warning');
        }
        return true;
    } finally {
        if (inputEl && document.body.contains(inputEl)) {
            delete inputEl.dataset.committing;
        }
    }
}

function handleRosterNamaDirectFocus(inputEl) {
    if (!inputEl || inputEl.readOnly) return;
    if (!inputEl.dataset.prev) inputEl.dataset.prev = String(inputEl.value || '').trim();
    try { inputEl.select(); } catch (_) { }
}

function handleRosterNamaDirectInput(inputEl) {
    if (!inputEl) return;
    const raw = String(inputEl.value || '').trim().toLowerCase();
    if (!raw || raw === '-') {
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
        return;
    }
    const cleanName = (v) => (typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(v) : String(v || '').trim()).toLowerCase();
    const scopedRows = getActiveScopeRosterRows();
    const isOk = scopedRows.some(r =>
        cleanName(r?.nama).includes(raw) || String(r?.nrp || '').trim().toLowerCase().startsWith(raw)
    );
    inputEl.classList.toggle('!bg-red-50', !isOk);
    inputEl.classList.toggle('!text-red-700', !isOk);
    inputEl.classList.toggle('!ring-red-500', !isOk);
}

function handleRosterNamaDirectKeydown(event, inputEl) {
    event.stopPropagation();
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const lowerKey = String(event.key || '').toLowerCase();
    const prevClean = String(inputEl.dataset.prev || '').trim();
    const curClean = String(inputEl.value || '').trim();

    if (isCtrl && (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey)) && curClean === prevClean) {
        event.preventDefault();
        redoRosterGridChange();
        return;
    }
    if (isCtrl && lowerKey === 'z' && curClean === prevClean) {
        event.preventDefault();
        undoRosterGridChange();
        return;
    }

    const moveVertical = (delta) => {
        const curRowId = String(inputEl.dataset.rowId || '');
        const allInputs = Array.from(document.querySelectorAll('#roster-table-body input[id^="roster-nama-input-"]'));
        const curIdx = allInputs.findIndex(el => el === inputEl || (curRowId && String(el.dataset.rowId || '') === curRowId));
        if (curIdx >= 0 && allInputs[curIdx + delta]) {
            const nextEl = allInputs[curIdx + delta];
            nextEl.focus();
            nextEl.select();
            return true;
        }
        return false;
    };

    if (event.key === 'Enter' || event.key === 'ArrowDown') {
        event.preventDefault();
        if (commitRosterNamaDirectInput(inputEl)) {
            if (!moveVertical(1)) inputEl.blur();
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (commitRosterNamaDirectInput(inputEl)) {
            moveVertical(-1);
        }
    } else if (event.key === 'Tab') {
        if (!commitRosterNamaDirectInput(inputEl)) {
            event.preventDefault();
            return;
        }
        const rowId = Number(inputEl.dataset.rowId);
        if (event.shiftKey) {
            const nrpEl = document.getElementById(`roster-nrp-input-${rowId}`);
            if (nrpEl && !nrpEl.readOnly) {
                event.preventDefault();
                nrpEl.focus();
                nrpEl.select();
            }
        } else {
            const unitEl = document.getElementById(`roster-unit-input-${rowId}`);
            if (unitEl && !unitEl.readOnly) {
                event.preventDefault();
                unitEl.focus();
                unitEl.select();
            }
        }
    } else if (event.key === 'Escape') {
        event.preventDefault();
        inputEl.value = inputEl.dataset.prev || '';
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
        inputEl.blur();
    }
}

function commitRosterNamaDirectInput(inputEl) {
    if (!inputEl || inputEl.readOnly) return false;
    if (inputEl.dataset.committing === '1') return false;
    inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');

    const rowId = Number(inputEl.dataset.rowId);
    const prevVal = String(inputEl.dataset.prev || '').trim();
    const rawVal = typeof stripLegacyTiaSuffix === 'function'
        ? stripLegacyTiaSuffix(inputEl.value)
        : String(inputEl.value || '').trim();
    const rowA = rosterState.find(r => Number(r.id) === rowId);
    if (!rowA) return false;

    if (!hasRosterRowEditAccess(rowA).allowed) {
        inputEl.value = prevVal;
        return false;
    }

    if (!rawVal || rawVal.toLowerCase() === prevVal.toLowerCase()) {
        inputEl.value = prevVal;
        return true;
    }

    const target = findRosterTargetPersonByInput(rawVal);
    if (!target) {
        inputEl.value = prevVal;
        flashRosterCellRejected(inputEl.closest('td'));
        const subLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'Roster ini';
        showToast(`Nama "${rawVal}" tidak ada di daftar ${subLabel}. Gunakan "Tambah Personil" untuk menambah karyawan baru.`, 'error');
        return false;
    }

    const cleanNamaA = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(rowA.nama) : String(rowA.nama || '').trim();
    const mpA = typeof findManpowerForRosterRow === 'function' ? findManpowerForRosterRow(rowA) : null;
    const beforeA = {
        nrp: String(rowA.nrp || '').trim(),
        nama: cleanNamaA,
        jabatan: String(rowA.jabatan || mpA?.jabatan || '-').trim() || '-',
        domisili: String(mpA?.domisili || rowA.domisili || '').trim()
    };

    inputEl.dataset.committing = '1';
    try {
        // Kasus 1: Target nama sudah ada di tabel Roster -> konfirmasi lalu SWAP / tukar nama pada bulan aktif saja
        if (target.existingRow && Number(target.existingRow.id) !== Number(rowA.id)) {
            const rowB = target.existingRow;
            if (!hasRosterRowEditAccess(rowB).allowed) {
                inputEl.value = prevVal;
                flashRosterCellRejected(inputEl.closest('td'));
                showToast(`Tidak memiliki izin mengedit baris milik ${target.nama} (${target.nrp}).`, 'warning');
                return false;
            }

            const cleanNamaB = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(rowB.nama) : String(rowB.nama || '').trim();
            const mpB = target.mp || (typeof findManpowerForRosterRow === 'function' ? findManpowerForRosterRow(rowB) : null);
            const beforeB = {
                nrp: String(rowB.nrp || '').trim(),
                nama: cleanNamaB,
                jabatan: String(rowB.jabatan || mpB?.jabatan || '-').trim() || '-',
                domisili: String(mpB?.domisili || rowB.domisili || '').trim()
            };
            const { ymKey } = getRosterActiveMonthYear();

            const executeSwap = () => {
                rowA.nrp = beforeB.nrp;
                rowA.nama = beforeB.nama;
                rowA.jabatan = beforeB.jabatan;
                rowA.domisili = beforeB.domisili;

                rowB.nrp = beforeA.nrp;
                rowB.nama = beforeA.nama;
                rowB.jabatan = beforeA.jabatan;
                rowB.domisili = beforeA.domisili;

                // Pertahankan jadwal & unit bulan lain selain bulan aktif tetap melekat pada masing-masing NRP
                if (!rowA.scheduleByMonth) rowA.scheduleByMonth = {};
                if (!rowB.scheduleByMonth) rowB.scheduleByMonth = {};
                const allSchedMonths = new Set([
                    ...Object.keys(rowA.scheduleByMonth),
                    ...Object.keys(rowB.scheduleByMonth)
                ]);
                allSchedMonths.forEach(mk => {
                    if (mk === ymKey) return;
                    const tmpA = rowA.scheduleByMonth[mk];
                    const tmpB = rowB.scheduleByMonth[mk];
                    if (tmpB !== undefined) rowA.scheduleByMonth[mk] = tmpB; else delete rowA.scheduleByMonth[mk];
                    if (tmpA !== undefined) rowB.scheduleByMonth[mk] = tmpA; else delete rowB.scheduleByMonth[mk];
                });
                if (!rowA.unitByMonth) rowA.unitByMonth = {};
                if (!rowB.unitByMonth) rowB.unitByMonth = {};
                const allUnitMonths = new Set([
                    ...Object.keys(rowA.unitByMonth),
                    ...Object.keys(rowB.unitByMonth)
                ]);
                allUnitMonths.forEach(mk => {
                    if (mk === ymKey) return;
                    const tmpA = rowA.unitByMonth[mk];
                    const tmpB = rowB.unitByMonth[mk];
                    if (tmpB !== undefined) rowA.unitByMonth[mk] = tmpB; else delete rowA.unitByMonth[mk];
                    if (tmpA !== undefined) rowB.unitByMonth[mk] = tmpA; else delete rowB.unitByMonth[mk];
                });

                rosterUndoStack.push({
                    kind: 'swap_person',
                    ymKey,
                    rowAId: rowA.id,
                    rowBId: rowB.id,
                    beforeA,
                    beforeB
                });
                if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
                rosterRedoStack.length = 0;
                updateRosterUndoButton();

                saveRosterCustomOrderLocal(rosterState);
                if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([rowA, rowB]);
                if (typeof recordRosterChangeLog === 'function') {
                    recordRosterChangeLog({
                        actionType: 'swap_person',
                        targetNrp: `${beforeA.nrp},${beforeB.nrp}`,
                        targetNama: `${beforeA.nama} <-> ${beforeB.nama}`,
                        summary: `Tukar Nama · ${beforeA.nama} (${beforeA.nrp}) <-> ${beforeB.nama} (${beforeB.nrp})`,
                        details: {
                            kind: 'swap_person',
                            ymKey,
                            rowAUnit: rowA.unit || '-',
                            rowBUnit: rowB.unit || '-',
                            beforeA,
                            beforeB
                        }
                    });
                }

                renderRosterTable();
                if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
                if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
                if (typeof renderManpowerTable === 'function') renderManpowerTable();
                showToast(`Tukar nama: ${beforeA.nama} <-> ${beforeB.nama} (roster tetap dipertahankan). Tekan Ctrl+Z untuk mengembalikan.`, 'success');
            };

            if (typeof openConfirmDeleteModal === 'function') {
                openConfirmDeleteModal({
                    title: 'Tukar Posisi Personil?',
                    message: `Tukar posisi/jadwal bulan aktif antara <strong>${escapeHtml(beforeA.nama)}</strong> (${escapeHtml(beforeA.nrp)}) dan <strong>${escapeHtml(beforeB.nama)}</strong> (${escapeHtml(beforeB.nrp)})?<br><span class="text-xs text-gray-500">Jadwal bulan sebelumnya milik masing-masing personil tetap aman.</span>`,
                    confirmText: 'Ya, Tukar Nama',
                    confirmIcon: 'fa-right-left',
                    danger: false,
                    onConfirm: executeSwap,
                    onCancel: () => { inputEl.value = prevVal; }
                });
            } else if (window.confirm(`Tukar nama ${beforeA.nama} <-> ${beforeB.nama}?`)) {
                executeSwap();
            } else {
                inputEl.value = prevVal;
            }
            return true;
        }

        // Kasus 2: Target nama dari Master Data Manpower belum ada di Roster -> konfirmasi ganti identitas baris, jadwal tetap dipertahankan
        if (String(target.nrp || '').trim() === beforeA.nrp && target.nama.toLowerCase() === beforeA.nama.toLowerCase()) {
            inputEl.value = beforeA.nama;
            return true;
        }

        const keepJabatanForReplace = (beforeA.jabatan && beforeA.jabatan !== '-') ? beforeA.jabatan : target.jabatan;
        const after = {
            nrp: target.nrp,
            nama: target.nama,
            jabatan: keepJabatanForReplace,
            domisili: target.domisili
        };
        const executeReplace = () => {
            rowA.nrp = after.nrp;
            rowA.nama = after.nama;
            rowA.jabatan = after.jabatan;
            rowA.domisili = after.domisili;

            rosterUndoStack.push({
                kind: 'replace_person',
                rowId: rowA.id,
                before: beforeA,
                after
            });
            if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
            rosterRedoStack.length = 0;
            updateRosterUndoButton();

            saveRosterCustomOrderLocal(rosterState);
            if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([rowA]);
            if (beforeA.nrp && beforeA.nrp !== after.nrp && typeof deleteRosterRowsFromSupabase === 'function') {
                deleteRosterRowsFromSupabase([beforeA.nrp]);
            }
            if (typeof recordRosterChangeLog === 'function') {
                recordRosterChangeLog({
                    actionType: 'replace_person',
                    targetNrp: after.nrp,
                    targetNama: after.nama,
                    summary: `Ganti Nama · ${beforeA.nama} (${beforeA.nrp}) -> ${after.nama} (${after.nrp})`,
                    details: { kind: 'replace_person', before: beforeA, after }
                });
            }

            renderRosterTable();
            if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
            if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
            if (typeof renderManpowerTable === 'function') renderManpowerTable();
            showToast(`Nama baris diubah ke ${after.nama} (${after.nrp}). Tekan Ctrl+Z untuk mengembalikan.`, 'success');
        };

        if (typeof openConfirmDeleteModal === 'function') {
            openConfirmDeleteModal({
                title: 'Ganti Personil Baris Roster?',
                message: `Ganti personil baris dari <strong>${escapeHtml(beforeA.nama)}</strong> (${escapeHtml(beforeA.nrp)}) ke <strong>${escapeHtml(after.nama)}</strong> (${escapeHtml(after.nrp)})?`,
                confirmText: 'Ya, Ganti Nama',
                confirmIcon: 'fa-user-pen',
                danger: false,
                onConfirm: executeReplace,
                onCancel: () => { inputEl.value = prevVal; }
            });
        } else if (window.confirm(`Ganti personil baris dari ${beforeA.nama} ke ${after.nama}?`)) {
            executeReplace();
        } else {
            inputEl.value = prevVal;
        }
        return true;
    } finally {
        if (inputEl && document.body.contains(inputEl)) {
            delete inputEl.dataset.committing;
        }
    }
}

function handleRosterUnitDirectInput(inputEl) {
    if (!inputEl) return;
    const val = String(inputEl.value || '').trim().toUpperCase();
    if (!val || val === '-' || 'SPARE'.startsWith(val) || 'CADANGAN'.startsWith(val) || 'STANDBY'.startsWith(val)) {
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
        return;
    }
    const bayCodes = getKnownRosterBayCodes();
    if (Array.from(bayCodes).some(b => b.startsWith(val))) {
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
        return;
    }
    const norm = normalizeUnitKey(val);
    const isPrefixOk = komisioningState.some(u =>
        normalizeUnitKey(u.no_unit).startsWith(norm) || String(u.no_unit || '').toUpperCase().startsWith(val)
    );
    inputEl.classList.toggle('!bg-red-50', !isPrefixOk);
    inputEl.classList.toggle('!text-red-700', !isPrefixOk);
    inputEl.classList.toggle('!ring-red-500', !isPrefixOk);
}

function handleRosterUnitDirectKeydown(event, inputEl) {
    event.stopPropagation();
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const lowerKey = String(event.key || '').toLowerCase();
    const prevClean = String(inputEl.dataset.prev || '-').trim().toUpperCase();
    const curClean = String(inputEl.value || '').trim().toUpperCase();

    if (isCtrl && (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey)) && curClean === prevClean) {
        event.preventDefault();
        redoRosterGridChange();
        return;
    }
    if (isCtrl && lowerKey === 'z' && curClean === prevClean) {
        event.preventDefault();
        undoRosterGridChange();
        return;
    }

    const moveVertical = (delta) => {
        const allUnitInputs = Array.from(document.querySelectorAll('#roster-table-body input[id^="roster-unit-input-"]'));
        const curIdx = allUnitInputs.indexOf(inputEl);
        if (curIdx >= 0 && allUnitInputs[curIdx + delta]) {
            const nextEl = allUnitInputs[curIdx + delta];
            nextEl.focus();
            nextEl.select();
            return true;
        }
        return false;
    };

    if (event.key === 'Enter' || event.key === 'ArrowDown') {
        event.preventDefault();
        if (commitRosterUnitDirectInput(inputEl)) {
            if (!moveVertical(1)) inputEl.blur();
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (commitRosterUnitDirectInput(inputEl)) {
            moveVertical(-1);
        }
    } else if (event.key === 'Tab') {
        if (!commitRosterUnitDirectInput(inputEl)) {
            event.preventDefault();
            return;
        }
        const rowId = Number(inputEl.dataset.rowId);
        const targetId = event.shiftKey ? `roster-nama-input-${rowId}` : `roster-lokasi-input-${rowId}`;
        const nextEl = document.getElementById(targetId);
        if (nextEl && !nextEl.readOnly) {
            event.preventDefault();
            nextEl.focus();
            nextEl.select();
        }
    } else if (event.key === 'Escape') {
        event.preventDefault();
        inputEl.value = inputEl.dataset.prev || '-';
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
        inputEl.blur();
    }
}

function handleRosterLokasiDirectKeydown(event, inputEl) {
    event.stopPropagation();
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const lowerKey = String(event.key || '').toLowerCase();
    const prevClean = String(inputEl.dataset.prev || '-').trim();
    const curClean = String(inputEl.value || '').trim();

    if (isCtrl && (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey)) && curClean === prevClean) {
        event.preventDefault();
        redoRosterGridChange();
        return;
    }
    if (isCtrl && lowerKey === 'z' && curClean === prevClean) {
        event.preventDefault();
        undoRosterGridChange();
        return;
    }

    const moveVertical = (delta) => {
        const allLokasiInputs = Array.from(document.querySelectorAll('#roster-table-body input[id^="roster-lokasi-input-"]'));
        const curIdx = allLokasiInputs.indexOf(inputEl);
        if (curIdx >= 0 && allLokasiInputs[curIdx + delta]) {
            const nextEl = allLokasiInputs[curIdx + delta];
            nextEl.focus();
            nextEl.select();
            return true;
        }
        return false;
    };

    if (event.key === 'Enter' || event.key === 'ArrowDown') {
        event.preventDefault();
        if (commitRosterLokasiDirectInput(inputEl)) {
            if (!moveVertical(1)) inputEl.blur();
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (commitRosterLokasiDirectInput(inputEl)) {
            moveVertical(-1);
        }
    } else if (event.key === 'Tab') {
        if (!commitRosterLokasiDirectInput(inputEl)) {
            event.preventDefault();
            return;
        }
        const rowId = Number(inputEl.dataset.rowId);
        const nextEl = event.shiftKey
            ? document.getElementById(`roster-unit-input-${rowId}`)
            : document.querySelector(`#roster-table-body input.roster-grid-input[data-row-id="${rowId}"][data-day]`);
        if (nextEl && !nextEl.readOnly) {
            event.preventDefault();
            enterRosterCellTextEditMode(nextEl, true);
        }
    } else if (event.key === 'Escape') {
        event.preventDefault();
        inputEl.value = inputEl.dataset.prev || '-';
        inputEl.blur();
    }
}

function commitRosterLokasiDirectInput(inputEl) {
    if (!inputEl) return false;
    const rowId = Number(inputEl.dataset.rowId);
    const prevVal = String(inputEl.dataset.prev || '-').trim() || '-';
    const nextVal = String(inputEl.value || '').trim() || '-';
    const row = rosterState.find(r => Number(r.id) === rowId);
    if (!row) return false;
    if (!hasRosterRowEditAccess(row).allowed) {
        inputEl.value = prevVal;
        return false;
    }

    const oldLokasi = String(row.lokasi || '-').trim() || '-';
    inputEl.value = nextVal;
    inputEl.dataset.prev = nextVal;
    if (oldLokasi !== nextVal) {
        row.lokasi = nextVal;
        rosterUndoStack.push({
            kind: 'field',
            field: 'lokasi',
            rowId: row.id,
            nrp: row.nrp,
            nama: row.nama,
            before: oldLokasi,
            after: nextVal
        });
        if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
        rosterRedoStack.length = 0;
        updateRosterUndoButton();

        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: 'lokasi',
                targetNrp: row.nrp,
                targetNama: row.nama,
                summary: `Ubah Lokasi · ${row.nama}: ${oldLokasi} -> ${nextVal}`,
                details: { field: 'lokasi', before: oldLokasi, after: nextVal }
            });
        }
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
    }
    return true;
}

function commitRosterUnitDirectInput(inputEl) {
    if (!inputEl) return false;
    inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
    const rowId = Number(inputEl.dataset.rowId);
    const prevVal = String(inputEl.dataset.prev || '-').trim() || '-';
    const rawVal = String(inputEl.value || '').trim();
    const row = rosterState.find(r => Number(r.id) === rowId);
    if (!row) return false;
    if (!hasRosterRowEditAccess(row).allowed) {
        inputEl.value = prevVal;
        return false;
    }

    const check = validateMasterUnitCode(rawVal);
    if (!check.valid) {
        inputEl.value = prevVal;
        flashRosterCellRejected(inputEl.closest('td'));
        const validUnits = komisioningState.map(u => u.no_unit).join(', ');
        showToast(`Unit "${rawVal.toUpperCase()}" ditolak · tidak ada di Master Data Unit (${validUnits || '-'}).`, 'error');
        return false;
    }

    const oldUnit = String(row.unit || '-').trim() || '-';
    inputEl.value = check.canonical;
    inputEl.dataset.prev = check.canonical;
    if (normalizeUnitKey(oldUnit) !== normalizeUnitKey(check.canonical)) {
        row.unit = check.canonical;
        rosterUndoStack.push({
            kind: 'field',
            field: 'unit',
            rowId: row.id,
            nrp: row.nrp,
            nama: row.nama,
            before: oldUnit,
            after: check.canonical
        });
        if (rosterUndoStack.length > ROSTER_UNDO_MAX) rosterUndoStack.shift();
        rosterRedoStack.length = 0;
        updateRosterUndoButton();

        if (typeof pushRosterRowsToSupabase === 'function') pushRosterRowsToSupabase([row]);
        if (typeof recordRosterChangeLog === 'function') {
            recordRosterChangeLog({
                actionType: 'unit',
                targetNrp: row.nrp,
                targetNama: row.nama,
                summary: `Ubah Unit · ${row.nama}: ${oldUnit} -> ${check.canonical}`,
                details: { field: 'unit', before: oldUnit, after: check.canonical }
            });
        }
        renderRosterShiftSummaryFooter();
        renderRosterInfoPanel();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
    }
    return true;
}

function handleRosterGridFocus(inputEl) {
    if (!inputEl || inputEl.readOnly) return;
    activeRosterGridInputEl = inputEl;
    const pos = { rowIdx: Number(inputEl.dataset.rowIdx), day: Number(inputEl.dataset.day) };
    const key = rosterCellKey(pos.rowIdx, pos.day);
    if (!rosterGridSelection.has(key)) {
        rosterGridSelection.clear();
        rosterGridSelection.add(key);
        rosterGridAnchor = pos;
        rosterGridCursor = pos;
        refreshRosterSelectionStyles();
    }
    if (rosterEditingInputEl !== inputEl) {
        try { inputEl.select(); } catch (_) { }
    }
}

function handleRosterGridInput(inputEl) {
    if (!inputEl) return;
    const val = String(inputEl.value || '').trim().toUpperCase();
    const row = rosterState.find(r => Number(r.id) === Number(inputEl.dataset.rowId));
    const isPrefixOk = isValidMasterRosterPrefix(val, row);
    inputEl.classList.toggle('!bg-red-50', !isPrefixOk);
    inputEl.classList.toggle('!text-red-700', !isPrefixOk);
    inputEl.classList.toggle('!ring-red-500', !isPrefixOk);
}

function updateRosterDayCellVisual(tdEl, inputEl, row, ymKey, dayNum, code, cachedStyle = null) {
    const st = cachedStyle || getRosterCodeCellStyle(code, row);
    const assign = typeof getRosterUnitAssignmentForDate === 'function' ? getRosterUnitAssignmentForDate(row, ymKey, dayNum) : null;
    const hasCustomUnit = Boolean(assign ? assign.isCustom : (typeof hasCustomRosterUnitForDate === 'function' && hasCustomRosterUnitForDate(row, ymKey, dayNum)));
    const unitOnDay = assign ? assign.unit : (hasCustomUnit ? getRosterUnitForDate(row, ymKey, dayNum) : '');
    const customLabel = assign?.source === 'code'
        ? `Settingan Khusus Kode ${code} → Unit ${unitOnDay}`
        : `Settingan Unit Tgl ${dayNum}: ${unitOnDay}`;
    const cellTitle = hasCustomUnit ? `${st.tooltip} • ${customLabel}` : st.tooltip;

    if (tdEl) {
        const keepClasses = [
            'roster-cell-selected', 'roster-cell-anchor', 'roster-cell-active', 'roster-cell-single',
            'roster-sel-top', 'roster-sel-bottom', 'roster-sel-left', 'roster-sel-right',
            'roster-cell-copied', 'roster-copy-top', 'roster-copy-bottom', 'roster-copy-left', 'roster-copy-right',
            'roster-cell-fill-preview'
        ].filter(c => tdEl.classList.contains(c));
        tdEl.className = `p-0 text-center whitespace-nowrap relative ${st.cellCls}${keepClasses.length ? ' ' + keepClasses.join(' ') : ''}`;
        let dot = tdEl.querySelector('[data-custom-unit-dot="1"]');
        if (hasCustomUnit) {
            if (!dot) {
                dot = document.createElement('span');
                dot.dataset.customUnitDot = '1';
                dot.className = 'pointer-events-none absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500';
                tdEl.appendChild(dot);
            }
            dot.title = customLabel;
        } else if (dot) {
            dot.remove();
        }
    }
    if (inputEl) {
        inputEl.value = code;
        inputEl.dataset.prev = code;
        inputEl.title = cellTitle;
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
    }
}

function commitRosterGridInput(inputEl, keepFocusOnError = false) {
    if (!inputEl) return { ok: false };
    const rowId = Number(inputEl.dataset.rowId);
    const ymKey = inputEl.dataset.ymKey;
    const dayNum = Number(inputEl.dataset.day);
    const prevVal = String(inputEl.dataset.prev || '').trim().toUpperCase();
    const rawVal = String(inputEl.value || '').trim().toUpperCase();

    inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');

    // Tidak ada perubahan -> tidak perlu proses ulang
    if (rawVal === prevVal) {
        inputEl.value = prevVal;
        return { ok: true, changed: false };
    }

    const row = rosterState.find(r => Number(r.id) === rowId);
    if (!row) return { ok: false };

    const check = validateMasterRosterCode(rawVal, row);
    if (!check.valid) {
        inputEl.value = prevVal;
        flashRosterCellRejected(inputEl.closest('td'));
        const msg = typeof formatRosterCodeRejectionToast === 'function'
            ? formatRosterCodeRejectionToast(rawVal, check)
            : `Kode "${rawVal}" ditolak · belum terdaftar di Master Data Kode Roster.`;
        showToast(msg, 'error');
        if (keepFocusOnError) {
            setTimeout(() => { inputEl.focus(); inputEl.select(); }, 0);
        }
        return { ok: false, rejected: true };
    }

    applyRosterBatchChanges([{
        inputEl,
        rowId,
        ymKey,
        dayNum,
        newVal: check.normalized
    }], true);
    return { ok: true, changed: true, value: check.normalized };
}

function moveRosterGridFocus(currRowIdx, currDay, dRow, dDay, extendSelection = false) {
    const nextRow = currRowIdx + dRow;
    const nextDay = currDay + dDay;
    const target = getRosterGridInputByPos(nextRow, nextDay);
    if (!target) return false;

    exitRosterCellTextEditMode();

    if (extendSelection) {
        if (!rosterGridAnchor) rosterGridAnchor = { rowIdx: currRowIdx, day: currDay };
        rosterGridCursor = { rowIdx: nextRow, day: nextDay };
        setRosterSelectionRect(rosterGridAnchor, rosterGridCursor);
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        target.focus({ preventScroll: true });
        try { target.select(); } catch (_) { }
        return true;
    }

    rosterGridSelection.clear();
    rosterGridSelection.add(rosterCellKey(nextRow, nextDay));
    rosterGridAnchor = { rowIdx: nextRow, day: nextDay };
    rosterGridCursor = { rowIdx: nextRow, day: nextDay };
    refreshRosterSelectionStyles();
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    target.focus({ preventScroll: true });
    try { target.select(); } catch (_) { }
    return true;
}

function fillSelectedRosterCellsWithCode(rawCode, sourceInputEl = null) {
    const selectedItems = getSelectedRosterInputsOrdered();
    if (!selectedItems.length && sourceInputEl) {
        selectedItems.push({
            rowIdx: Number(sourceInputEl.dataset.rowIdx),
            day: Number(sourceInputEl.dataset.day),
            inputEl: sourceInputEl
        });
    }
    if (!selectedItems.length) return { ok: false };

    const specs = [];
    const rejected = [];
    selectedItems.forEach(it => {
        const rowId = Number(it.inputEl.dataset.rowId);
        const targetRow = rosterState.find(r => Number(r.id) === rowId);
        const check = validateMasterRosterCode(rawCode, targetRow);
        if (!check.valid) {
            it.inputEl.value = it.inputEl.dataset.prev || '';
            flashRosterCellRejected(it.inputEl.closest('td'));
            rejected.push(check);
            return;
        }
        specs.push({
            inputEl: it.inputEl,
            rowId,
            ymKey: it.inputEl.dataset.ymKey,
            dayNum: Number(it.inputEl.dataset.day),
            newVal: check.normalized
        });
    });

    if (!specs.length) {
        const msg = typeof formatRosterCodeRejectionToast === 'function'
            ? formatRosterCodeRejectionToast(rawCode, rejected[0])
            : `Kode "${String(rawCode || '').trim().toUpperCase()}" ditolak.`;
        showToast(msg, 'error');
        return { ok: false, rejected: true };
    }

    const changedCount = applyRosterBatchChanges(specs, true);
    const valShown = specs[0].newVal || '-';
    if (rejected.length > 0) {
        showToast(`${specs.length} sel diisi "${valShown}", ${rejected.length} sel ditolak (beda roster).`, 'warning');
    } else {
        showToast(`${selectedItems.length} sel terblok diisi kode "${valShown}" (${changedCount} berubah).`, 'success');
    }
    return { ok: true, count: specs.length, value: specs[0].newVal };
}

function fillRosterSelectionDown() {
    const selectedItems = getSelectedRosterInputsOrdered();
    if (!selectedItems.length) return false;
    const selRows = Array.from(new Set(selectedItems.map(it => it.rowIdx))).sort((a, b) => a - b);
    const selDays = Array.from(new Set(selectedItems.map(it => it.day))).sort((a, b) => a - b);
    const specs = [];

    if (selRows.length === 1) {
        // 1 baris terpilih: salin dari baris tepat di atasnya (ala Excel Ctrl+D)
        const targetRow = selRows[0];
        if (targetRow <= 0) return false;
        selDays.forEach(d => {
            const srcInp = getRosterGridInputByPos(targetRow - 1, d);
            const dstInp = getRosterGridInputByPos(targetRow, d);
            if (!srcInp || !dstInp || dstInp.readOnly) return;
            const dstRow = rosterState.find(rr => Number(rr.id) === Number(dstInp.dataset.rowId));
            const check = validateMasterRosterCode(srcInp.value, dstRow);
            if (!check.valid) { flashRosterCellRejected(dstInp.closest('td')); return; }
            specs.push({
                inputEl: dstInp,
                rowId: Number(dstInp.dataset.rowId),
                ymKey: dstInp.dataset.ymKey,
                dayNum: d,
                newVal: check.normalized
            });
        });
    } else {
        // Banyak baris terpilih: salin baris paling atas ke seluruh baris di bawahnya
        const topRow = selRows[0];
        selDays.forEach(d => {
            const srcInp = getRosterGridInputByPos(topRow, d);
            if (!srcInp) return;
            for (let i = 1; i < selRows.length; i++) {
                const dstInp = getRosterGridInputByPos(selRows[i], d);
                if (!dstInp || dstInp.readOnly) continue;
                const dstRow = rosterState.find(rr => Number(rr.id) === Number(dstInp.dataset.rowId));
                const check = validateMasterRosterCode(srcInp.value, dstRow);
                if (!check.valid) { flashRosterCellRejected(dstInp.closest('td')); continue; }
                specs.push({
                    inputEl: dstInp,
                    rowId: Number(dstInp.dataset.rowId),
                    ymKey: dstInp.dataset.ymKey,
                    dayNum: d,
                    newVal: check.normalized
                });
            }
        });
    }

    if (specs.length > 0) {
        applyRosterBatchChanges(specs, true);
        showToast(`Fill Down (Ctrl+D): ${specs.length} sel berhasil disalin ke bawah.`, 'success');
        return true;
    }
    return false;
}

function fillRosterSelectionRight() {
    const selectedItems = getSelectedRosterInputsOrdered();
    if (!selectedItems.length) return false;
    const selRows = Array.from(new Set(selectedItems.map(it => it.rowIdx))).sort((a, b) => a - b);
    const selDays = Array.from(new Set(selectedItems.map(it => it.day))).sort((a, b) => a - b);
    const specs = [];

    if (selDays.length === 1) {
        // 1 kolom terpilih: salin dari kolom tepat di kirinya (ala Excel Ctrl+R)
        const targetDay = selDays[0];
        if (targetDay <= 1) return false;
        selRows.forEach(r => {
            const srcInp = getRosterGridInputByPos(r, targetDay - 1);
            const dstInp = getRosterGridInputByPos(r, targetDay);
            if (!srcInp || !dstInp || dstInp.readOnly) return;
            const dstRow = rosterState.find(rr => Number(rr.id) === Number(dstInp.dataset.rowId));
            const check = validateMasterRosterCode(srcInp.value, dstRow);
            if (!check.valid) { flashRosterCellRejected(dstInp.closest('td')); return; }
            specs.push({
                inputEl: dstInp,
                rowId: Number(dstInp.dataset.rowId),
                ymKey: dstInp.dataset.ymKey,
                dayNum: targetDay,
                newVal: check.normalized
            });
        });
    } else {
        // Banyak kolom terpilih: salin kolom paling kiri ke seluruh kolom di kanannya
        const leftDay = selDays[0];
        selRows.forEach(r => {
            const srcInp = getRosterGridInputByPos(r, leftDay);
            if (!srcInp) return;
            for (let i = 1; i < selDays.length; i++) {
                const dstInp = getRosterGridInputByPos(r, selDays[i]);
                if (!dstInp || dstInp.readOnly) continue;
                const dstRow = rosterState.find(rr => Number(rr.id) === Number(dstInp.dataset.rowId));
                const check = validateMasterRosterCode(srcInp.value, dstRow);
                if (!check.valid) { flashRosterCellRejected(dstInp.closest('td')); continue; }
                specs.push({
                    inputEl: dstInp,
                    rowId: Number(dstInp.dataset.rowId),
                    ymKey: dstInp.dataset.ymKey,
                    dayNum: selDays[i],
                    newVal: check.normalized
                });
            }
        });
    }

    if (specs.length > 0) {
        applyRosterBatchChanges(specs, true);
        showToast(`Fill Right (Ctrl+R): ${specs.length} sel berhasil disalin ke kanan.`, 'success');
        return true;
    }
    return false;
}

function handleRosterGridKeydown(event, inputEl) {
    if (inputEl?.readOnly) {
        const navKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta'];
        if (!navKeys.includes(event.key)) {
            event.preventDefault();
            const rowId = Number(inputEl.dataset.rowId);
            const row = rosterState.find(r => Number(r.id) === rowId);
            if (row) requireRosterEditAccess(null, row);
        }
        return;
    }
    const rowIdx = Number(inputEl.dataset.rowIdx);
    const dayNum = Number(inputEl.dataset.day);
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const lowerKey = String(event.key || '').toLowerCase();
    const isEditingText = rosterEditingInputEl === inputEl;

    // Ctrl + Shift + Z atau Ctrl + Y -> Redo massal / tunggal (ala Excel)
    if (isCtrl && (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey))) {
        event.preventDefault();
        exitRosterCellTextEditMode();
        redoRosterGridChange();
        return;
    }

    // Ctrl + Z -> Undo massal / tunggal
    if (isCtrl && lowerKey === 'z') {
        event.preventDefault();
        exitRosterCellTextEditMode();
        undoRosterGridChange();
        return;
    }

    // Ctrl + D -> Fill Down (ala Excel)
    if (isCtrl && lowerKey === 'd') {
        event.preventDefault();
        exitRosterCellTextEditMode();
        commitRosterGridInput(inputEl, false);
        fillRosterSelectionDown();
        return;
    }

    // Ctrl + R -> Fill Right (ala Excel)
    if (isCtrl && lowerKey === 'r') {
        event.preventDefault();
        exitRosterCellTextEditMode();
        commitRosterGridInput(inputEl, false);
        fillRosterSelectionRight();
        return;
    }

    // Ctrl + A -> Blok seluruh sel tanggal terlihat
    if (isCtrl && lowerKey === 'a' && !isEditingText) {
        event.preventDefault();
        const allInputs = getAllVisibleRosterDayInputs();
        rosterGridSelection.clear();
        allInputs.forEach(inp => rosterGridSelection.add(rosterCellKey(inp.dataset.rowIdx, inp.dataset.day)));
        if (allInputs.length) {
            rosterGridAnchor = { rowIdx: Number(allInputs[0].dataset.rowIdx), day: Number(allInputs[0].dataset.day) };
            const last = allInputs[allInputs.length - 1];
            rosterGridCursor = { rowIdx: Number(last.dataset.rowIdx), day: Number(last.dataset.day) };
        }
        refreshRosterSelectionStyles();
        showToast(`${rosterGridSelection.size} sel tanggal diblok (Ctrl+C / Ctrl+V / Del / Esc).`, 'info');
        return;
    }

    // F2 -> Masuk mode edit teks di dalam sel (ala Excel)
    if (event.key === 'F2') {
        event.preventDefault();
        enterRosterCellTextEditMode(inputEl, false);
        refreshRosterSelectionStyles();
        return;
    }

    // Ctrl + Enter -> Isi seluruh sel terblok dengan kode yang sedang diketik (ala Excel)
    if (isCtrl && event.key === 'Enter' && rosterGridSelection.size > 1) {
        event.preventDefault();
        exitRosterCellTextEditMode();
        fillSelectedRosterCellsWithCode(inputEl.value, inputEl);
        return;
    }

    // Delete / Backspace -> kosongkan seluruh sel terblok, atau kosongkan sel tunggal saat tidak sedang edit teks
    if (event.key === 'Delete' || event.key === 'Backspace') {
        if (rosterGridSelection.size > 1) {
            event.preventDefault();
            exitRosterCellTextEditMode();
            clearSelectedRosterCellsBtn();
            return;
        }
        if (!isEditingText) {
            event.preventDefault();
            applyRosterBatchChanges([{
                inputEl,
                rowId: Number(inputEl.dataset.rowId),
                ymKey: inputEl.dataset.ymKey,
                dayNum,
                newVal: ''
            }], true);
            inputEl.focus({ preventScroll: true });
            try { inputEl.select(); } catch (_) { }
            return;
        }
    }

    if (event.key === 'Escape') {
        event.preventDefault();
        inputEl.value = inputEl.dataset.prev || '';
        inputEl.classList.remove('!bg-red-50', '!text-red-700', '!ring-red-500');
        exitRosterCellTextEditMode();
        rosterCopiedCells.clear();
        if (rosterGridSelection.size > 1) {
            rosterGridAnchor = { rowIdx, day: dayNum };
            clearRosterGridSelection(true);
        } else {
            refreshRosterSelectionStyles();
        }
        try { inputEl.select(); } catch (_) { }
        return;
    }

    if (event.key === 'Enter') {
        event.preventDefault();
        exitRosterCellTextEditMode();
        const res = commitRosterGridInput(inputEl, true);
        if (res.ok) {
            const moved = moveRosterGridFocus(rowIdx, dayNum, event.shiftKey ? -1 : 1, 0, false);
            if (!moved) {
                try { inputEl.select(); } catch (_) { }
            }
        }
        return;
    }

    if (event.key === 'Tab') {
        exitRosterCellTextEditMode();
        const res = commitRosterGridInput(inputEl, true);
        if (!res.ok) {
            event.preventDefault();
            return;
        }
        const moved = moveRosterGridFocus(rowIdx, dayNum, 0, event.shiftKey ? -1 : 1, false);
        if (moved) event.preventDefault();
        return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const res = commitRosterGridInput(inputEl, true);
        if (res.ok) {
            const base = event.shiftKey && rosterGridCursor ? rosterGridCursor : { rowIdx, day: dayNum };
            moveRosterGridFocus(base.rowIdx, base.day, event.key === 'ArrowDown' ? 1 : -1, 0, Boolean(event.shiftKey));
        }
        return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        if (event.shiftKey) {
            event.preventDefault();
            const res = commitRosterGridInput(inputEl, true);
            if (res.ok) {
                const base = rosterGridCursor || { rowIdx, day: dayNum };
                moveRosterGridFocus(base.rowIdx, base.day, 0, event.key === 'ArrowRight' ? 1 : -1, true);
            }
            return;
        }
        if (!isEditingText || rosterGridSelection.size > 1) {
            event.preventDefault();
            const res = commitRosterGridInput(inputEl, true);
            if (res.ok) moveRosterGridFocus(rowIdx, dayNum, 0, event.key === 'ArrowRight' ? 1 : -1, false);
            return;
        }
        const valLen = (inputEl.value || '').length;
        const atEdge = event.key === 'ArrowRight'
            ? (inputEl.selectionStart === valLen && inputEl.selectionEnd === valLen)
            : (inputEl.selectionStart === 0 && inputEl.selectionEnd === 0);
        if (atEdge) {
            event.preventDefault();
            const res = commitRosterGridInput(inputEl, true);
            if (res.ok) moveRosterGridFocus(rowIdx, dayNum, 0, event.key === 'ArrowRight' ? 1 : -1, false);
        }
        return;
    }

    // Ketik langsung karakter cetak saat berada di mode navigasi sel -> langsung timpa nilai sel seperti Excel
    if (!isCtrl && !event.altKey && event.key && event.key.length === 1 && !isEditingText) {
        enterRosterCellTextEditMode(inputEl, true);
    }
}

function handleRosterGridBlur(inputEl) {
    if (rosterEditingInputEl === inputEl) {
        exitRosterCellTextEditMode();
    }
    commitRosterGridInput(inputEl, false);
}

function buildSelectedRosterTsv(fallbackInputEl = null) {
    const selectedItems = getSelectedRosterInputsOrdered();
    if (!selectedItems.length && fallbackInputEl) {
        selectedItems.push({
            rowIdx: Number(fallbackInputEl.dataset.rowIdx),
            day: Number(fallbackInputEl.dataset.day),
            inputEl: fallbackInputEl
        });
    }
    if (!selectedItems.length) return { count: 0, text: '', items: [] };

    const rMin = Math.min(...selectedItems.map(it => it.rowIdx));
    const rMax = Math.max(...selectedItems.map(it => it.rowIdx));
    const dMin = Math.min(...selectedItems.map(it => it.day));
    const dMax = Math.max(...selectedItems.map(it => it.day));
    const mapByKey = new Map(selectedItems.map(it => [rosterCellKey(it.rowIdx, it.day), String(it.inputEl.value || '').trim().toUpperCase()]));

    const tsvLines = [];
    for (let r = rMin; r <= rMax; r++) {
        const rowCols = [];
        for (let d = dMin; d <= dMax; d++) {
            const k = rosterCellKey(r, d);
            rowCols.push(mapByKey.has(k) ? mapByKey.get(k) : '');
        }
        tsvLines.push(rowCols.join('\t'));
    }
    return { count: selectedItems.length, text: tsvLines.join('\n'), items: selectedItems };
}

function markRosterCopiedCells(items) {
    rosterCopiedCells.clear();
    (items || []).forEach(it => {
        rosterCopiedCells.add(rosterCellKey(it.rowIdx, it.day));
    });
    refreshRosterSelectionStyles();
}

function handleRosterGridCopy(event, inputEl) {
    // Jika sedang edit teks di dalam sel dan sebagian teks diseleksi, biarkan browser menyalin teks tersebut
    if (rosterEditingInputEl === inputEl && inputEl) {
        const selLen = Math.abs((inputEl.selectionEnd || 0) - (inputEl.selectionStart || 0));
        if (selLen > 0 && selLen < String(inputEl.value || '').length) return;
    }
    const { count, text, items } = buildSelectedRosterTsv(inputEl);
    if (!count) return;
    rosterInternalClipboard = text;
    markRosterCopiedCells(items);

    if (event && event.clipboardData) {
        event.preventDefault();
        event.clipboardData.setData('text/plain', text);
    } else if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(() => { });
    }

    if (count > 1) {
        showToast(`${count} sel disalin · blok area tujuan lalu tekan Ctrl+V.`, 'info');
    }
}

function handleRosterGridCut(event, inputEl) {
    if (inputEl?.readOnly) {
        event.preventDefault();
        const row = rosterState.find(r => Number(r.id) === Number(inputEl.dataset.rowId));
        if (row) requireRosterEditAccess(null, row);
        return;
    }
    if (rosterEditingInputEl === inputEl && inputEl) {
        const selLen = Math.abs((inputEl.selectionEnd || 0) - (inputEl.selectionStart || 0));
        if (selLen > 0 && selLen < String(inputEl.value || '').length) return;
    }
    const { count, text, items } = buildSelectedRosterTsv(inputEl);
    if (!count) return;
    rosterInternalClipboard = text;
    rosterCopiedCells.clear();

    if (event && event.clipboardData) {
        event.preventDefault();
        event.clipboardData.setData('text/plain', text);
    } else if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(() => { });
    }

    const specs = items
        .filter(it => !it.inputEl.readOnly)
        .map(it => ({
            inputEl: it.inputEl,
            rowId: Number(it.inputEl.dataset.rowId),
            ymKey: it.inputEl.dataset.ymKey,
            dayNum: Number(it.inputEl.dataset.day),
            newVal: ''
        }));
    if (specs.length > 0) {
        const doCut = () => {
            applyRosterBatchChanges(specs, true);
            showToast(`${specs.length} sel dipotong (Cut) · blok tujuan lalu tekan Ctrl+V.`, 'info');
        };
        if (specs.length > 1 && typeof openConfirmDeleteModal === 'function') {
            openConfirmDeleteModal({
                title: 'Potong (Cut) Sel Roster?',
                message: `Data sudah disalin ke clipboard. Kosongkan <strong>${specs.length} sel</strong> roster yang sedang dipilih?`,
                confirmText: 'Ya, Potong',
                confirmIcon: 'fa-scissors',
                onConfirm: doCut
            });
        } else {
            doCut();
        }
    }
}

function copySelectedRosterCellsBtn() {
    const { count, text, items } = buildSelectedRosterTsv(activeRosterGridInputEl);
    if (!count) {
        showToast('Blok sel terlebih dahulu untuk menyalin.', 'info');
        return;
    }
    rosterInternalClipboard = text;
    markRosterCopiedCells(items);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(() => { });
    }
    showToast(`${count} sel terblok disalin · blok tujuan lalu tekan Tempel / Ctrl+V.`, 'success');
}

function clearSelectedRosterCellsBtn() {
    const selectedItems = getSelectedRosterInputsOrdered();
    if (!selectedItems.length) return;
    const specs = selectedItems
        .filter(it => !it.inputEl.readOnly)
        .map(it => ({
            inputEl: it.inputEl,
            rowId: Number(it.inputEl.dataset.rowId),
            ymKey: it.inputEl.dataset.ymKey,
            dayNum: Number(it.inputEl.dataset.day),
            newVal: ''
        }));
    if (!specs.length) return;
    const performClear = () => {
        applyRosterBatchChanges(specs, true);
        showToast(`${specs.length} sel terblok dikosongkan. Tekan Undo / Ctrl+Z untuk membatalkan.`, 'info');
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Kosongkan Sel Roster?',
            message: `Apakah Anda yakin ingin mengosongkan <strong>${specs.length} sel</strong> roster yang sedang dipilih?`,
            confirmText: 'Ya, Kosongkan',
            confirmIcon: 'fa-eraser',
            onConfirm: performClear
        });
    } else if (window.confirm(`Kosongkan ${specs.length} sel roster yang sedang dipilih?`)) {
        performClear();
    }
}

function pasteToSelectedRosterCellsBtn() {
    const targetInput = activeRosterGridInputEl || getSelectedRosterInputsOrdered()[0]?.inputEl;
    if (!targetInput) {
        showToast('Blok sel tujuan terlebih dahulu sebelum menempel.', 'info');
        return;
    }
    const applyFallback = () => {
        if (rosterInternalClipboard) {
            processRosterGridPasteText(rosterInternalClipboard, targetInput);
        } else {
            showToast('Clipboard kosong. Tekan Salin (Ctrl+C) terlebih dahulu atau tekan Ctrl+V langsung.', 'info');
        }
    };
    if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        navigator.clipboard.readText()
            .then(txt => {
                if (txt && txt.trim()) processRosterGridPasteText(txt, targetInput);
                else applyFallback();
            })
            .catch(applyFallback);
    } else {
        applyFallback();
    }
}

function handleRosterGridPaste(event, startInputEl) {
    if (startInputEl?.readOnly) {
        event.preventDefault();
        const row = rosterState.find(r => Number(r.id) === Number(startInputEl.dataset.rowId));
        if (row) requireRosterEditAccess(null, row);
        return;
    }
    const pasted = event.clipboardData?.getData('text') || rosterInternalClipboard || '';
    if (!pasted) return;
    event.preventDefault();
    exitRosterCellTextEditMode();
    processRosterGridPasteText(pasted, startInputEl);
}

/**
 * Mesin Paste 2D Cerdas ala Excel / Google Sheets:
 * - Copy 1 sel -> blok banyak sel/kolom/baris -> semua sel terisi sama.
 * - Copy 1 baris (1 x C) -> blok beberapa baris atau beberapa kolom -> di-paste / di-tile ke seluruh baris & kolom terblok.
 * - Copy 1 kolom (R x 1) -> blok beberapa kolom (atau blok header tanggal / kotak R x K) -> seluruh kolom terblok langsung sama.
 * - Copy blok 2D (R x C) -> tempel 1:1 dari sel awal, atau tile 2D bila area yang diblok lebih besar dari ukuran sumber.
 */
function processRosterGridPasteText(pasted, startInputEl) {
    if (!pasted || !startInputEl) return;

    const cleaned = String(pasted).replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n$/, '');
    const rowsText = cleaned.split('\n');
    const matrix = rowsText.map(line => line.split('\t'));
    const clipRows = matrix.length;
    const clipCols = Math.max(1, ...matrix.map(r => r.length));
    const isSingleValue = clipRows === 1 && clipCols === 1;

    const selectedItems = getSelectedRosterInputsOrdered();

    // KASUS 1: Paste 1 nilai ke 1 atau BANYAK sel yang sedang diblok
    if (isSingleValue) {
        const rawVal = matrix[0][0];
        if (selectedItems.length > 1) {
            fillSelectedRosterCellsWithCode(rawVal, startInputEl);
            return;
        }
        const targetRow = rosterState.find(r => Number(r.id) === Number(startInputEl.dataset.rowId));
        const check = validateMasterRosterCode(rawVal, targetRow);
        if (!check.valid) {
            startInputEl.value = startInputEl.dataset.prev || '';
            flashRosterCellRejected(startInputEl.closest('td'));
            const msg = typeof formatRosterCodeRejectionToast === 'function'
                ? `Paste ditolak · ${formatRosterCodeRejectionToast(rawVal, check)}`
                : `Paste ditolak: kode "${String(rawVal || '').trim().toUpperCase()}" tidak terdaftar di Master Data Kode Roster.`;
            showToast(msg, 'error');
            return;
        }
        applyRosterBatchChanges([{
            inputEl: startInputEl,
            rowId: Number(startInputEl.dataset.rowId),
            ymKey: startInputEl.dataset.ymKey,
            dayNum: Number(startInputEl.dataset.day),
            newVal: check.normalized
        }], true);
        return;
    }

    // KASUS 2: Paste multi-sel (1 baris, 1 kolom, atau blok 2D) ala Excel / Google Sheets
    const selRows = selectedItems.length > 0
        ? Array.from(new Set(selectedItems.map(it => it.rowIdx))).sort((a, b) => a - b)
        : [Number(startInputEl.dataset.rowIdx)];
    const selDays = selectedItems.length > 0
        ? Array.from(new Set(selectedItems.map(it => it.day))).sort((a, b) => a - b)
        : [Number(startInputEl.dataset.day)];

    const originRowIdx = selRows[0];
    const originDay = selDays[0];
    const hasMultiSelection = selectedItems.length > 1;

    const targetCells = []; // Array<{ rowIdx, day, rawVal }>

    if (!hasMultiSelection) {
        // Hanya 1 sel tujuan -> tempel penuh clipRows x clipCols mulai dari sel aktif
        for (let rOff = 0; rOff < clipRows; rOff++) {
            const line = matrix[rOff] || [];
            for (let cOff = 0; cOff < clipCols; cOff++) {
                targetCells.push({
                    rowIdx: originRowIdx + rOff,
                    day: originDay + cOff,
                    rawVal: line[cOff] !== undefined ? line[cOff] : ''
                });
            }
        }
    } else if (clipRows === 1 && clipCols > 1) {
        // Copy 1 baris (1 x C):
        if (selDays.length === 1) {
            // User memblok beberapa baris pada 1 kolom awal -> tempel penuh C kolom ke setiap baris terblok
            selRows.forEach(r => {
                for (let cOff = 0; cOff < clipCols; cOff++) {
                    targetCells.push({
                        rowIdx: r,
                        day: originDay + cOff,
                        rawVal: matrix[0][cOff] !== undefined ? matrix[0][cOff] : ''
                    });
                }
            });
        } else {
            // User memblok beberapa kolom (1 baris atau banyak baris) -> isi / tile seluruh kolom & baris terblok
            selRows.forEach(r => {
                selDays.forEach((d, cIdx) => {
                    const val = matrix[0][cIdx % clipCols];
                    targetCells.push({ rowIdx: r, day: d, rawVal: val !== undefined ? val : '' });
                });
            });
        }
    } else if (clipRows > 1 && clipCols === 1) {
        // Copy 1 kolom (R x 1):
        if (selRows.length === 1) {
            // User memblok beberapa kolom pada 1 baris awal -> tempel penuh R baris ke setiap kolom terblok
            selDays.forEach(d => {
                for (let rOff = 0; rOff < clipRows; rOff++) {
                    targetCells.push({
                        rowIdx: originRowIdx + rOff,
                        day: d,
                        rawVal: matrix[rOff]?.[0] !== undefined ? matrix[rOff][0] : ''
                    });
                }
            });
        } else {
            // User memblok banyak baris x banyak kolom (mis. blok beberapa kolom header) -> seluruh kolom langsung sama
            selRows.forEach((r, rIdx) => {
                const val = matrix[rIdx % clipRows]?.[0];
                selDays.forEach(d => {
                    targetCells.push({ rowIdx: r, day: d, rawVal: val !== undefined ? val : '' });
                });
            });
        }
    } else {
        // Copy blok 2D (R x C):
        if (selRows.length >= clipRows && selDays.length >= clipCols) {
            // Area blok >= clipboard -> tile 2D ke seluruh area terblok (ala Google Sheets / Excel)
            selRows.forEach((r, rIdx) => {
                const srcRow = matrix[rIdx % clipRows] || [];
                selDays.forEach((d, cIdx) => {
                    const val = srcRow[cIdx % clipCols];
                    targetCells.push({ rowIdx: r, day: d, rawVal: val !== undefined ? val : '' });
                });
            });
        } else {
            // Area blok lebih kecil -> tempel penuh clipRows x clipCols dari sudut kiri atas
            for (let rOff = 0; rOff < clipRows; rOff++) {
                const line = matrix[rOff] || [];
                for (let cOff = 0; cOff < clipCols; cOff++) {
                    targetCells.push({
                        rowIdx: originRowIdx + rOff,
                        day: originDay + cOff,
                        rawVal: line[cOff] !== undefined ? line[cOff] : ''
                    });
                }
            }
        }
    }

    const validSpecs = [];
    const rejectedCodes = [];
    const pastedPositions = [];

    targetCells.forEach(tc => {
        const targetInput = getRosterGridInputByPos(tc.rowIdx, tc.day);
        if (!targetInput) return;
        pastedPositions.push({ rowIdx: tc.rowIdx, day: tc.day });
        if (targetInput.readOnly) return;
        const targetRow = rosterState.find(r => Number(r.id) === Number(targetInput.dataset.rowId));
        const check = validateMasterRosterCode(tc.rawVal, targetRow);
        if (!check.valid) {
            rejectedCodes.push(String(tc.rawVal || '').trim().toUpperCase());
            flashRosterCellRejected(targetInput.closest('td'));
            return;
        }
        validSpecs.push({
            inputEl: targetInput,
            rowId: Number(targetInput.dataset.rowId),
            ymKey: targetInput.dataset.ymKey,
            dayNum: Number(targetInput.dataset.day),
            newVal: check.normalized
        });
    });

    if (validSpecs.length > 0) {
        applyRosterBatchChanges(validSpecs, true);
        // Bingkai seluruh area hasil paste persis Excel / Google Sheets
        if (pastedPositions.length > 0) {
            const pRMin = Math.min(...pastedPositions.map(p => p.rowIdx));
            const pRMax = Math.max(...pastedPositions.map(p => p.rowIdx));
            const pDMin = Math.min(...pastedPositions.map(p => p.day));
            const pDMax = Math.max(...pastedPositions.map(p => p.day));
            rosterGridAnchor = { rowIdx: pRMin, day: pDMin };
            rosterGridCursor = { rowIdx: pRMax, day: pDMax };
            setRosterSelectionRect(rosterGridAnchor, rosterGridCursor);
            const focusEl = getRosterGridInputByPos(pRMin, pDMin);
            if (focusEl) {
                activeRosterGridInputEl = focusEl;
                focusEl.focus({ preventScroll: true });
                try { focusEl.select(); } catch (_) { }
            }
        }
    }

    if (rejectedCodes.length > 0) {
        const uniqRej = Array.from(new Set(rejectedCodes)).slice(0, 5).join(', ');
        showToast(`Paste selesai: ${validSpecs.length} sel disimpan, ${rejectedCodes.length} kode ditolak (${uniqRej}) karena tidak terdaftar / bukan kode roster tersebut.`, 'error');
    } else if (validSpecs.length > 0) {
        showToast(`${validSpecs.length} sel jadwal berhasil ditempel sesuai Master Data Kode Roster.`, 'success');
    }
}

// =========================================================================
// DOCUMENT-LEVEL SPREADSHEET SHORTCUTS & OUTSIDE CLICK HANDLER
// Memastikan Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+Z, Ctrl+Y, Ctrl+D, Ctrl+R, Delete
// selalu bekerja pada blok sel Roster meskipun fokus sempat bergeser keluar input
// =========================================================================
function isRosterGridShortcutContext() {
    if (rosterGridSelection.size === 0) return false;
    const rosterView = document.getElementById('view-roster');
    if (!rosterView || rosterView.classList.contains('hidden')) return false;
    const ae = document.activeElement;
    if (ae && ae.matches && ae.matches('input.roster-grid-input[data-day]')) return false; // sudah ditangani handler input
    if (ae && ae.closest && ae.closest('input, textarea, select, [contenteditable="true"]')) return false;
    return true;
}

document.addEventListener('copy', (event) => {
    if (!isRosterGridShortcutContext()) return;
    handleRosterGridCopy(event, activeRosterGridInputEl || getSelectedRosterInputsOrdered()[0]?.inputEl);
});

document.addEventListener('cut', (event) => {
    if (!isRosterGridShortcutContext()) return;
    handleRosterGridCut(event, activeRosterGridInputEl || getSelectedRosterInputsOrdered()[0]?.inputEl);
});

document.addEventListener('paste', (event) => {
    if (!isRosterGridShortcutContext()) return;
    const targetInput = activeRosterGridInputEl || getSelectedRosterInputsOrdered()[0]?.inputEl;
    if (targetInput) handleRosterGridPaste(event, targetInput);
});

document.addEventListener('keydown', (event) => {
    const isCtrl = Boolean(event.ctrlKey || event.metaKey);
    const lowerKey = String(event.key || '').toLowerCase();

    // Izinkan Ctrl+Z / Ctrl+Y di view Roster ALL meskipun tidak ada sel tanggal yang terblok (mis. setelah tukar NAMA, edit UNIT/LOKASI)
    if (!isRosterGridShortcutContext()) {
        if (!isCtrl || (lowerKey !== 'z' && lowerKey !== 'y')) return;
        const rosterView = document.getElementById('view-roster');
        const rosterAllView = document.getElementById('roster-view-all');
        if (!rosterView || rosterView.classList.contains('hidden') || !rosterAllView || rosterAllView.classList.contains('hidden')) return;
        if (document.querySelector('div[id^="modal-"]:not(.hidden)')) return;
        const ae = document.activeElement;
        if (ae && ae.closest && ae.closest('input, textarea, select, [contenteditable="true"]')) return;
        if (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey)) {
            if (rosterRedoStack.length > 0) {
                event.preventDefault();
                redoRosterGridChange();
            }
        } else if (rosterUndoStack.length > 0) {
            event.preventDefault();
            undoRosterGridChange();
        }
        return;
    }

    if (isCtrl && (lowerKey === 'y' || (lowerKey === 'z' && event.shiftKey))) {
        event.preventDefault();
        redoRosterGridChange();
        return;
    }
    if (isCtrl && lowerKey === 'z') {
        event.preventDefault();
        undoRosterGridChange();
        return;
    }
    if (isCtrl && lowerKey === 'd') {
        event.preventDefault();
        fillRosterSelectionDown();
        return;
    }
    if (isCtrl && lowerKey === 'r') {
        event.preventDefault();
        fillRosterSelectionRight();
        return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        clearSelectedRosterCellsBtn();
        return;
    }
    if (event.key === 'Escape') {
        event.preventDefault();
        rosterCopiedCells.clear();
        clearRosterGridSelection(false);
    }
});

document.addEventListener('mousedown', (event) => {
    if (rosterGridSelection.size === 0 && rosterCopiedCells.size === 0) return;
    const t = event.target;
    if (!t || typeof t.closest !== 'function') return;
    if (t.closest('#table-roster, #roster-selection-status, #btn-roster-undo, #roster-legend-wrap, #roster-zoom-controls')) return;
    rosterCopiedCells.clear();
    clearRosterGridSelection(false);
});

function applyQuickMasterCodeToActiveCell(code) {
    if (rosterGridSelection.size > 1) {
        fillSelectedRosterCellsWithCode(code, activeRosterGridInputEl);
        return;
    }
    if (!activeRosterGridInputEl || !document.body.contains(activeRosterGridInputEl)) {
        showToast('Klik atau blok sel tanggal di tabel Roster terlebih dahulu, lalu ketik/paste atau pilih kode.', 'info');
        return;
    }
    const target = activeRosterGridInputEl;
    target.value = String(code || '').toUpperCase();
    const res = commitRosterGridInput(target, true);
    if (res.ok) {
        const moved = moveRosterGridFocus(Number(target.dataset.rowIdx), Number(target.dataset.day), 0, 1, false);
        if (!moved) target.select();
    }
}

function openRosterDayCellEdit(rowId, ymKey, dayNum) {
    const input = document.getElementById(`roster-day-input-${rowId}-${dayNum}`);
    if (input) { input.focus(); input.select(); }
}

function handleRosterDayKeydown(event, rowId, ymKey, dayNum) {
    const input = document.getElementById(`roster-day-input-${rowId}-${dayNum}`);
    if (input) handleRosterGridKeydown(event, input);
}

function commitRosterDayEdit(rowId, ymKey, dayNum) {
    const input = document.getElementById(`roster-day-input-${rowId}-${dayNum}`);
    if (input) commitRosterGridInput(input, false);
}

function openAddRosterRowModal() {
    if (!requireRosterEditAccess(activeRosterSubMenu, null, () => openAddRosterRowModal())) return;
    const mpSel = document.getElementById('roster-add-mp');
    const unitSel = document.getElementById('roster-add-unit');
    if (mpSel) {
        const preferred = manpowerState.filter(mp => matchesRosterSubMenu(mp.jabatan, activeRosterSubMenu));
        const others = manpowerState.filter(mp => !matchesRosterSubMenu(mp.jabatan, activeRosterSubMenu));
        const ordered = [...preferred, ...others];
        mpSel.innerHTML = ordered.map(mp =>
            `<option value="${Number(mp.id)}">${escapeHtml(mp.nama)} (${escapeHtml(mp.nrp)}) · ${escapeHtml(mp.jabatan)}</option>`
        ).join('');
    }
    if (unitSel) {
        unitSel.innerHTML = [
            '<option value="-">- (Tanpa Unit)</option>',
            '<option value="SPARE">SPARE · MP Cadangan / Standby</option>'
        ].concat(
            komisioningState.map(u => `<option value="${escapeHtml(u.no_unit)}">${escapeHtml(u.no_unit)} · ${escapeHtml(u.model_tipe)}</option>`)
        ).join('');
    }
    const lokasiEl = document.getElementById('roster-add-lokasi');
    if (lokasiEl) lokasiEl.value = '';
    const offEl = document.getElementById('roster-add-off-day');
    if (offEl) offEl.value = 'Senin 1';

    const modal = document.getElementById('modal-roster-add-row');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function closeAddRosterRowModal() {
    const modal = document.getElementById('modal-roster-add-row');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

function handleAddRosterRowSubmit(event) {
    event.preventDefault();
    const mpId = Number(document.getElementById('roster-add-mp')?.value);
    const unitVal = document.getElementById('roster-add-unit')?.value || '-';
    const lokasiVal = String(document.getElementById('roster-add-lokasi')?.value || '').trim() || '-';
    const offDayVal = document.getElementById('roster-add-off-day')?.value || 'Senin 1';
    const mp = manpowerState.find(m => Number(m.id) === mpId);
    if (!mp) return;
    const targetScope = activeRosterSubMenu !== 'all' ? activeRosterSubMenu : getRosterSubMenuKeyForJabatan(mp.jabatan);
    if (!hasRosterEditAccess(targetScope).allowed) {
        closeAddRosterRowModal();
        requireRosterEditAccess(targetScope);
        return;
    }

    const { monthIdx, year, ymKey } = getRosterActiveMonthYear();
    const parsedOff = parseRosterOffDay(offDayVal);
    const normalizedOff = parsedOff ? parsedOff.value : 'Senin 1';
    const monthSched = generateMonthlyRosterFromOffDay(year, monthIdx, normalizedOff);

    const existing = rosterState.find(r => String(r.nrp) === String(mp.nrp));
    const offLabel = typeof formatRosterOffDayLabel === 'function' ? formatRosterOffDayLabel(normalizedOff) : normalizedOff;
    const assignedRosterJabatan = (activeRosterSubMenu !== 'all' && ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.defaultJabatan)
        ? ROSTER_SUBMENU_CONFIG[activeRosterSubMenu].defaultJabatan
        : mp.jabatan;
    if (existing) {
        existing.unit = unitVal;
        existing.lokasi = lokasiVal !== '-' ? lokasiVal : (existing.lokasi || '-');
        // Hormati tab roster yang sedang dipilih; pada tab 'all' pertahankan roster asal baris
        if (activeRosterSubMenu !== 'all') {
            existing.jabatan = assignedRosterJabatan;
        } else if (!String(existing.jabatan || '').trim() || String(existing.jabatan || '').trim() === '-') {
            existing.jabatan = mp.jabatan;
        }
        existing.offDay = normalizedOff;
        if (!existing.scheduleByMonth) existing.scheduleByMonth = {};
        existing.scheduleByMonth[ymKey] = monthSched;
        showToast(`Jadwal ${MONTH_NAMES_ID[monthIdx]} ${year} untuk ${mp.nama} diperbarui (OFF: ${offLabel}, 6 DWS + 7 NWS).`, 'success');
    } else {
        const nextId = rosterState.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
        rosterState.push({
            id: nextId,
            nrp: mp.nrp,
            nama: typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(mp.nama) : mp.nama,
            jabatan: assignedRosterJabatan,
            unit: unitVal,
            lokasi: lokasiVal,
            offDay: normalizedOff,
            scheduleByMonth: { [ymKey]: monthSched }
        });
        showToast(`${mp.nama} (${mp.nrp}) ditambahkan ke Roster SE (OFF: ${offLabel}, otomatis 6 DWS + 7 NWS).`, 'success');
    }

    if (typeof pushRosterRowsToSupabase === 'function') {
        const savedRow = rosterState.find(r => String(r.nrp) === String(mp.nrp));
        if (savedRow) pushRosterRowsToSupabase([savedRow]);
    }

    closeAddRosterRowModal();
    renderRosterTable();
    if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
    if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
    renderManpowerTable();
}

function removePersonFromRosterById(rowId) {
    const person = rosterState.find(r => Number(r.id) === Number(rowId));
    if (!person) return;
    const { monthIdx, year, ymKey } = getRosterActiveMonthYear();
    const periodLabel = `${MONTH_NAMES_ID[monthIdx] || ''} ${year}`.trim();
    const otherMonthsCount = (typeof getRosterRowMonthKeys === 'function')
        ? getRosterRowMonthKeys(person).filter(k => k !== ymKey).length
        : 0;
    const extraNote = otherMonthsCount > 0
        ? ` Data roster bulan lainnya (${otherMonthsCount} bulan) <strong>tetap aman</strong> dan tidak ikut terhapus.`
        : ' Karena belum ada jadwal di bulan lain, nama yang bersangkutan akan ditandai <strong class="text-red-600">(out)</strong> di Data Manpower.';

    openConfirmDeleteModal({
        title: `Hapus dari Roster ${periodLabel}`,
        message: `Apakah Anda yakin ingin menghapus <strong>${escapeHtml(person.nama)}</strong> (NRP: ${escapeHtml(person.nrp)}) dari Roster bulan <strong>${escapeHtml(periodLabel)}</strong>?${extraNote}`,
        confirmText: 'Ya, Hapus Bulan Ini',
        onConfirm: () => {
            if (typeof deleteRosterRowsForMonth === 'function') {
                deleteRosterRowsForMonth([rowId], ymKey);
            } else {
                rosterState = rosterState.filter(r => Number(r.id) !== Number(rowId));
            }
            renderRosterTable();
            renderManpowerTable();
            if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
            if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
            showToast(`${person.nama} dihapus dari Roster ${periodLabel}.`, 'info');
        }
    });
}

function downloadRosterExcelTemplate() {
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }
    const { monthIdx, year, daysInMonth } = getRosterActiveMonthYear();
    const subLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'Semua';
    const row1 = ['NO', 'NRP', 'NAMA', 'JABATAN', 'UNIT', 'LOKASI', 'OFF'];
    const row2 = ['', '', '', '', '', '', ''];
    for (let d = 1; d <= daysInMonth; d++) {
        row1.push(d);
        row2.push(DAYS_SHORT_ID[new Date(year, monthIdx, d).getDay()]);
    }

    const ws = XLSX.utils.aoa_to_sheet([row1, row2]);
    ws['!cols'] = [
        { wch: 5 }, { wch: 12 }, { wch: 24 }, { wch: 20 }, { wch: 12 }, { wch: 16 }, { wch: 11 },
        ...Array.from({ length: daysInMonth }, () => ({ wch: 7 }))
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Roster');
    const safeSub = subLabel.replace(/[^a-zA-Z0-9]+/g, '_');
    XLSX.writeFile(wb, `Template_Roster_${safeSub}_${MONTH_NAMES_ID[monthIdx]}_${year}.xlsx`);
    showToast(`Template Roster (${MONTH_NAMES_ID[monthIdx]} ${year}, ${daysInMonth} hari) berhasil diunduh.`, 'success');
}

function downloadRosterAllExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }

    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    if (typeof isRosterMonthAllowedForCurrentUser === 'function' && !isRosterMonthAllowedForCurrentUser(year, monthIdx).allowed) {
        showToast(getManpowerLockedRosterMessage(year, monthIdx), 'info');
        return;
    }
    const subLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'Semua';

    if (!_rosterCustomOrderBootApplied && Array.isArray(rosterState) && rosterState.length > 1) {
        _rosterCustomOrderBootApplied = true;
        applySavedRosterCustomOrder(rosterState);
    }

    let rows = getFilteredRosterRows();
    if (rosterSortState.column && rosterSortState.direction !== 'none') {
        const col = rosterSortState.column;
        const dir = rosterSortState.direction === 'asc' ? 1 : -1;
        rows = [...rows].sort((a, b) => {
            if (col === 'off') {
                const idxA = ROSTER_OFF_DAY_OPTIONS.findIndex(o => o.value === (a.offDay || ''));
                const idxB = ROSTER_OFF_DAY_OPTIONS.findIndex(o => o.value === (b.offDay || ''));
                const vA = idxA >= 0 ? idxA : 999;
                const vB = idxB >= 0 ? idxB : 999;
                return (vA - vB) * dir;
            }
            return String(a[col] || '').toLowerCase().localeCompare(String(b[col] || ''), 'id') * dir;
        });
    }

    if (!rows.length) {
        showToast(`Belum ada data Roster ${subLabel} untuk diunduh.`, 'info');
        return;
    }

    const row1 = ['NO', 'NRP', 'NAMA', 'JABATAN', 'UNIT', 'LOKASI', 'OFF'];
    const row2 = ['', '', '', '', '', '', ''];
    for (let d = 1; d <= daysInMonth; d++) {
        row1.push(d);
        row2.push(DAYS_SHORT_ID[new Date(year, monthIdx, d).getDay()]);
    }

    const shift1Counts = new Array(daysInMonth + 1).fill(0);
    const shift2Counts = new Array(daysInMonth + 1).fill(0);

    const dataRows = rows.map((r, idx) => {
        const sched = r.scheduleByMonth?.[ymKey] || {};
        const offRaw = r.offDay || detectOffDayFromSchedule(year, monthIdx, sched, daysInMonth) || '-';
        const offDisplay = typeof formatRosterOffDayShort === 'function' ? formatRosterOffDayShort(offRaw) : offRaw;
        const cleanExportNama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(r.nama) : String(r.nama || '');
        const line = [
            idx + 1,
            String(r.nrp || ''),
            cleanExportNama.toUpperCase(),
            String(typeof normalizeMasterJabatanName === 'function' ? normalizeMasterJabatanName(r.jabatan || '-') : (r.jabatan || '-')).toUpperCase(),
            String(r.unit || '-').toUpperCase(),
            String(r.lokasi || '-'),
            String(offDisplay || '-').toUpperCase()
        ];
        for (let d = 1; d <= daysInMonth; d++) {
            const code = String(sched[d] || '').trim().toUpperCase();
            line.push(code);
            const shiftNum = getRosterCodeShiftNumber(code);
            if (shiftNum === 1) shift1Counts[d]++;
            else if (shiftNum === 2) shift2Counts[d]++;
        }
        return line;
    });

    const summaryShift1 = ['SHIFT 1', '', '', 'Siang (DWS)', '', '', ''];
    const summaryShift2 = ['SHIFT 2', '', '', 'Malam (NWS)', '', '', ''];
    for (let d = 1; d <= daysInMonth; d++) {
        summaryShift1.push(shift1Counts[d]);
        summaryShift2.push(shift2Counts[d]);
    }

    const aoa = [row1, row2, ...dataRows, summaryShift1, summaryShift2];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const totalCols = 7 + daysInMonth;
    const totalRows = aoa.length;
    const s1RowIdx = 2 + dataRows.length;
    const s2RowIdx = s1RowIdx + 1;

    const thinBorder = {
        top: { style: 'thin', color: { rgb: '000000' } },
        bottom: { style: 'thin', color: { rgb: '000000' } },
        left: { style: 'thin', color: { rgb: '000000' } },
        right: { style: 'thin', color: { rgb: '000000' } }
    };
    const footerTopBorder = {
        top: { style: 'medium', color: { rgb: '000000' } },
        bottom: { style: 'thin', color: { rgb: '000000' } },
        left: { style: 'thin', color: { rgb: '000000' } },
        right: { style: 'thin', color: { rgb: '000000' } }
    };

    const ensureCellStyle = (rIdx, cIdx, styleObj) => {
        const ref = XLSX.utils.encode_cell({ r: rIdx, c: cIdx });
        if (!ws[ref]) ws[ref] = { t: 's', v: '' };
        ws[ref].s = styleObj;
    };

    // 1. Styling Header (Baris 0 & 1)
    for (let c = 0; c < totalCols; c++) {
        const isDayCol = c >= 7;
        const dNum = c - 6;
        const dow = isDayCol ? new Date(year, monthIdx, dNum).getDay() : -1;
        const isWeekend = dow === 0 || dow === 6;
        const hdrFill = isWeekend ? 'FEE2E2' : 'E5E7EB';
        const hdrFont = isWeekend ? 'B91C1C' : '111827';
        const hdrStyle = {
            font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: hdrFont } },
            fill: { patternType: 'solid', fgColor: { rgb: hdrFill } },
            alignment: { horizontal: 'center', vertical: 'center', wrapText: false },
            border: thinBorder
        };
        ensureCellStyle(0, c, hdrStyle);
        ensureCellStyle(1, c, hdrStyle);
    }

    // 2. Styling Baris Data Personil (pekat & border tipis hitam seperti referensi Excel)
    for (let i = 0; i < dataRows.length; i++) {
        const rIdx = 2 + i;
        for (let c = 0; c < totalCols; c++) {
            if (c < 7) {
                const isLeft = (c === 2 || c === 3 || c === 5);
                ensureCellStyle(rIdx, c, {
                    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '000000' } },
                    fill: { patternType: 'solid', fgColor: { rgb: 'FFFFFF' } },
                    alignment: { horizontal: isLeft ? 'left' : 'center', vertical: 'center' },
                    border: thinBorder
                });
            } else {
                const code = String(dataRows[i][c] || '').trim().toUpperCase();
                const pal = getRosterCodePalette(code, { jabatan: dataRows[i][3], unit: dataRows[i][4] });
                ensureCellStyle(rIdx, c, {
                    font: { name: 'Calibri', sz: 10, bold: pal.bold, color: { rgb: pal.fontHex } },
                    fill: { patternType: 'solid', fgColor: { rgb: pal.fillHex } },
                    alignment: { horizontal: 'center', vertical: 'center' },
                    border: thinBorder
                });
            }
        }
    }

    // 3. Styling Footer Ringkasan SHIFT 1 (Putih) & SHIFT 2 (Hijau Foto 1 #006740)
    for (let c = 0; c < totalCols; c++) {
        ensureCellStyle(s1RowIdx, c, {
            font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '000000' } },
            fill: { patternType: 'solid', fgColor: { rgb: 'FFFFFF' } },
            alignment: { horizontal: c === 0 ? 'left' : 'center', vertical: 'center' },
            border: footerTopBorder
        });
        ensureCellStyle(s2RowIdx, c, {
            font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { patternType: 'solid', fgColor: { rgb: ROSTER_SHIFT2_HEX } },
            alignment: { horizontal: c === 0 ? 'left' : 'center', vertical: 'center' },
            border: thinBorder
        });
    }

    // Merge vertikal kolom A-G di header & merge label SHIFT 1 / SHIFT 2 di footer
    ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
        { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
        { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },
        { s: { r: 0, c: 3 }, e: { r: 1, c: 3 } },
        { s: { r: 0, c: 4 }, e: { r: 1, c: 4 } },
        { s: { r: 0, c: 5 }, e: { r: 1, c: 5 } },
        { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } },
        { s: { r: s1RowIdx, c: 0 }, e: { r: s1RowIdx, c: 2 } },
        { s: { r: s1RowIdx, c: 3 }, e: { r: s1RowIdx, c: 6 } },
        { s: { r: s2RowIdx, c: 0 }, e: { r: s2RowIdx, c: 2 } },
        { s: { r: s2RowIdx, c: 3 }, e: { r: s2RowIdx, c: 6 } }
    ];

    ws['!cols'] = [
        { wch: 5 }, { wch: 12 }, { wch: 24 }, { wch: 20 }, { wch: 11 }, { wch: 16 }, { wch: 10 },
        ...Array.from({ length: daysInMonth }, () => ({ wch: 6.5 }))
    ];
    ws['!rows'] = Array.from({ length: totalRows }, (_, idx) => ({ hpt: idx < 2 ? 20 : 19 }));

    const wb = XLSX.utils.book_new();
    const safeSheetName = `Roster ${MONTH_NAMES_ID[monthIdx]} ${year}`.slice(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
    const safeSub = subLabel.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    XLSX.writeFile(wb, `Roster_Kerja_${safeSub}_${MONTH_NAMES_ID[monthIdx]}_${year}.xlsx`);
    showToast(`Berhasil mengunduh Roster Kerja ${subLabel} (${rows.length} personil · ${MONTH_NAMES_ID[monthIdx]} ${year}).`, 'success');
}

let pendingRosterExcelUpload = null;

function resetRosterUploadModalState() {
    pendingRosterExcelUpload = null;
    const fileInput = document.getElementById('roster-excel-file');
    const nameEl = document.getElementById('roster-excel-filename');
    const summaryEl = document.getElementById('roster-excel-summary');
    const wrapEl = document.getElementById('roster-upload-review-wrap');
    const statsEl = document.getElementById('roster-upload-stats');
    const warnEl = document.getElementById('roster-upload-warnings');
    const prevEl = document.getElementById('roster-upload-preview');
    const metaEl = document.getElementById('roster-upload-preview-meta');
    const hintEl = document.getElementById('roster-upload-footer-hint');
    const btn = document.getElementById('btn-apply-roster-upload');
    const modeSel = document.getElementById('roster-upload-save-mode');
    if (fileInput) fileInput.value = '';
    if (nameEl) nameEl.textContent = 'Pilih file Excel (.xlsx, .xls, .csv)';
    if (summaryEl) { summaryEl.classList.add('hidden'); summaryEl.textContent = ''; }
    if (wrapEl) wrapEl.classList.add('hidden');
    if (statsEl) statsEl.innerHTML = '';
    if (warnEl) { warnEl.classList.add('hidden'); warnEl.innerHTML = ''; }
    if (prevEl) prevEl.innerHTML = '';
    if (metaEl) metaEl.textContent = '';
    if (hintEl) hintEl.textContent = 'Belum ada file dipilih.';
    if (btn) btn.disabled = true;
    if (modeSel) modeSel.value = 'overwrite';
}

function renderRosterUploadPreview() {
    const staged = pendingRosterExcelUpload;
    const wrapEl = document.getElementById('roster-upload-review-wrap');
    const statsEl = document.getElementById('roster-upload-stats');
    const warnEl = document.getElementById('roster-upload-warnings');
    const prevEl = document.getElementById('roster-upload-preview');
    const metaEl = document.getElementById('roster-upload-preview-meta');
    const hintEl = document.getElementById('roster-upload-footer-hint');
    const btn = document.getElementById('btn-apply-roster-upload');
    if (!staged || !Array.isArray(staged.parsedRows) || !staged.parsedRows.length) {
        if (wrapEl) wrapEl.classList.add('hidden');
        if (btn) btn.disabled = true;
        return;
    }

    const saveMode = document.getElementById('roster-upload-save-mode')?.value || 'overwrite';
    const rows = staged.parsedRows;
    const activeYmKey = staged.ymKey;
    const inActiveMonthRows = rosterState.filter(r =>
        typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, activeYmKey) : true
    );
    let estNew = 0;
    let estUpdate = 0;
    let estSkip = 0;
    let estRemove = 0;

    if (saveMode === 'replace_all') {
        estNew = rows.length;
        estRemove = inActiveMonthRows.length;
    } else {
        rows.forEach(item => {
            const existing = rosterState.find(r =>
                (item.nrp !== '-' && String(r.nrp).trim().toLowerCase() === item.nrp.toLowerCase()) ||
                (item.nama !== '-' && String(r.nama).trim().toLowerCase() === item.nama.toLowerCase())
            );
            const existsInThisMonth = existing
                ? (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(existing, activeYmKey) : true)
                : false;
            if (existsInThisMonth) {
                if (saveMode === 'append') estSkip++;
                else estUpdate++;
            } else {
                estNew++;
            }
        });
    }

    // Deteksi kode roster di Excel yang belum terdaftar atau tidak sesuai kategori roster
    const unknownCodes = new Set();
    const wrongRosterCodes = new Set();
    rows.forEach(item => {
        Object.values(item.monthSched || {}).forEach(code => {
            const c = String(code || '').trim().toUpperCase();
            if (!c || c === '-') return;
            if (typeof validateMasterRosterCode === 'function') {
                const chk = validateMasterRosterCode(c, item);
                if (!chk.valid) {
                    if (chk.reason === 'wrong_roster') wrongRosterCodes.add(c);
                    else unknownCodes.add(c);
                }
            }
        });
    });

    if (wrapEl) wrapEl.classList.remove('hidden');
    const summaryEl = document.getElementById('roster-excel-summary');
    if (summaryEl) {
        const periodTxt = `${MONTH_NAMES_ID[staged.monthIdx] || ''} ${staged.year}`.trim();
        summaryEl.textContent = `${rows.length} personil terbaca • ${periodTxt} (${staged.dayColCount} kolom tgl)`;
        summaryEl.classList.remove('hidden');
    }
    if (statsEl) {
        const periodTxt = `${MONTH_NAMES_ID[staged.monthIdx] || ''} ${staged.year}`;
        const fourthCard = saveMode === 'replace_all'
            ? `<div class="p-2.5 rounded-xl bg-red-50 border border-red-200 text-center"><p class="text-xs font-extrabold font-mono text-red-700">${estRemove}</p><p class="text-[9px] font-semibold text-red-600 mt-0.5">Data Bulan Ini Diganti</p></div>`
            : (saveMode === 'append'
                ? `<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center"><p class="text-xs font-extrabold font-mono text-amber-700">${estSkip}</p><p class="text-[9px] font-semibold text-amber-700 mt-0.5">Dilewati (Sudah Ada)</p></div>`
                : `<div class="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-center"><p class="text-xs font-extrabold font-mono text-sky-700">${estUpdate}</p><p class="text-[9px] font-semibold text-sky-700 mt-0.5">Diperbarui</p></div>`);
        statsEl.innerHTML = `
            <div class="p-2.5 rounded-xl bg-teal-50 border border-teal-200 text-center">
                <p class="text-xs font-extrabold font-mono text-teal-700">${rows.length}</p>
                <p class="text-[9px] font-semibold text-teal-700 mt-0.5">Total Personil</p>
            </div>
            <div class="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                <p class="text-[11px] font-extrabold text-gray-800 truncate">${escapeHtml(periodTxt)}</p>
                <p class="text-[9px] font-semibold text-gray-500 mt-0.5">${staged.dayColCount} Kolom Tgl</p>
            </div>
            <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <p class="text-xs font-extrabold font-mono text-emerald-700">${estNew}</p>
                <p class="text-[9px] font-semibold text-emerald-700 mt-0.5">${saveMode === 'replace_all' ? 'Masuk Bulan Ini' : 'Personil Baru'}</p>
            </div>
            ${fourthCard}
        `;
    }

    if (warnEl) {
        const warnParts = [];
        if (unknownCodes.size > 0) {
            const listTxt = Array.from(unknownCodes).slice(0, 10).join(', ');
            warnParts.push(`<strong>${unknownCodes.size} kode belum terdaftar</strong> di Master Data Kode Roster (<strong>${escapeHtml(listTxt)}${unknownCodes.size > 10 ? ', ...' : ''}</strong>)`);
        }
        if (wrongRosterCodes.size > 0) {
            const wrongTxt = Array.from(wrongRosterCodes).slice(0, 10).join(', ');
            warnParts.push(`<strong>${wrongRosterCodes.size} kode beda roster</strong> (<strong>${escapeHtml(wrongTxt)}${wrongRosterCodes.size > 10 ? ', ...' : ''}</strong>)`);
        }
        if (warnParts.length > 0) {
            warnEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation mr-1 text-red-600"></i><strong>Info Kode Khusus:</strong> Ditemukan ${warnParts.join(' dan ')}. Data Excel <strong>tetap bisa diimport</strong> dan sel tersebut akan <strong>ditandai merah</strong> sampai diperbaiki atau didaftarkan di <em>Master Data &rarr; Kode Roster</em>.`;
            warnEl.classList.remove('hidden');
        } else {
            warnEl.classList.add('hidden');
            warnEl.innerHTML = '';
        }
    }

    if (metaEl) {
        metaEl.textContent = `Menampilkan ${Math.min(rows.length, 15)} dari ${rows.length} personil`;
    }

    if (prevEl) {
        const sample = rows.slice(0, 15);
        prevEl.innerHTML = `
            <table class="w-full text-left border-collapse text-[10px] min-w-[560px]">
                <thead class="bg-gray-50 border-b border-gray-200 text-[9px] font-bold uppercase text-gray-600 sticky top-0">
                    <tr>
                        <th class="py-1.5 px-2 text-center w-8">No</th>
                        <th class="py-1.5 px-2">NRP</th>
                        <th class="py-1.5 px-2">Nama</th>
                        <th class="py-1.5 px-2">Jabatan</th>
                        <th class="py-1.5 px-2">Unit</th>
                        <th class="py-1.5 px-2">Lokasi</th>
                        <th class="py-1.5 px-2 text-center">OFF</th>
                        <th class="py-1.5 px-2 text-center">Jadwal</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                    ${sample.map((item, idx) => {
            const filledDays = Object.keys(item.monthSched || {}).length;
            const offDisp = typeof formatRosterOffDayShort === 'function' ? formatRosterOffDayShort(item.offDay || '-') : (item.offDay || '-');
            return `
                            <tr class="hover:bg-teal-50/30">
                                <td class="py-1.5 px-2 text-center font-mono text-gray-400">${idx + 1}</td>
                                <td class="py-1.5 px-2 font-mono text-teal-700 whitespace-nowrap">${escapeHtml(item.nrp)}</td>
                                <td class="py-1.5 px-2 font-semibold text-gray-800 whitespace-nowrap">${escapeHtml(item.nama)}</td>
                                <td class="py-1.5 px-2 text-gray-600 whitespace-nowrap">${escapeHtml(item.jabatan || '-')}</td>
                                <td class="py-1.5 px-2 font-mono text-gray-700 whitespace-nowrap">${escapeHtml(item.unit || '-')}</td>
                                <td class="py-1.5 px-2 text-gray-600 whitespace-nowrap">${escapeHtml(item.lokasi || '-')}</td>
                                <td class="py-1.5 px-2 text-center font-semibold text-red-600 whitespace-nowrap">${escapeHtml(offDisp)}</td>
                                <td class="py-1.5 px-2 text-center font-mono text-gray-600 whitespace-nowrap">${filledDays}/${staged.daysInMonth} hr</td>
                            </tr>
                        `;
        }).join('')}
                </tbody>
            </table>
            ${rows.length > 15 ? `<p class="px-3 py-1.5 bg-gray-50 border-t border-gray-100 text-[9.5px] text-gray-500 text-center">+ ${rows.length - 15} personil lainnya siap diimport...</p>` : ''}
        `;
    }

    if (hintEl) {
        const periodTxt = `${MONTH_NAMES_ID[staged.monthIdx] || ''} ${staged.year}`.trim();
        hintEl.textContent = saveMode === 'replace_all'
            ? `Mengganti data bulan ${periodTxt} dengan ${rows.length} personil (data bulan lain tetap aman).`
            : `Siap mengimport ${rows.length} personil ke bulan ${periodTxt} (bulan lain tetap aman).`;
    }
    if (btn) btn.disabled = false;
}

function handleRosterExcelUpload(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    if (!hasRosterEditAccess(activeRosterSubMenu).allowed) {
        event.target.value = '';
        closeRosterUploadModal();
        requireRosterEditAccess(activeRosterSubMenu);
        return;
    }
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }

    const nameEl = document.getElementById('roster-excel-filename');
    if (nameEl) nameEl.textContent = file.name;

    const { monthIdx, year, ymKey, daysInMonth } = getRosterActiveMonthYear();
    const defaultJabatan = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.defaultJabatan || 'Operator Crane';

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = new Uint8Array(e.target.result);
            const wb = XLSX.read(data, { type: 'array' });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

            let headerRowIdx = aoa.findIndex(r =>
                Array.isArray(r) && r.some(c => /^(nrp|nik|nama|name)$/i.test(String(c || '').trim()))
            );
            if (headerRowIdx === -1) headerRowIdx = 0;

            const headerRow = (aoa[headerRowIdx] || []).map(c => String(c || '').trim());
            const findCol = (aliases) => headerRow.findIndex(h =>
                aliases.some(a => h.toLowerCase() === a.toLowerCase())
            );

            const nrpCol = findCol(['NRP', 'NIK']);
            const namaCol = findCol(['NAMA', 'NAMA MANPOWER', 'NAME']);
            const jabatanCol = findCol(['JABATAN', 'ROLE', 'POSITION', 'POSISI']);
            const unitCol = findCol(['UNIT', 'NO UNIT']);
            const lokasiCol = findCol(['LOKASI', 'LOCATION', 'AREA', 'CLUSTER', 'PIT', 'SITE', 'PENEMPATAN']);
            const offCol = findCol(['OFF', 'HARI OFF', 'OFF DAY']);

            const dayCols = {};
            headerRow.forEach((h, idx) => {
                const m = h.match(/^(\d{1,2})$/);
                if (m) {
                    const dNum = parseInt(m[1], 10);
                    if (dNum >= 1 && dNum <= 31) dayCols[dNum] = idx;
                }
            });

            const parsedRows = [];
            for (let rIdx = headerRowIdx + 1; rIdx < aoa.length; rIdx++) {
                const row = aoa[rIdx];
                if (!Array.isArray(row)) continue;
                const nrp = nrpCol >= 0 ? String(row[nrpCol] || '').trim() : '';
                const rawNama = namaCol >= 0 ? String(row[namaCol] || '').trim() : '';
                const nama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(rawNama) : rawNama;

                if (!nrp && !nama) continue;
                if (/^shift\s*[12]$/i.test(nama) || /^shift\s*[12]$/i.test(nrp)) continue;

                const matchedMp = manpowerState.find(m =>
                    (nrp && String(m.nrp).trim().toLowerCase() === nrp.toLowerCase()) ||
                    (nama && (typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(m.nama) : String(m.nama).trim()).toLowerCase() === nama.toLowerCase())
                );

                let monthSched = {};
                Object.entries(dayCols).forEach(([dKey, cIdx]) => {
                    const val = String(row[cIdx] || '').trim().toUpperCase();
                    if (val && val !== '-') monthSched[Number(dKey)] = val;
                });

                const rawOff = offCol >= 0 ? String(row[offCol] || '').trim() : '';
                const parsedOff = parseRosterOffDay(rawOff);
                let offDay = parsedOff ? parsedOff.value : '';

                // Bila kolom tanggal di Excel kosong namun kolom OFF (mis. Senin 1 / Senin 2) diisi,
                // otomatis buatkan jadwal 6 DWS + 7 NWS + OFF untuk bulan aktif.
                if (Object.keys(monthSched).length === 0 && offDay) {
                    monthSched = generateMonthlyRosterFromOffDay(year, monthIdx, offDay);
                } else if (!offDay) {
                    offDay = detectOffDayFromSchedule(year, monthIdx, monthSched, daysInMonth);
                }

                const excelJabatan = jabatanCol >= 0 ? String(row[jabatanCol] || '').trim() : '';
                const excelLokasi = lokasiCol >= 0 ? String(row[lokasiCol] || '').trim() : '';

                const cleanExcelNama = typeof stripLegacyTiaSuffix === 'function'
                    ? stripLegacyTiaSuffix(nama || matchedMp?.nama || '-') || '-'
                    : (nama || matchedMp?.nama || '-');
                parsedRows.push({
                    nrp: nrp || matchedMp?.nrp || '-',
                    nama: cleanExcelNama,
                    jabatan: (excelJabatan && excelJabatan !== '-' ? excelJabatan : '') || matchedMp?.jabatan || defaultJabatan,
                    unit: unitCol >= 0 ? (String(row[unitCol] || '').trim().toUpperCase() || '-') : '-',
                    lokasi: (excelLokasi && excelLokasi !== '-') ? excelLokasi : '-',
                    offDay: offDay || '-',
                    monthSched
                });
            }

            if (!parsedRows.length) {
                resetRosterUploadModalState();
                const hintEl = document.getElementById('roster-upload-footer-hint');
                if (hintEl) hintEl.textContent = 'File kosong atau header NRP / NAMA tidak ditemukan.';
                showToast('File Roster kosong atau header NRP/NAMA tidak ditemukan.', 'error');
                return;
            }

            pendingRosterExcelUpload = {
                fileName: file.name,
                monthIdx,
                year,
                ymKey,
                daysInMonth,
                dayColCount: Object.keys(dayCols).length,
                parsedRows
            };
            renderRosterUploadPreview();
        } catch (err) {
            console.error('Gagal membaca Excel Roster:', err);
            resetRosterUploadModalState();
            showToast('File Excel Roster tidak dapat dibaca.', 'error');
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsArrayBuffer(file);
}

async function applyPendingRosterExcelUpload() {
    const staged = pendingRosterExcelUpload;
    if (!staged || !Array.isArray(staged.parsedRows) || !staged.parsedRows.length) return;
    if (!hasRosterEditAccess(activeRosterSubMenu).allowed) {
        closeRosterUploadModal();
        requireRosterEditAccess(activeRosterSubMenu);
        return;
    }

    const saveMode = document.getElementById('roster-upload-save-mode')?.value || 'overwrite';
    const { ymKey, daysInMonth, parsedRows } = staged;

    const task = async () => {
        let added = 0;
        let updated = 0;
        let skipped = 0;
        let nextId = rosterState.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
        const touchedSet = new Set();
        let removedNrps = [];

        const isSameRosterUploadPerson = (r, item) => {
            const rNrp = String(r.nrp || '').trim().toLowerCase();
            const iNrp = String(item.nrp || '').trim().toLowerCase();
            const rHasNrp = Boolean(rNrp && rNrp !== '-');
            const iHasNrp = Boolean(iNrp && iNrp !== '-');
            if (rHasNrp && iHasNrp) return rNrp === iNrp;
            const rNama = (typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(r.nama) : String(r.nama || '')).trim().toLowerCase();
            const iNama = String(item.nama || '').trim().toLowerCase();
            return Boolean(iNama && iNama !== '-' && rNama && rNama === iNama);
        };

        if (saveMode === 'replace_all') {
            const replacedRemovedSnapshots = [];
            // Hapus hanya jadwal pada bulan aktif (ymKey) & hanya untuk baris di sub-menu aktif yang dapat diedit
            rosterState.forEach(r => {
                if (!matchesRosterSubMenu(r.jabatan, activeRosterSubMenu)) return;
                if (typeof hasRosterRowEditAccess === 'function' && !hasRosterRowEditAccess(r).allowed) return;
                const wasInMonth = typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(r, ymKey) : true;
                if (wasInMonth) {
                    if (!parsedRows.some(item => isSameRosterUploadPerson(r, item))) {
                        replacedRemovedSnapshots.push({
                            ...r,
                            scheduleByMonth: r.scheduleByMonth?.[ymKey] ? { [ymKey]: { ...r.scheduleByMonth[ymKey] } } : {},
                            unitByMonth: r.unitByMonth?.[ymKey] ? { [ymKey]: { ...r.unitByMonth[ymKey] } } : {}
                        });
                    }
                    updated++;
                    touchedSet.add(r);
                }
                if (r.scheduleByMonth && Object.prototype.hasOwnProperty.call(r.scheduleByMonth, ymKey)) {
                    delete r.scheduleByMonth[ymKey];
                }
                if (r.unitByMonth && Object.prototype.hasOwnProperty.call(r.unitByMonth, ymKey)) {
                    delete r.unitByMonth[ymKey];
                }
            });
            if (replacedRemovedSnapshots.length > 0 && typeof pushItemsToRecycleBin === 'function') {
                pushItemsToRecycleBin('roster', replacedRemovedSnapshots, { ymKey });
            }

            parsedRows.forEach(item => {
                const existing = rosterState.find(r => isSameRosterUploadPerson(r, item));
                if (existing) {
                    existing.nama = item.nama;
                    existing.jabatan = item.jabatan;
                    if (item.unit && item.unit !== '-') existing.unit = item.unit;
                    if (item.lokasi && item.lokasi !== '-') existing.lokasi = item.lokasi;
                    if (item.offDay && item.offDay !== '-') existing.offDay = item.offDay;
                    if (!existing.scheduleByMonth) existing.scheduleByMonth = {};
                    existing.scheduleByMonth[ymKey] = item.monthSched;
                    touchedSet.add(existing);
                } else {
                    const newRow = {
                        id: nextId++,
                        nrp: item.nrp,
                        nama: item.nama,
                        jabatan: item.jabatan,
                        unit: item.unit,
                        lokasi: item.lokasi || '-',
                        offDay: item.offDay,
                        scheduleByMonth: { [ymKey]: item.monthSched }
                    };
                    rosterState.push(newRow);
                    touchedSet.add(newRow);
                }
                added++;
            });

            // Pangkas baris yang sudah tidak memiliki jadwal di bulan mana pun
            const keptRoster = [];
            const orphanNrps = [];
            rosterState.forEach(r => {
                const remKeys = typeof getRosterRowMonthKeys === 'function'
                    ? getRosterRowMonthKeys(r)
                    : Object.keys(r.scheduleByMonth || {});
                if (remKeys.length > 0) {
                    keptRoster.push(r);
                } else {
                    touchedSet.delete(r);
                    const cleanNrp = String(r.nrp || '').trim();
                    if (cleanNrp && cleanNrp !== '-') orphanNrps.push(cleanNrp);
                }
            });
            rosterState = keptRoster;
            const survivingNrpSet = new Set(rosterState.map(r => String(r.nrp || '').trim().toLowerCase()));
            removedNrps = orphanNrps.filter(n => !survivingNrpSet.has(n.toLowerCase()));
        } else {
            parsedRows.forEach(item => {
                const existing = rosterState.find(r => isSameRosterUploadPerson(r, item));
                const existsInThisMonth = existing
                    ? (typeof isRosterRowInMonth === 'function' ? isRosterRowInMonth(existing, ymKey) : true)
                    : false;
                if (existing) {
                    if (existsInThisMonth && saveMode === 'append') {
                        skipped++;
                    } else {
                        existing.nama = item.nama;
                        existing.jabatan = item.jabatan;
                        if (item.unit && item.unit !== '-') existing.unit = item.unit;
                        if (item.lokasi && item.lokasi !== '-') existing.lokasi = item.lokasi;
                        if (item.offDay && item.offDay !== '-') existing.offDay = item.offDay;
                        if (!existing.scheduleByMonth) existing.scheduleByMonth = {};
                        existing.scheduleByMonth[ymKey] = item.monthSched;
                        touchedSet.add(existing);
                        if (existsInThisMonth) updated++;
                        else added++;
                    }
                } else {
                    const newRow = {
                        id: nextId++,
                        nrp: item.nrp,
                        nama: item.nama,
                        jabatan: item.jabatan,
                        unit: item.unit,
                        lokasi: item.lokasi || '-',
                        offDay: item.offDay,
                        scheduleByMonth: { [ymKey]: item.monthSched }
                    };
                    rosterState.push(newRow);
                    touchedSet.add(newRow);
                    added++;
                }
            });
        }

        if (removedNrps.length > 0 && typeof deleteRosterRowsFromSupabase === 'function') {
            await deleteRosterRowsFromSupabase(removedNrps).catch(() => { });
        }
        const rowsToPush = Array.from(touchedSet);
        if (rowsToPush.length > 0 && typeof pushRosterRowsToSupabase === 'function') {
            const ok = await pushRosterRowsToSupabase(rowsToPush);
            if (ok === null && typeof isSupabaseConfigured === 'function' && isSupabaseConfigured()) {
                alert('Peringatan: Data Roster SE gagal tersimpan ke Supabase. Periksa koneksi internet Anda lalu coba upload ulang.');
            }
        }
        if (typeof schedulePersistLocalCache === 'function') schedulePersistLocalCache();
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        renderManpowerTable();
        if (typeof finishUploadProgressVisual === 'function') {
            await finishUploadProgressVisual('Roster berhasil tersimpan!');
        }
        closeRosterUploadModal();
        showToast(formatUploadResultToast(`Roster SE (${daysInMonth} hari)`, { added, updated, skipped }, saveMode), 'success');
    };

    const runUpload = async () => {
        if (typeof runWithUploadButtonLoading === 'function') {
            await runWithUploadButtonLoading('btn-apply-roster-upload', task, 'Menyimpan ke Supabase...');
        } else {
            await task();
        }
    };

    if (saveMode === 'replace_all' && typeof openConfirmDeleteModal === 'function') {
        const scopeLabel = ROSTER_SUBMENU_CONFIG[activeRosterSubMenu]?.label || 'Semua';
        openConfirmDeleteModal({
            title: 'Ganti Semua Jadwal Bulan Ini?',
            message: `Mode <strong>Ganti Semua</strong> akan menghapus seluruh jadwal bulan <strong>${escapeHtml(ymKey)}</strong> untuk kategori <strong>${escapeHtml(scopeLabel)}</strong> yang dapat Anda edit, lalu menggantinya dengan file Excel ini.`,
            confirmText: 'Ya, Ganti Semua',
            confirmIcon: 'fa-triangle-exclamation',
            onConfirm: () => { runUpload(); }
        });
        return;
    }

    await runUpload();
}

function openRosterUploadModal() {
    if (!requireRosterEditAccess(activeRosterSubMenu, null, () => openRosterUploadModal())) return;
    resetRosterUploadModalState();
    const modal = document.getElementById('modal-roster-upload');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeRosterUploadModal() {
    resetRosterUploadModalState();
    const modal = document.getElementById('modal-roster-upload');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function toggleGenericTableSort(tableId, colIndex, type = 'text') {
    const table = document.getElementById(tableId);
    const tbody = table?.querySelector('tbody');
    if (!tbody) return;

    const rows = Array.from(tbody.querySelectorAll('tr'));
    if (rows.length <= 1) return;

    if (!genericTableSortState[tableId]) {
        rows.forEach((tr, idx) => tr.dataset.origOrder = String(idx));
        genericTableSortState[tableId] = { colIndex: null, direction: 'none' };
    }

    const st = genericTableSortState[tableId];
    if (st.colIndex !== colIndex) {
        st.colIndex = colIndex;
        st.direction = 'desc';
    } else if (st.direction === 'desc') {
        st.direction = 'asc';
    } else {
        st.colIndex = null;
        st.direction = 'none';
    }

    table.querySelectorAll('[data-gen-sort-icon]').forEach(icon => {
        const key = icon.getAttribute('data-gen-sort-icon');
        icon.className = 'fa-solid text-[9px] transition-colors';
        if (st.colIndex !== null && key === `${tableId}:${st.colIndex}`) {
            icon.classList.add(st.direction === 'desc' ? 'fa-sort-down' : 'fa-sort-up', 'text-teal-600');
        } else {
            icon.classList.add('fa-sort', 'text-gray-300');
        }
    });

    if (st.direction === 'none' || st.colIndex === null) {
        rows.sort((a, b) => Number(a.dataset.origOrder || 0) - Number(b.dataset.origOrder || 0));
    } else {
        const dir = st.direction === 'asc' ? 1 : -1;
        rows.sort((a, b) => {
            const txtA = (a.children[colIndex]?.textContent || '').trim();
            const txtB = (b.children[colIndex]?.textContent || '').trim();
            if (type === 'number') {
                const nA = parseFloat(txtA.replace(/[^0-9.\-]/g, '')) || 0;
                const nB = parseFloat(txtB.replace(/[^0-9.\-]/g, '')) || 0;
                return (nA - nB) * dir;
            }
            return txtA.toLowerCase().localeCompare(txtB.toLowerCase(), 'id') * dir;
        });
    }

    rows.forEach(tr => tbody.appendChild(tr));
}

