/* =====================================================================
 * 8. MODAL KONFIRMASI HAPUS DATA (REUSABLE)
 * ===================================================================== */
let pendingConfirmCancelAction = null;

function openConfirmDeleteModal({ title, message, confirmText, confirmIcon, danger = true, onConfirm, onCancel }) {
    pendingConfirmDeleteAction = typeof onConfirm === 'function' ? onConfirm : null;
    pendingConfirmCancelAction = typeof onCancel === 'function' ? onCancel : null;
    const isDanger = danger !== false;
    const rowEl = document.getElementById('confirm-delete-row');
    const iconWrapEl = document.getElementById('confirm-delete-icon-wrap');
    const leadIconEl = document.getElementById('confirm-delete-lead-icon');
    const titleEl = document.getElementById('confirm-delete-title');
    const msgEl = document.getElementById('confirm-delete-message');
    const btnOkEl = document.getElementById('btn-confirm-delete-ok');
    const btnIconEl = document.getElementById('btn-confirm-delete-icon');
    const btnTextEl = document.getElementById('btn-confirm-delete-text');

    if (titleEl) titleEl.textContent = title || 'Konfirmasi Hapus Data';
    const hasMessage = message === undefined ? true : Boolean(String(message || '').trim());
    if (msgEl) {
        if (hasMessage) {
            msgEl.innerHTML = message === undefined ? 'Apakah Anda yakin ingin menghapus data ini?' : message;
            msgEl.classList.remove('hidden');
        } else {
            msgEl.innerHTML = '';
            msgEl.classList.add('hidden');
        }
    }
    if (rowEl) {
        rowEl.classList.toggle('items-center', !hasMessage);
        rowEl.classList.toggle('items-start', hasMessage);
    }
    if (iconWrapEl) {
        iconWrapEl.className = isDanger
            ? 'w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0'
            : 'w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0';
    }
    if (leadIconEl) {
        leadIconEl.className = isDanger
            ? 'fa-solid fa-triangle-exclamation text-base'
            : 'fa-solid fa-circle-question text-base';
    }
    if (btnOkEl) {
        btnOkEl.className = isDanger
            ? 'px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm shadow-red-600/25 transition-colors inline-flex items-center gap-1.5'
            : 'px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm shadow-teal-600/25 transition-colors inline-flex items-center gap-1.5';
    }
    if (btnIconEl) {
        btnIconEl.className = `fa-solid ${confirmIcon || 'fa-trash-can'}`;
    }
    if (btnTextEl) btnTextEl.textContent = confirmText || 'Ya, Hapus';

    const modal = document.getElementById('modal-confirm-delete');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function closeConfirmDeleteModal() {
    const cancelAction = pendingConfirmCancelAction;
    pendingConfirmDeleteAction = null;
    pendingConfirmCancelAction = null;
    const modal = document.getElementById('modal-confirm-delete');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    if (cancelAction) cancelAction();
}

function executeConfirmDelete() {
    const action = pendingConfirmDeleteAction;
    pendingConfirmCancelAction = null;
    closeConfirmDeleteModal();
    if (action) action();
}

/* =====================================================================
 * 9. UTILITAS UMUM & TOAST NOTIFICATION
 * ===================================================================== */
function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatDateID(dateStr) {
    if (!dateStr) return '-';
    const clean = String(dateStr).trim().slice(0, 10);
    const parts = clean.split('-');
    if (parts.length !== 3) return clean;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d) || m < 0 || m > 11) return clean;
    return `${String(d).padStart(2, '0')} ${MONTH_SHORT_ID[m]} ${y}`;
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeJsString(str) {
    return String(str ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/&/g, '\\x26')
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\x22')
        .replace(/\r/g, '\\r')
        .replace(/\n/g, '\\n')
        .replace(/</g, '\\x3C')
        .replace(/>/g, '\\x3E');
}

function findRowValueByAliases(row, aliases) {
    if (!row || typeof row !== 'object') return '';
    const keys = Object.keys(row);
    for (const alias of aliases) {
        const target = alias.trim().toLowerCase();
        const foundKey = keys.find(k => k.trim().toLowerCase() === target);
        if (foundKey !== undefined && row[foundKey] !== undefined && row[foundKey] !== '') {
            return row[foundKey];
        }
    }
    return '';
}

function normalizeExcelDate(val) {
    if (val === null || val === undefined || val === '') return '';
    if (typeof val === 'number') {
        const utcDays = Math.floor(val - 25569);
        const d = new Date(utcDays * 86400 * 1000);
        if (!isNaN(d.getTime())) {
            return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
        }
    }
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
        return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
        return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    }
    return '';
}

function showToast(message, type = 'info') {
    // Notifikasi toast melayang dinonaktifkan sepenuhnya sesuai preferensi UI bersih
    return;
}

/* =====================================================================
 * 9C. PUSAT INFORMASI (CHANNEL TELEGRAM: AUDIENS, LINK, EDIT & SLOW MODE)
 * ===================================================================== */
const INFO_CATEGORY_BADGE = {
    'SAFETY ALERT': 'bg-red-100 text-red-700',
    'OPERASIONAL': 'bg-teal-100 text-teal-700',
    'ADMINISTRASI': 'bg-indigo-100 text-indigo-700',
    'URGENT': 'bg-amber-100 text-amber-800',
    'UMUM': 'bg-gray-100 text-gray-700'
};

function getActiveUserProfile() {
    if (typeof getPantauAuthSession === 'function' && !getPantauAuthSession()) {
        return {
            type: 'karyawan',
            nrp: '',
            nama: 'Guest',
            jabatan: '',
            avatar: 'SE',
            roleLabel: 'Belum Login'
        };
    }
    return USER_ACCESS_PROFILES[activeUserProfileKey] || USER_ACCESS_PROFILES.karyawan || USER_ACCESS_PROFILES.admin;
}

function sanitizeExternalUrl(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (/^javascript:|^data:|^vbscript:/i.test(trimmed)) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
}

const INFO_AUTO_LINK_REGEX = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|(?<![@\w/.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|co\.id|go\.id|or\.id|ac\.id|sch\.id|web\.id|my\.id|id|net|org|io|app|me|ly|gle|ee|be|gg|ai|dev|xyz|at|link|site|online)(?:\/[^\s<>"']*)?)/gi;

function splitTrailingUrlPunctuation(rawToken) {
    let url = String(rawToken || '');
    let trail = '';
    while (url.length > 0) {
        const last = url[url.length - 1];
        if (/[.,;:!?'"\]\}>]/.test(last)) {
            trail = last + trail;
            url = url.slice(0, -1);
            continue;
        }
        if (last === ')') {
            const opens = (url.match(/\(/g) || []).length;
            const closes = (url.match(/\)/g) || []).length;
            if (closes > opens) {
                trail = last + trail;
                url = url.slice(0, -1);
                continue;
            }
        }
        break;
    }
    return { url, trail };
}

function linkifyInfoText(rawText, variant = 'light') {
    const str = String(rawText ?? '');
    if (!str) return '';
    const linkCls = variant === 'dark'
        ? 'text-white underline decoration-white/80 underline-offset-2 break-all font-medium hover:text-blue-100'
        : 'text-sky-600 hover:text-sky-700 underline decoration-sky-400/70 underline-offset-2 break-all font-medium';

    INFO_AUTO_LINK_REGEX.lastIndex = 0;
    let out = '';
    let lastIndex = 0;
    let match;

    while ((match = INFO_AUTO_LINK_REGEX.exec(str)) !== null) {
        const startIdx = match.index;
        const fullMatch = match[0];
        if (startIdx > lastIndex) {
            out += escapeHtml(str.slice(lastIndex, startIdx));
        }

        const { url, trail } = splitTrailingUrlPunctuation(fullMatch);
        const safeHref = url ? sanitizeExternalUrl(url) : '';
        if (safeHref) {
            out += `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="${linkCls}">${escapeHtml(url)}</a>${escapeHtml(trail)}`;
        } else {
            out += escapeHtml(fullMatch);
        }
        lastIndex = startIdx + fullMatch.length;
    }

    if (lastIndex < str.length) {
        out += escapeHtml(str.slice(lastIndex));
    }
    return out;
}

function getUnembeddedLegacyInfoLinks(item) {
    if (!item || !Array.isArray(item.links) || !item.links.length) return [];
    const descLower = String(item.deskripsi || '').toLowerCase();
    return item.links.filter(lnk => {
        const u = String(lnk?.url || '').trim();
        if (!u) return false;
        const bare = u.replace(/^https?:\/\//i, '').toLowerCase();
        return !descLower.includes(u.toLowerCase()) && !descLower.includes(bare);
    });
}

function formatNowWitaLabel(dateObj = new Date()) {
    const dt = (dateObj instanceof Date && !isNaN(dateObj.getTime())) ? dateObj : new Date();
    const wita = new Date(dt.getTime() + (8 * 3600 * 1000));
    const months = (typeof MONTH_SHORT_ID !== 'undefined' && Array.isArray(MONTH_SHORT_ID))
        ? MONTH_SHORT_ID
        : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const dd = String(wita.getUTCDate()).padStart(2, '0');
    const mon = months[wita.getUTCMonth()] || '';
    const yyyy = wita.getUTCFullYear();
    const hh = String(wita.getUTCHours()).padStart(2, '0');
    const mm = String(wita.getUTCMinutes()).padStart(2, '0');
    return `${dd} ${mon} ${yyyy}, ${hh}:${mm} WITA`;
}

function getInfoCooldownMs(item) {
    const val = Number(item?.chatCooldownValue) || 0;
    if (val <= 0) return 0;
    return item.chatCooldownUnit === 'hours' ? val * 3600000 : val * 60000;
}

function formatInfoCooldownLabel(item) {
    if (!item.chatEnabled) return 'Komentar Ditutup';
    const val = Number(item.chatCooldownValue) || 0;
    if (val <= 0) return 'Chat Terbuka';
    return `Jeda Chat: ${val} ${item.chatCooldownUnit === 'hours' ? 'Jam' : 'Menit'}`;
}

function getRemainingCommentWaitMs(item, profile) {
    if (!item.chatEnabled || profile.type === 'admin') return 0;
    const cooldownMs = getInfoCooldownMs(item);
    if (cooldownMs <= 0) return 0;
    const lastAt = infoCommentCooldowns[`${item.id}::${profile.key}`];
    if (!lastAt) return 0;
    return Math.max(0, cooldownMs - (Date.now() - lastAt));
}

function formatCountdownClock(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
        return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function isInfoVisibleToProfile(item, profile) {
    if (profile.type === 'admin') return true;
    if (item.audiensAll) return true;
    return Array.isArray(item.audiens) && item.audiens.some(aud =>
        typeof matchesMasterJabatan === 'function'
            ? matchesMasterJabatan(profile.jabatan, aud)
            : String(aud || '').trim().toLowerCase() === String(profile.jabatan || '').trim().toLowerCase()
    );
}

/**
 * Mengubah mode akses aktif (Admin, Group Leader, atau Karyawan/Audiens)
 * dan menyinkronkan tampilan Sidebar Footer + toolbar Pusat Informasi.
 */
function setActiveUserProfile(profileKey, notify = true) {
    if (!USER_ACCESS_PROFILES[profileKey]) return;
    if (profileKey === 'admin' && !window._pantauAuthApplyingSession && typeof isRealAdminLoggedIn === 'function' && !isRealAdminLoggedIn()) {
        console.warn('Akses ditolak: hanya sesi Admin resmi yang dapat beralih ke profil admin.');
        return;
    }
    activeUserProfileKey = profileKey;
    const profile = getActiveUserProfile();

    const avatarEl = document.getElementById('sidebar-user-avatar');
    const nameEl = document.getElementById('sidebar-user-name');
    const roleEl = document.getElementById('sidebar-user-role');
    if (avatarEl) {
        avatarEl.textContent = profile.avatar;
        avatarEl.className = `w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0 ${profile.type === 'admin' ? 'bg-teal-600' : (profile.type === 'srj' ? 'bg-amber-600' : (profile.type === 'section' ? 'bg-purple-700' : (profile.type === 'gl' ? 'bg-gray-800' : 'bg-sky-600')))
            }`;
    }
    if (nameEl) nameEl.textContent = profile.nama;
    if (roleEl) roleEl.textContent = profile.roleLabel;

    const addBtn = document.getElementById('btn-add-informasi');
    if (addBtn) {
        addBtn.classList.toggle('hidden', profile.type !== 'admin');
        addBtn.classList.toggle('inline-flex', profile.type === 'admin');
    }

    const accessBadge = document.getElementById('info-access-badge');
    if (accessBadge) {
        accessBadge.className = 'hidden';
        accessBadge.innerHTML = '';
        if (accessBadge.parentElement) {
            accessBadge.parentElement.classList.toggle('hidden', profile.type !== 'admin');
        }
    }

    renderInformasiSection();
    if (typeof syncMobileInfoAddFab === 'function') syncMobileInfoAddFab();
    clearRosterPicUnlockedGrants();
    if (typeof applyRoleAccessAndNavigationUi === 'function') {
        applyRoleAccessAndNavigationUi();
    }
    if (document.getElementById('roster-table-body')) {
        renderRosterTable();
    }
    if (notify) {
        showToast(`Mode akses aktif diubah ke ${profile.nama} (${profile.roleLabel}).`, 'info');
    }
}

function syncInfoCooldownTicker() {
    const profile = getActiveUserProfile();
    const hasActiveCooldown = informasiState.some(item =>
        activeInfoChatId === item.id &&
        isInfoVisibleToProfile(item, profile) &&
        getRemainingCommentWaitMs(item, profile) > 0
    );

    if (!hasActiveCooldown) {
        if (infoCooldownTickerId) {
            clearInterval(infoCooldownTickerId);
            infoCooldownTickerId = null;
        }
        return;
    }

    if (infoCooldownTickerId) return;
    infoCooldownTickerId = setInterval(() => {
        const currentProfile = getActiveUserProfile();
        let stillWaiting = false;
        let anyJustExpired = false;

        document.querySelectorAll('.info-cooldown-timer[data-info-id]').forEach(el => {
            const infoId = Number(el.getAttribute('data-info-id'));
            const item = informasiState.find(i => i.id === infoId);
            if (!item) return;
            const rem = getRemainingCommentWaitMs(item, currentProfile);
            if (rem > 0) {
                stillWaiting = true;
                el.textContent = formatCountdownClock(rem);
            } else {
                anyJustExpired = true;
            }
        });

        if (anyJustExpired) {
            renderInformasiSection();
        } else if (!stillWaiting && infoCooldownTickerId) {
            clearInterval(infoCooldownTickerId);
            infoCooldownTickerId = null;
        }
    }, 1000);
}

function isOwnInfoComment(comment, profile) {
    if (!comment || !profile) return false;
    if (comment.authorKey) return comment.authorKey === profile.key;
    const cName = String(comment.authorName || '').trim().toLowerCase();
    const pName = String(profile.nama || '').trim().toLowerCase();
    return Boolean(cName && pName && cName === pName);
}

function getInfoCardAccent(kategori) {
    const map = {
        'SAFETY ALERT': 'border-l-red-500',
        'URGENT': 'border-l-rose-600',
        'OPERASIONAL': 'border-l-teal-500',
        'ADMINISTRASI': 'border-l-indigo-500',
        'UMUM': 'border-l-slate-400'
    };
    return map[kategori] || 'border-l-teal-500';
}

function getInfoCategoryDotColor(kategori) {
    const map = {
        'SAFETY ALERT': 'bg-red-500',
        'URGENT': 'bg-rose-600',
        'OPERASIONAL': 'bg-teal-500',
        'ADMINISTRASI': 'bg-indigo-500',
        'UMUM': 'bg-slate-400'
    };
    return map[kategori] || 'bg-teal-500';
}

const INFO_QUICK_EMOJIS = ['👍', '❤️', '🔥', '✅', '👏', '🙏', '🫡', '💪', '⚠️'];
let openInfoEmojiPickerId = null;
let openChatEmojiBarId = null;
let _infoChatShouldScrollBottom = false;
let _activeShareInfoContext = null;
const INFO_MAX_PHOTOS = 20;
let infoModalPhotos = [];
let infoModalRemovedPhotos = [];
let _infoLightboxPhotos = [];
let _infoLightboxIndex = 0;
let _infoLightboxTitle = '';

function ensureInfoSocialState(item) {
    if (!item) return;
    if (!Array.isArray(item.likes)) item.likes = [];
    if (!item.reactions || typeof item.reactions !== 'object') item.reactions = {};
    if (typeof item.shares !== 'number' || Number.isNaN(item.shares)) item.shares = 0;
    if (!Array.isArray(item.photos)) item.photos = [];
}

function getInformasiPhotos(item) {
    if (!item) return [];
    const safeUrl = (u) => (typeof sanitizeSafeMediaUrl === 'function'
        ? sanitizeSafeMediaUrl(u)
        : (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''));
    const out = [];
    const seen = new Set();
    const addEntry = (p) => {
        if (!p || typeof p !== 'object') return;
        const url = safeUrl(p.url || p.viewUrl || p.photoUrl || p.driveUrl || '') || (p._localPreviewUrl || '');
        if (!url) return;
        const fileId = String(p.fileId || p.driveFileId || '').trim();
        const mediaCode = String(p.mediaCode || '').trim();
        const driveUrl = safeUrl(p.driveUrl || '') || (fileId ? `https://drive.google.com/file/d/${fileId}/view` : url);
        const fileName = String(p.fileName || p.name || '').trim();
        const dedup = fileId || mediaCode || url;
        if (seen.has(dedup)) return;
        seen.add(dedup);
        out.push({ url, driveUrl, fileId, mediaCode, fileName });
    };
    if (Array.isArray(item.photos)) item.photos.forEach(addEntry);
    if (item.photoUrl) {
        addEntry({
            url: item.photoUrl,
            driveUrl: item.photoDriveFileId ? `https://drive.google.com/file/d/${item.photoDriveFileId}/view` : item.photoUrl,
            fileId: item.photoDriveFileId || '',
            mediaCode: item.photoMediaCode || '',
            fileName: item.photoName || ''
        });
    }
    return out;
}

function compressInfoPhotoFile(file, maxEdge = 1440, quality = 0.84) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type || !file.type.startsWith('image/')) {
            reject(new Error('File harus berupa gambar (JPG, PNG, atau WEBP).'));
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
            img.onload = () => {
                try {
                    const origW = img.width || maxEdge;
                    const origH = img.height || maxEdge;
                    const scale = Math.min(1, maxEdge / Math.max(origW, origH));
                    const outW = Math.max(1, Math.round(origW * scale));
                    const outH = Math.max(1, Math.round(origH * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = outW;
                    canvas.height = outH;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, outW, outH);
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, outW, outH);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                } catch (err) {
                    reject(err);
                }
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function buildInfoImgFallbackOnError(fileId) {
    const cleanId = String(fileId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanId) return '';
    return `onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='https://drive.google.com/thumbnail?id=${cleanId}&sz=w1200';}"`;
}

function buildInformasiPhotosGalleryHtml(item, inChatRoom = false) {
    const photos = getInformasiPhotos(item);
    if (!photos.length) return '';

    if (photos.length === 1) {
        const p = photos[0];
        const maxHCls = inChatRoom ? 'max-h-[520px]' : 'max-h-[400px]';
        return `
            <div class="mt-2">
                <button type="button" onclick="openInfoPhotoLightbox(${item.id}, 0)"
                    class="block w-full sm:w-auto max-w-full rounded-xl overflow-hidden border border-gray-200/90 bg-gray-50 hover:opacity-95 transition-opacity text-left group"
                    title="Klik untuk memperbesar foto">
                    <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.fileName || item.judul || 'Foto Informasi')}" loading="lazy"
                        ${buildInfoImgFallbackOnError(p.fileId)}
                        class="w-full sm:w-auto max-w-full ${maxHCls} object-contain bg-gray-50 block">
                </button>
            </div>
        `;
    }

    const total = photos.length;
    const carouselUid = `info-car-${Number(item.id)}-${inChatRoom ? 'room' : 'feed'}`;
    const slideHeightCls = inChatRoom ? 'h-[360px] sm:h-[480px]' : 'h-[320px] sm:h-[400px]';

    const slidesHtml = photos.map((p, idx) => `
        <div class="ig-carousel-slide shrink-0 w-full">
            <button type="button" onclick="openInfoPhotoLightbox(${item.id}, ${idx})"
                class="block w-full ${slideHeightCls} flex items-center justify-center cursor-pointer"
                title="Klik untuk memperbesar foto (${idx + 1}/${total})">
                <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.fileName || item.judul || 'Foto Informasi')}" loading="lazy"
                    ${buildInfoImgFallbackOnError(p.fileId)}
                    class="w-full h-full object-contain block">
            </button>
        </div>
    `).join('');

    const dotsHtml = photos.map((_, idx) => {
        let dotStateCls = 'is-near';
        if (idx === 0) dotStateCls = 'is-active';
        else if (total > 7) {
            if (idx >= 7) dotStateCls = 'is-hidden-dot';
            else if (idx === 6) dotStateCls = 'is-far';
        }
        return `<button type="button" aria-label="Slide ${idx + 1}" onclick="event.stopPropagation(); goToInfoCarouselSlide('${carouselUid}', ${idx})" class="ig-carousel-dot ${dotStateCls}"></button>`;
    }).join('');

    return `
        <div class="ig-carousel-wrap mt-2 max-w-xl w-full relative select-none" data-carousel-uid="${carouselUid}">
            <div class="ig-carousel-frame rounded-xl overflow-hidden border border-gray-200/90 relative">
                <div id="${carouselUid}-counter"
                    class="ig-carousel-counter absolute top-2.5 right-2.5 z-10 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-white text-[10.5px] font-bold font-mono pointer-events-none">1/${total}</div>
                <div id="${carouselUid}-track"
                    class="ig-carousel-track flex overflow-x-auto"
                    data-carousel-uid="${carouselUid}"
                    data-total="${total}"
                    onscroll="handleInfoCarouselScroll(this)">
                    ${slidesHtml}
                </div>
                <button type="button" id="${carouselUid}-prev"
                    onclick="event.stopPropagation(); stepInfoCarousel('${carouselUid}', -1)"
                    aria-label="Foto sebelumnya"
                    class="ig-carousel-nav-btn hidden absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white items-center justify-center shadow-md cursor-pointer transition-all">
                    <i class="fa-solid fa-chevron-left text-xs"></i>
                </button>
                <button type="button" id="${carouselUid}-next"
                    onclick="event.stopPropagation(); stepInfoCarousel('${carouselUid}', 1)"
                    aria-label="Foto berikutnya"
                    class="ig-carousel-nav-btn flex absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white items-center justify-center shadow-md cursor-pointer transition-all">
                    <i class="fa-solid fa-chevron-right text-xs"></i>
                </button>
            </div>
            <div id="${carouselUid}-dots" class="ig-carousel-dots flex items-center justify-center gap-1.5 mt-2">
                ${dotsHtml}
            </div>
        </div>
    `;
}

const _infoCarouselScrollRaf = {};

function updateInfoCarouselIndicators(carouselUid, activeIdx, total) {
    const safeIdx = Math.max(0, Math.min(Number(activeIdx) || 0, Math.max(0, total - 1)));
    const counterEl = document.getElementById(`${carouselUid}-counter`);
    const prevBtn = document.getElementById(`${carouselUid}-prev`);
    const nextBtn = document.getElementById(`${carouselUid}-next`);
    const dotsWrap = document.getElementById(`${carouselUid}-dots`);

    if (counterEl) counterEl.textContent = `${safeIdx + 1}/${total}`;
    if (prevBtn) {
        prevBtn.classList.toggle('hidden', safeIdx <= 0);
        prevBtn.classList.toggle('flex', safeIdx > 0);
    }
    if (nextBtn) {
        nextBtn.classList.toggle('hidden', safeIdx >= total - 1);
        nextBtn.classList.toggle('flex', safeIdx < total - 1);
    }
    if (dotsWrap) {
        const dots = Array.from(dotsWrap.querySelectorAll('.ig-carousel-dot'));
        let winStart = 0;
        let winEnd = total - 1;
        if (total > 7) {
            winStart = Math.max(0, Math.min(safeIdx - 3, total - 7));
            winEnd = winStart + 6;
        }
        dots.forEach((dot, i) => {
            dot.classList.remove('is-active', 'is-near', 'is-far', 'is-hidden-dot');
            if (i === safeIdx) {
                dot.classList.add('is-active');
            } else if (total > 7 && (i < winStart || i > winEnd)) {
                dot.classList.add('is-hidden-dot');
            } else if (total > 7 && ((i === winStart && winStart > 0) || (i === winEnd && winEnd < total - 1))) {
                dot.classList.add('is-far');
            } else {
                dot.classList.add('is-near');
            }
        });
    }
}

function handleInfoCarouselScroll(trackEl) {
    if (!trackEl) return;
    const uid = trackEl.dataset.carouselUid;
    const total = Number(trackEl.dataset.total || '0');
    if (!uid || total <= 1) return;
    if (_infoCarouselScrollRaf[uid]) cancelAnimationFrame(_infoCarouselScrollRaf[uid]);
    _infoCarouselScrollRaf[uid] = requestAnimationFrame(() => {
        delete _infoCarouselScrollRaf[uid];
        const w = trackEl.clientWidth || 1;
        const idx = Math.max(0, Math.min(total - 1, Math.round(trackEl.scrollLeft / w)));
        updateInfoCarouselIndicators(uid, idx, total);
    });
}

function goToInfoCarouselSlide(carouselUid, targetIdx) {
    const trackEl = document.getElementById(`${carouselUid}-track`);
    if (!trackEl) return;
    const total = Number(trackEl.dataset.total || '0');
    if (!total) return;
    const safeIdx = Math.max(0, Math.min(total - 1, Number(targetIdx) || 0));
    const w = trackEl.clientWidth || 1;
    trackEl.scrollTo({ left: safeIdx * w, behavior: 'smooth' });
    updateInfoCarouselIndicators(carouselUid, safeIdx, total);
}

function stepInfoCarousel(carouselUid, delta) {
    const trackEl = document.getElementById(`${carouselUid}-track`);
    if (!trackEl) return;
    const total = Number(trackEl.dataset.total || '0');
    if (!total) return;
    const w = trackEl.clientWidth || 1;
    const curIdx = Math.round(trackEl.scrollLeft / w);
    const nextIdx = Math.max(0, Math.min(total - 1, curIdx + Number(delta || 0)));
    goToInfoCarouselSlide(carouselUid, nextIdx);
}

function isDesktopPhotoZoomMode() {
    if (typeof window === 'undefined') return false;
    const finePointer = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;
    return window.innerWidth >= 1024 && finePointer;
}

function resetDesktopPhotoZoom(imgEl) {
    if (!imgEl) return;
    imgEl._pZoomState = { scale: 1, tx: 0, ty: 0, dragging: false, startX: 0, startY: 0, moved: false };
    imgEl.style.transform = '';
    imgEl.style.transition = '';
    imgEl.style.cursor = isDesktopPhotoZoomMode() ? 'zoom-in' : '';
}
window.resetDesktopPhotoZoom = resetDesktopPhotoZoom;

function attachDesktopPhotoWheelZoom(modalEl, imgEl) {
    if (!modalEl || !imgEl) return;
    if (!imgEl._pZoomState) resetDesktopPhotoZoom(imgEl);
    if (modalEl.dataset.desktopWheelZoomBound === '1') return;
    modalEl.dataset.desktopWheelZoomBound = '1';

    const applyTransform = (animate = false) => {
        const st = imgEl._pZoomState || { scale: 1, tx: 0, ty: 0 };
        if (st.scale <= 1.001) {
            st.scale = 1;
            st.tx = 0;
            st.ty = 0;
        }
        imgEl.style.transformOrigin = 'center center';
        imgEl.style.transition = animate ? 'transform 85ms ease-out' : 'none';
        imgEl.style.transform = st.scale > 1
            ? `translate3d(${st.tx}px, ${st.ty}px, 0) scale(${st.scale})`
            : '';
        imgEl.style.cursor = !isDesktopPhotoZoomMode()
            ? ''
            : (st.scale > 1 ? (st.dragging ? 'grabbing' : 'grab') : 'zoom-in');
    };

    modalEl.addEventListener('wheel', (ev) => {
        if (!isDesktopPhotoZoomMode()) return;
        if (modalEl.classList.contains('hidden')) return;
        ev.preventDefault();
        const st = imgEl._pZoomState || (imgEl._pZoomState = { scale: 1, tx: 0, ty: 0, dragging: false, startX: 0, startY: 0, moved: false });
        const step = ev.deltaY < 0 ? 0.2 : -0.2;
        const nextScale = Math.max(1, Math.min(4, Number((st.scale + step).toFixed(2))));
        if (nextScale === st.scale) return;
        if (nextScale === 1) {
            st.scale = 1;
            st.tx = 0;
            st.ty = 0;
        } else {
            const ratio = nextScale / st.scale;
            st.tx = st.tx * ratio;
            st.ty = st.ty * ratio;
            st.scale = nextScale;
        }
        applyTransform(true);
    }, { passive: false });

    imgEl.addEventListener('mousedown', (ev) => {
        if (!isDesktopPhotoZoomMode() || ev.button !== 0) return;
        const st = imgEl._pZoomState;
        if (!st || st.scale <= 1) return;
        ev.preventDefault();
        st.dragging = true;
        st.moved = false;
        st.startX = ev.clientX - st.tx;
        st.startY = ev.clientY - st.ty;
        applyTransform(false);
    });

    window.addEventListener('mousemove', (ev) => {
        const st = imgEl._pZoomState;
        if (!st || !st.dragging) return;
        const nextTx = ev.clientX - st.startX;
        const nextTy = ev.clientY - st.startY;
        if (Math.abs(nextTx - st.tx) > 3 || Math.abs(nextTy - st.ty) > 3) {
            st.moved = true;
        }
        st.tx = nextTx;
        st.ty = nextTy;
        applyTransform(false);
    });

    window.addEventListener('mouseup', () => {
        const st = imgEl._pZoomState;
        if (!st || !st.dragging) return;
        st.dragging = false;
        if (st.moved) {
            modalEl.dataset.suppressNextCloseClick = '1';
            setTimeout(() => { delete modalEl.dataset.suppressNextCloseClick; }, 120);
        }
        applyTransform(false);
    });

    imgEl.addEventListener('dragstart', (ev) => {
        if (isDesktopPhotoZoomMode()) ev.preventDefault();
    });
}
window.attachDesktopPhotoWheelZoom = attachDesktopPhotoWheelZoom;

function openInfoPhotoLightbox(infoId, startIdx = 0) {
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    if (!item) return;
    const photos = getInformasiPhotos(item);
    if (!photos.length) return;
    _infoLightboxPhotos = photos;
    _infoLightboxIndex = Math.max(0, Math.min(startIdx, photos.length - 1));
    _infoLightboxTitle = item.judul || 'Foto Informasi';
    renderInfoPhotoLightboxState();
    const modal = document.getElementById('modal-info-photo-lightbox');
    const imgEl = document.getElementById('info-lightbox-img');
    if (modal) {
        if (imgEl) {
            resetDesktopPhotoZoom(imgEl);
            attachDesktopPhotoWheelZoom(modal, imgEl);
        }
        if (!modal.dataset.tapAnywhereCloseBound) {
            modal.dataset.tapAnywhereCloseBound = '1';
            modal.addEventListener('click', (ev) => {
                if (modal.dataset.suppressNextCloseClick === '1') return;
                if (ev.target.closest('a, #info-lightbox-prev, #info-lightbox-next')) return;
                closeInfoPhotoLightbox();
            });
        }
        if (!modal.dataset.lightboxSwipeBound) {
            modal.dataset.lightboxSwipeBound = '1';
            let swipeStartX = 0;
            let swipeStartY = 0;
            modal.addEventListener('touchstart', (ev) => {
                const t = ev.touches && ev.touches[0];
                if (!t) return;
                swipeStartX = t.clientX;
                swipeStartY = t.clientY;
            }, { passive: true });
            modal.addEventListener('touchend', (ev) => {
                if (_infoLightboxPhotos.length <= 1) return;
                const zoomScale = imgEl?._pZoomState?.scale || 1;
                if (zoomScale > 1.05) return;
                const t = ev.changedTouches && ev.changedTouches[0];
                if (!t) return;
                const dx = t.clientX - swipeStartX;
                const dy = t.clientY - swipeStartY;
                if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    stepInfoPhotoLightbox(dx < 0 ? 1 : -1);
                }
            }, { passive: true });
        }
        if (!window._infoLightboxKeydownBound) {
            window._infoLightboxKeydownBound = true;
            document.addEventListener('keydown', (ev) => {
                const lbModal = document.getElementById('modal-info-photo-lightbox');
                if (!lbModal || lbModal.classList.contains('hidden')) return;
                if (ev.key === 'ArrowLeft') {
                    if (_infoLightboxPhotos.length > 1) {
                        ev.preventDefault();
                        stepInfoPhotoLightbox(-1);
                    }
                } else if (ev.key === 'ArrowRight') {
                    if (_infoLightboxPhotos.length > 1) {
                        ev.preventDefault();
                        stepInfoPhotoLightbox(1);
                    }
                } else if (ev.key === 'Escape') {
                    ev.preventDefault();
                    closeInfoPhotoLightbox();
                }
            });
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function renderInfoPhotoLightboxState() {
    const p = _infoLightboxPhotos[_infoLightboxIndex];
    if (!p) return;
    const imgEl = document.getElementById('info-lightbox-img');
    const titleEl = document.getElementById('info-lightbox-title');
    const driveEl = document.getElementById('info-lightbox-drive-link');
    const prevBtn = document.getElementById('info-lightbox-prev');
    const nextBtn = document.getElementById('info-lightbox-next');

    if (imgEl) {
        resetDesktopPhotoZoom(imgEl);
        delete imgEl.dataset.fb;
        imgEl.onerror = () => {
            if (!imgEl.dataset.fb && p.fileId) {
                imgEl.dataset.fb = '1';
                imgEl.src = `https://drive.google.com/thumbnail?id=${p.fileId}&sz=w1600`;
            }
        };
        imgEl.src = p.url;
    }
    if (titleEl) {
        titleEl.textContent = _infoLightboxPhotos.length > 1
            ? `${_infoLightboxTitle} (${_infoLightboxIndex + 1}/${_infoLightboxPhotos.length})`
            : _infoLightboxTitle;
    }
    if (driveEl) {
        driveEl.removeAttribute('href');
        driveEl.classList.add('hidden');
        driveEl.classList.remove('inline-flex');
    }
    const multi = _infoLightboxPhotos.length > 1;
    if (prevBtn) {
        prevBtn.classList.toggle('hidden', !multi);
        prevBtn.classList.toggle('flex', multi);
    }
    if (nextBtn) {
        nextBtn.classList.toggle('hidden', !multi);
        nextBtn.classList.toggle('flex', multi);
    }
}

function stepInfoPhotoLightbox(delta) {
    if (!_infoLightboxPhotos.length) return;
    _infoLightboxIndex = (_infoLightboxIndex + delta + _infoLightboxPhotos.length) % _infoLightboxPhotos.length;
    renderInfoPhotoLightboxState();
}

function closeInfoPhotoLightbox() {
    const modal = document.getElementById('modal-info-photo-lightbox');
    const imgEl = document.getElementById('info-lightbox-img');
    if (imgEl) resetDesktopPhotoZoom(imgEl);
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function renderInfoModalPhotosPreview() {
    const grid = document.getElementById('info-photos-preview-grid');
    const countBadge = document.getElementById('info-photo-count-badge');
    if (countBadge) {
        countBadge.textContent = `${infoModalPhotos.length}/${INFO_MAX_PHOTOS}`;
        countBadge.classList.toggle('hidden', !infoModalPhotos.length);
    }
    if (!grid) return;
    if (!infoModalPhotos.length) {
        grid.innerHTML = '';
        grid.classList.add('hidden');
        return;
    }
    grid.classList.remove('hidden');
    grid.innerHTML = infoModalPhotos.map((p, idx) => {
        const previewSrc = p.dataUrl || p.url || '';
        const badgeText = p.mediaCode ? p.mediaCode : (p.isNew ? 'Siap Upload' : 'Tersimpan');
        const badgeCls = p.isNew
            ? 'bg-amber-500/90 text-white'
            : 'bg-teal-600/90 text-white';
        return `
            <div class="relative rounded-xl overflow-hidden border border-gray-200 bg-white group">
                <div class="aspect-square bg-gray-100 overflow-hidden">
                    <img src="${escapeHtml(previewSrc)}" alt="${escapeHtml(p.fileName || 'Foto')}"
                        ${buildInfoImgFallbackOnError(p.fileId)}
                        class="w-full h-full object-cover">
                </div>
                <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-bold font-mono leading-none pointer-events-none">${idx + 1}</span>
                <button type="button" onclick="removeInfoModalPhoto(${idx})" title="Hapus foto"
                    class="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center text-[10px] shadow-xs">
                    <i class="fa-solid fa-xmark"></i>
                </button>
                <div class="px-1.5 py-1 bg-white border-t border-gray-100">
                    <p class="text-[8.5px] font-medium text-gray-700 truncate" title="${escapeHtml(p.fileName || '')}">${escapeHtml(p.fileName || `Foto ${idx + 1}`)}</p>
                    <span class="inline-block mt-0.5 px-1 py-0.2 rounded text-[7.5px] font-mono font-semibold ${badgeCls}">${escapeHtml(badgeText)}</span>
                </div>
            </div>
        `;
    }).join('');
}

function buildInfoPhotoFileNameFromTitle(judul, photoIdx = 0, totalPhotos = 1) {
    const cleanTitle = String(judul || '')
        .trim()
        .replace(/[\\/:*?"<>|]+/g, ' ')
        .replace(/[^a-zA-Z0-9\s_-]+/g, '')
        .replace(/\s+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 75);
    const base = cleanTitle || 'Informasi_Beranda';
    const suffix = totalPhotos > 1 ? `_${photoIdx + 1}` : '';
    return `${base}${suffix}.jpg`;
}

function syncInfoModalPhotoNamesWithTitle() {
    if (!Array.isArray(infoModalPhotos) || !infoModalPhotos.length) return;
    const judulVal = String(document.getElementById('info-judul')?.value || '').trim();
    if (!judulVal) return;
    const total = infoModalPhotos.length;
    let changed = false;
    infoModalPhotos.forEach((p, idx) => {
        if (p && p.isNew) {
            const nextName = buildInfoPhotoFileNameFromTitle(judulVal, idx, total);
            if (p.fileName !== nextName) {
                p.fileName = nextName;
                changed = true;
            }
        }
    });
    if (changed) renderInfoModalPhotosPreview();
}

async function handleInfoPhotoFilesSelected(event) {
    const files = Array.from(event?.target?.files || []);
    if (!files.length) return;
    const statusEl = document.getElementById('info-photo-upload-status');
    const maxPhotos = INFO_MAX_PHOTOS;
    const remain = maxPhotos - infoModalPhotos.length;
    if (remain <= 0) {
        showToast(`Maksimal ${maxPhotos} foto per informasi.`, 'error');
        event.target.value = '';
        return;
    }

    const picked = files.slice(0, remain);
    if (files.length > remain) {
        showToast(`Hanya ${remain} foto tambahan yang diproses (maksimal ${maxPhotos} foto).`, 'info');
    }

    if (statusEl) {
        statusEl.textContent = `Memproses 0/${picked.length} foto...`;
        statusEl.classList.remove('hidden');
    }

    try {
        const currentJudul = String(document.getElementById('info-judul')?.value || '').trim();
        let processedCount = 0;
        for (const f of picked) {
            if (!f.type || !f.type.startsWith('image/')) continue;
            processedCount++;
            if (statusEl) statusEl.textContent = `Memproses foto ${processedCount}/${picked.length}...`;
            const dataUrl = await compressInfoPhotoFile(f, 1440, 0.84);
            const fallbackBase = String(f.name || 'foto_informasi.jpg').replace(/\.[^.]+$/, '');
            infoModalPhotos.push({
                isNew: true,
                dataUrl,
                url: '',
                driveUrl: '',
                mediaCode: '',
                fileId: '',
                fileName: currentJudul ? '' : `${fallbackBase}.jpg`
            });
        }
        syncInfoModalPhotoNamesWithTitle();
        renderInfoModalPhotosPreview();
    } catch (err) {
        showToast(err?.message || 'Gagal memproses foto yang dipilih.', 'error');
    } finally {
        if (statusEl) statusEl.classList.add('hidden');
        if (event?.target) event.target.value = '';
    }
}

function removeInfoModalPhoto(idx) {
    if (!infoModalPhotos[idx]) return;
    const performRemove = () => {
        const removed = infoModalPhotos[idx];
        if (!removed) return;
        if (!removed.isNew && (removed.fileId || removed.mediaCode)) {
            infoModalRemovedPhotos.push({ fileId: removed.fileId, mediaCode: removed.mediaCode });
        }
        infoModalPhotos.splice(idx, 1);
        syncInfoModalPhotoNamesWithTitle();
        renderInfoModalPhotosPreview();
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hapus Foto Postingan?',
            message: 'Apakah Anda yakin ingin menghapus foto ini dari postingan?',
            confirmText: 'Ya, Hapus',
            confirmIcon: 'fa-trash-can',
            onConfirm: performRemove
        });
    } else if (window.confirm('Apakah Anda yakin ingin menghapus foto ini dari postingan?')) {
        performRemove();
    }
}

function getInfoAuthorInitials(name) {
    const clean = String(name || 'SE').trim();
    if (!clean) return 'SE';
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
}

function resolveInfoPostAuthorForViewer(rawAuthorName) {
    const clean = String(rawAuthorName || 'Admin SE').trim() || 'Admin SE';
    const viewerRole = (typeof getNormalizedAccessRole === 'function')
        ? getNormalizedAccessRole()
        : String(getActiveUserProfile()?.type || 'karyawan').toLowerCase();
    // Admin, GL, dan Section tetap melihat nama pemosting aslinya
    if (viewerRole === 'admin' || viewerRole === 'gl' || viewerRole === 'section') {
        return clean;
    }
    // Tampilan Manpower (selain Admin, GL, & Section):
    // Postingan yang dibuat oleh akun berjabatan Admin ditampilkan sebagai "Admin SE"
    const lower = clean.toLowerCase();
    if (lower.includes('admin')) return 'Admin SE';
    if (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState)) {
        const normName = lower.replace(/\s+/g, ' ');
        const matched = manpowerState.find(m => String(m?.nama || '').trim().toLowerCase().replace(/\s+/g, ' ') === normName);
        if (matched && /admin/i.test(String(matched.jabatan || ''))) {
            return 'Admin SE';
        }
    }
    return clean;
}

function getInfoReactionTotal(item) {
    ensureInfoSocialState(item);
    return Object.values(item.reactions).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
}

function toggleInfoLike(infoId) {
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    if (!item) return;
    ensureInfoSocialState(item);
    const key = getActiveUserProfile().key;
    const idx = item.likes.indexOf(key);
    const isLiked = idx < 0;
    if (idx >= 0) item.likes.splice(idx, 1);
    else item.likes.push(key);
    if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();

    const likeCount = item.likes.length;
    const btns = document.querySelectorAll(`[data-info-like-btn="${Number(item.id)}"]`);
    if (btns.length > 0) {
        btns.forEach(btn => {
            btn.title = isLiked ? 'Batal Suka' : 'Suka';
            btn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
            btn.className = `inline-flex items-center gap-1 px-1.5 py-1 rounded-full transition-colors cursor-pointer ${isLiked ? 'text-rose-500 hover:bg-rose-50' : 'text-gray-600 hover:bg-gray-100 hover:text-rose-500'}`;
            btn.innerHTML = `<i class="${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart text-[11px]"></i>${likeCount > 0 ? `<span class="text-[9.5px] font-medium tabular-nums">${likeCount}</span>` : ''}`;
        });
    } else {
        renderInformasiSection();
    }
    if (typeof schedulePatchInformasiSocial === 'function') schedulePatchInformasiSocial(item);
}

function toggleInfoEmojiPicker(infoId, event) {
    if (event) event.stopPropagation();
    const numId = Number(infoId);
    openInfoEmojiPickerId = openInfoEmojiPickerId === numId ? null : numId;
    renderInformasiSection();
}

function toggleInfoEmojiReaction(infoId, emoji) {
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    const cleanEmoji = String(emoji || '').trim();
    if (!item || !cleanEmoji) return;
    ensureInfoSocialState(item);
    const key = getActiveUserProfile().key;
    const alreadySame = Array.isArray(item.reactions[cleanEmoji]) && item.reactions[cleanEmoji].includes(key);

    // 1 user maksimal 1 emoji per postingan: bersihkan reaksi sebelumnya dari semua emoji
    Object.keys(item.reactions).forEach((emKey) => {
        if (!Array.isArray(item.reactions[emKey])) return;
        const pos = item.reactions[emKey].indexOf(key);
        if (pos >= 0) {
            item.reactions[emKey].splice(pos, 1);
            if (item.reactions[emKey].length === 0) delete item.reactions[emKey];
        }
    });

    // Jika memilih emoji yang berbeda, pasang sebagai reaksi baru (jika klik emoji yang sama, batal/toggle off)
    if (!alreadySame) {
        if (!Array.isArray(item.reactions[cleanEmoji])) item.reactions[cleanEmoji] = [];
        item.reactions[cleanEmoji].push(key);
    }

    openInfoEmojiPickerId = null;
    renderInformasiSection();
    if (typeof schedulePatchInformasiSocial === 'function') schedulePatchInformasiSocial(item);
}

function extractFirstEmojiToken(rawStr) {
    const text = String(rawStr || '').trim();
    if (!text) return '';
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        const seg = new Intl.Segmenter('id', { granularity: 'grapheme' });
        const first = Array.from(seg.segment(text))[0]?.segment || '';
        return first.trim();
    }
    return Array.from(text).slice(0, 2).join('').trim();
}

function submitCustomInfoEmoji(event, infoId) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const inp = document.getElementById(`info-custom-emoji-${infoId}`);
    const token = extractFirstEmojiToken(inp?.value || '');
    if (!token) {
        showToast('Ketik atau pilih emoji/stiker dari keyboard HP Anda.', 'info');
        if (inp) inp.focus();
        return;
    }
    toggleInfoEmojiReaction(infoId, token);
}

function toggleChatEmojiBar(infoId) {
    const numId = Number(infoId);
    openChatEmojiBarId = openChatEmojiBarId === numId ? null : numId;
    renderInformasiSection();
    const inp = document.getElementById(`info-comment-input-${numId}`);
    if (inp) inp.focus();
}

function appendEmojiToChatInput(infoId, emoji) {
    const inp = document.getElementById(`info-comment-input-${infoId}`);
    if (!inp) return;
    const start = inp.selectionStart ?? inp.value.length;
    const end = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, start) + emoji + inp.value.slice(end);
    const pos = start + emoji.length;
    inp.focus();
    try { inp.setSelectionRange(pos, pos); } catch (_) { /* ignore */ }
}

function copyTextFallback(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    return ok;
}

function buildInfoSharePayload(item) {
    const baseHref = window.location.href.split('#')[0];
    const shareUrl = /^https?:\/\//i.test(baseHref) ? `${baseHref}#info-${item.id}` : '';
    const firstLink = Array.isArray(item.links) && item.links.length ? item.links[0].url : '';
    const photos = getInformasiPhotos(item);
    const firstPhoto = photos.length ? (photos[0].driveUrl || photos[0].url) : '';
    const shareTitle = String(item.judul || 'Informasi PANTAU SE').trim();
    const lines = [
        `*${shareTitle}*`,
        '',
        String(item.deskripsi || '').trim()
    ];
    if (firstPhoto) lines.push('', `Foto: ${firstPhoto}`);
    if (firstLink) lines.push(`Lampiran: ${firstLink}`);
    const shareTextNoUrl = lines.join('\n').trim();
    const fullText = shareUrl ? `${shareTextNoUrl}\n\n${shareUrl}` : shareTextNoUrl;
    const shortText = `${shareTitle} · ${String(item.deskripsi || '').replace(/\s+/g, ' ').trim().slice(0, 180)}`;
    return {
        infoId: item.id,
        shareTitle,
        shareUrl: shareUrl || firstLink || firstPhoto || window.location.href,
        shareTextNoUrl,
        fullText,
        shortText,
        previewThumb: photos.length ? photos[0].url : '',
        previewFileId: photos.length ? photos[0].fileId : ''
    };
}

function recordInfoShareSuccess(item) {
    if (!item) return;
    ensureInfoSocialState(item);
    item.shares += 1;
    renderInformasiSection();
    if (typeof schedulePatchInformasiSocial === 'function') schedulePatchInformasiSocial(item);
}

function openInfoShareSheet(item, payload) {
    _activeShareInfoContext = { item, payload };
    const modal = document.getElementById('modal-info-share-sheet');
    const previewEl = document.getElementById('info-share-preview');
    const nativeBtn = document.getElementById('btn-info-share-native');
    if (previewEl) {
        const snippet = String(item.deskripsi || '').replace(/\s+/g, ' ').trim();
        previewEl.innerHTML = `
            ${payload.previewThumb ? `
                <img src="${escapeHtml(payload.previewThumb)}" alt="Preview"
                    ${buildInfoImgFallbackOnError(payload.previewFileId)}
                    class="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0 bg-white">
            ` : `
                <div class="w-10 h-10 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-bullhorn text-sm"></i>
                </div>
            `}
            <div class="min-w-0 flex-1">
                <p class="text-xs font-bold text-gray-900 line-clamp-1">${escapeHtml(item.judul)}</p>
                <p class="text-[10.5px] text-gray-500 line-clamp-2 mt-0.5">${escapeHtml(snippet)}</p>
            </div>
        `;
    }
    if (nativeBtn) {
        const hasNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
        nativeBtn.classList.toggle('hidden', !hasNativeShare);
        nativeBtn.classList.toggle('inline-flex', hasNativeShare);
    }
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeInfoShareSheet() {
    const modal = document.getElementById('modal-info-share-sheet');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function triggerInfoShareTarget(target) {
    const ctx = _activeShareInfoContext;
    if (!ctx || !ctx.item || !ctx.payload) return;
    const { item, payload } = ctx;

    if (target === 'native') {
        try {
            if (navigator.share) {
                const shareData = { title: payload.shareTitle, text: payload.shareTextNoUrl };
                if (/^https?:\/\//i.test(payload.shareUrl)) shareData.url = payload.shareUrl;
                await navigator.share(shareData);
                closeInfoShareSheet();
                recordInfoShareSuccess(item);
                showToast('Informasi berhasil dibagikan.', 'success');
                return;
            }
        } catch (err) {
            if (err && err.name === 'AbortError') return;
        }
        showToast('Perangkat/browser ini tidak mendukung menu bagikan sistem.', 'info');
        return;
    }

    if (target === 'whatsapp') {
        window.open(`https://wa.me/?text=${encodeURIComponent(payload.fullText)}`, '_blank', 'noopener,noreferrer');
        closeInfoShareSheet();
        recordInfoShareSuccess(item);
        return;
    }

    if (target === 'facebook') {
        const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(payload.shareUrl)}&quote=${encodeURIComponent(payload.shareTextNoUrl)}`;
        window.open(fbUrl, '_blank', 'noopener,noreferrer');
        closeInfoShareSheet();
        recordInfoShareSuccess(item);
        return;
    }

    if (target === 'telegram') {
        const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(payload.shareUrl)}&text=${encodeURIComponent(payload.shareTextNoUrl)}`;
        window.open(tgUrl, '_blank', 'noopener,noreferrer');
        closeInfoShareSheet();
        recordInfoShareSuccess(item);
        return;
    }

    if (target === 'twitter') {
        const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(payload.shortText)}&url=${encodeURIComponent(payload.shareUrl)}`;
        window.open(twUrl, '_blank', 'noopener,noreferrer');
        closeInfoShareSheet();
        recordInfoShareSuccess(item);
        return;
    }

    if (target === 'email') {
        window.location.href = `mailto:?subject=${encodeURIComponent(payload.shareTitle)}&body=${encodeURIComponent(payload.fullText)}`;
        closeInfoShareSheet();
        recordInfoShareSuccess(item);
        return;
    }

    // Default / copy
    let copied = false;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(payload.fullText);
            copied = true;
        }
    } catch (_) {
        copied = false;
    }
    if (!copied) copied = copyTextFallback(payload.fullText);
    closeInfoShareSheet();
    recordInfoShareSuccess(item);
    showToast(
        copied ? 'Isi & link informasi berhasil disalin · siap ditempel di aplikasi apa saja!' : 'Siap dibagikan.',
        copied ? 'success' : 'info'
    );
}

async function shareInformasiPost(infoId) {
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    if (!item) return;
    ensureInfoSocialState(item);

    const payload = buildInfoSharePayload(item);

    // 1. Pada HP (Android/iOS/PWA) & Desktop yang mendukung Web Share API (Edge/Safari),
    //    langsung munculkan OS Share Sheet berisi aplikasi terpasang (WA, FB, Telegram, dll.)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
        try {
            const shareData = { title: payload.shareTitle, text: payload.shareTextNoUrl };
            if (/^https?:\/\//i.test(payload.shareUrl)) shareData.url = payload.shareUrl;
            await navigator.share(shareData);
            recordInfoShareSuccess(item);
            showToast('Postingan berhasil dibagikan.', 'success');
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') return;
        }
    }

    // 2. Fallback untuk Chrome Desktop / Firefox / browser tanpa Web Share API:
    //    tampilkan modal pilihan aplikasi berbagi (WhatsApp, Facebook, Telegram, X, Email, Salin)
    openInfoShareSheet(item, payload);
}

function renderInfoEmojiVisual(emoji, sizePx = 16) {
    const clean = String(emoji || '').trim();
    if (clean === '🫡') {
        const s = Number(sizePx) || 16;
        return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" class="inline-block align-middle shrink-0" aria-label="Hormat">
            <defs>
                <radialGradient id="saluteFaceGrad" cx="45%" cy="38%" r="58%">
                    <stop offset="0%" stop-color="#FFE66D"/>
                    <stop offset="72%" stop-color="#FFCC33"/>
                    <stop offset="100%" stop-color="#F59E0B"/>
                </radialGradient>
            </defs>
            <circle cx="18" cy="19" r="14.5" fill="url(#saluteFaceGrad)" stroke="#E58E0A" stroke-width="0.9"/>
            <ellipse cx="14.2" cy="18.2" rx="1.9" ry="2.2" fill="#4A2C14"/>
            <ellipse cx="22.8" cy="18.2" rx="1.9" ry="2.2" fill="#4A2C14"/>
            <path d="M13.5 24.4 Q18 26.2 22.8 24.4 Q18 23.6 13.5 24.4 Z" fill="#4A2C14"/>
            <path d="M5.2 13.2 C4.6 11.2 6.6 9.5 9.2 8.2 L16.2 4.9 C17.8 4.2 19.3 5.2 18.8 6.8 L18.2 8.1 L19.6 7.5 C21.0 7.0 21.8 8.3 20.6 9.4 L18.9 10.9 C17.1 12.5 14.5 13.9 11.2 14.5 C8.4 15.0 5.8 14.8 5.2 13.2 Z" fill="#FFE066" stroke="#E58E0A" stroke-width="1.1" stroke-linejoin="round"/>
            <path d="M9.6 10.7 L16.6 7.3 M10.6 12.6 L17.9 9.1" stroke="#E58E0A" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>
        </svg>`;
    }
    return escapeHtml(clean);
}

function buildThreadsActionBarHtml(item, profile, inChatRoom = false) {
    ensureInfoSocialState(item);
    const key = profile.key;
    const likeCount = Array.isArray(item.likes) ? item.likes.length : 0;
    const isLiked = Array.isArray(item.likes) && item.likes.includes(key);
    const commentCount = Array.isArray(item.comments) ? item.comments.length : 0;

    const commentBtnAction = inChatRoom
        ? `document.getElementById('info-comment-input-${item.id}')?.focus()`
        : `openInfoChatRoom(${item.id})`;

    return `
        <div class="relative flex flex-wrap items-center gap-1 sm:gap-1.5 mt-1.5 -ml-1.5 select-none">
            <button type="button" data-info-like-btn="${Number(item.id)}" onclick="toggleInfoLike(${item.id})" title="${isLiked ? 'Batal Suka' : 'Suka'}" aria-pressed="${isLiked ? 'true' : 'false'}"
                class="inline-flex items-center gap-1 px-1.5 py-1 rounded-full transition-colors cursor-pointer ${isLiked ? 'text-rose-500 hover:bg-rose-50' : 'text-gray-600 hover:bg-gray-100 hover:text-rose-500'}">
                <i class="${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart text-[11px]"></i>
                ${likeCount > 0 ? `<span class="text-[9.5px] font-medium tabular-nums">${likeCount}</span>` : ''}
            </button>

            <button type="button" onclick="${commentBtnAction}" title="Obrolan &amp; Komentar"
                class="inline-flex items-center gap-1 px-1.5 py-1 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer">
                <i class="fa-regular fa-comment text-[11px]"></i>
                ${commentCount > 0 ? `<span class="text-[9.5px] font-medium tabular-nums">${commentCount}</span>` : ''}
            </button>

            <button type="button" onclick="shareInformasiPost(${item.id})" title="Bagikan ke WhatsApp, Facebook, dll."
                class="inline-flex items-center gap-1 px-1.5 py-1 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer">
                <i class="fa-regular fa-paper-plane text-[10.5px]"></i>
                ${item.shares > 0 ? `<span class="text-[9.5px] font-medium tabular-nums">${item.shares}</span>` : ''}
            </button>
        </div>
    `;
}

if (typeof document !== 'undefined' && !window.__pantauInfoEmojiDocListener) {
    window.__pantauInfoEmojiDocListener = true;
    document.addEventListener('click', (e) => {
        if (openInfoEmojiPickerId !== null && !e.target.closest('.info-emoji-popover')) {
            openInfoEmojiPickerId = null;
            renderInformasiSection();
        }
    });
}

function renderInformasiChatRoom(item, profile) {
    const chatView = document.getElementById('informasi-chat-view');
    if (!chatView || !item) return;

    const isAdmin = profile.type === 'admin';
    const canEdit = isAdmin || profile.type === 'gl' || profile.type === 'section';
    const comments = Array.isArray(item.comments) ? item.comments : [];
    const remainingMs = getRemainingCommentWaitMs(item, profile);

    const catStyle = INFO_CATEGORY_BADGE[item.kategori] || 'bg-gray-100 text-gray-700';
    const audLabel = item.audiensAll ? 'Semua Karyawan' : (item.audiens && item.audiens.length ? item.audiens.join(', ') : '-');
    const cooldownText = formatInfoCooldownLabel(item);
    const cooldownStyle = !item.chatEnabled
        ? 'bg-red-50 text-red-600 border-red-200'
        : (getInfoCooldownMs(item) > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200');
    const cooldownIcon = !item.chatEnabled ? 'fa-comment-slash' : (getInfoCooldownMs(item) > 0 ? 'fa-clock' : 'fa-comments');
    const cardAccent = getInfoCardAccent(item.kategori);
    const editedMeta = item.editedBy ? ` · Diedit oleh ${escapeHtml(item.editedBy)}` : '';

    const legacyLinks = getUnembeddedLegacyInfoLinks(item)
        .map(lnk => ({ ...lnk, safeUrl: sanitizeExternalUrl(lnk?.url) }))
        .filter(lnk => Boolean(lnk.safeUrl));
    const linksHtml = legacyLinks.length
        ? `<div class="flex flex-wrap items-center gap-2 mt-2">
                ${legacyLinks.map(lnk => `
                    <a href="${escapeHtml(lnk.safeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50/70 hover:bg-teal-100 border border-teal-200 text-[10px] font-medium text-teal-700 transition-colors">
                        <i class="fa-solid fa-link text-[9px]"></i>
                        <span>${escapeHtml(lnk.label || lnk.safeUrl)}</span>
                        <i class="fa-solid fa-arrow-up-right-from-square text-[8px] opacity-75"></i>
                    </a>
                `).join('')}
           </div>`
        : '';

    const messagesHtml = comments.length
        ? comments.map(c => {
            const own = isOwnInfoComment(c, profile);
            const displayAuthorName = String(c.authorName || '')
                .trim()
                .toLowerCase()
                .replace(/\b\w/g, ch => ch.toUpperCase());
            if (own) {
                return `
                    <div class="flex justify-end" data-chat-side="right">
                        <div class="max-w-[84%] sm:max-w-[68%] rounded-2xl rounded-br-sm bg-blue-600 text-white px-3.5 py-2.5 shadow-sm">
                            <div class="flex items-center justify-between gap-3 mb-0.5">
                                <span class="text-[10px] font-bold text-blue-100">${escapeHtml(displayAuthorName)}</span>
                                <div class="flex items-center gap-1.5 shrink-0">
                                    <span class="text-[9.5px] text-blue-200">${escapeHtml(c.timeLabel)}</span>
                                    ${isAdmin ? `
                                        <button type="button" onclick="deleteInfoComment(${item.id}, ${c.id})" title="Hapus pesan" class="text-blue-200 hover:text-white text-[10px]">
                                            <i class="fa-solid fa-trash-can"></i>
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                            <p class="text-xs text-white leading-relaxed break-words whitespace-pre-line">${linkifyInfoText(c.text, 'dark')}</p>
                        </div>
                    </div>
                `;
            }

            const roleColor = c.authorType === 'admin'
                ? 'bg-teal-100 text-teal-700'
                : (c.authorType === 'gl'
                    ? 'bg-indigo-100 text-indigo-700'
                    : (c.authorType === 'section' ? 'bg-purple-100 text-purple-700' : 'bg-gray-200/80 text-gray-600'));
            const initials = String(c.authorName || '?').trim().split(/\s+/).map(p => p[0]).join('').slice(0, 2).toUpperCase();

            return `
                <div class="flex justify-start items-end gap-2" data-chat-side="left">
                    <div class="info-chat-avatar-badge w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[9.5px] font-bold shrink-0 shadow-xs">
                        ${escapeHtml(initials)}
                    </div>
                    <div class="max-w-[84%] sm:max-w-[68%] rounded-2xl rounded-bl-sm bg-gradient-to-b from-white to-slate-100 border border-slate-200 text-gray-800 px-3.5 py-2.5 shadow-xs">
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-0.5">
                            <div class="flex items-center gap-1.5 min-w-0">
                                <span class="text-[11px] font-bold text-gray-800 truncate">${escapeHtml(displayAuthorName)}</span>
                                <span class="info-chat-role-badge px-1.5 py-0.5 rounded-full text-[8.5px] font-semibold leading-none ${roleColor}">${escapeHtml(c.authorRole)}</span>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <span class="text-[9.5px] text-gray-400">${escapeHtml(c.timeLabel)}</span>
                                ${isAdmin ? `
                                    <button type="button" onclick="deleteInfoComment(${item.id}, ${c.id})" title="Hapus pesan" class="text-gray-400 hover:text-red-600 text-[10px]">
                                        <i class="fa-solid fa-trash-can"></i>
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                        <p class="text-xs text-gray-700 leading-relaxed break-words whitespace-pre-line">${linkifyInfoText(c.text, 'light')}</p>
                    </div>
                </div>
            `;
        }).join('')
        : `
            <div class="py-10 text-center space-y-1.5">
                <div class="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                    <i class="fa-regular fa-comments"></i>
                </div>
                <p class="text-xs font-semibold text-gray-500">Belum ada obrolan</p>
            </div>
        `;

    let composerHtml = '';
    if (!item.chatEnabled) {
        composerHtml = `
            <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-100 border border-gray-200 text-[11px] text-gray-600">
                <span><i class="fa-solid fa-lock mr-1.5 text-gray-500"></i>Obrolan dinonaktifkan oleh Admin.</span>
                ${isAdmin ? `<button type="button" onclick="openInformasiModal(${item.id})" class="text-teal-600 font-semibold hover:underline shrink-0">Ubah Pengaturan</button>` : ''}
            </div>
        `;
    } else if (remainingMs > 0) {
        composerHtml = `
            <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                <span>
                    <i class="fa-solid fa-hourglass-half mr-1.5 text-amber-600"></i>
                    Jeda chat aktif (${escapeHtml(cooldownText)}). Kirim lagi dalam
                    <strong class="info-cooldown-timer font-mono text-amber-900" data-info-id="${item.id}">${formatCountdownClock(remainingMs)}</strong>.
                </span>
            </div>
        `;
    } else {
        const showEmojiBar = Number(openChatEmojiBarId) === Number(item.id);
        composerHtml = `
            <div class="space-y-2">
                ${showEmojiBar ? `
                    <div class="flex flex-wrap items-center gap-1 px-2 py-1.5 rounded-xl bg-gray-50 border border-gray-200">
                        ${INFO_QUICK_EMOJIS.map(em => `
                            <button type="button" onclick="appendEmojiToChatInput(${item.id}, '${em}')"
                                class="w-7 h-7 rounded-full hover:bg-white hover:shadow-xs flex items-center justify-center text-[15px] transition-all"
                                title="${em === '🫡' ? 'Hormat' : em}">${renderInfoEmojiVisual(em, 17)}</button>
                        `).join('')}
                    </div>
                ` : ''}
                <form onsubmit="submitInfoComment(event, ${item.id})" class="flex items-center gap-2">
                    <button type="button" onclick="toggleChatEmojiBar(${item.id})" title="Pilih Emoji / Stiker"
                        class="w-8 h-8 rounded-full border border-gray-200 ${showEmojiBar ? 'bg-teal-50 text-teal-700 border-teal-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-700'} flex items-center justify-center shrink-0 transition-colors">
                        <i class="fa-regular fa-face-smile text-[14px]"></i>
                    </button>
                    <input
                        type="text"
                        id="info-comment-input-${item.id}"
                        data-info-chat-input="1"
                        required
                        autocomplete="off"
                        placeholder="Tulis balasan atau emoji sebagai ${escapeHtml(profile.nama)}..."
                        class="flex-1 px-3.5 py-2 rounded-full border border-gray-200 bg-gray-50 focus:bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                    <button type="submit" class="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 shadow-sm transition-colors">
                        <i class="fa-solid fa-paper-plane text-[10px]"></i>
                        <span>Kirim</span>
                    </button>
                </form>
            </div>
        `;
    }

    const photosHtml = buildInformasiPhotosGalleryHtml(item, true);

    chatView.innerHTML = `
        <!-- Header Ruang Obrolan -->
        <div class="px-4 py-2.5 bg-white border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div class="flex items-center gap-2.5 min-w-0">
                <button type="button" onclick="closeInfoChatRoom()"
                    class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-teal-50 text-gray-700 hover:text-teal-700 text-xs font-semibold transition-colors shrink-0">
                    <i class="fa-solid fa-arrow-left text-[10px]"></i>
                    <span>Kembali</span>
                </button>
                <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                        ${isAdmin ? `<span class="px-1.5 py-0.5 rounded-full text-[8px] leading-tight font-bold shrink-0 ${catStyle}">${escapeHtml(item.kategori)}</span>` : ''}
                        <h3 class="text-[13px] sm:text-[14px] font-bold text-gray-900 truncate">${escapeHtml(item.judul)}</h3>
                    </div>
                </div>
            </div>
            ${(canEdit || isAdmin) ? `
                <button type="button" onclick="openInfoRoomHeaderKebabMenu(this, event, ${item.id}, ${canEdit ? 'true' : 'false'}, ${isAdmin ? 'true' : 'false'})"
                    title="Menu Opsi Informasi" aria-label="Menu Opsi Informasi"
                    class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer">
                    <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                </button>
            ` : ''}
        </div>

        <!-- Area Scroll Terpadu: Full Informasi Utama + Daftar Pesan Obrolan -->
        <div id="info-chat-scroll-body" class="flex-1 min-h-0 overflow-y-auto bg-slate-50/70">
            <!-- Informasi Utama (Tampil Full tanpa terpotong) -->
            <div id="info-chat-pinned-post" class="px-3.5 sm:px-5 py-3.5 bg-white border-b border-gray-200">
                <div class="flex items-start gap-2.5">
                    <div class="relative w-7 h-7 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-[9px] shrink-0 shadow-xs">
                        ${escapeHtml(getInfoAuthorInitials(resolveInfoPostAuthorForViewer(item.createdBy)))}
                        <span class="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ${getInfoCategoryDotColor(item.kategori)} ring-2 ring-white"></span>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex flex-wrap items-center justify-between gap-1">
                            <div class="flex items-center gap-1 min-w-0">
                                <span class="text-[10px] font-bold text-gray-900">${escapeHtml(resolveInfoPostAuthorForViewer(item.createdBy))}</span>
                                <i class="fa-solid fa-circle-check text-teal-600 text-[8.5px]"></i>
                                <span class="text-[8.5px] text-gray-400">· ${escapeHtml(item.createdAtLabel)}${editedMeta}</span>
                            </div>
                            ${isAdmin ? `
                                <div class="flex flex-wrap items-center gap-1">
                                    <span class="px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-bold tracking-wide ${catStyle}">${escapeHtml(item.kategori)}</span>
                                    <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-medium bg-gray-100 text-gray-600">
                                        <i class="fa-solid fa-users text-[6.5px] text-gray-400"></i>
                                        <span>${escapeHtml(audLabel)}</span>
                                    </span>
                                    <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-medium border ${cooldownStyle}">
                                        <i class="fa-solid ${cooldownIcon} text-[6.5px]"></i>
                                        <span>${escapeHtml(cooldownText)}</span>
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                        <h4 class="text-[11px] sm:text-[11.5px] font-bold text-gray-900 leading-snug tracking-tight mt-1">${escapeHtml(item.judul)}</h4>
                        <p class="text-[10px] sm:text-[10.5px] text-gray-700 mt-0.5 leading-relaxed whitespace-pre-line break-words">${linkifyInfoText(item.deskripsi, 'light')}</p>
                        ${photosHtml}
                        ${linksHtml}
                        ${buildThreadsActionBarHtml(item, profile, true)}
                    </div>
                </div>
            </div>

            <!-- Daftar Pesan Obrolan -->
            <div id="info-chat-messages" class="px-4 py-4 space-y-2.5">
                ${comments.length ? `
                    <div class="flex items-center gap-2 pb-1">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400">Obrolan (${comments.length})</span>
                        <div class="h-px flex-1 bg-gray-200/80"></div>
                    </div>
                ` : ''}
                ${messagesHtml}
            </div>
        </div>

        <!-- Kolom Kirim Pesan -->
        <div id="info-chat-composer-bar" class="info-chat-composer-bar px-3.5 sm:px-4 py-2.5 sm:py-3 bg-white border-t border-gray-200 shrink-0">
            ${composerHtml}
        </div>
    `;

    const scrollBody = document.getElementById('info-chat-scroll-body');
    if (scrollBody) {
        if (_infoChatShouldScrollBottom) {
            scrollBody.scrollTop = scrollBody.scrollHeight;
            _infoChatShouldScrollBottom = false;
        } else {
            scrollBody.scrollTop = 0;
        }
    }
}

const INFO_READ_STORAGE_PREFIX = 'pantau_se_read_info_ids_v1:';

function getInformasiReaderKey() {
    const actor = (typeof getCurrentRosterActor === 'function') ? getCurrentRosterActor() : null;
    const prof = (typeof getActiveUserProfile === 'function') ? getActiveUserProfile() : null;
    const raw = actor?.nrp || prof?.nrp || prof?.key || actor?.nama || 'guest';
    return String(raw).trim().toLowerCase() || 'guest';
}

function getReadInformasiIdSet() {
    try {
        const raw = localStorage.getItem(INFO_READ_STORAGE_PREFIX + getInformasiReaderKey());
        if (!raw) return new Set();
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr)) return new Set();
        return new Set(arr.map(x => String(x)));
    } catch (_) {
        return new Set();
    }
}

function saveReadInformasiIdSet(idSet) {
    try {
        const arr = Array.from(idSet).slice(-500);
        localStorage.setItem(INFO_READ_STORAGE_PREFIX + getInformasiReaderKey(), JSON.stringify(arr));
    } catch (_) { /* ignore storage quota */ }
}

function markVisibleInformasiAsRead(visibleItems = null) {
    const profile = getActiveUserProfile();
    const list = Array.isArray(visibleItems)
        ? visibleItems
        : informasiState.filter(item => isInfoVisibleToProfile(item, profile));
    if (!list.length) return;
    const readSet = getReadInformasiIdSet();
    let changed = false;
    list.forEach(item => {
        const key = String(item.id);
        if (!readSet.has(key)) {
            readSet.add(key);
            changed = true;
        }
    });
    if (changed) saveReadInformasiIdSet(readSet);
}

function getUnreadInformasiCount(visibleItems = null) {
    const profile = getActiveUserProfile();
    const list = Array.isArray(visibleItems)
        ? visibleItems
        : informasiState.filter(item => isInfoVisibleToProfile(item, profile));
    if (!list.length) return 0;
    const readSet = getReadInformasiIdSet();
    return list.reduce((acc, item) => acc + (readSet.has(String(item.id)) ? 0 : 1), 0);
}

function syncInformasiUnreadBadges(visibleItems = null) {
    const unreadCount = getUnreadInformasiCount(visibleItems);
    const badgeEl = document.getElementById('sidebar-informasi-badge');
    if (badgeEl) {
        if (unreadCount > 0) {
            badgeEl.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
            badgeEl.classList.remove('hidden');
        } else {
            badgeEl.textContent = '';
            badgeEl.classList.add('hidden');
        }
    }
    const mobBadgeEl = document.getElementById('mobile-informasi-badge');
    if (mobBadgeEl) {
        if (unreadCount > 0) {
            mobBadgeEl.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
            mobBadgeEl.classList.remove('hidden');
            mobBadgeEl.classList.add('inline-flex');
        } else {
            mobBadgeEl.textContent = '';
            mobBadgeEl.classList.add('hidden');
            mobBadgeEl.classList.remove('inline-flex');
        }
    }
    return unreadCount;
}

const expandedInfoDescIds = new Set();

function ensureBerandaDateFilterInput() {
    const catSel = document.getElementById('info-category-filter');
    if (!catSel || !catSel.parentNode) return document.getElementById('info-date-filter');
    let dateInp = document.getElementById('info-date-filter');
    if (!dateInp) {
        dateInp = document.createElement('input');
        dateInp.type = 'date';
        dateInp.id = 'info-date-filter';
        dateInp.title = 'Filter Tanggal Posting';
        dateInp.setAttribute('aria-label', 'Filter Tanggal Posting');
        dateInp.className = 'rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500';
        dateInp.addEventListener('change', () => {
            renderInformasiSection();
            if (typeof syncMobileFilterTriggerDots === 'function') syncMobileFilterTriggerDots();
        });
        catSel.insertAdjacentElement('afterend', dateInp);
    }
    return dateInp;
}

function getInfoItemWitaDateIso(item) {
    if (item && item.createdAt) {
        const dt = new Date(item.createdAt);
        if (!isNaN(dt.getTime())) {
            const wita = new Date(dt.getTime() + (8 * 3600 * 1000));
            return wita.toISOString().slice(0, 10);
        }
    }
    const lbl = String(item?.createdAtLabel || '').trim();
    const m = lbl.match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
    if (m) {
        const monMap = { jan: '01', feb: '02', mar: '03', apr: '04', mei: '05', may: '05', jun: '06', jul: '07', agu: '08', aug: '08', sep: '09', okt: '10', oct: '10', nov: '11', des: '12', dec: '12' };
        const mm = monMap[m[2].slice(0, 3).toLowerCase()];
        if (mm) return `${m[3]}-${mm}-${m[1].padStart(2, '0')}`;
    }
    return '';
}

function toggleInfoPostDesc(postId, forceExpand = null, event = null) {
    if (event && event.target && event.target.closest('a')) return;
    const idKey = String(postId);
    const pEl = document.getElementById(`info-desc-${idKey}`);
    const moreBtn = document.getElementById(`info-desc-more-${idKey}`);
    if (!pEl) return;
    if (forceExpand === false && pEl.dataset.canCollapse !== '1') return;
    const nextExpanded = (forceExpand === null) ? !expandedInfoDescIds.has(idKey) : Boolean(forceExpand);
    if (nextExpanded) {
        expandedInfoDescIds.add(idKey);
        pEl.classList.remove('info-desc-clamped');
        if (pEl.dataset.canCollapse === '1') pEl.classList.add('cursor-pointer');
        if (moreBtn) moreBtn.classList.add('hidden');
    } else {
        expandedInfoDescIds.delete(idKey);
        pEl.classList.add('info-desc-clamped');
        pEl.classList.remove('cursor-pointer');
        if (moreBtn && pEl.dataset.canCollapse === '1') moreBtn.classList.remove('hidden');
    }
}

function syncInfoDescClampOverflow() {
    document.querySelectorAll('[data-info-desc-id]').forEach((pEl) => {
        const idKey = pEl.getAttribute('data-info-desc-id');
        const moreBtn = document.getElementById(`info-desc-more-${idKey}`);
        if (!moreBtn) return;
        const wasExpanded = expandedInfoDescIds.has(idKey);
        if (wasExpanded) pEl.classList.add('info-desc-clamped');
        const overflows = (pEl.scrollHeight - pEl.clientHeight) > 3;
        if (wasExpanded) pEl.classList.remove('info-desc-clamped');
        pEl.dataset.canCollapse = overflows ? '1' : '0';
        if (overflows && !wasExpanded) {
            moreBtn.classList.remove('hidden');
            pEl.classList.remove('cursor-pointer');
        } else if (overflows && wasExpanded) {
            moreBtn.classList.add('hidden');
            pEl.classList.add('cursor-pointer');
        } else {
            moreBtn.classList.add('hidden');
            pEl.classList.remove('cursor-pointer');
        }
    });
}

function ensureMobileInfoAddFabDom() {
    if (typeof document === 'undefined') return null;
    let fab = document.getElementById('mob-info-add-fab');
    if (fab) return fab;
    fab = document.createElement('button');
    fab.id = 'mob-info-add-fab';
    fab.type = 'button';
    fab.title = 'Tambah Informasi';
    fab.setAttribute('aria-label', 'Tambah Informasi');
    fab.setAttribute('onclick', 'openInformasiModal()');
    fab.className = 'mob-info-add-fab';
    fab.innerHTML = '<i class="fa-solid fa-plus"></i>';
    document.body.appendChild(fab);
    return fab;
}

function syncMobileInfoAddFab() {
    const fab = ensureMobileInfoAddFabDom();
    if (!fab) return;
    const isMob = typeof window !== 'undefined' && window.innerWidth < 1024;
    const profile = typeof getActiveUserProfile === 'function' ? getActiveUserProfile() : null;
    const isAdmin = Boolean(profile && profile.type === 'admin');
    const isOnBerandaFeed = (typeof currentSection !== 'undefined' && currentSection === 'informasi')
        && (typeof activeInfoChatId === 'undefined' || activeInfoChatId === null);
    const navHidden = document.body.classList.contains('mob-dock-is-hidden');
    const shouldShow = isMob && isAdmin && isOnBerandaFeed && navHidden;
    fab.classList.toggle('is-visible', shouldShow);
}
window.syncMobileInfoAddFab = syncMobileInfoAddFab;

const BERANDA_PINS_STORAGE_KEY = 'pantau_se_beranda_pins_v1';
const MAX_BERANDA_PINS = 3;
let berandaPinnedItemsState = [];
let berandaPinsLoaded = false;

function ensureBerandaPinsLoaded() {
    if (berandaPinsLoaded) return;
    berandaPinsLoaded = true;
    try {
        const raw = localStorage.getItem(BERANDA_PINS_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                berandaPinnedItemsState = parsed
                    .filter(x => x && typeof x.key === 'string' && x.key.trim())
                    .slice(0, MAX_BERANDA_PINS);
            }
        }
    } catch (_) { /* abaikan */ }
}

function saveBerandaPinsLocal() {
    try {
        localStorage.setItem(BERANDA_PINS_STORAGE_KEY, JSON.stringify(berandaPinnedItemsState));
    } catch (_) { /* abaikan */ }
}

function getActiveValidBerandaPins() {
    ensureBerandaPinsLoaded();
    const infoIds = new Set((Array.isArray(informasiState) ? informasiState : []).map(i => `info::${i.id}`));
    const openFormIds = new Set(
        (typeof formSeState !== 'undefined' && Array.isArray(formSeState) ? formSeState : [])
            .filter(f => f && f.status === 'open' && f.show_on_beranda)
            .map(f => `form::${f.id}`)
    );
    // Hanya buang pin bila data sumber sudah termuat dan item benar-benar hilang/ditutup
    const infoLoaded = infoIds.size > 0;
    const formLoaded = typeof formSeState !== 'undefined' && Array.isArray(formSeState) && formSeState.length > 0;
    return berandaPinnedItemsState.filter(p => {
        if (!p || !p.key) return false;
        if (p.key.startsWith('info::')) return !infoLoaded || infoIds.has(p.key);
        if (p.key.startsWith('form::')) return !formLoaded || openFormIds.has(p.key);
        return false;
    });
}

function getBerandaPinTimestamp(pinKey) {
    const active = getActiveValidBerandaPins();
    const found = active.find(p => p.key === pinKey);
    return found ? (Number(found.pinnedAt) || 1) : 0;
}

function toggleBerandaPin(pinKey) {
    if (typeof getNormalizedAccessRole === 'function' && getNormalizedAccessRole() !== 'admin') {
        if (typeof showToast === 'function') showToast('Akses ditolak: khusus Admin.', 'error');
        return;
    }
    const key = String(pinKey || '').trim();
    if (!key) return;
    ensureBerandaPinsLoaded();
    const active = getActiveValidBerandaPins();
    const existsIdx = active.findIndex(p => p.key === key);

    const execToggle = () => {
        let nextPins;
        let actionMsg = '';
        if (existsIdx >= 0) {
            nextPins = active.filter(p => p.key !== key);
            actionMsg = 'Pin postingan dilepas.';
        } else {
            if (active.length >= MAX_BERANDA_PINS) {
                if (typeof showToast === 'function') {
                    showToast(`Maksimal hanya ${MAX_BERANDA_PINS} postingan yang bisa di-pin. Lepas salah satu pin terlebih dahulu.`, 'warning');
                }
                return;
            }
            nextPins = [{ key, pinnedAt: Date.now() }, ...active].slice(0, MAX_BERANDA_PINS);
            actionMsg = `Postingan disematkan ke paling atas (${nextPins.length}/${MAX_BERANDA_PINS}).`;
        }

        berandaPinnedItemsState = nextPins;
        saveBerandaPinsLocal();
        if (typeof pushBerandaPinsToSupabase === 'function') {
            pushBerandaPinsToSupabase(nextPins);
        }
        if (typeof renderInformasiSection === 'function') renderInformasiSection();
        if (typeof showToast === 'function' && actionMsg) showToast(actionMsg, 'success');
    };

    if (existsIdx >= 0 && typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Lepas Pin Postingan?',
            message: 'Postingan ini akan diturunkan dari posisi teratas Beranda. Lanjutkan?',
            confirmText: 'Ya, Lepas Pin',
            confirmIcon: 'fa-thumbtack',
            danger: false,
            onConfirm: execToggle
        });
    } else {
        execToggle();
    }
}
window.toggleBerandaPin = toggleBerandaPin;

function hydrateBerandaPinsFromConfigRow(rawJson) {
    ensureBerandaPinsLoaded();
    try {
        const parsed = JSON.parse(String(rawJson || '[]'));
        if (Array.isArray(parsed)) {
            berandaPinnedItemsState = parsed
                .filter(x => x && typeof x.key === 'string' && x.key.trim())
                .slice(0, MAX_BERANDA_PINS);
            saveBerandaPinsLocal();
            if (typeof currentSection !== 'undefined' && currentSection === 'informasi' && typeof renderInformasiSection === 'function') {
                renderInformasiSection();
            }
        }
    } catch (_) { /* abaikan */ }
}
window.hydrateBerandaPinsFromConfigRow = hydrateBerandaPinsFromConfigRow;

function closeAllBerandaPostMenus() {
    document.querySelectorAll('[data-beranda-post-menu]').forEach(el => el.classList.add('hidden'));
}
window.closeAllBerandaPostMenus = closeAllBerandaPostMenus;

function toggleBerandaPostMenu(menuId, event) {
    if (event) event.stopPropagation();
    const menu = document.getElementById(menuId);
    if (!menu) return;
    const willOpen = menu.classList.contains('hidden');
    closeAllBerandaPostMenus();
    if (willOpen) menu.classList.remove('hidden');
}
window.toggleBerandaPostMenu = toggleBerandaPostMenu;

if (typeof document !== 'undefined' && !window._pantauBerandaPostMenuOutsideBound) {
    window._pantauBerandaPostMenuOutsideBound = true;
    document.addEventListener('click', (e) => {
        if (!e.target?.closest?.('[data-beranda-post-menu-wrap]')) {
            closeAllBerandaPostMenus();
        }
    });
}

function parseBerandaPostTimeMs(raw) {
    if (!raw) return 0;
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    const ms = Date.parse(String(raw));
    return Number.isFinite(ms) ? ms : 0;
}

function renderInformasiSection() {
    syncMobileInfoAddFab();
    const feedView = document.getElementById('informasi-feed-view');
    const chatView = document.getElementById('informasi-chat-view');
    const container = document.getElementById('informasi-list-container');
    const profile = getActiveUserProfile();
    const isAdmin = profile.type === 'admin';
    const canEdit = isAdmin || profile.type === 'gl' || profile.type === 'section';

    const visibleAll = informasiState.filter(item => isInfoVisibleToProfile(item, profile));
    if (typeof currentSection !== 'undefined' && currentSection === 'informasi') {
        markVisibleInformasiAsRead(visibleAll);
    }
    syncInformasiUnreadBadges(visibleAll);

    // Jika sedang membuka ruang obrolan salah satu informasi
    const activeItem = activeInfoChatId !== null
        ? visibleAll.find(i => Number(i.id) === Number(activeInfoChatId))
        : null;

    if (activeItem && chatView && feedView) {
        feedView.classList.add('hidden');
        feedView.classList.remove('flex');
        chatView.classList.remove('hidden');
        chatView.classList.add('flex');
        renderInformasiChatRoom(activeItem, profile);
        const titleEl = document.getElementById('header-page-title');
        if (titleEl && currentSection === 'informasi') titleEl.textContent = 'Beranda › Obrolan';
        syncInfoCooldownTicker();
        return;
    }

    activeInfoChatId = null;
    if (feedView && chatView) {
        feedView.classList.remove('hidden');
        feedView.classList.add('flex');
        chatView.classList.add('hidden');
        chatView.classList.remove('flex');
    }
    const titleEl = document.getElementById('header-page-title');
    if (titleEl && currentSection === 'informasi') titleEl.textContent = 'Beranda';
    if (!container) return;

    ensureBerandaDateFilterInput();
    const query = (document.getElementById('info-search')?.value || '').trim().toLowerCase();
    window._pantauInsideRenderInfoFeed = true;
    try {
        if (typeof renderBerandaFormSeCards === 'function') {
            renderBerandaFormSeCards(query);
        }
    } finally {
        window._pantauInsideRenderInfoFeed = false;
    }
    const catFilter = document.getElementById('info-category-filter')?.value || 'all';
    const dateFilter = String(document.getElementById('info-date-filter')?.value || '').trim();

    const filtered = visibleAll.filter(item => {
        if (catFilter !== 'all' && item.kategori !== catFilter) return false;
        if (dateFilter && getInfoItemWitaDateIso(item) !== dateFilter) return false;
        if (!query) return true;
        const audText = item.audiensAll ? 'semua karyawan' : (item.audiens || []).join(' ').toLowerCase();
        return (
            String(item.judul || '').toLowerCase().includes(query) ||
            String(item.deskripsi || '').toLowerCase().includes(query) ||
            String(item.kategori || '').toLowerCase().includes(query) ||
            audText.includes(query)
        );
    });

    const formSeCandidates = (catFilter === 'all' && typeof getBerandaFormSeCandidates === 'function')
        ? getBerandaFormSeCandidates(query, dateFilter)
        : [];

    const unifiedFeed = [
        ...filtered.map(item => ({
            kind: 'info',
            pinKey: `info::${item.id}`,
            pinnedAt: getBerandaPinTimestamp(`info::${item.id}`),
            createdAtMs: parseBerandaPostTimeMs(item.createdAt || item.created_at) || Number(item.id) || 0,
            item
        })),
        ...formSeCandidates.map(form => ({
            kind: 'form',
            pinKey: `form::${form.id}`,
            pinnedAt: getBerandaPinTimestamp(`form::${form.id}`),
            createdAtMs: parseBerandaPostTimeMs(form.created_at) || 0,
            form
        }))
    ];

    // Urutan: 1) Postingan yang di-PIN (maks 3) paling atas, 2) Postingan terbaru berdasarkan waktu pembuatan
    unifiedFeed.sort((a, b) => {
        const aPin = a.pinnedAt > 0 ? 1 : 0;
        const bPin = b.pinnedAt > 0 ? 1 : 0;
        if (aPin !== bPin) return bPin - aPin;
        if (aPin && bPin && a.pinnedAt !== b.pinnedAt) return b.pinnedAt - a.pinnedAt;
        return (b.createdAtMs || 0) - (a.createdAtMs || 0);
    });

    if (!unifiedFeed.length) {
        container.innerHTML = `
                    <div class="py-12 text-center space-y-2">
                        <div class="w-10 h-10 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                            <i class="fa-solid fa-house"></i>
                        </div>
                        <p class="text-xs font-semibold text-gray-600">Tidak ada informasi tersedia.</p>
                        ${isAdmin ? `<button type="button" onclick="openInformasiModal()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold hover:bg-teal-100"><i class="fa-solid fa-plus"></i> Tambah Informasi Baru</button>` : ''}
                    </div>
                `;
        syncInfoCooldownTicker();
        return;
    }

    container.innerHTML = unifiedFeed.map(entry => {
        const isPinned = entry.pinnedAt > 0;
        if (entry.kind === 'form') {
            return typeof buildBerandaFormSePostCardHtml === 'function'
                ? buildBerandaFormSePostCardHtml(entry.form, isPinned)
                : '';
        }
        const item = entry.item;
        ensureInfoSocialState(item);
        const catStyle = INFO_CATEGORY_BADGE[item.kategori] || 'bg-gray-100 text-gray-700';
        const audLabel = item.audiensAll ? 'Semua Karyawan' : (item.audiens && item.audiens.length ? item.audiens.join(', ') : '-');
        const cooldownText = formatInfoCooldownLabel(item);
        const cooldownStyle = !item.chatEnabled
            ? 'bg-red-50 text-red-600 border-red-200'
            : (getInfoCooldownMs(item) > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200');
        const cooldownIcon = !item.chatEnabled ? 'fa-comment-slash' : (getInfoCooldownMs(item) > 0 ? 'fa-clock' : 'fa-comments');

        const legacyLinks = getUnembeddedLegacyInfoLinks(item)
            .map(lnk => ({ ...lnk, safeUrl: sanitizeExternalUrl(lnk?.url) }))
            .filter(lnk => Boolean(lnk.safeUrl));
        const linksHtml = legacyLinks.length
            ? `<div class="flex flex-wrap items-center gap-1 mt-1.5">
                        ${legacyLinks.map(lnk => `
                            <a href="${escapeHtml(lnk.safeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-50 hover:bg-teal-50 border border-gray-200 hover:border-teal-200 text-[8.5px] font-medium text-teal-700 transition-colors">
                                <i class="fa-solid fa-link text-[7.5px]"></i>
                                <span>${escapeHtml(lnk.label || lnk.safeUrl)}</span>
                                <i class="fa-solid fa-arrow-up-right-from-square text-[7px] opacity-70"></i>
                            </a>
                        `).join('')}
                    </div>`
            : '';

        const comments = Array.isArray(item.comments) ? item.comments : [];
        const commentCount = comments.length;
        const editedMeta = item.editedBy ? ` · Diedit ${escapeHtml(resolveInfoPostAuthorForViewer(item.editedBy))}` : '';
        const authorName = resolveInfoPostAuthorForViewer(item.createdBy);
        const authorInitials = getInfoAuthorInitials(authorName);
        const catDot = getInfoCategoryDotColor(item.kategori);
        const uniqueReplyAuthors = [];
        comments.forEach(c => {
            const init = getInfoAuthorInitials(c.authorName);
            if (!uniqueReplyAuthors.includes(init)) uniqueReplyAuthors.push(init);
        });
        const miniReplyAvatarsHtml = uniqueReplyAuthors.slice(0, 2).map((init, idx) =>
            `<span class="w-3.5 h-3.5 rounded-full ${idx === 0 ? 'bg-slate-600' : 'bg-teal-600'} text-white text-[6px] font-bold inline-flex items-center justify-center ring-1 ring-white ${idx > 0 ? '-ml-1' : ''}">${escapeHtml(init)}</span>`
        ).join('');

        const photosHtml = buildInformasiPhotosGalleryHtml(item, false);
        const isPendingSync = Boolean(item._pendingSync || Number(item.id) >= 1e12);
        const adminBadgesRowHtml = (isAdmin || isPendingSync || isPinned) ? `
                                        <div class="flex flex-wrap items-center gap-1 mt-1">
                                            ${isPinned ? `
                                                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-bold uppercase tracking-wide bg-amber-50 text-amber-700 border border-amber-200/90">
                                                    <i class="fa-solid fa-thumbtack text-[6.5px]"></i>
                                                    <span>Disematkan</span>
                                                </span>
                                            ` : ''}
                                            ${isAdmin ? `
                                                <span class="px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-bold tracking-wide ${catStyle}">${escapeHtml(item.kategori)}</span>
                                                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-medium bg-gray-100 text-gray-600">
                                                    <i class="fa-solid fa-users text-[6.5px] text-gray-400"></i>
                                                    <span>${escapeHtml(audLabel)}</span>
                                                </span>
                                                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-medium border ${cooldownStyle}">
                                                    <i class="fa-solid ${cooldownIcon} text-[6.5px]"></i>
                                                    <span>${escapeHtml(cooldownText)}</span>
                                                </span>
                                            ` : ''}
                                            ${isPendingSync ? `
                                                <button type="button" onclick="if(typeof syncBerandaFromSupabase==='function'){syncBerandaFromSupabase({deltaOnly:false});}" title="Belum tersinkron ke server · klik untuk kirim ulang" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7.5px] leading-tight font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100">
                                                    <i class="fa-solid fa-cloud-arrow-up text-[6.5px]"></i>
                                                    <span>Menunggu Sinkron</span>
                                                </button>
                                            ` : ''}
                                        </div>` : '';

        return `
                    <article id="info-post-${item.id}" class="px-3.5 sm:px-5 py-3 bg-white hover:bg-gray-50/40 transition-colors">
                        <div class="flex items-start gap-2.5 max-w-4xl">
                            <!-- Kolom Kiri: Avatar Penulis & Garis Thread -->
                            <div class="w-7 shrink-0 flex flex-col items-center self-stretch">
                                <div class="relative w-7 h-7 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-[9px] shadow-xs shrink-0">
                                    ${escapeHtml(authorInitials)}
                                    <span class="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ${catDot} ring-2 ring-white" title="${escapeHtml(item.kategori)}"></span>
                                </div>
                                ${commentCount > 0 ? `
                                    <div class="w-[1.5px] flex-1 bg-gray-200/90 rounded-full my-1.5 min-h-[14px]"></div>
                                    <button type="button" onclick="openInfoChatRoom(${item.id})" class="flex items-center justify-center hover:opacity-80 transition-opacity" title="Lihat ${commentCount} balasan">
                                        ${miniReplyAvatarsHtml}
                                    </button>
                                ` : ''}
                            </div>

                            <!-- Kolom Kanan: Header, Badge Kecil (Khusus Admin), Isi Informasi, Foto, & Action Bar -->
                            <div class="flex-1 min-w-0">
                                <div class="flex items-start justify-between gap-2">
                                    <div class="min-w-0">
                                        <div class="flex flex-wrap items-center gap-1">
                                            <span class="text-[10px] font-bold text-gray-900 leading-none">${escapeHtml(authorName)}</span>
                                            <i class="fa-solid fa-circle-check text-teal-600 text-[8.5px]" title="Resmi Support Equipment"></i>
                                            <span class="text-[8.5px] text-gray-400 leading-none">${escapeHtml(item.createdAtLabel)}${editedMeta}</span>
                                        </div>
                                        ${adminBadgesRowHtml}
                                    </div>

                                    ${(isAdmin || canEdit) ? `
                                        <div class="relative shrink-0" data-beranda-post-menu-wrap>
                                            <button type="button" onclick="toggleBerandaPostMenu('beranda-menu-info-${Number(item.id)}', event)"
                                                class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer"
                                                title="Menu Opsi Postingan">
                                                <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                                            </button>
                                            <div id="beranda-menu-info-${Number(item.id)}" data-beranda-post-menu
                                                class="hidden absolute right-0 top-full mt-1 w-44 rounded-xl bg-white border border-gray-200 shadow-xl py-1 z-40">
                                                ${isAdmin ? `
                                                    <button type="button" onclick="closeAllBerandaPostMenus(); toggleBerandaPin('info::${Number(item.id)}')"
                                                        class="w-full px-3 py-2 text-left text-[11px] font-semibold ${isPinned ? 'text-amber-600' : 'text-gray-700'} hover:bg-gray-50 flex items-center gap-2 transition-colors cursor-pointer">
                                                        <i class="fa-solid fa-thumbtack text-[10px] w-3.5 text-center ${isPinned ? 'text-amber-500' : 'text-gray-400'}"></i>
                                                        <span>${isPinned ? 'Lepas Sematan' : 'Sematkan ke Atas'}</span>
                                                    </button>
                                                ` : ''}
                                                ${canEdit ? `
                                                    <button type="button" onclick="closeAllBerandaPostMenus(); openInformasiModal(${item.id})"
                                                        class="w-full px-3 py-2 text-left text-[11px] font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors cursor-pointer">
                                                        <i class="fa-solid fa-pen-to-square text-[10px] w-3.5 text-center text-teal-600"></i>
                                                        <span>Edit Postingan</span>
                                                    </button>
                                                ` : ''}
                                                ${isAdmin ? `
                                                    <div class="my-1 border-t border-gray-100"></div>
                                                    <button type="button" onclick="closeAllBerandaPostMenus(); confirmDeleteInformasi(${item.id})"
                                                        class="w-full px-3 py-2 text-left text-[11px] font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer">
                                                        <i class="fa-solid fa-trash-can text-[10px] w-3.5 text-center"></i>
                                                        <span>Hapus Postingan</span>
                                                    </button>
                                                ` : ''}
                                            </div>
                                        </div>
                                    ` : ''}
                                </div>

                                <!-- Konten Postingan (Proporsional & Kompak; clamp 9 baris + Selengkapnya...) -->
                                <h4 class="text-[11px] sm:text-[11.5px] font-bold text-gray-900 leading-snug tracking-tight mt-1.5">${escapeHtml(item.judul)}</h4>
                                <p id="info-desc-${item.id}" data-info-desc-id="${item.id}" onclick="if(expandedInfoDescIds.has('${item.id}')) toggleInfoPostDesc('${item.id}', false, event)" class="text-[10px] sm:text-[10.5px] text-gray-700 mt-0.5 leading-relaxed whitespace-pre-line break-words ${expandedInfoDescIds.has(String(item.id)) ? 'cursor-pointer' : 'info-desc-clamped'}">${linkifyInfoText(item.deskripsi, 'light')}</p>
                                <button type="button" id="info-desc-more-${item.id}" onclick="toggleInfoPostDesc('${item.id}', true, event)" class="hidden mt-0.5 text-[10px] sm:text-[10.5px] font-semibold text-teal-600 hover:underline focus:outline-none">Selengkapnya...</button>
                                ${photosHtml}
                                ${linksHtml}

                                <!-- Bar Aksi Bawah (Like, Obrolan, Share) -->
                                ${buildThreadsActionBarHtml(item, profile, false)}

                                ${commentCount > 0 ? `
                                    <div class="mt-0.5 flex items-center gap-1.5 text-[8.5px] text-gray-400">
                                        <button type="button" onclick="openInfoChatRoom(${item.id})" class="hover:text-gray-700 hover:underline transition-colors">
                                            ${commentCount} balasan · ${item.chatEnabled ? 'Lihat obrolan' : 'Obrolan dikunci'}
                                        </button>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    </article>
                `;
    }).join('');

    syncInfoCooldownTicker();
    requestAnimationFrame(syncInfoDescClampOverflow);
}

function openInfoChatRoom(infoId) {
    _infoChatShouldScrollBottom = false;
    if (typeof navigateTo === 'function') {
        navigateTo('informasi', String(Number(infoId)));
    } else {
        activeInfoChatId = Number(infoId);
        renderInformasiSection();
    }
    if (window.innerWidth >= 1024) {
        const input = document.getElementById(`info-comment-input-${Number(infoId)}`);
        if (input) input.focus();
    }
}

function closeInfoChatRoom() {
    if (typeof handleMobileAppBack === 'function' && typeof _pantauHistoryDepth !== 'undefined' && _pantauHistoryDepth > 0 && currentSection === 'informasi' && activeInfoChatId !== null) {
        handleMobileAppBack();
        return;
    }
    if (typeof navigateTo === 'function') {
        navigateTo('informasi');
    } else {
        activeInfoChatId = null;
        renderInformasiSection();
    }
}

function toggleInfoComments(infoId) {
    openInfoChatRoom(infoId);
}

function submitInfoComment(event, infoId) {
    event.preventDefault();
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    if (!item) return;

    const profile = getActiveUserProfile();
    if (!item.chatEnabled) {
        showToast('Obrolan pada informasi ini sedang dinonaktifkan oleh Admin.', 'error');
        return;
    }

    const remainingMs = getRemainingCommentWaitMs(item, profile);
    if (remainingMs > 0) {
        showToast(`Jeda chat aktif. Tunggu ${formatCountdownClock(remainingMs)} lagi.`, 'error');
        return;
    }

    const input = document.getElementById(`info-comment-input-${infoId}`);
    const text = String(input?.value || '').trim();
    if (!text) return;

    if (!Array.isArray(item.comments)) item.comments = [];
    const commentObj = {
        id: Date.now(),
        authorKey: profile.key,
        authorName: profile.nama,
        authorRole: profile.jabatan,
        authorType: profile.type,
        text,
        timeLabel: formatNowWitaLabel().replace('Hari ini, ', ''),
        _pendingSync: true
    };
    item.comments.push(commentObj);
    if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();

    if (profile.type !== 'admin' && getInfoCooldownMs(item) > 0) {
        infoCommentCooldowns[`${infoId}::${profile.key}`] = Date.now();
    }

    activeInfoChatId = Number(infoId);
    _infoChatShouldScrollBottom = true;
    renderInformasiSection();
    const nextInput = document.getElementById(`info-comment-input-${infoId}`);
    if (nextInput) nextInput.focus();

    // Kirim realtime ke Supabase + Broadcast ke seluruh audiens online
    if (typeof pushInformasiCommentToSupabase === 'function') {
        pushInformasiCommentToSupabase(item.id, commentObj).then((saved) => {
            if (saved && saved.id) {
                commentObj.id = Number(saved.id);
                delete commentObj._pendingSync;
                if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();
                if (typeof renderInformasiSection === 'function') renderInformasiSection();
            }
        }).catch(() => { });
    }
}

function deleteInfoComment(infoId, commentId) {
    if (getActiveUserProfile().type !== 'admin') {
        showToast('Hanya Admin yang dapat menghapus komentar.', 'error');
        return;
    }
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    if (!item || !Array.isArray(item.comments)) return;
    const targetComment = item.comments.find(c => Number(c.id) === Number(commentId));
    if (!targetComment) return;
    const performDelete = () => {
        const targetItem = informasiState.find(i => Number(i.id) === Number(infoId));
        if (!targetItem || !Array.isArray(targetItem.comments)) return;
        targetItem.comments = targetItem.comments.filter(c => Number(c.id) !== Number(commentId));
        if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();
        renderInformasiSection();
        if (typeof deleteInformasiCommentFromSupabase === 'function') {
            deleteInformasiCommentFromSupabase(infoId, commentId);
        }
        showToast('Komentar dihapus oleh Admin.', 'success');
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hapus Komentar?',
            message: `Apakah Anda yakin ingin menghapus komentar dari <strong>${escapeHtml(targetComment.authorName || targetComment.author || 'pengguna')}</strong>?`,
            confirmText: 'Ya, Hapus',
            confirmIcon: 'fa-trash-can',
            onConfirm: performDelete
        });
    } else if (window.confirm(`Hapus komentar dari ${targetComment.authorName || targetComment.author || 'pengguna'}?`)) {
        performDelete();
    }
}

function toggleAllInfoAudience(checked) {
    document.querySelectorAll('.info-audience-checkbox').forEach(cb => {
        cb.checked = Boolean(checked);
    });
}

function onSpecificInfoAudienceChange() {
    const allCbs = Array.from(document.querySelectorAll('.info-audience-checkbox'));
    const allChecked = allCbs.length > 0 && allCbs.every(cb => cb.checked);
    const allCb = document.getElementById('info-audience-all');
    if (allCb) allCb.checked = allChecked;
}

function addInfoLinkRow(url = '', label = '') {
    const container = document.getElementById('info-links-container');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'info-link-row grid grid-cols-1 sm:grid-cols-12 gap-2 items-center';
    row.innerHTML = `
                <input type="text" class="info-link-label sm:col-span-5 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="Judul link (opsional)" value="${escapeHtml(label)}">
                <input type="text" class="info-link-url sm:col-span-6 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="https://contoh-link.com/dokumen" value="${escapeHtml(url)}">
                <button type="button" onclick="removeInfoLinkRow(this)" class="sm:col-span-1 w-full sm:w-7 h-7 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center shrink-0" title="Hapus baris link">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            `;
    container.appendChild(row);
}

function removeInfoLinkRow(btn) {
    const row = btn?.closest?.('.info-link-row');
    if (!row) return;
    const performRemove = () => {
        if (row && row.isConnected) row.remove();
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hapus Baris Tautan?',
            message: 'Apakah Anda yakin ingin menghapus baris tautan ini?',
            confirmText: 'Ya, Hapus',
            confirmIcon: 'fa-trash-can',
            onConfirm: performRemove
        });
    } else if (window.confirm('Apakah Anda yakin ingin menghapus baris tautan ini?')) {
        performRemove();
    }
}

function toggleInfoChatCooldownFields() {
    const enabled = Boolean(document.getElementById('info-chat-enabled')?.checked);
    const wrap = document.getElementById('info-cooldown-wrap');
    if (wrap) {
        wrap.classList.toggle('opacity-50', !enabled);
        wrap.classList.toggle('pointer-events-none', !enabled);
    }
}

function setInfoCooldownPreset(value, unit, enabled) {
    const enabledEl = document.getElementById('info-chat-enabled');
    const valEl = document.getElementById('info-cooldown-value');
    const unitEl = document.getElementById('info-cooldown-unit');
    if (enabledEl) enabledEl.checked = enabled;
    if (valEl) valEl.value = String(value);
    if (unitEl) unitEl.value = unit;
    toggleInfoChatCooldownFields();
}

function openInformasiModal(infoId = null) {
    const profile = getActiveUserProfile();
    const isAdmin = profile.type === 'admin';
    const isGl = profile.type === 'gl' || profile.type === 'section';

    if (!infoId && !isAdmin) {
        showToast('Hanya Admin yang dapat menambahkan informasi baru.', 'error');
        return;
    }
    if (infoId && !isAdmin && !isGl) {
        showToast('Hanya Admin atau Group Leader yang dapat mengedit informasi.', 'error');
        return;
    }

    const modal = document.getElementById('modal-informasi');
    const form = document.getElementById('form-informasi');
    if (!modal || !form) return;
    form.reset();

    const item = infoId ? informasiState.find(i => Number(i.id) === Number(infoId)) : null;
    document.getElementById('info-edit-id').value = item ? String(item.id) : '';
    document.getElementById('modal-info-title').textContent = item ? 'Edit Informasi' : 'Tambah Informasi Baru';
    document.getElementById('modal-info-subtitle').textContent = item
        ? (isAdmin ? 'Perbarui konten, audiens target, foto, & pembatasan chat' : 'Mode Group Leader: edit keterangan, judul, deskripsi, & lampiran foto')
        : 'Bagikan pengumuman beserta audiens target, foto, & pembatasan chat';
    document.getElementById('btn-submit-info-text').textContent = item ? 'Simpan Perubahan' : 'Bagikan Informasi';

    infoModalRemovedPhotos = [];
    const photoStatusEl = document.getElementById('info-photo-upload-status');
    if (photoStatusEl) {
        photoStatusEl.textContent = '';
        photoStatusEl.classList.add('hidden');
    }

    if (item) {
        document.getElementById('info-kategori').value = item.kategori;
        document.getElementById('info-judul').value = item.judul;
        // Jika informasi lama pernah punya lampiran link terpisah yang belum ada di deskripsi, gabungkan otomatis ke deskripsi
        const legacyUnembedded = getUnembeddedLegacyInfoLinks(item);
        const descWithLegacy = legacyUnembedded.length
            ? `${String(item.deskripsi || '').trim()}\n\n${legacyUnembedded.map(l => (l.label && l.label !== l.url ? `${l.label}\n${l.url}` : l.url)).join('\n')}`
            : String(item.deskripsi || '');
        document.getElementById('info-deskripsi').value = descWithLegacy;
        const isAllAud = Boolean(item.audiensAll);
        document.getElementById('info-audience-all').checked = isAllAud;
        document.querySelectorAll('.info-audience-checkbox').forEach(cb => {
            cb.checked = isAllAud || (Array.isArray(item.audiens) && item.audiens.some(a =>
                (typeof matchesMasterJabatan === 'function' ? matchesMasterJabatan(a, cb.value) : String(a || '').trim().toLowerCase() === String(cb.value || '').trim().toLowerCase())
            ));
        });
        onSpecificInfoAudienceChange();
        infoModalPhotos = getInformasiPhotos(item).map(p => ({ ...p, isNew: false, dataUrl: '' }));
        document.getElementById('info-chat-enabled').checked = Boolean(item.chatEnabled);
        document.getElementById('info-cooldown-value').value = String(item.chatCooldownValue || 0);
        document.getElementById('info-cooldown-unit').value = item.chatCooldownUnit || 'minutes';
    } else {
        document.getElementById('info-kategori').value = 'OPERASIONAL';
        document.getElementById('info-audience-all').checked = true;
        document.querySelectorAll('.info-audience-checkbox').forEach(cb => { cb.checked = true; });
        infoModalPhotos = [];
        document.getElementById('info-chat-enabled').checked = true;
        document.getElementById('info-cooldown-value').value = '0';
        document.getElementById('info-cooldown-unit').value = 'minutes';
    }
    renderInfoModalPhotosPreview();

    // Kunci kontrol pembatasan audiens, slow mode chat & hapus bila user adalah GL (hanya Admin)
    const lockAdminControls = !isAdmin;
    const audAllEl = document.getElementById('info-audience-all');
    if (audAllEl) audAllEl.disabled = lockAdminControls;
    document.querySelectorAll('.info-audience-checkbox').forEach(cb => { cb.disabled = lockAdminControls; });
    document.getElementById('info-audience-lock-note')?.classList.toggle('hidden', !lockAdminControls);

    const chatEnabledEl = document.getElementById('info-chat-enabled');
    const cooldownValEl = document.getElementById('info-cooldown-value');
    const cooldownUnitEl = document.getElementById('info-cooldown-unit');
    if (chatEnabledEl) chatEnabledEl.disabled = lockAdminControls;
    if (cooldownValEl) cooldownValEl.disabled = lockAdminControls;
    if (cooldownUnitEl) cooldownUnitEl.disabled = lockAdminControls;
    document.querySelectorAll('#info-cooldown-wrap button').forEach(btn => { btn.disabled = lockAdminControls; });
    document.getElementById('info-chat-lock-note')?.classList.toggle('hidden', !lockAdminControls);

    const delBtn = document.getElementById('btn-delete-informasi');
    if (delBtn) {
        const showDelete = Boolean(item && isAdmin);
        delBtn.classList.toggle('hidden', !showDelete);
        delBtn.classList.toggle('inline-flex', showDelete);
    }

    toggleInfoChatCooldownFields();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeInformasiModal() {
    const modal = document.getElementById('modal-informasi');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function handleInformasiSubmit(event) {
    event.preventDefault();
    const profile = getActiveUserProfile();
    const isAdmin = profile.type === 'admin';
    const editId = Number(document.getElementById('info-edit-id').value) || 0;

    if (!editId && !isAdmin) {
        showToast('Hanya Admin yang dapat menambahkan informasi baru.', 'error');
        return;
    }
    if (editId && !isAdmin && profile.type !== 'gl' && profile.type !== 'section') {
        showToast('Hanya Admin, Section, atau Group Leader yang dapat mengedit informasi.', 'error');
        return;
    }

    const kategori = document.getElementById('info-kategori').value;
    const judul = document.getElementById('info-judul').value.trim();
    const deskripsi = document.getElementById('info-deskripsi').value.trim();
    const allAudCbs = Array.from(document.querySelectorAll('.info-audience-checkbox'));
    const audiens = allAudCbs
        .filter(cb => cb.checked)
        .map(cb => cb.value);
    const audiensAll = Boolean(document.getElementById('info-audience-all').checked) ||
        (allAudCbs.length > 0 && audiens.length === allAudCbs.length);

    if (!judul || !deskripsi) {
        showToast('Judul dan deskripsi informasi wajib diisi.', 'error');
        return;
    }

    if (isAdmin && !audiensAll && audiens.length === 0) {
        showToast('Pilih "Semua Karyawan" atau minimal satu jabatan audiens.', 'error');
        return;
    }

    // Link kini dibaca otomatis dari teks deskripsi (tidak perlu input lampiran link terpisah)
    const links = [];

    const chatEnabled = Boolean(document.getElementById('info-chat-enabled').checked);
    const rawCooldown = Math.max(0, parseInt(document.getElementById('info-cooldown-value').value, 10) || 0);
    const chatCooldownUnit = document.getElementById('info-cooldown-unit').value === 'hours' ? 'hours' : 'minutes';

    const submitBtn = document.querySelector('#form-informasi button[type="submit"]');
    const submitLbl = document.getElementById('btn-submit-info-text');
    const prevLblText = submitLbl ? submitLbl.textContent : '';
    if (submitBtn) {
        if (submitBtn.disabled) return;
        submitBtn.disabled = true;
    }
    if (submitLbl) submitLbl.textContent = 'Loading...';

    const photoStatusEl = document.getElementById('info-photo-upload-status');
    if (photoStatusEl) {
        photoStatusEl.textContent = '';
        photoStatusEl.classList.add('hidden');
    }

    try {
        // Upload foto baru (jika ada) ke Google Drive via GAS -> simpan hanya kode link & URL Google Drive
        const finalPhotos = [];
        const totalModalPhotos = infoModalPhotos.length;
        const newPhotoTotal = infoModalPhotos.filter(p => p && p.isNew && p.dataUrl).length;
        let uploadedNewCount = 0;

        for (let idx = 0; idx < totalModalPhotos; idx++) {
            const p = infoModalPhotos[idx];
            if (!p) continue;
            const titledFileName = buildInfoPhotoFileNameFromTitle(judul, idx, totalModalPhotos);
            if (!p.isNew && p.url) {
                finalPhotos.push({
                    mediaCode: String(p.mediaCode || ''),
                    url: String(p.url || ''),
                    driveUrl: String(p.driveUrl || p.url || ''),
                    fileId: String(p.fileId || ''),
                    fileName: String(p.fileName || titledFileName)
                });
                continue;
            }
            if (p.isNew && p.dataUrl) {
                if (typeof isGasConfigured === 'function' && isGasConfigured() && typeof uploadMediaToGas === 'function') {
                    uploadedNewCount++;
                    if (submitLbl) submitLbl.textContent = newPhotoTotal > 1 ? `Upload ${uploadedNewCount}/${newPhotoTotal}...` : 'Loading...';
                    if (photoStatusEl && newPhotoTotal > 0) {
                        photoStatusEl.textContent = `Mengunggah foto ${uploadedNewCount}/${newPhotoTotal} ke Google Drive...`;
                        photoStatusEl.classList.remove('hidden');
                    }
                    const gasRes = await uploadMediaToGas({
                        module: 'INFORMASI',
                        refId: String(editId || 'NEW'),
                        label: `Info Beranda: ${judul.slice(0, 60)}`,
                        fileName: titledFileName,
                        mimeType: 'image/jpeg',
                        dataUrl: p.dataUrl,
                        uploadedBy: profile.nama || 'Admin SE'
                    });
                    const safeView = typeof sanitizeSafeMediaUrl === 'function'
                        ? sanitizeSafeMediaUrl(gasRes?.viewUrl || gasRes?.driveUrl || '')
                        : (gasRes?.viewUrl || gasRes?.driveUrl || '');
                    if (!gasRes || !gasRes.ok || !safeView) {
                        throw new Error(gasRes?.error || 'Gagal menyimpan foto.');
                    }
                    finalPhotos.push({
                        mediaCode: String(gasRes.mediaCode || ''),
                        url: safeView,
                        driveUrl: String(gasRes.driveUrl || safeView),
                        fileId: String(gasRes.fileId || ''),
                        fileName: titledFileName
                    });
                } else {
                    throw new Error('Layanan penyimpanan foto belum aktif.');
                }
            }
        }

        if (photoStatusEl) photoStatusEl.classList.add('hidden');
        if (submitLbl) submitLbl.textContent = 'Loading...';

        const primaryPhoto = finalPhotos[0] || null;
        const photoMeta = {
            photoUrl: String(primaryPhoto?.url || ''),
            photoDriveFileId: String(primaryPhoto?.fileId || ''),
            photoMediaCode: String(primaryPhoto?.mediaCode || ''),
            photoName: String(primaryPhoto?.fileName || ''),
            photos: finalPhotos
        };

        if (editId) {
            const target = informasiState.find(i => Number(i.id) === editId);
            if (!target) return;
            target.kategori = kategori;
            target.judul = judul;
            target.deskripsi = deskripsi;
            target.links = links;
            Object.assign(target, photoMeta);
            target.editedBy = `${profile.nama} (${profile.type === 'admin' ? 'Admin' : (profile.type === 'section' ? 'Section' : 'GL')})`;
            if (isAdmin) {
                target.audiensAll = audiensAll;
                target.audiens = audiensAll ? [] : audiens;
                target.chatEnabled = chatEnabled;
                target.chatCooldownValue = rawCooldown;
                target.chatCooldownUnit = chatCooldownUnit;
            }
            target._pendingSync = true;
            target._pendingAction = Number(target.id) >= 1e12 ? 'insert' : 'update';
            if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();

            if (typeof pushInformasiPostToSupabase === 'function' && typeof isSupabaseConfigured === 'function' && isSupabaseConfigured()) {
                try {
                    await pushInformasiPostToSupabase(target, Number(target.id) >= 1e12, { throwOnError: true });
                    showToast('Informasi berhasil diperbarui & tersimpan di server.', 'success');
                } catch (err) {
                    showToast(`Perubahan tersimpan lokal (gagal kirim ke server: ${err?.message || 'koneksi terganggu'}). Akan dicoba ulang otomatis.`, 'error');
                }
            } else {
                showToast('Informasi berhasil diperbarui (tersimpan lokal).', 'success');
            }

            if (infoModalRemovedPhotos.length && typeof deleteMediaBatchFromGas === 'function') {
                deleteMediaBatchFromGas(infoModalRemovedPhotos).catch(() => { });
                infoModalRemovedPhotos = [];
            }
        } else {
            const tempId = Date.now();
            const newItem = {
                id: tempId,
                kategori,
                judul,
                deskripsi,
                audiensAll,
                audiens: audiensAll ? [] : audiens,
                links,
                ...photoMeta,
                chatEnabled,
                chatCooldownValue: rawCooldown,
                chatCooldownUnit,
                createdBy: profile.nama,
                createdAt: new Date().toISOString(),
                createdAtLabel: formatNowWitaLabel(),
                editedBy: '',
                likes: [],
                reactions: {},
                shares: 0,
                comments: [],
                _pendingSync: true,
                _pendingAction: 'insert'
            };
            informasiState.unshift(newItem);
            expandedInfoCommentIds.add(tempId);
            if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();
            renderInformasiSection();

            if (typeof pushInformasiPostToSupabase === 'function' && typeof isSupabaseConfigured === 'function' && isSupabaseConfigured()) {
                try {
                    const saved = await pushInformasiPostToSupabase(newItem, true, { throwOnError: true });
                    if (saved && saved.id) {
                        const realId = Number(saved.id);
                        newItem.id = realId;
                        expandedInfoCommentIds.delete(tempId);
                        expandedInfoCommentIds.add(realId);
                        if (Number(activeInfoChatId) === Number(tempId)) {
                            activeInfoChatId = realId;
                        }
                        const readSet = getReadInformasiIdSet();
                        readSet.add(String(realId));
                        saveReadInformasiIdSet(readSet);
                        if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();
                        showToast('Informasi baru berhasil disimpan & dikirim realtime ke seluruh audiens.', 'success');
                    } else {
                        showToast('Informasi tersimpan lokal · respon server kosong, akan otomatis disinkronkan ulang.', 'info');
                    }
                } catch (err) {
                    showToast(`Informasi tersimpan di perangkat (gagal kirim ke server: ${err?.message || 'koneksi terganggu'}). Otomatis dicoba ulang saat refresh/online.`, 'error');
                }
            } else {
                showToast('Informasi baru berhasil disimpan secara lokal.', 'success');
            }
        }

        infoModalPhotos = [];
        infoModalRemovedPhotos = [];
        closeInformasiModal();
        renderInformasiSection();
    } catch (uploadErr) {
        if (photoStatusEl) {
            photoStatusEl.textContent = uploadErr?.message || 'Gagal menyimpan foto.';
            photoStatusEl.classList.remove('hidden');
        }
        showToast(uploadErr?.message || 'Gagal menyimpan foto.', 'error');
    } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLbl && prevLblText) submitLbl.textContent = prevLblText;
    }
}

function confirmDeleteInformasi(infoId) {
    if (getActiveUserProfile().type !== 'admin') {
        showToast('Hanya Admin yang dapat menghapus informasi.', 'error');
        return;
    }
    const item = informasiState.find(i => Number(i.id) === Number(infoId));
    if (!item) return;
    const itemPhotos = getInformasiPhotos(item);
    openConfirmDeleteModal({
        title: 'Hapus Informasi?',
        message: `Informasi "<strong>${escapeHtml(item.judul || '-')}</strong>" beserta seluruh komentarnya akan dihapus.`,
        confirmText: 'Ya, Hapus',
        onConfirm: () => {
            if (typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('informasi', [item]);
            informasiState = informasiState.filter(i => Number(i.id) !== Number(infoId));
            expandedInfoCommentIds.delete(infoId);
            if (Number(activeInfoChatId) === Number(infoId)) activeInfoChatId = null;
            if (typeof persistBerandaCacheNow === 'function') persistBerandaCacheNow();
            if (typeof deleteInformasiPostFromSupabase === 'function') {
                deleteInformasiPostFromSupabase(infoId);
            }
            closeInformasiModal();
            renderInformasiSection();
            showToast('Informasi dipindahkan ke Tong Sampah (15 hari).', 'success');
        }
    });
}

function deleteInformasiFromModal() {
    const editId = Number(document.getElementById('info-edit-id').value) || 0;
    if (editId) confirmDeleteInformasi(editId);
}

/* =====================================================================
 * 9D. MASTER DATA & SINKRONISASI TERPUSAT KE SELURUH TABEL & FILTER
 * ===================================================================== */
const ROSTER_SYSTEM_ACTION_META = {
    SHIFT_1: { label: 'SHIFT 1 / Siang', badgeCls: 'bg-white text-gray-900 border border-gray-300 font-bold' },
    SHIFT_2: { label: 'SHIFT 2 / Malam', badgeCls: 'bg-[#006740] text-white font-bold' },
    LIBUR: { label: 'LIBUR / OFF', badgeCls: 'bg-[#FF0000] text-white font-bold' },
    CUTI: { label: 'CUTI / CCUTI', badgeCls: 'bg-[#00B0F0] text-gray-950 font-bold' },
    INDUKSI: { label: 'INDUKSI / INDK', badgeCls: 'bg-[#FFC000] text-gray-950 font-bold' },
    MCU: { label: 'MCU', badgeCls: 'bg-[#7030A0] text-white font-bold' },
    TRAINING: { label: 'TRAINING / TR', badgeCls: 'bg-[#FFFF00] text-gray-950 font-bold' },
    SAKIT: { label: 'SAKIT', badgeCls: 'bg-[#ED7D31] text-white font-bold' },
    IZIN: { label: 'IZIN', badgeCls: 'bg-[#ED7D31] text-white font-bold' }
};

/**
 * Resolusi kode roster berbasis:
 * 1) Cocok persis di Master Kode Roster
 * 2) Cocok kode awalan terpanjang di Master Kode Roster (mis. D520 -> D, N520 -> N, INDK1 -> INDK)
 * 3) Fallback awalan bawaan (OFF/OOFF, CCUTI/CUTI, INDK, MCU, TR, D, N)
 */
let _rosterMasterCacheBump = 0;
let _rosterMasterCacheValid = false;
let _rosterMasterCacheRefMk = null;
let _rosterMasterCacheRefKom = null;
let _rosterMasterCacheLenMk = -1;
let _rosterMasterCacheLenKom = -1;
let _rosterMasterCacheLastBump = -1;
let _rosterMasterCacheLastRev = -1;
let _rosterExactRuleMap = new Map();
let _rosterKomUnitMap = new Map();
let _rosterOilBaySetCache = null;
let _rosterWashBaySetCache = null;
let _rosterAllowedItemsCache = new Map();
let _rosterAllowedCodesCache = new Map();
let _rosterScopedValidateCache = new Map();
let _rosterResolvedRuleCache = new Map();
let _rosterCodeTargetUnitCache = new Map();

function invalidateRosterMasterCodeCache() {
    _rosterMasterCacheBump++;
    _rosterMasterCacheValid = false;
    if (typeof window !== 'undefined' && typeof window.invalidateRosterAlertCache === 'function') {
        window.invalidateRosterAlertCache();
    }
}
window.invalidateRosterMasterCodeCache = invalidateRosterMasterCodeCache;

function ensureRosterMasterLookupCache() {
    const mk = Array.isArray(masterKodeRosterState) ? masterKodeRosterState : [];
    const kom = (typeof komisioningState !== 'undefined' && Array.isArray(komisioningState)) ? komisioningState : [];
    const rev = (typeof window !== 'undefined' && window._pantauDataRev) ? window._pantauDataRev : 0;
    if (
        _rosterMasterCacheValid &&
        _rosterMasterCacheRefMk === mk &&
        _rosterMasterCacheRefKom === kom &&
        _rosterMasterCacheLenMk === mk.length &&
        _rosterMasterCacheLenKom === kom.length &&
        _rosterMasterCacheLastBump === _rosterMasterCacheBump &&
        _rosterMasterCacheLastRev === rev
    ) {
        return;
    }
    _rosterMasterCacheValid = true;
    _rosterMasterCacheRefMk = mk;
    _rosterMasterCacheRefKom = kom;
    _rosterMasterCacheLenMk = mk.length;
    _rosterMasterCacheLenKom = kom.length;
    _rosterMasterCacheLastBump = _rosterMasterCacheBump;
    _rosterMasterCacheLastRev = rev;

    _rosterExactRuleMap = new Map();
    for (let i = 0; i < mk.length; i++) {
        const it = mk[i];
        const k = String(it?.kode || '').trim().toUpperCase();
        if (k && !_rosterExactRuleMap.has(k)) _rosterExactRuleMap.set(k, it);
    }
    const nk = (v) => (typeof normalizeUnitKey === 'function' ? normalizeUnitKey(v) : String(v || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''));
    _rosterKomUnitMap = new Map();
    for (let i = 0; i < kom.length; i++) {
        const u = kom[i];
        const uk = nk(u?.no_unit);
        if (uk && !_rosterKomUnitMap.has(uk)) _rosterKomUnitMap.set(uk, u);
    }
    _rosterOilBaySetCache = null;
    _rosterWashBaySetCache = null;
    _rosterAllowedItemsCache.clear();
    _rosterAllowedCodesCache.clear();
    _rosterScopedValidateCache.clear();
    _rosterResolvedRuleCache.clear();
    _rosterCodeTargetUnitCache.clear();
}

function resolveRosterCodeExactRule(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return null;
    ensureRosterMasterLookupCache();
    return _rosterExactRuleMap.get(clean) || null;
}

const ROSTER_CODE_AUTO_UNIT_MAP = {
    // Oil Storage & Washpad bays (kode 2 huruf setelah D/N)
    W1: 'W1', W2: 'W2', HL: 'HL', PU: 'PU', HU: 'HU',
    PT: 'PT', PR: 'PR', PS: 'PS', SP: 'SP', TA: 'TA', TU: 'TU',
    HS: 'HS', WB: 'WB', TF: 'TF',
    // Telehandler
    H01: 'THDH01', S07: 'THDS07', S08: 'THDS08', S09: 'THDS09', S10: 'THDS10', S11: 'THDS11',
    // Forklift
    L07: 'FL07', L09: 'FL09', L10: 'FL10', L12: 'FL12',
    // Crane & Lowboy
    '001': 'MC7001', '7001': 'MC7001', '501': 'GR501', '801': 'LB5801',
    '503': 'CT52503', '505': 'CT52505', '508': 'CT52508',
    // Driver Elf (Tyre, Fabrikasi, Track, Wheel, Support, Hauling)
    T05: 'TT05', T14: 'TT14', T18: 'TT18', T19: 'TT19', T20: 'TT20', T21: 'TT21', T22: 'TT22', T23: 'TT23',
    F13: 'TF13', F17: 'TF17', F18: 'TF18', F23: 'TF23', F24: 'TF24', F25: 'TF25', F26: 'TF26',
    S03: 'TS03', H02: 'TH02',
    // Lube Truck & Water Truck (3 digit akhir)
    '515': 'LT2515', '510': 'LT2510', '525': 'LT2525', '541': 'LT2541',
    '514': 'LT2514', '518': 'LT2518', '506': 'LT52506',
    '622': 'LT2622', '535': 'LT2535', '530': 'LT2530',
    '605': 'LT52605', '536': 'LT2536', '507': 'LT52507', '540': 'LT2540', '539': 'LT2539',
    '604': 'LT52604', '612': 'LT2612', '615': 'LT2615', '621': 'LT2621',
    '640': 'WT2640', '534': 'WT52534', '645': 'WT2645', '520': 'WT2520',
    '623': 'WT2623', '636': 'WT2636', '620': 'WT2620', '638': 'WT2638', '644': 'WT2644', '654': 'WT52654'
};

/**
 * Menginferensi unit settingan khusus dari pola kode roster (mis. D622 -> LT2622, DPU -> PU,
 * DH01 -> THDH01, DS09 -> THDS09, DL07 -> FL07, D501 -> GR501, D7001 -> MC7001, DT05 -> TT05)
 * apabila kolom unitTarget pada Master Data Kode Roster belum diisi manual.
 */
function inferUnitTargetFromRosterCode(rawCode, jabatan = '') {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean || clean.length < 3) return '';
    // Abaikan kode reguler & status non-unit
    if (/^(DWS|NWS|OFF|OOFF|CUTI|CCUTI|INDK|INDUKSI|MCU|DMC|NMC|DMCU|NMCU|TR|S1|S2|HR)$/.test(clean)) return '';
    if (clean[0] !== 'D' && clean[0] !== 'N') return '';

    const suffix = clean.slice(1);
    const role = String(jabatan || '').trim().toLowerCase();
    const isLiftingRole = /crane|rigger|lowboy|helper/.test(role);
    const isDriverRole = /driver/.test(role);

    // Disambiguasi kode yang dipakai lebih dari satu departemen
    if (isDriverRole && suffix === 'S07') return 'TS07';
    if (isLiftingRole && suffix === '514') return 'CT2514';
    if (isLiftingRole && suffix === '515') return 'CT2515';

    if (Object.prototype.hasOwnProperty.call(ROSTER_CODE_AUTO_UNIT_MAP, suffix)) {
        return ROSTER_CODE_AUTO_UNIT_MAP[suffix];
    }

    // Fallback: cocokkan suffix 3-4 digit dengan Master Komisioning Unit
    if (/^\d{3,4}$/.test(suffix) && typeof komisioningState !== 'undefined' && Array.isArray(komisioningState)) {
        const candidates = komisioningState.filter(u =>
            String(u.no_unit || '').trim().toUpperCase().endsWith(suffix)
        );
        if (candidates.length === 1) return String(candidates[0].no_unit).trim().toUpperCase();
        if (candidates.length > 1) {
            const pref = isLiftingRole ? /^(CT|MC|GR|LB)/ : (role.includes('wash') ? /^WT/ : (role.includes('oil') ? /^LT/ : /^(LT|WT)/));
            const best = candidates.find(u => pref.test(String(u.no_unit || '').trim().toUpperCase())) || candidates[0];
            if (best) return String(best.no_unit).trim().toUpperCase();
        }
    }
    return '';
}

function extractUnitTargetFromKeterangan(keterangan, rawCode = '') {
    const ket = String(keterangan || '').trim();
    if (ket) {
        const bracketMatch = ket.match(/\[Unit:\s*([^\]]+)\]/i);
        if (bracketMatch && bracketMatch[1]) {
            return bracketMatch[1].trim().toUpperCase();
        }
        const inlineMatch = ket.match(/\bUnit:\s*([A-Z0-9]+(?:\s*\/\s*[A-Z0-9]+)*)/i);
        if (inlineMatch && inlineMatch[1]) {
            return inlineMatch[1].replace(/\s*\/\s*/g, ' / ').trim().toUpperCase();
        }
    }
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return '';
    if (/^[DN]514$/.test(clean)) return 'LT2514 / CT2514';
    if (/^[DN]515$/.test(clean)) return 'LT2515 / CT2515';
    if (/^[DN]S07$/.test(clean)) return 'THDS07 / TS07';
    if (/^FL\d{2}$/.test(clean)) return clean;
    return inferUnitTargetFromRosterCode(clean, '');
}

function pickUnitTargetByJabatan(rawTarget, jabatan = '') {
    const raw = String(rawTarget || '').trim().toUpperCase();
    if (!raw || raw === '-') return '';
    const candidates = raw.split(/[/,|]+/).map(s => s.trim()).filter(Boolean);
    if (candidates.length <= 1) return candidates[0] || '';

    const role = String(jabatan || '').trim().toLowerCase();
    if (/driver/.test(role)) {
        const hit = candidates.find(u => /^(TS|TT|TF|TH)\d/.test(u));
        if (hit) return hit;
    }
    if (/crane|rigger|lowboy|helper/.test(role)) {
        const hit = candidates.find(u => /^(CT|MC|GR|LB)/.test(u));
        if (hit) return hit;
    }
    if (/telehandler|forklift/.test(role)) {
        const hit = candidates.find(u => /^(THD|FL)/.test(u));
        if (hit) return hit;
    }
    if (/wash/.test(role)) {
        const hit = candidates.find(u => /^WT/.test(u));
        if (hit) return hit;
    }
    if (/oil|lt/.test(role)) {
        const hit = candidates.find(u => /^LT/.test(u));
        if (hit) return hit;
    }
    return candidates[0];
}

/**
 * Mengambil Unit Settingan Khusus (unitTarget) dari Master Data > Kode Roster.
 * 1) Prioritaskan kolom unitTarget eksplisit di Master Data (exact match kode), mendukung multi-unit (mis. "LT2515 / CT2515" atau "THDS07 / TS07") sesuai jabatan.
 * 2) Disambiguasi otomatis untuk kode lintas departemen (D514/N514, D515/N515, DS07/NS07).
 * 3) Jika unitTarget di Master Data masih kosong, otomatis inferensi dari pola kode (mis. D622 -> LT2622, DH01 -> THDH01).
 */
function resolveRosterCodeTargetUnit(rawCode, jabatan = '') {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return '';
    ensureRosterMasterLookupCache();
    const jabStr = String(jabatan || '').trim().toLowerCase();
    const cacheKey = `${clean}|${jabStr}`;
    if (_rosterCodeTargetUnitCache.has(cacheKey)) {
        return _rosterCodeTargetUnitCache.get(cacheKey);
    }
    let result = '';
    const exact = _rosterExactRuleMap.get(clean) || null;
    if (exact) {
        const rawTarget = String(exact.unitTarget || '').trim().toUpperCase();
        if (rawTarget && rawTarget !== '-') {
            const picked = pickUnitTargetByJabatan(rawTarget, jabatan);
            // Tetap hormati disambiguasi lintas jabatan bila master diisi 1 unit saja untuk kode bersama (D514/D515/DS07)
            if (/^[DN]S07$/.test(clean) && /driver/.test(jabStr)) result = 'TS07';
            else if (/^[DN]S07$/.test(clean) && /telehandler|forklift/.test(jabStr)) result = 'THDS07';
            else if (/^[DN]514$/.test(clean) && /crane|rigger|lowboy|helper/.test(jabStr)) result = 'CT2514';
            else if (/^[DN]515$/.test(clean) && /crane|rigger|lowboy|helper/.test(jabStr)) result = 'CT2515';
            else if (picked) result = picked;
        }
    }
    if (!result) {
        if (/^FL\d{2}$/.test(clean)) result = clean;
        else result = inferUnitTargetFromRosterCode(clean, jabatan);
    }
    _rosterCodeTargetUnitCache.set(cacheKey, result);
    return result;
}

function resolveRosterCodeRule(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return null;
    ensureRosterMasterLookupCache();
    if (_rosterResolvedRuleCache.has(clean)) {
        return _rosterResolvedRuleCache.get(clean);
    }

    let res = _rosterExactRuleMap.get(clean) || null;
    if (!res) {
        if (/^DMC(?:U)?(?:\d*)?$/.test(clean)) res = { kode: 'DMC', artiSistem: 'MCU', keterangan: 'MCU Shift 1 / Siang' };
        else if (/^NMC(?:U)?(?:\d*)?$/.test(clean)) res = { kode: 'NMC', artiSistem: 'MCU', keterangan: 'MCU Shift 2 / Malam' };
        else {
            const mk = Array.isArray(masterKodeRosterState) ? masterKodeRosterState : [];
            let bestItem = null;
            let bestLen = 0;
            for (let i = 0; i < mk.length; i++) {
                const it = mk[i];
                const k = String(it?.kode || '').trim().toUpperCase();
                if (k.length > bestLen && clean.startsWith(k)) {
                    bestLen = k.length;
                    bestItem = it;
                }
            }
            if (bestItem) res = bestItem;
            else if (/^O+FF/.test(clean)) res = { kode: 'OFF', artiSistem: 'LIBUR', keterangan: 'LIBUR' };
            else if (clean.startsWith('CCUTI') || clean.startsWith('CUTI')) res = { kode: 'CCUTI', artiSistem: 'CUTI', keterangan: 'CUTI' };
            else if (clean.startsWith('INDK') || clean.startsWith('INDUKSI')) res = { kode: 'INDK', artiSistem: 'INDUKSI', keterangan: 'INDUKSI' };
            else if (clean.startsWith('MCU')) res = { kode: 'MCU', artiSistem: 'MCU', keterangan: 'MCU' };
            else if (clean.startsWith('TR')) res = { kode: 'TR', artiSistem: 'TRAINING', keterangan: 'TRAINING' };
            else if (clean.startsWith('N') || clean === 'S2') res = { kode: 'N', artiSistem: 'SHIFT_2', keterangan: 'MALAM / SHIFT 2' };
            else if (clean.startsWith('D') || clean === 'S1') res = { kode: 'D', artiSistem: 'SHIFT_1', keterangan: 'SIANG / SHIFT 1' };
        }
    }
    _rosterResolvedRuleCache.set(clean, res);
    return res;
}

function resolveRosterScopeKeyForValidation(rowOrScope = null) {
    const normFn = (k) => (typeof normalizeRosterSubMenuKey === 'function' ? normalizeRosterSubMenuKey(k) : (String(k || '').trim().toLowerCase() || 'all'));
    if (typeof rowOrScope === 'string' && rowOrScope.trim()) {
        return normFn(rowOrScope);
    }
    if (rowOrScope && typeof rowOrScope === 'object' && rowOrScope.jabatan && typeof getRosterSubMenuKeyForJabatan === 'function') {
        const mapped = getRosterSubMenuKeyForJabatan(rowOrScope.jabatan);
        if (mapped && mapped !== 'all') return normFn(mapped);
    }
    if (typeof activeRosterSubMenu === 'string' && activeRosterSubMenu.trim()) {
        return normFn(activeRosterSubMenu);
    }
    return 'all';
}

function getMasterKodeRosterUnitTargets(item) {
    if (!item || typeof item !== 'object') return [];
    const rawExplicit = String(item.unitTarget || '').trim().toUpperCase();
    const rawTarget = (rawExplicit && rawExplicit !== '-')
        ? rawExplicit
        : String(extractUnitTargetFromKeterangan(item.keterangan, item.kode) || '').trim().toUpperCase();
    if (!rawTarget || rawTarget === '-') return [];
    return rawTarget
        .split(/[/,|]+/)
        .map(s => s.trim().toUpperCase())
        .filter(s => s && s !== '-');
}

function getStaticOilBayCodeSet() {
    ensureRosterMasterLookupCache();
    if (_rosterOilBaySetCache) return _rosterOilBaySetCache;
    const set = new Set(['W1', 'W2', 'HL', 'PU', 'HU', 'PT', 'PR', 'PS', 'SP', 'TA', 'TU']);
    if (typeof DEFAULT_OIL_STORAGE_BAYS !== 'undefined' && Array.isArray(DEFAULT_OIL_STORAGE_BAYS)) {
        DEFAULT_OIL_STORAGE_BAYS.forEach(b => { if (b?.code) set.add(String(b.code).trim().toUpperCase()); });
    }
    if (typeof OILMAN_REQUIRED_AREA_UNITS !== 'undefined' && Array.isArray(OILMAN_REQUIRED_AREA_UNITS)) {
        OILMAN_REQUIRED_AREA_UNITS.forEach(a => { if (a?.no_unit) set.add(String(a.no_unit).trim().toUpperCase()); });
    }
    _rosterOilBaySetCache = set;
    return set;
}

function getStaticWashBayCodeSet() {
    ensureRosterMasterLookupCache();
    if (_rosterWashBaySetCache) return _rosterWashBaySetCache;
    const set = new Set(['HS', 'PU', 'PT', 'PS', 'WB', 'TF']);
    if (typeof DEFAULT_WASHPAD_BAYS !== 'undefined' && Array.isArray(DEFAULT_WASHPAD_BAYS)) {
        DEFAULT_WASHPAD_BAYS.forEach(b => { if (b?.code) set.add(String(b.code).trim().toUpperCase()); });
    }
    _rosterWashBaySetCache = set;
    return set;
}

function doesUnitTargetMatchRosterScope(unitTarget, scopeKey, rowUnit = '', itemKeterangan = '') {
    const u = String(unitTarget || '').trim().toUpperCase();
    const scope = (typeof normalizeRosterSubMenuKey === 'function' ? normalizeRosterSubMenuKey(scopeKey) : String(scopeKey || 'all').trim().toLowerCase()) || 'all';
    if (!u || scope === 'all') return true;
    if (scope === 'gl' || scope === 'admin') return false;

    const normKey = (val) => (typeof normalizeUnitKey === 'function' ? normalizeUnitKey(val) : String(val || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''));
    const uKey = normKey(u);

    const cleanRowUnit = String(rowUnit || '').trim().toUpperCase();
    const isRowUnitReal = Boolean(
        cleanRowUnit &&
        cleanRowUnit !== '-' &&
        (typeof isRosterSpareUnit !== 'function' || !isRosterSpareUnit(cleanRowUnit))
    );
    if (isRowUnitReal && normKey(cleanRowUnit) === uKey) return true;

    ensureRosterMasterLookupCache();
    const unitObj = _rosterKomUnitMap.get(uKey) || null;
    const model = String(unitObj?.model_tipe || '');
    const ketStr = String(itemKeterangan || '');
    const isCustomNonFleetArea = (!unitObj || (typeof isAreaWorkshopUnit === 'function' && isAreaWorkshopUnit(unitObj)))
        && /^[A-Z][A-Z0-9]{1,3}$/.test(uKey)
        && !/^(LT|WT|CT|MC|GR|CR|LB|THD|FL|FKL|EX|DZ|PC|TT|TF|TS|TH02|ELF|DT|FT)(?:\d|$)/.test(uKey);

    if (scope === 'oilman') {
        if (/^LT[\s\-0-9]/i.test(u) || getStaticOilBayCodeSet().has(u) || /lube/i.test(model)) return true;
        return isCustomNonFleetArea && !/\b(washpad|washing|washman)\b/i.test(ketStr);
    }
    if (scope === 'washingman') {
        if (/^WT[\s\-0-9]/i.test(u) || getStaticWashBayCodeSet().has(u) || /water|wash/i.test(model)) return true;
        return isCustomNonFleetArea && !/\b(oil\s*storage|oilman|lube)\b/i.test(ketStr);
    }
    if (scope === 'operator-lt-wt') {
        return /^(LT|WT)[\s\-0-9]/i.test(u) || (unitObj && (unitObj.kategori_unit === 'lt_wt' || /lube|water/i.test(model)));
    }
    if (scope === 'operator-crane' || scope === 'rigger-lowboy') {
        return /^(CT|MC|GR|CR|LB)[\s\-0-9]/i.test(u) || /crane|lowboy|tadano|kobelco|grove|kato|liebherr|sany|xcmg/i.test(model);
    }
    if (scope === 'operator-telehandler') {
        return u !== 'TH02' && (/^(THD|FL|FKL)[\s\-0-9]?/i.test(u) || /telehandler|forklift|jcb|manitou|merlo/i.test(model));
    }
    if (scope === 'operator-forklift') {
        return u !== 'TH02' && (/^(FL|FKL|THD)[\s\-0-9]?/i.test(u) || /forklift|telehandler|jcb|manitou|merlo/i.test(model));
    }
    if (scope === 'operator-exca-dozer') {
        return /^(EX|DZ|PC)[\s\-0-9]/i.test(u) || /exca|dozer|bulldozer|\bpc\s?\d+/i.test(model);
    }
    if (scope === 'driver-elf') {
        return u === 'TH02' || /^(TT|TF|TS|ELF|DT|FT)[\s\-0-9]/i.test(u) || (unitObj && (unitObj.kategori_unit === 'driver_elf' || /elf|manhaul|microbus|dump\s*truck|flatbed|hiab|prime\s*mover|trailer/i.test(model)));
    }

    if (typeof ROSTER_SUBMENU_CONFIG !== 'undefined' && typeof ROSTER_SUBMENU_CONFIG[scope]?.unitMatch === 'function') {
        return Boolean(ROSTER_SUBMENU_CONFIG[scope].unitMatch(unitObj || { no_unit: u, model_tipe: '', kategori_unit: '' }));
    }
    return false;
}

function getScopedValidationRowUnit(rowOrScope) {
    if (!rowOrScope || typeof rowOrScope !== 'object') return '';
    const ym = (typeof window !== 'undefined' && window._rosterActiveRenderYmKey)
        ? window._rosterActiveRenderYmKey
        : ((typeof getRosterActiveMonthYear === 'function') ? getRosterActiveMonthYear().ymKey : '');
    return (typeof getRosterRowUnitForMonth === 'function' && ym)
        ? String(getRosterRowUnitForMonth(rowOrScope, ym) || '')
        : String(rowOrScope.unit || '');
}

function isMasterRosterItemAllowedForScope(item, rowOrScope = null) {
    if (!item || typeof item !== 'object') return false;
    const targets = getMasterKodeRosterUnitTargets(item);
    if (!targets.length) return true;
    const scope = resolveRosterScopeKeyForValidation(rowOrScope);
    if (scope === 'all') return true;
    const rowUnit = getScopedValidationRowUnit(rowOrScope);
    return targets.some(t => doesUnitTargetMatchRosterScope(t, scope, rowUnit, item.keterangan || ''));
}

function getAllowedMasterRosterItemsForScope(rowOrScope = null) {
    ensureRosterMasterLookupCache();
    const scope = resolveRosterScopeKeyForValidation(rowOrScope);
    const normRowUnit = getScopedValidationRowUnit(rowOrScope).trim().toUpperCase();
    const cacheKey = `${scope}|${normRowUnit}`;
    let cached = _rosterAllowedItemsCache.get(cacheKey);
    if (cached) return cached;
    const src = Array.isArray(masterKodeRosterState) ? masterKodeRosterState : [];
    cached = src.filter(item => isMasterRosterItemAllowedForScope(item, rowOrScope));
    _rosterAllowedItemsCache.set(cacheKey, cached);
    return cached;
}

function validateScopedMasterRosterCode(rawCode, rowOrScope = null) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean || clean === '-') {
        return { valid: true, normalized: '', rule: null, reason: '', scopeKey: '', scopeLabel: '', unitTargets: [] };
    }
    ensureRosterMasterLookupCache();
    const scopeKey = resolveRosterScopeKeyForValidation(rowOrScope);
    const normRowUnit = getScopedValidationRowUnit(rowOrScope).trim().toUpperCase();
    const cacheKey = `${clean}|${scopeKey}|${normRowUnit}`;
    const cached = _rosterScopedValidateCache.get(cacheKey);
    if (cached) return cached;
    const scopeLabel = (typeof ROSTER_SUBMENU_CONFIG !== 'undefined' && ROSTER_SUBMENU_CONFIG[scopeKey]?.label)
        ? ROSTER_SUBMENU_CONFIG[scopeKey].label
        : scopeKey;
    const exact = _rosterExactRuleMap.get(clean) || null;
    let res;
    if (!exact) {
        res = { valid: false, normalized: clean, rule: null, reason: 'not_registered', scopeKey, scopeLabel, unitTargets: [] };
    } else {
        const unitTargets = getMasterKodeRosterUnitTargets(exact);
        if (!isMasterRosterItemAllowedForScope(exact, rowOrScope)) {
            res = { valid: false, normalized: clean, rule: exact, reason: 'wrong_roster', scopeKey, scopeLabel, unitTargets };
        } else {
            res = { valid: true, normalized: clean, rule: exact, reason: '', scopeKey, scopeLabel, unitTargets };
        }
    }
    _rosterScopedValidateCache.set(cacheKey, res);
    return res;
}

function isScopedMasterRosterPrefixValid(rawCode, rowOrScope = null) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean || clean === '-') return true;
    ensureRosterMasterLookupCache();
    const scope = resolveRosterScopeKeyForValidation(rowOrScope);
    const normRowUnit = getScopedValidationRowUnit(rowOrScope).trim().toUpperCase();
    const cacheKey = `${scope}|${normRowUnit}`;
    let codes = _rosterAllowedCodesCache.get(cacheKey);
    if (!codes) {
        codes = getAllowedMasterRosterItemsForScope(rowOrScope).map(item => String(item.kode || '').trim().toUpperCase()).filter(Boolean);
        _rosterAllowedCodesCache.set(cacheKey, codes);
    }
    for (let i = 0; i < codes.length; i++) {
        if (codes[i].startsWith(clean)) return true;
    }
    return false;
}

function formatRosterCodeRejectionToast(rawCode, check) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (check?.reason === 'wrong_roster') {
        const unitInfo = Array.isArray(check.unitTargets) && check.unitTargets.length
            ? ` (untuk unit ${check.unitTargets.join('/')})`
            : '';
        return `Kode "${clean}" ditolak · tidak berlaku untuk roster ${check.scopeLabel || 'ini'}${unitInfo}.`;
    }
    return `Kode "${clean}" ditolak · belum terdaftar di Master Data Kode Roster.`;
}

window.resolveRosterScopeKeyForValidation = resolveRosterScopeKeyForValidation;
window.getMasterKodeRosterUnitTargets = getMasterKodeRosterUnitTargets;
window.doesUnitTargetMatchRosterScope = doesUnitTargetMatchRosterScope;
window.isMasterRosterItemAllowedForScope = isMasterRosterItemAllowedForScope;
window.getAllowedMasterRosterItemsForScope = getAllowedMasterRosterItemsForScope;
window.validateScopedMasterRosterCode = validateScopedMasterRosterCode;
window.isScopedMasterRosterPrefixValid = isScopedMasterRosterPrefixValid;
window.formatRosterCodeRejectionToast = formatRosterCodeRejectionToast;

function renderRosterLegend() {
    renderRosterPicBar();

    const scopeNow = typeof activeRosterSubMenu !== 'undefined' ? activeRosterSubMenu : 'all';
    const mkLen = Array.isArray(masterKodeRosterState) ? masterKodeRosterState.length : 0;
    const komLen = (typeof komisioningState !== 'undefined' && Array.isArray(komisioningState)) ? komisioningState.length : 0;
    const revNow = (typeof window !== 'undefined' && window._pantauDataRev) ? window._pantauDataRev : 0;

    const datalist = document.getElementById('roster-kode-datalist');
    if (datalist) {
        const kodeSig = `${_rosterMasterCacheBump}|${scopeNow}|${mkLen}`;
        if (datalist.dataset.dlSig !== kodeSig) {
            const allowedItems = getAllowedMasterRosterItemsForScope(scopeNow);
            datalist.innerHTML = allowedItems
                .map(item => {
                    const ut = String(item.unitTarget || '').trim().toUpperCase();
                    const desc = ut ? `Unit ${ut} · ${item.keterangan || ''}` : (item.keterangan || '');
                    return `<option value="${escapeHtml(item.kode)}">${escapeHtml(desc)}</option>`;
                })
                .join('');
            datalist.dataset.dlSig = kodeSig;
        }
    }
    const unitDatalist = document.getElementById('roster-unit-datalist');
    if (unitDatalist) {
        const unitSig = `${_rosterMasterCacheBump}|${revNow}|${komLen}`;
        if (unitDatalist.dataset.dlSig !== unitSig) {
            unitDatalist.innerHTML = [
                '<option value="-">Tanpa Unit / Kosong</option>',
                '<option value="SPARE">SPARE (MP Cadangan / Standby)</option>'
            ].concat(
                getActiveKomisioningUnits().map(u => `<option value="${escapeHtml(u.no_unit)}">${escapeHtml(u.model_tipe || '')}</option>`)
            ).join('');
            unitDatalist.dataset.dlSig = unitSig;
        }
    }
}

function fillSelectPreserveValue(selectEl, defaultOptionHtml, itemsHtml) {
    if (!selectEl) return;
    const prevVal = selectEl.value;
    const prevSelectedOpt = prevVal ? Array.from(selectEl.options).find(o => o.value === prevVal) : null;
    const hadTemp = Boolean(prevSelectedOpt && prevSelectedOpt.getAttribute('data-temp-opt') === '1');
    selectEl.innerHTML = `${defaultOptionHtml}${itemsHtml}`;
    if (!prevVal) return;
    const opts = Array.from(selectEl.options);
    const exact = opts.find(o => o.value === prevVal);
    if (exact) {
        selectEl.value = exact.value;
    } else {
        const ci = opts.find(o => String(o.value || '').trim().toLowerCase() === prevVal.trim().toLowerCase());
        if (ci) {
            selectEl.value = ci.value;
        } else if (hadTemp) {
            const tempOpt = document.createElement('option');
            tempOpt.value = prevVal;
            tempOpt.textContent = prevVal;
            tempOpt.setAttribute('data-temp-opt', '1');
            selectEl.appendChild(tempOpt);
            selectEl.value = prevVal;
        }
    }
}

/**
 * Menyinkronkan seluruh dropdown filter, form modal, checkbox audiens, & legend kode roster
 * dari Master Data secara otomatis.
 */
function nextIdFor(arr) {
    return (Array.isArray(arr) ? arr : []).reduce((m, x) => Math.max(m, Number(x?.id) || 0), 0) + 1;
}

function syncMasterDropdownOptions() {
    if (typeof invalidateRosterMasterCodeCache === 'function') invalidateRosterMasterCodeCache();
    if (Array.isArray(masterJabatanState) && typeof normalizeMasterJabatanList === 'function') {
        masterJabatanState = normalizeMasterJabatanList(masterJabatanState);
    }
    const jabatanOpts = masterJabatanState
        .map(j => `<option value="${escapeHtml(j.nama)}">${escapeHtml(j.nama)}</option>`)
        .join('');
    fillSelectPreserveValue(document.getElementById('atr-role-filter'), '<option value="all">Semua Jabatan</option>', jabatanOpts);
    fillSelectPreserveValue(document.getElementById('master-mp-role-filter'), '<option value="all">Semua Jabatan</option>', jabatanOpts);
    fillSelectPreserveValue(document.getElementById('mp-jabatan'), '<option value="">Pilih Jabatan / Role</option>', jabatanOpts);

    const companyFilterOpts = masterPerusahaanState
        .map(p => `<option value="${escapeHtml(p.kode)}">${escapeHtml(p.kode)}</option>`)
        .join('');
    const companyModalOpts = masterPerusahaanState
        .map(p => `<option value="${escapeHtml(p.kode)}">${escapeHtml(p.kode)}${p.keterangan ? ` · ${escapeHtml(p.keterangan)}` : ''}</option>`)
        .join('');
    fillSelectPreserveValue(document.getElementById('master-mp-company-filter'), '<option value="all">Semua Perusahaan</option>', companyFilterOpts);
    fillSelectPreserveValue(document.getElementById('mp-perusahaan'), '', companyModalOpts);

    const craneUnitSet = new Set(['MC7001', 'GR501']);
    komisioningState.forEach(u => {
        if (getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit) === 'lifting') {
            craneUnitSet.add(String(u.no_unit).trim().toUpperCase());
        }
    });
    const craneUnitOpts = Array.from(craneUnitSet)
        .map(code => `<option value="${escapeHtml(code)}">${escapeHtml(code)}</option>`)
        .join('');
    fillSelectPreserveValue(document.getElementById('crane-no-unit'), '', craneUnitOpts);

    const audWrap = document.getElementById('info-audience-list-wrap');
    if (audWrap) {
        const checkedSet = new Set(
            Array.from(audWrap.querySelectorAll('.info-audience-checkbox:checked')).map(cb => cb.value)
        );
        audWrap.innerHTML = masterJabatanState.map(j => `
                    <label class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 text-[10px] text-gray-700 cursor-pointer hover:border-teal-300">
                        <input type="checkbox" value="${escapeHtml(j.nama)}" ${checkedSet.has(j.nama) ? 'checked' : ''} onchange="onSpecificInfoAudienceChange()" class="info-audience-checkbox rounded text-teal-600 focus:ring-teal-500">
                        <span class="truncate">${escapeHtml(j.nama)}</span>
                    </label>
                `).join('');
    }
}

function syncAllMasterConnections(masterOnly = false) {
    syncMasterDropdownOptions();
    populateRentalModalDatalists();
    renderRosterLegend();
    renderMasterDataSection();

    if (!masterOnly) {
        renderManpowerTable();
        renderPerformaManpower();
        renderInputKpiPengawasTable();
        renderDashboardKpiPengawas();
        renderKomisioningTable();
        renderRentalBibTable();
        renderBigCraneTimeframeTable();
        renderRosterTable();
        if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        renderInformasiSection();
    }
}

function renderMasterDataSection(activeTab = '') {
    ensureMasterDocLinksTabDom();
    const tab = activeTab || (currentSection === 'master' ? currentSubSection : '');
    if (!tab || tab === 'manpower') renderMasterManpowerTable();
    if (!tab || tab === 'jabatan') renderMasterJabatanTable();
    if (!tab || tab === 'perusahaan') renderMasterPerusahaanTable();
    if (!tab || tab === 'unit') renderMasterUnitTable();
    if (!tab || tab === 'hm-rental') renderMasterHmRentalTable();
    if (!tab || tab === 'kode-roster') renderMasterKodeRosterTable();
    if (!tab || tab === 'kode-spi') renderMasterKodeSpiTable();
    if (!tab || tab === 'tgl-merah') renderMasterTglMerahTable();
    if (!tab || tab === 'link-dokumen') renderMasterDocLinksTab();
}

/* =====================================================================
 * MASTER DATA: LINK TAUTAN DOKUMEN (PERMIT BIB & PERMIT TIA) + TRACKING
 * ===================================================================== */
const DOC_LINKS_STORAGE_KEY = 'pantau_se_doc_links_v1';
const PERMIT_SUBMISSIONS_STORAGE_KEY = 'pantau_se_permit_submissions_v1';
const PERMIT_LINK_DOC_KEYS = ['PERMIT_BIB', 'PERMIT_TIA'];

let docLinksConfigState = {
    PERMIT_BIB: { url: '', label: 'Pengajuan Permit BIB', note: '', updatedAt: '' },
    PERMIT_TIA: { url: '', label: 'Pengajuan Permit TIA', note: '', updatedAt: '' },
    customLinks: [],
    customLinksUpdatedAt: ''
};
let docLinksConfigLoaded = false;
let editingQuickMenuLinkId = null;
let permitSubmissionsState = {};
let permitSubmissionsLoaded = false;

function normalizeQuickLinksArray(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    list.forEach((item, idx) => {
        if (!item || typeof item !== 'object') return;
        const title = String(item.title || item.label || '').trim();
        const url = normalizeHttpLinkUrl(item.url || '');
        if (!title || !url) return;
        const id = String(item.id || `ql_${idx + 1}_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`).trim();
        if (seen.has(id)) return;
        seen.add(id);
        out.push({
            id,
            title,
            url,
            note: String(item.note || item.description || '').trim(),
            updatedAt: String(item.updatedAt || '')
        });
    });
    return out;
}

function resolveQuickLinkIconMeta(rawTitle) {
    const t = String(rawTitle || '').trim().toLowerCase();
    const rules = [
        { re: /\b(permit|simper|kimper|id\s*card|kartu|mine\s*permit)\b/, icon: 'fa-id-card', bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200/80' },
        { re: /\b(gaji|slip|payslip|payroll|upah|lembur|bpjs|tunjangan|thr|insentif)\b/, icon: 'fa-money-bill-wave', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200/80' },
        { re: /\b(cuti|izin|leave|libur|roster|jadwal|shift)\b/, icon: 'fa-calendar-check', bg: 'bg-sky-50', text: 'text-sky-600', border: 'border-sky-200/80' },
        { re: /\b(absen|absensi|cekin|check\s*in|presensi|hadir|kehadiran|finger)\b/, icon: 'fa-fingerprint', bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200/80' },
        { re: /\b(safety|k3|hse|hazard|insiden|loto|lototo|apd|jsa|ibpr|near\s*miss|kecelakaan)\b/, icon: 'fa-helmet-safety', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200/80' },
        { re: /\b(mcu|medis|kesehatan|klinik|dokter|sakit|fit\s*to\s*work|ftw|fatigue)\b/, icon: 'fa-heart-pulse', bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200/80' },
        { re: /\b(training|pelatihan|induksi|ujian|quiz|tes|sertifikat|sio|kompetensi|modul|belajar)\b/, icon: 'fa-graduation-cap', bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200/80' },
        { re: /\b(p2h|inspeksi|checklist|cek\s*unit|audit|verifikasi|evaluasi)\b/, icon: 'fa-list-check', bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200/80' },
        { re: /\b(unit|alat|crane|forklift|telehandler|lifting|truck|lt|wt|kendaraan|driver|bus|elf|lv|mobil)\b/, icon: 'fa-truck-pickup', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200/80' },
        { re: /\b(bbm|fuel|solar|oli|oil|lube|grease|workshop|bengkel|servis|maintenance)\b/, icon: 'fa-gas-pump', bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200/80' },
        { re: /\b(whatsapp|wa|grup|group|chat|kontak|call|hotline|darurat|emergency|helpdesk|bantuan)\b/, icon: 'fa-comments', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200/80' },
        { re: /\b(drive|folder|dokumen|sop|ik|manual|panduan|file|arsip|materi|download|unduh)\b/, icon: 'fa-folder-open', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200/80' },
        { re: /\b(form|formulir|pengajuan|daftar|registrasi|survey|kuesioner|saran|keluhan|pengaduan|request)\b/, icon: 'fa-file-pen', bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-200/80' },
        { re: /\b(lapor|laporan|report|kpi|performa|nilai|monitoring|dashboard|statistik|data)\b/, icon: 'fa-chart-column', bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200/80' },
        { re: /\b(berita|info|informasi|pengumuman|buletin|portal|web|website|aplikasi|app)\b/, icon: 'fa-bullhorn', bg: 'bg-sky-50', text: 'text-sky-600', border: 'border-sky-200/80' },
        { re: /\b(mess|kantin|makan|laundry|akomodasi|tiket|travel|perjalanan|dinas)\b/, icon: 'fa-house-user', bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200/80' },
        { re: /\b(profil|karyawan|manpower|hr|hrd|hc|personal|biodata)\b/, icon: 'fa-user-gear', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' }
    ];
    for (const r of rules) {
        if (r.re.test(t)) return r;
    }
    return { icon: 'fa-arrow-up-right-from-square', bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200/80' };
}

function getQuickMenuLinks() {
    ensureDocLinksAndPermitLoaded();
    const out = [];
    PERMIT_LINK_DOC_KEYS.forEach(k => {
        const cfg = docLinksConfigState[k];
        if (cfg && cfg.url) {
            out.push({
                id: k,
                title: cfg.label || (k === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA'),
                url: cfg.url,
                note: cfg.note || '',
                updatedAt: cfg.updatedAt || '',
                isPermitKey: true
            });
        }
    });
    if (Array.isArray(docLinksConfigState.customLinks)) {
        docLinksConfigState.customLinks.forEach(item => {
            if (item && item.title && item.url) out.push(item);
        });
    }
    return out;
}

function normalizePermitSubKey(nrp, docKey) {
    const n = String(nrp || '').trim().replace(/\.0+$/, '').toUpperCase();
    const d = String(docKey || '').trim().toUpperCase();
    return (n && d) ? `${n}::${d}` : '';
}

function ensureDocLinksAndPermitLoaded() {
    if (!docLinksConfigLoaded) {
        docLinksConfigLoaded = true;
        try {
            const raw = localStorage.getItem(DOC_LINKS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    PERMIT_LINK_DOC_KEYS.forEach(k => {
                        if (parsed[k] && typeof parsed[k] === 'object') {
                            docLinksConfigState[k] = {
                                url: String(parsed[k].url || '').trim(),
                                label: String(parsed[k].label || (k === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA')).trim(),
                                note: String(parsed[k].note || '').trim(),
                                updatedAt: String(parsed[k].updatedAt || '')
                            };
                        }
                    });
                    if (Array.isArray(parsed.customLinks)) {
                        docLinksConfigState.customLinks = normalizeQuickLinksArray(parsed.customLinks);
                        docLinksConfigState.customLinksUpdatedAt = String(parsed.customLinksUpdatedAt || '');
                    }
                }
            }
        } catch (_) { /* abaikan */ }
    }
    if (!permitSubmissionsLoaded) {
        permitSubmissionsLoaded = true;
        try {
            const raw = localStorage.getItem(PERMIT_SUBMISSIONS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    permitSubmissionsState = parsed;
                }
            }
        } catch (_) { /* abaikan */ }
    }
}

function saveDocLinksConfigLocal() {
    try {
        localStorage.setItem(DOC_LINKS_STORAGE_KEY, JSON.stringify(docLinksConfigState));
    } catch (_) { /* abaikan */ }
}

function savePermitSubmissionsLocal() {
    try {
        localStorage.setItem(PERMIT_SUBMISSIONS_STORAGE_KEY, JSON.stringify(permitSubmissionsState));
    } catch (_) { /* abaikan */ }
}

function hydrateMasterDocLinksFromTable(rows) {
    ensureDocLinksAndPermitLoaded();
    if (!Array.isArray(rows) || !rows.length) return;
    let changed = false;
    rows.forEach(r => {
        const k = String(r?.doc_key || '').trim().toUpperCase();
        if (k === 'MENU_CARI_LINKS') {
            const rawList = String(r.note || '').trim();
            const incomingTs = Date.parse(String(r.updated_at || r.created_at || '')) || 0;
            const currentTs = Date.parse(String(docLinksConfigState.customLinksUpdatedAt || '')) || 0;
            if (docLinksConfigState.customLinks?.length && currentTs > incomingTs) return;
            try {
                const parsedArr = rawList ? JSON.parse(rawList) : [];
                if (Array.isArray(parsedArr)) {
                    docLinksConfigState.customLinks = normalizeQuickLinksArray(parsedArr);
                    docLinksConfigState.customLinksUpdatedAt = String(r.updated_at || r.created_at || '');
                    changed = true;
                }
            } catch (_) { /* abaikan */ }
            return;
        }
        if (!PERMIT_LINK_DOC_KEYS.includes(k)) return;
        const rawIncomingUrl = String(r.url || '').trim();
        const incomingUrl = rawIncomingUrl ? (typeof normalizeHttpLinkUrl === 'function' ? normalizeHttpLinkUrl(rawIncomingUrl) : (/^https?:\/\//i.test(rawIncomingUrl) ? rawIncomingUrl : '')) : '';
        const incomingNote = String(r.note || '').trim();
        const incomingTs = Date.parse(String(r.updated_at || r.created_at || '')) || 0;
        const current = docLinksConfigState[k] || {};
        const currentTs = Date.parse(String(current.updatedAt || '')) || 0;
        // Jangan timpa link lokal yang lebih baru bila baris tabel hanya seed kosong lama
        if (!incomingUrl && !incomingNote && current.url && currentTs > incomingTs) return;
        docLinksConfigState[k] = {
            url: incomingUrl,
            label: String(r.label || (k === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA')).trim(),
            note: incomingNote,
            updatedAt: String(r.updated_at || r.created_at || '')
        };
        changed = true;
    });
    if (changed) {
        saveDocLinksConfigLocal();
        if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
            renderProfilSection();
        }
        if (typeof currentSection !== 'undefined' && currentSection === 'master' && typeof currentSubSection !== 'undefined' && currentSubSection === 'link-dokumen') {
            renderMasterDocLinksTab();
        }
        if (typeof renderGlobalSearchResults === 'function' && typeof currentSection !== 'undefined' && currentSection === 'searching') {
            renderGlobalSearchResults();
        }
    }
}

function hydratePengajuanPermitFromTable(rows, replaceAll = false) {
    ensureDocLinksAndPermitLoaded();
    if (!Array.isArray(rows)) return;
    const prevMap = permitSubmissionsState || {};
    const nextMap = replaceAll ? {} : { ...prevMap };

    rows.forEach(r => {
        const subKey = String(r?.sub_key || '').trim();
        if (!subKey) return;
        const existing = prevMap[subKey] || {};
        const driveId = String(r.proof_drive_file_id || existing.proofDriveFileId || '').trim();
        let hydratedProofUrl = String(r.proof_url || existing.proofUrl || '').trim();
        if (!hydratedProofUrl && driveId) {
            hydratedProofUrl = `https://lh3.googleusercontent.com/d/${encodeURIComponent(driveId)}=w1600`;
        }
        nextMap[subKey] = {
            mpId: r.mp_id ?? existing.mpId ?? null,
            nrp: String(r.nrp || existing.nrp || '').trim(),
            nama: String(r.nama || existing.nama || '').trim(),
            docKey: String(r.doc_key || existing.docKey || '').trim().toUpperCase(),
            docDateAtSubmit: String(r.doc_date_at_submit || existing.docDateAtSubmit || '').trim(),
            step: Number(r.step) || Number(existing.step) || 1,
            linkClickedAt: r.link_clicked_at || existing.linkClickedAt || '',
            proofUploadedAt: r.proof_uploaded_at || existing.proofUploadedAt || '',
            proofTimestampText: String(r.proof_timestamp_text || existing.proofTimestampText || ''),
            proofUrl: hydratedProofUrl,
            proofDriveFileId: driveId,
            proofMediaCode: String(r.proof_media_code || existing.proofMediaCode || ''),
            updatedAt: String(r.updated_at || existing.updatedAt || '')
        };
    });

    permitSubmissionsState = nextMap;
    savePermitSubmissionsLocal();
    if (typeof autoClearUpdatedPermitSubmissions === 'function') {
        autoClearUpdatedPermitSubmissions(null, { skipRenderTab: true });
    }
    updateSidebarPermitBadge();
    if (typeof currentSection !== 'undefined' && currentSection === 'manpower' && typeof currentSubSection !== 'undefined' && currentSubSection === 'pengajuan-permit') {
        renderManpowerPengajuanPermitTab();
    }
    if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
        renderProfilSection();
    }
}

function hydrateDocumentLinkAndPermitRecords(cfgRows) {
    ensureDocLinksAndPermitLoaded();
    if (!Array.isArray(cfgRows) || !cfgRows.length) return;
    let linksChanged = false;
    let subsChanged = false;

    cfgRows.forEach(r => {
        const key = String(r?.submenu_key || '').trim();
        const rawJson = String(r?.pic_nama || '').trim();
        if (!key || !rawJson) return;

        if (key === '__cfg_beranda_pins_v1') {
            if (typeof hydrateBerandaPinsFromConfigRow === 'function') {
                hydrateBerandaPinsFromConfigRow(rawJson);
            }
            return;
        }

        if (key === '__cfg_doc_links_v1') {
            try {
                const parsed = JSON.parse(rawJson);
                if (parsed && typeof parsed === 'object') {
                    PERMIT_LINK_DOC_KEYS.forEach(k => {
                        if (parsed[k] && typeof parsed[k] === 'object') {
                            const rawIncomingUrl = String(parsed[k].url || '').trim();
                            const incomingUrl = rawIncomingUrl ? (typeof normalizeHttpLinkUrl === 'function' ? normalizeHttpLinkUrl(rawIncomingUrl) : (/^https?:\/\//i.test(rawIncomingUrl) ? rawIncomingUrl : '')) : '';
                            const incomingNote = String(parsed[k].note || '').trim();
                            const incomingTs = Date.parse(String(parsed[k].updatedAt || r.updated_at || '')) || 0;
                            const current = docLinksConfigState[k] || {};
                            const currentTs = Date.parse(String(current.updatedAt || '')) || 0;
                            // Hanya terapkan mirror roster_pic bila data lebih baru atau saat ini belum terisi
                            if (current.url && currentTs > incomingTs) return;
                            if (!incomingUrl && !incomingNote && current.url) return;
                            docLinksConfigState[k] = {
                                url: incomingUrl,
                                label: String(parsed[k].label || (k === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA')).trim(),
                                note: incomingNote,
                                updatedAt: String(parsed[k].updatedAt || r.updated_at || '')
                            };
                            linksChanged = true;
                        }
                    });
                    if (Array.isArray(parsed.customLinks)) {
                        const incomingTs = Date.parse(String(parsed.customLinksUpdatedAt || r.updated_at || '')) || 0;
                        const currentTs = Date.parse(String(docLinksConfigState.customLinksUpdatedAt || '')) || 0;
                        if (!(docLinksConfigState.customLinks?.length && currentTs > incomingTs)) {
                            docLinksConfigState.customLinks = normalizeQuickLinksArray(parsed.customLinks);
                            docLinksConfigState.customLinksUpdatedAt = String(parsed.customLinksUpdatedAt || r.updated_at || '');
                            linksChanged = true;
                        }
                    }
                }
            } catch (_) { /* abaikan */ }
            return;
        }

        if (key.startsWith('__cfg_permit_sub_::')) {
            const subKey = key.slice('__cfg_permit_sub_::'.length);
            if (!subKey) return;
            try {
                const parsed = JSON.parse(rawJson);
                if (parsed && typeof parsed === 'object') {
                    const existing = permitSubmissionsState[subKey];
                    const mergedProofUrl = parsed.proofUrl || existing?.proofUrl || '';
                    permitSubmissionsState[subKey] = {
                        ...existing,
                        ...parsed,
                        proofUrl: mergedProofUrl
                    };
                    subsChanged = true;
                }
            } catch (_) { /* abaikan */ }
        }
    });

    if (linksChanged) saveDocLinksConfigLocal();
    if (subsChanged) savePermitSubmissionsLocal();
    if ((linksChanged || subsChanged) && typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
        renderProfilSection();
    }
    if ((linksChanged || subsChanged) && typeof currentSection !== 'undefined' && currentSection === 'master' && typeof currentSubSection !== 'undefined' && currentSubSection === 'link-dokumen') {
        renderMasterDocLinksTab();
    }
    if (linksChanged && typeof renderGlobalSearchResults === 'function' && typeof currentSection !== 'undefined' && currentSection === 'searching') {
        renderGlobalSearchResults();
    }
}

function removePermitSubmissionLocalByFullKey(fullKey) {
    ensureDocLinksAndPermitLoaded();
    const prefix = '__cfg_permit_sub_::';
    const subKey = fullKey.startsWith(prefix) ? fullKey.slice(prefix.length) : fullKey;
    if (subKey && permitSubmissionsState[subKey]) {
        delete permitSubmissionsState[subKey];
        savePermitSubmissionsLocal();
    }
}

function getPermitDocLinkConfig(docKey) {
    ensureDocLinksAndPermitLoaded();
    const k = String(docKey || '').trim().toUpperCase();
    return docLinksConfigState[k] || { url: '', label: k === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA', note: '', updatedAt: '' };
}

function getPermitSubmissionRecord(nrp, docKey) {
    ensureDocLinksAndPermitLoaded();
    const subKey = normalizePermitSubKey(nrp, docKey);
    return subKey ? (permitSubmissionsState[subKey] || null) : null;
}

function upsertPermitSubmissionRecord(nrp, docKey, patchObj = {}) {
    ensureDocLinksAndPermitLoaded();
    const subKey = normalizePermitSubKey(nrp, docKey);
    if (!subKey) return null;
    const prev = permitSubmissionsState[subKey] || {};
    const next = {
        ...prev,
        ...patchObj,
        nrp: String(nrp || prev.nrp || '').trim(),
        docKey: String(docKey || prev.docKey || '').trim().toUpperCase(),
        updatedAt: new Date().toISOString()
    };
    permitSubmissionsState[subKey] = next;
    savePermitSubmissionsLocal();
    if (typeof pushPermitSubmissionToSupabase === 'function') {
        const cloudNext = { ...next };
        delete cloudNext._localProofPreview;
        if (cloudNext.proofUrl && /^data:/i.test(String(cloudNext.proofUrl))) cloudNext.proofUrl = '';
        pushPermitSubmissionToSupabase(subKey, cloudNext);
    }
    updateSidebarPermitBadge();
    if (typeof currentSection !== 'undefined' && currentSection === 'manpower' && typeof currentSubSection !== 'undefined' && currentSubSection === 'pengajuan-permit') {
        renderManpowerPengajuanPermitTab();
    }
    return next;
}

function ensureMasterDocLinksTabDom() {
    if (typeof document === 'undefined') return;
    const tabBar = document.getElementById('master-subtab-bar');
    if (tabBar && !tabBar.querySelector('[data-master-tab="link-dokumen"]')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('onclick', "navigateTo('master', 'link-dokumen')");
        btn.setAttribute('data-master-tab', 'link-dokumen');
        btn.className = 'master-subtab-btn px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-800 transition-all inline-flex items-center gap-1.5';
        btn.innerHTML = '<i class="fa-solid fa-link"></i><span>Link Tautan Dokumen</span>';
        tabBar.appendChild(btn);
    }

    const masterSection = document.getElementById('section-master');
    if (masterSection && !document.getElementById('master-tab-link-dokumen')) {
        const panel = document.createElement('div');
        panel.id = 'master-tab-link-dokumen';
        panel.className = 'hidden flex-1 flex-col space-y-3 overflow-y-auto';
        panel.innerHTML = '<div id="master-doc-links-host" class="space-y-3"></div>';
        masterSection.appendChild(panel);
    }
}

function normalizeHttpLinkUrl(rawUrl) {
    const clean = String(rawUrl || '').trim();
    if (!clean) return '';
    if (/^(javascript|data|vbscript):/i.test(clean)) return '';
    if (/^https?:\/\//i.test(clean)) return clean;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(clean)) return `https://${clean}`;
    return '';
}

async function saveMasterDocLinkForm(docKey) {
    if (typeof getNormalizedAccessRole === 'function' && getNormalizedAccessRole() !== 'admin') {
        if (typeof showToast === 'function') showToast('Akses ditolak: khusus Admin.', 'error');
        return;
    }
    ensureDocLinksAndPermitLoaded();
    const k = String(docKey || '').trim().toUpperCase();
    if (!PERMIT_LINK_DOC_KEYS.includes(k)) return;
    const slug = k === 'PERMIT_BIB' ? 'bib' : 'tia';
    const urlInput = document.getElementById(`master-doc-link-url-${slug}`);
    const noteInput = document.getElementById(`master-doc-link-note-${slug}`);
    const rawUrl = (urlInput?.value || '').trim();
    const cleanUrl = normalizeHttpLinkUrl(rawUrl);

    if (rawUrl && (!cleanUrl || !/^https?:\/\//i.test(cleanUrl))) {
        if (typeof showToast === 'function') showToast('Format URL harus diawali https:// atau http://', 'error');
        return;
    }

    docLinksConfigState[k] = {
        url: cleanUrl,
        label: k === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA',
        note: (noteInput?.value || '').trim(),
        updatedAt: new Date().toISOString()
    };
    saveDocLinksConfigLocal();
    let syncResult = null;
    if (typeof pushDocLinksConfigToSupabase === 'function') {
        syncResult = await pushDocLinksConfigToSupabase(docLinksConfigState);
    }
    renderMasterDocLinksTab();
    if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
        renderProfilSection();
    }
    if (typeof showToast === 'function') {
        if (syncResult && syncResult.ok === false) {
            showToast(`Link ${docLinksConfigState[k].label} tersimpan lokal, namun gagal sinkron ke Supabase. Periksa koneksi.`, 'error');
        } else {
            showToast(`Link ${docLinksConfigState[k].label} berhasil disimpan & disinkronkan ke Supabase.`, 'success');
        }
    }
}

function openMasterDocLinkTest(docKey) {
    const cfg = getPermitDocLinkConfig(docKey);
    const safeUrl = normalizeHttpLinkUrl(cfg.url || '');
    if (!safeUrl || !/^https?:\/\//i.test(safeUrl)) {
        if (typeof showToast === 'function') showToast(cfg.url ? 'URL tidak valid (wajib http:// atau https://).' : 'Link belum diisi.', 'info');
        return;
    }
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
}

function updateQuickMenuLinkIconPreview(rawTitle) {
    const previewEl = document.getElementById('master-quick-link-icon-preview');
    if (!previewEl) return;
    const meta = resolveQuickLinkIconMeta(rawTitle);
    previewEl.className = `w-11 h-11 rounded-xl ${meta.bg} ${meta.text} border ${meta.border} flex items-center justify-center shrink-0 transition-all`;
    previewEl.innerHTML = `<i class="fa-solid ${meta.icon} text-base"></i>`;
}

function ensureMasterDocLinkModalDom() {
    if (typeof document === 'undefined') return null;
    let modal = document.getElementById('modal-master-doc-link');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-master-doc-link';
    modal.className = 'fixed inset-0 z-[95] hidden items-center justify-center bg-black/55 backdrop-blur-xs p-4';
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeMasterDocLinkModal();
    });
    modal.innerHTML = `
        <div class="relative w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col">
            <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                    <div id="master-quick-link-icon-preview" title="Ikon otomatis sesuai judul"
                        class="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 border border-teal-200/80 flex items-center justify-center shrink-0 transition-all">
                        <i class="fa-solid fa-arrow-up-right-from-square text-base"></i>
                    </div>
                    <div class="min-w-0">
                        <h3 id="modal-master-doc-link-heading" class="text-xs font-bold text-gray-800 truncate">Tambah Link Tautan</h3>
                        <p class="text-[10px] text-gray-400">Ikon otomatis menyesuaikan kata kunci judul.</p>
                    </div>
                </div>
                <button type="button" onclick="closeMasterDocLinkModal()"
                    class="w-7 h-7 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0 cursor-pointer">
                    <i class="fa-solid fa-xmark text-xs"></i>
                </button>
            </div>
            <div class="p-4 space-y-3">
                <div>
                    <label for="mdl-link-title" class="block text-[10.5px] font-semibold text-gray-600 mb-1">Judul Link</label>
                    <input type="text" id="mdl-link-title" oninput="updateQuickMenuLinkIconPreview(this.value)"
                        placeholder="Contoh: Pengajuan Permit BIB, Slip Gaji, Form Cuti"
                        class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all">
                </div>
                <div>
                    <label for="mdl-link-url" class="block text-[10.5px] font-semibold text-gray-600 mb-1">URL Link Tujuan</label>
                    <input type="url" id="mdl-link-url"
                        placeholder="https://forms.gle/... atau tautan portal"
                        class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all">
                </div>
                <div>
                    <label for="mdl-link-note" class="block text-[10.5px] font-semibold text-gray-600 mb-1">Keterangan (Opsional)</label>
                    <input type="text" id="mdl-link-note"
                        placeholder="Contoh: Isi formulir lalu screenshot bukti kirim"
                        class="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all">
                </div>
            </div>
            <div class="px-4 py-3 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-2">
                <button type="button" onclick="closeMasterDocLinkModal()"
                    class="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-600 text-xs font-semibold transition-colors cursor-pointer">
                    Batal
                </button>
                <button type="button" onclick="saveMasterDocLinkModal()"
                    class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer">
                    <i class="fa-solid fa-floppy-disk text-[11px]"></i>
                    <span>Simpan Link</span>
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

function openMasterDocLinkModal(targetId = null) {
    ensureDocLinksAndPermitLoaded();
    const modal = ensureMasterDocLinkModalDom();
    if (!modal) return;

    editingQuickMenuLinkId = targetId ? String(targetId) : null;
    const headingEl = document.getElementById('modal-master-doc-link-heading');
    const titleEl = document.getElementById('mdl-link-title');
    const urlEl = document.getElementById('mdl-link-url');
    const noteEl = document.getElementById('mdl-link-note');

    let initialTitle = '';
    let initialUrl = '';
    let initialNote = '';

    if (editingQuickMenuLinkId && PERMIT_LINK_DOC_KEYS.includes(editingQuickMenuLinkId)) {
        const cfg = getPermitDocLinkConfig(editingQuickMenuLinkId);
        initialTitle = cfg.label || (editingQuickMenuLinkId === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA');
        initialUrl = cfg.url || '';
        initialNote = cfg.note || '';
        if (headingEl) headingEl.textContent = `Edit Link · ${initialTitle}`;
    } else if (editingQuickMenuLinkId) {
        const target = (docLinksConfigState.customLinks || []).find(x => String(x.id) === editingQuickMenuLinkId);
        if (target) {
            initialTitle = target.title || '';
            initialUrl = target.url || '';
            initialNote = target.note || '';
        }
        if (headingEl) headingEl.textContent = 'Edit Link Tautan';
    } else {
        if (headingEl) headingEl.textContent = 'Tambah Link Tautan Baru';
    }

    if (titleEl) titleEl.value = initialTitle;
    if (urlEl) urlEl.value = initialUrl;
    if (noteEl) noteEl.value = initialNote;
    updateQuickMenuLinkIconPreview(initialTitle);

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => titleEl?.focus(), 40);
}

function closeMasterDocLinkModal() {
    editingQuickMenuLinkId = null;
    const modal = document.getElementById('modal-master-doc-link');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function saveMasterDocLinkModal() {
    if (typeof getNormalizedAccessRole === 'function' && getNormalizedAccessRole() !== 'admin') {
        if (typeof showToast === 'function') showToast('Akses ditolak: khusus Admin.', 'error');
        return;
    }
    ensureDocLinksAndPermitLoaded();
    const titleEl = document.getElementById('mdl-link-title');
    const urlEl = document.getElementById('mdl-link-url');
    const noteEl = document.getElementById('mdl-link-note');
    const title = String(titleEl?.value || '').trim();
    const cleanUrl = normalizeHttpLinkUrl(urlEl?.value || '');
    const note = String(noteEl?.value || '').trim();

    if (!title) {
        if (typeof showToast === 'function') showToast('Judul link wajib diisi.', 'warning');
        titleEl?.focus();
        return;
    }
    if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
        if (typeof showToast === 'function') showToast('URL link wajib diisi dan diawali https:// atau http://', 'error');
        urlEl?.focus();
        return;
    }

    const nowIso = new Date().toISOString();
    const targetId = editingQuickMenuLinkId;
    const isPermitKey = Boolean(targetId && PERMIT_LINK_DOC_KEYS.includes(targetId));

    if (isPermitKey) {
        docLinksConfigState[targetId] = {
            url: cleanUrl,
            label: title,
            note,
            updatedAt: nowIso
        };
    } else {
        const list = Array.isArray(docLinksConfigState.customLinks) ? [...docLinksConfigState.customLinks] : [];
        if (targetId) {
            const idx = list.findIndex(x => String(x.id) === String(targetId));
            if (idx >= 0) {
                list[idx] = { ...list[idx], title, url: cleanUrl, note, updatedAt: nowIso };
            } else {
                list.push({ id: `ql_${Date.now()}`, title, url: cleanUrl, note, updatedAt: nowIso });
            }
        } else {
            list.push({ id: `ql_${Date.now()}`, title, url: cleanUrl, note, updatedAt: nowIso });
        }
        docLinksConfigState.customLinks = list;
        docLinksConfigState.customLinksUpdatedAt = nowIso;
    }

    saveDocLinksConfigLocal();
    closeMasterDocLinkModal();

    let syncResult = null;
    if (typeof pushDocLinksConfigToSupabase === 'function') {
        syncResult = await pushDocLinksConfigToSupabase(docLinksConfigState);
    }

    renderMasterDocLinksTab();
    if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
        renderProfilSection();
    }
    if (typeof renderGlobalSearchResults === 'function' && typeof currentSection !== 'undefined' && currentSection === 'searching') {
        renderGlobalSearchResults();
    }
    if (typeof showToast === 'function') {
        if (syncResult && syncResult.ok === false) {
            showToast(`Link "${title}" tersimpan lokal, namun gagal sinkron ke Supabase.`, 'error');
        } else {
            showToast(`Link "${title}" berhasil disimpan & disinkronkan.`, 'success');
        }
    }
}

async function deleteQuickMenuLink(linkId) {
    if (typeof getNormalizedAccessRole === 'function' && getNormalizedAccessRole() !== 'admin') {
        if (typeof showToast === 'function') showToast('Akses ditolak: khusus Admin.', 'error');
        return;
    }
    ensureDocLinksAndPermitLoaded();
    const idStr = String(linkId || '');
    const nowIso = new Date().toISOString();

    if (PERMIT_LINK_DOC_KEYS.includes(idStr)) {
        const cfg = getPermitDocLinkConfig(idStr);
        const lbl = cfg.label || (idStr === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA');
        const execResetLink = async () => {
            docLinksConfigState[idStr] = {
                url: '',
                label: idStr === 'PERMIT_BIB' ? 'Pengajuan Permit BIB' : 'Pengajuan Permit TIA',
                note: '',
                updatedAt: nowIso
            };
            saveDocLinksConfigLocal();
            if (typeof pushDocLinksConfigToSupabase === 'function') {
                await pushDocLinksConfigToSupabase(docLinksConfigState);
            }
            renderMasterDocLinksTab();
            if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
                renderProfilSection();
            }
            if (typeof renderGlobalSearchResults === 'function' && typeof currentSection !== 'undefined' && currentSection === 'searching') {
                renderGlobalSearchResults();
            }
            if (typeof showToast === 'function') showToast(`Link "${lbl}" telah dihapus.`, 'success');
        };
        if (typeof openConfirmDeleteModal === 'function') {
            openConfirmDeleteModal({
                title: 'Hapus Link Tautan?',
                message: `Hapus / kosongkan link tautan "<strong>${escapeHtml(lbl)}</strong>"?`,
                confirmText: 'Ya, Hapus',
                onConfirm: execResetLink
            });
        } else if (window.confirm(`Hapus / kosongkan link tautan "${lbl}"?`)) {
            await execResetLink();
        }
        return;
    }

    const list = Array.isArray(docLinksConfigState.customLinks) ? [...docLinksConfigState.customLinks] : [];
    const target = list.find(x => String(x.id) === idStr);
    if (!target) return;
    const execDeleteCustom = async () => {
        docLinksConfigState.customLinks = list.filter(x => String(x.id) !== idStr);
        docLinksConfigState.customLinksUpdatedAt = nowIso;
        saveDocLinksConfigLocal();

        if (typeof pushDocLinksConfigToSupabase === 'function') {
            await pushDocLinksConfigToSupabase(docLinksConfigState);
        }
        renderMasterDocLinksTab();
        if (typeof renderGlobalSearchResults === 'function' && typeof currentSection !== 'undefined' && currentSection === 'searching') {
            renderGlobalSearchResults();
        }
        if (typeof showToast === 'function') {
            showToast(`Link "${target.title}" berhasil dihapus.`, 'success');
        }
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Hapus Link Tautan?',
            message: `Hapus link tautan "<strong>${escapeHtml(target.title || '-')}</strong>"?`,
            confirmText: 'Ya, Hapus',
            onConfirm: execDeleteCustom
        });
    } else if (window.confirm(`Hapus link tautan "${target.title}"?`)) {
        await execDeleteCustom();
    }
}

function showPermitStillSafeModal(titleText, messageText, detailText = '') {
    const existing = document.getElementById('modal-permit-safe-info');
    if (existing) existing.remove();
    const isDark = document.documentElement.getAttribute('data-pantau-theme') === 'obsidian-glass';
    const overlay = document.createElement('div');
    overlay.id = 'modal-permit-safe-info';
    overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center p-4';
    overlay.style.background = isDark ? 'rgba(8, 9, 12, 0.72)' : 'rgba(15, 23, 42, 0.45)';
    overlay.style.backdropFilter = 'blur(8px)';
    overlay.style.webkitBackdropFilter = 'blur(8px)';

    const cardBg = isDark
        ? 'linear-gradient(155deg, rgba(36, 36, 40, 0.96) 0%, rgba(24, 24, 27, 0.98) 100%)'
        : '#FFFFFF';
    const cardBorder = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(226, 232, 240, 0.95)';
    const titleColor = isDark ? '#F5F5F7' : '#0F172A';
    const msgColor = isDark ? '#D4D4D8' : '#475569';
    const detailBg = isDark ? 'rgba(16, 185, 129, 0.12)' : '#ECFDF5';
    const detailBorder = isDark ? 'rgba(16, 185, 129, 0.28)' : '#A7F3D0';
    const detailColor = isDark ? '#6EE7B7' : '#047857';
    const btnBg = isDark ? 'rgba(255, 255, 255, 0.12)' : '#0F172A';
    const btnBorder = isDark ? 'rgba(255, 255, 255, 0.20)' : '#0F172A';

    overlay.innerHTML = `
        <div role="dialog" aria-modal="true" class="w-full max-w-[340px] rounded-2xl p-5 shadow-2xl" style="background:${cardBg};border:1px solid ${cardBorder};">
            <div class="flex flex-col items-center text-center">
                <div class="w-11 h-11 rounded-full flex items-center justify-center mb-3" style="background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.32);color:#10B981;">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 2.5L4.5 5.7v5.4c0 4.8 3.2 9.1 7.5 10.4 4.3-1.3 7.5-5.6 7.5-10.4V5.7L12 2.5z"/>
                        <path d="M9 12.2l2.1 2.1 4.2-4.4"/>
                    </svg>
                </div>
                <h3 class="text-[15px] font-bold leading-snug" style="color:${titleColor};">${escapeHtml(titleText)}</h3>
                <p class="mt-1.5 text-[12.5px] leading-relaxed" style="color:${msgColor};">${escapeHtml(messageText)}</p>
                ${detailText ? `<div class="mt-3 w-full px-3 py-2 rounded-xl text-[11.5px] font-semibold font-mono" style="background:${detailBg};border:1px solid ${detailBorder};color:${detailColor};">${escapeHtml(detailText)}</div>` : ''}
            </div>
            <button type="button" data-close-permit-safe="1" class="mt-4 w-full py-2.5 px-4 rounded-xl text-[12.5px] font-bold text-white transition active:scale-[0.98] cursor-pointer" style="background:${btnBg};border:1px solid ${btnBorder};">Mengerti</button>
        </div>
    `;

    const closeModal = () => overlay.remove();
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('[data-close-permit-safe]')) closeModal();
    });
    document.body.appendChild(overlay);
}

function openQuickMenuLinkUrl(linkId, fromManpowerMenu = false) {
    const idStr = String(linkId || '');
    if (PERMIT_LINK_DOC_KEYS.includes(idStr)) {
        if (fromManpowerMenu) {
            const docLabel = idStr === 'PERMIT_BIB' ? 'Permit BIB' : 'Permit TIA';
            const mp = (typeof getActiveRegisteredManpowerForNotif === 'function')
                ? getActiveRegisteredManpowerForNotif()
                : null;
            if (mp) {
                const allowedDocs = typeof getAllowedDocsForRole === 'function' ? getAllowedDocsForRole(mp.jabatan) : [];
                if (Array.isArray(allowedDocs) && allowedDocs.length > 0 && !allowedDocs.includes(idStr)) {
                    showPermitStillSafeModal(
                        `${docLabel} Tidak Diwajibkan`,
                        `Dokumen ${docLabel} tidak termasuk persyaratan untuk jabatan Anda saat ini.`
                    );
                    return;
                }
                const dt = mp.docs?.[idStr] || '';
                const ev = typeof evaluateDocumentStatus === 'function' ? evaluateDocumentStatus(idStr, dt) : null;
                const isDueForRenewal = Boolean(ev && ['warning', 'kritis', 'mati'].includes(ev.level));

                if (isDueForRenewal) {
                    if (typeof navigateTo === 'function') navigateTo('profil');
                    if (typeof showToast === 'function') {
                        showToast(`${docLabel} sudah masuk masa pengajuan · lanjutkan pengajuan bertahap di halaman Profil.`, 'info');
                    }
                    setTimeout(() => {
                        const docRow = document.querySelector(`#profil-content-host [data-profil-doc-key="${idStr}"]`);
                        if (docRow && typeof docRow.scrollIntoView === 'function') {
                            docRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                    }, 180);
                    return;
                }

                if (ev && ev.level === 'aman') {
                    const formattedDate = (typeof formatDateID === 'function' && dt) ? formatDateID(dt) : dt;
                    showPermitStillSafeModal(
                        `${docLabel} Masih Aman`,
                        `Masa berlaku ${docLabel} Anda masih aman dan belum memasuki masa peringatan pengajuan perpanjangan.`,
                        `Berlaku s.d. ${formattedDate} (${ev.subText || ''})`
                    );
                    return;
                }

                // Jika tanggal dokumen belum diisi, arahkan ke Profil untuk cek/pengajuan
                if (typeof navigateTo === 'function') navigateTo('profil');
                if (typeof showToast === 'function') {
                    showToast(`Silakan periksa status ${docLabel} Anda di halaman Profil.`, 'info');
                }
                return;
            }
        }
        openMasterDocLinkTest(idStr);
        return;
    }
    const list = getQuickMenuLinks();
    const target = list.find(x => String(x.id) === idStr);
    if (!target || !target.url) {
        if (typeof showToast === 'function') showToast('Link belum diisi.', 'info');
        return;
    }
    window.open(target.url, '_blank', 'noopener,noreferrer');
}
window.updateQuickMenuLinkIconPreview = updateQuickMenuLinkIconPreview;
window.openMasterDocLinkModal = openMasterDocLinkModal;
window.closeMasterDocLinkModal = closeMasterDocLinkModal;
window.saveMasterDocLinkModal = saveMasterDocLinkModal;
window.deleteQuickMenuLink = deleteQuickMenuLink;
window.openQuickMenuLinkUrl = openQuickMenuLinkUrl;
window.resolveQuickLinkIconMeta = resolveQuickLinkIconMeta;
window.getQuickMenuLinks = getQuickMenuLinks;

function autoClearUpdatedPermitSubmissions(targetMps = null, opts = {}) {
    ensureDocLinksAndPermitLoaded();
    const entries = Object.entries(permitSubmissionsState || {});
    if (!entries.length) return [];

    const mpPool = Array.isArray(targetMps) && targetMps.length
        ? targetMps
        : (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState) ? manpowerState : []);
    if (!mpPool.length) return [];

    const byNrp = new Map();
    const byId = new Map();
    mpPool.forEach(m => {
        if (!m) return;
        const n = String(m.nrp || '').trim().toLowerCase();
        if (n) byNrp.set(n, m);
        if (m.id !== undefined && m.id !== null) byId.set(String(m.id), m);
    });

    const clearedKeys = [];
    entries.forEach(([subKey, rec]) => {
        if (!rec || !rec.docKey) return;
        const docKey = String(rec.docKey || '').trim().toUpperCase();
        const recNrp = String(rec.nrp || '').trim().toLowerCase();
        const mp = (recNrp && byNrp.get(recNrp)) || (rec.mpId != null && byId.get(String(rec.mpId))) || null;
        if (!mp) return;

        const currDate = String(mp.docs?.[docKey] || '').trim();
        const submitDate = String(rec.docDateAtSubmit || '').trim();
        let isUpdated = false;

        // 1. Tanggal dokumen permit berubah dari tanggal saat pengajuan (atau tadinya kosong kini terisi)
        if (currDate && currDate !== submitDate) {
            isUpdated = true;
        }
        // 2. Fallback bila docDateAtSubmit tidak terekam, namun dokumen kini sudah aktif aman (> 30 hari)
        if (!isUpdated && currDate && !submitDate && typeof evaluateDocumentStatus === 'function') {
            const st = evaluateDocumentStatus(docKey, currDate);
            if (st?.level === 'aman') {
                isUpdated = true;
            }
        }

        if (isUpdated) {
            delete permitSubmissionsState[subKey];
            clearedKeys.push(subKey);
            if (typeof deletePermitSubmissionFromSupabase === 'function') {
                deletePermitSubmissionFromSupabase(subKey).catch(() => { });
            }
        }
    });

    if (clearedKeys.length > 0) {
        savePermitSubmissionsLocal();
        updateSidebarPermitBadge();
        if (!opts.skipRenderTab && typeof currentSection !== 'undefined' && currentSection === 'manpower' && typeof currentSubSection !== 'undefined' && currentSubSection === 'pengajuan-permit') {
            renderManpowerPengajuanPermitTab();
        }
        if (typeof currentSection !== 'undefined' && currentSection === 'master' && typeof currentSubSection !== 'undefined' && currentSubSection === 'link-dokumen') {
            renderMasterDocLinksTab();
        }
        if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
            renderProfilSection();
        }
    }
    return clearedKeys;
}

async function resetPermitSubmissionByAdmin(subKey) {
    if (typeof getNormalizedAccessRole === 'function' && getNormalizedAccessRole() !== 'admin') {
        if (typeof showToast === 'function') showToast('Akses ditolak: khusus Admin.', 'error');
        return;
    }
    ensureDocLinksAndPermitLoaded();
    const sub = subKey ? permitSubmissionsState[subKey] : null;
    if (!sub) return;
    const docLabel = sub.docKey === 'PERMIT_BIB'
        ? 'Permit BIB'
        : (sub.docKey === 'PERMIT_TIA' ? 'Permit TIA' : (sub.docKey || 'Permit'));
    const nama = sub.nama || sub.nrp || 'Manpower';
    const nrp = sub.nrp || '-';
    const runReset = async () => {
        delete permitSubmissionsState[subKey];
        savePermitSubmissionsLocal();
        if (typeof deletePermitSubmissionFromSupabase === 'function') {
            await deletePermitSubmissionFromSupabase(subKey);
        }
        updateSidebarPermitBadge();
        renderManpowerPengajuanPermitTab();
        renderMasterDocLinksTab();
        if (typeof renderProfilSection === 'function' && typeof currentSection !== 'undefined' && currentSection === 'profil') {
            renderProfilSection();
        }
        if (typeof showToast === 'function') {
            showToast('Status pengajuan permit telah ditandai selesai / direset.', 'success');
        }
    };
    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: 'Konfirmasi Selesai / Reset Permit',
            message: `Tandai pengajuan <strong>${escapeHtml(docLabel)}</strong> milik <strong>${escapeHtml(nama)}</strong> (${escapeHtml(nrp)}) sebagai selesai dan reset status pengajuannya?`,
            confirmText: 'Ya, Selesai / Reset',
            confirmIcon: 'fa-rotate-left',
            danger: true,
            onConfirm: runReset
        });
    } else if (window.confirm(`Tandai pengajuan ${docLabel} milik ${nama} (${nrp}) sebagai selesai dan reset statusnya?`)) {
        await runReset();
    }
}

function extractGoogleDriveFileIdFromUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    let m = raw.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i);
    if (m && m[1]) return m[1];
    m = raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
    if (m && m[1]) return m[1];
    m = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
    if (m && m[1]) return m[1];
    return '';
}

function resolvePermitProofDisplayUrl(subRec) {
    if (!subRec || typeof subRec !== 'object') return '';
    const rawUrl = String(subRec.proofUrl || subRec.proof_url || '').trim();
    const rawDriveId = String(subRec.proofDriveFileId || subRec.proof_drive_file_id || '').trim()
        || extractGoogleDriveFileIdFromUrl(rawUrl);

    if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
        if (/^https?:\/\/drive\.google\.com\/file\/d\//i.test(rawUrl) && rawDriveId) {
            return `https://lh3.googleusercontent.com/d/${encodeURIComponent(rawDriveId)}=w1600`;
        }
        return rawUrl;
    }
    if (rawDriveId) {
        return `https://lh3.googleusercontent.com/d/${encodeURIComponent(rawDriveId)}=w1600`;
    }
    const localPrev = String(subRec._localProofPreview || '').trim();
    if (localPrev && /^data:image\//i.test(localPrev)) {
        return localPrev;
    }
    return '';
}

function openPermitProofLightbox(imgUrl, caption = 'Bukti Pengajuan Permit') {
    const cleanUrl = String(imgUrl || '').trim();
    if (!cleanUrl) {
        if (typeof showToast === 'function') showToast('Foto bukti pengajuan tidak tersedia.', 'info');
        return;
    }
    const fileId = extractGoogleDriveFileIdFromUrl(cleanUrl);
    const displayUrl = (/^https?:\/\/drive\.google\.com\/file\/d\//i.test(cleanUrl) && fileId)
        ? `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1600`
        : cleanUrl;

    let modal = document.getElementById('modal-permit-proof-preview');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-permit-proof-preview';
        modal.className = 'fixed inset-0 z-[95] hidden flex-col items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xs';
        modal.addEventListener('click', (e) => {
            if (modal.dataset.suppressNextCloseClick === '1') return;
            if (e.target.closest('a, button')) return;
            closePermitProofLightbox();
        });
        modal.innerHTML = `
            <div class="w-full max-w-4xl flex items-center justify-between gap-3 mb-2.5 text-white">
                <div class="min-w-0">
                    <p id="permit-proof-preview-title" class="text-xs sm:text-sm font-bold truncate">Bukti Pengajuan Permit</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="closePermitProofLightbox()"
                        class="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer">
                        <i class="fa-solid fa-xmark text-sm"></i>
                    </button>
                </div>
            </div>
            <div class="relative w-full max-w-4xl flex-1 min-h-0 flex items-center justify-center">
                <img id="permit-proof-preview-img" src="" alt="Bukti Pengajuan" class="max-w-full max-h-[82vh] rounded-xl shadow-2xl object-contain bg-black/30 select-none">
            </div>
        `;
        document.body.appendChild(modal);
    }
    const titleEl = document.getElementById('permit-proof-preview-title');
    const imgEl = document.getElementById('permit-proof-preview-img');
    if (titleEl) titleEl.textContent = caption;
    if (imgEl) {
        imgEl.dataset.fbStep = '0';
        imgEl.onerror = () => {
            const step = Number(imgEl.dataset.fbStep || '0');
            if (fileId && step === 0) {
                imgEl.dataset.fbStep = '1';
                imgEl.src = `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`;
                return;
            }
            if (fileId && step === 1) {
                imgEl.dataset.fbStep = '2';
                imgEl.src = `https://drive.google.com/uc?export=view&id=${encodeURIComponent(fileId)}`;
                return;
            }
            imgEl.onerror = null;
            if (typeof showToast === 'function') {
                showToast('Gagal memuat gambar bukti pengajuan dari Google Drive.', 'error');
            }
        };
        imgEl.src = displayUrl;
        resetDesktopPhotoZoom(imgEl);
        attachDesktopPhotoWheelZoom(modal, imgEl);
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closePermitProofLightbox() {
    const modal = document.getElementById('modal-permit-proof-preview');
    const imgEl = document.getElementById('permit-proof-preview-img');
    if (imgEl) resetDesktopPhotoZoom(imgEl);
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function renderMasterDocLinksTab() {
    ensureMasterDocLinksTabDom();
    ensureDocLinksAndPermitLoaded();
    const host = document.getElementById('master-doc-links-host');
    if (!host) return;

    const bibCfg = getPermitDocLinkConfig('PERMIT_BIB');
    const tiaCfg = getPermitDocLinkConfig('PERMIT_TIA');

    const formatTs = (iso) => {
        if (!iso) return 'Belum diatur';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const buildUnifiedLinkCard = ({ id, title, url, note, updatedAt, isPermitKey }) => {
        const hasUrl = Boolean(url);
        const iconMeta = resolveQuickLinkIconMeta(title);
        const idSafe = escapeJsString(id);
        return `
            <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col justify-between gap-3">
                <div class="space-y-2.5">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="w-9 h-9 rounded-xl ${iconMeta.bg} ${iconMeta.text} border ${iconMeta.border} flex items-center justify-center shrink-0">
                                <i class="fa-solid ${iconMeta.icon} text-sm"></i>
                            </div>
                            <div class="min-w-0">
                                <h4 class="text-xs font-bold text-gray-800 truncate">${escapeHtml(title)}</h4>
                                <p class="text-[10px] text-gray-500 truncate">${escapeHtml(note || (isPermitKey ? 'Tampil otomatis di Permit Profil & Menu Cari' : 'Tampil di Menu Cari karyawan'))}</p>
                            </div>
                        </div>
                        <span class="px-2 py-0.5 rounded-full text-[9.5px] font-bold ${hasUrl ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'} shrink-0">
                            ${hasUrl ? 'Aktif' : 'Belum Diisi'}
                        </span>
                    </div>
                    <div class="rounded-lg bg-gray-50 border border-gray-100 px-2.5 py-1.5">
                        <p class="text-[10.5px] font-mono ${hasUrl ? 'text-teal-700' : 'text-gray-400 italic'} truncate" title="${escapeHtml(url || '')}">
                            ${hasUrl ? escapeHtml(url) : 'URL belum diisi'}
                        </p>
                    </div>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                    <span class="text-[9.5px] text-gray-400">Diubah: ${escapeHtml(formatTs(updatedAt))}</span>
                    <div class="flex items-center gap-1.5">
                        ${hasUrl ? `
                        <button type="button" onclick="openQuickMenuLinkUrl('${idSafe}')"
                            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[11px] font-semibold transition-colors cursor-pointer">
                            <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-teal-600"></i><span>Buka</span>
                        </button>` : ''}
                        <button type="button" onclick="openQuickMenuLinkKebabMenu(this, event, '${idSafe}', ${(hasUrl || !isPermitKey) ? 'true' : 'false'})"
                            title="Menu Opsi Link" aria-label="Menu Opsi Link"
                            class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer">
                            <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    };

    const submissionsCount = Object.values(permitSubmissionsState || {}).filter(x => x && x.nrp && x.docKey).length;
    const allCards = [
        {
            id: 'PERMIT_BIB',
            title: bibCfg.label || 'Pengajuan Permit BIB',
            url: bibCfg.url || '',
            note: bibCfg.note || '',
            updatedAt: bibCfg.updatedAt || '',
            isPermitKey: true
        },
        {
            id: 'PERMIT_TIA',
            title: tiaCfg.label || 'Pengajuan Permit TIA',
            url: tiaCfg.url || '',
            note: tiaCfg.note || '',
            updatedAt: tiaCfg.updatedAt || '',
            isPermitKey: true
        },
        ...(Array.isArray(docLinksConfigState.customLinks) ? docLinksConfigState.customLinks.map(x => ({
            id: x.id,
            title: x.title,
            url: x.url,
            note: x.note || '',
            updatedAt: x.updatedAt || '',
            isPermitKey: false
        })) : [])
    ];

    host.innerHTML = `
        <div class="rounded-xl bg-teal-50/60 border border-teal-200/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
                <i class="fa-solid fa-circle-info text-teal-600 text-xs mt-0.5 shrink-0"></i>
                <p class="text-[11px] text-gray-700 leading-relaxed">
                    Semua link aktif di bawah otomatis tampil sebagai menu pada tab <strong>Cari</strong> khusus akun karyawan (non-Admin, GL, &amp; Section) dengan ikon otomatis sesuai judul. <strong>Permit BIB</strong> &amp; <strong>Permit TIA</strong> juga terhubung ke pengajuan permit di profil.
                </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" onclick="navigateTo('manpower', 'pengajuan-permit')"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-white hover:bg-teal-500 text-teal-700 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer">
                    <i class="fa-solid fa-file-signature text-[10px]"></i>
                    <span>Pantauan Pengajuan Permit (${submissionsCount})</span>
                </button>
                <button type="button" onclick="openMasterDocLinkModal()"
                    class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold shadow-sm transition-colors cursor-pointer">
                    <i class="fa-solid fa-plus text-[10px]"></i>
                    <span>Tambah Link</span>
                </button>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
            ${allCards.map(c => buildUnifiedLinkCard(c)).join('')}
        </div>
    `;
}

function updateSidebarPermitBadge() {
    ensureDocLinksAndPermitLoaded();
    const count = Object.values(permitSubmissionsState || {}).filter(x => x && x.nrp && x.docKey).length;
    const badge = document.getElementById('sidebar-permit-sub-badge');
    if (badge) {
        badge.textContent = String(count);
        badge.classList.toggle('hidden', count === 0);
    }
}

function ensureManpowerSubViewsDom() {
    if (typeof document === 'undefined') return;
    const sec = document.getElementById('section-manpower');
    if (!sec) return;

    if (!document.getElementById('manpower-tab-dokumen')) {
        const docWrap = document.createElement('div');
        docWrap.id = 'manpower-tab-dokumen';
        docWrap.className = 'flex flex-1 flex-col space-y-3 min-h-0';
        const existingChildren = Array.from(sec.children);
        existingChildren.forEach(ch => docWrap.appendChild(ch));
        sec.appendChild(docWrap);
    }

    if (!document.getElementById('manpower-tab-pengajuan-permit')) {
        const permitTab = document.createElement('div');
        permitTab.id = 'manpower-tab-pengajuan-permit';
        permitTab.className = 'hidden flex-1 flex-col space-y-3 min-h-0 overflow-y-auto';
        permitTab.innerHTML = '<div id="manpower-pengajuan-permit-host" class="space-y-3"></div>';
        sec.appendChild(permitTab);
    }
}

let _permitTabSearchQuery = '';
let _permitTabDocFilter = 'all';
let _permitTabStatusFilter = 'all';

function onManpowerPermitFilterChange() {
    _permitTabSearchQuery = (document.getElementById('mp-permit-search')?.value || '').trim().toLowerCase();
    _permitTabDocFilter = document.getElementById('mp-permit-doc-filter')?.value || 'all';
    _permitTabStatusFilter = document.getElementById('mp-permit-status-filter')?.value || 'all';
    renderManpowerPengajuanPermitTableBody();
}

function renderManpowerPengajuanPermitTab() {
    ensureManpowerSubViewsDom();
    ensureDocLinksAndPermitLoaded();
    updateSidebarPermitBadge();
    const host = document.getElementById('manpower-pengajuan-permit-host');
    if (!host) return;

    host.innerHTML = `
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div class="px-4 py-2.5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <div class="relative w-52 sm:w-64 max-w-full">
                        <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                        <input type="text" id="mp-permit-search" value="${escapeHtml(_permitTabSearchQuery)}"
                            oninput="onManpowerPermitFilterChange()"
                            placeholder="Cari NRP atau nama karyawan..."
                            class="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all">
                    </div>
                    <select id="mp-permit-doc-filter" onchange="onManpowerPermitFilterChange()"
                        class="rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="all" ${_permitTabDocFilter === 'all' ? 'selected' : ''}>Semua Permit</option>
                        <option value="PERMIT_BIB" ${_permitTabDocFilter === 'PERMIT_BIB' ? 'selected' : ''}>Permit BIB</option>
                        <option value="PERMIT_TIA" ${_permitTabDocFilter === 'PERMIT_TIA' ? 'selected' : ''}>Permit TIA</option>
                    </select>
                    <select id="mp-permit-status-filter" onchange="onManpowerPermitFilterChange()"
                        class="rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        <option value="all" ${_permitTabStatusFilter === 'all' ? 'selected' : ''}>Semua Status</option>
                        <option value="waiting" ${_permitTabStatusFilter === 'waiting' ? 'selected' : ''}>Menunggu Bukti Foto</option>
                        <option value="ppd" ${_permitTabStatusFilter === 'ppd' ? 'selected' : ''}>Berkas Diterima PPD</option>
                    </select>
                </div>
                <button type="button" onclick="navigateTo('master', 'link-dokumen')"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold transition-colors">
                    <i class="fa-solid fa-link text-teal-600 text-[11px]"></i>
                    <span>Atur Link Pengajuan</span>
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="bg-gray-50 border-b border-gray-100 text-[10px] text-gray-500 uppercase">
                            <th class="py-2.5 px-3 font-semibold">NRP</th>
                            <th class="py-2.5 px-3 font-semibold">Nama Karyawan</th>
                            <th class="py-2.5 px-3 font-semibold">Dokumen</th>
                            <th class="py-2.5 px-3 font-semibold">Berlaku s/d</th>
                            <th class="py-2.5 px-3 font-semibold">Status Tahap</th>
                            <th class="py-2.5 px-3 font-semibold">Waktu / Timestamp</th>
                            <th class="py-2.5 px-3 font-semibold">Bukti Foto</th>
                            <th class="py-2.5 px-3 font-semibold text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="mp-permit-tbody" class="divide-y divide-gray-100 text-[11px]"></tbody>
                </table>
            </div>
        </div>
    `;
    renderManpowerPengajuanPermitTableBody();
}

function renderManpowerPengajuanPermitTableBody() {
    const tbody = document.getElementById('mp-permit-tbody');
    if (!tbody) return;
    ensureDocLinksAndPermitLoaded();
    autoClearUpdatedPermitSubmissions(null, { skipRenderTab: true });

    const formatTs = (iso) => {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const filtered = Object.entries(permitSubmissionsState || {})
        .map(([subKey, rec]) => ({ subKey, ...(rec || {}) }))
        .filter(x => x.nrp && x.docKey)
        .filter(x => {
            if (_permitTabDocFilter !== 'all' && x.docKey !== _permitTabDocFilter) return false;
            const isPpd = Number(x.step) >= 3;
            if (_permitTabStatusFilter === 'ppd' && !isPpd) return false;
            if (_permitTabStatusFilter === 'waiting' && isPpd) return false;
            if (_permitTabSearchQuery) {
                const hay = `${x.nrp} ${x.nama} ${x.docKey}`.toLowerCase();
                if (!hay.includes(_permitTabSearchQuery)) return false;
            }
            return true;
        })
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

    if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="py-10 text-center text-xs text-gray-400">Belum ada data pengajuan Permit BIB / TIA yang cocok.</td></tr>';
        return;
    }

    const mpByNrp = new Map();
    const mpByName = new Map();
    (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState) ? manpowerState : []).forEach(mp => {
        const nrpKey = String(mp?.nrp || '').trim().toLowerCase();
        if (nrpKey && nrpKey !== '-') mpByNrp.set(nrpKey, mp);
        const rawNama = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(mp?.nama) : String(mp?.nama || '');
        const namaKey = rawNama.trim().toLowerCase();
        if (namaKey && namaKey !== '-') mpByName.set(namaKey, mp);
    });

    tbody.innerHTML = filtered.map(s => {
        const docLabel = s.docKey === 'PERMIT_BIB' ? 'Permit BIB' : (s.docKey === 'PERMIT_TIA' ? 'Permit TIA' : s.docKey);
        const nrpLookup = String(s.nrp || '').trim().toLowerCase();
        const rawNamaLookup = typeof stripLegacyTiaSuffix === 'function' ? stripLegacyTiaSuffix(s.nama) : String(s.nama || '');
        const mp = mpByNrp.get(nrpLookup) || mpByName.get(rawNamaLookup.trim().toLowerCase()) || null;
        const expDate = String(mp?.docs?.[s.docKey] || '').trim();
        let expCellHtml = '<td class="py-2.5 px-3 text-amber-500 text-[9.5px] whitespace-nowrap">Belum diisi</td>';
        if (expDate) {
            const ev = typeof evaluateDocumentStatus === 'function'
                ? evaluateDocumentStatus(s.docKey, expDate)
                : { dateColor: 'text-gray-700', subColor: 'text-gray-400', subText: '' };
            const dateDisp = typeof formatDateID === 'function' ? formatDateID(expDate) : expDate;
            expCellHtml = `<td class="py-2.5 px-3 whitespace-nowrap"><p class="font-mono text-[10.5px] ${ev.dateColor}">${escapeHtml(dateDisp)}</p>${ev.subText ? `<p class="text-[8.5px] mt-0.5 ${ev.subColor}">${escapeHtml(ev.subText)}</p>` : ''}</td>`;
        }
        const stepNum = Number(s.step) || 1;
        const proofSrc = resolvePermitProofDisplayUrl(s);
        const stepBadge = stepNum >= 3
            ? (proofSrc
                ? '<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9.5px] font-bold">Berkas Diterima PPD</span>'
                : '<span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9.5px] font-bold">Terima PPD (Tanpa Foto)</span>')
            : '<span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9.5px] font-bold">Menunggu Bukti Foto</span>';
        const proofBtn = proofSrc
            ? `<button type="button" onclick="openPermitProofLightbox('${escapeJsString(proofSrc)}', '${escapeJsString(`${docLabel} · ${s.nama || s.nrp} (${s.proofTimestampText || ''})`)}')"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-50 hover:bg-teal-600 text-teal-700 hover:text-white border border-teal-200 text-[10px] font-semibold transition-colors">
                    <i class="fa-solid fa-image text-[9px]"></i><span>Lihat Bukti</span>
               </button>`
            : (stepNum >= 3
                ? '<span class="text-[10px] font-semibold text-amber-600">Foto belum masuk</span>'
                : '<span class="text-[10px] text-gray-400">Belum upload</span>');
        return `
            <tr class="bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors">
                <td class="py-2.5 px-3 font-mono text-gray-600 whitespace-nowrap">${escapeHtml(s.nrp)}</td>
                <td class="py-2.5 px-3 font-semibold text-gray-800 whitespace-nowrap">${escapeHtml(s.nama || '-')}</td>
                <td class="py-2.5 px-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-semibold text-[10px]">${escapeHtml(docLabel)}</span></td>
                ${expCellHtml}
                <td class="py-2.5 px-3 whitespace-nowrap">${stepBadge}</td>
                <td class="py-2.5 px-3 text-gray-600 font-mono text-[10px] whitespace-nowrap">${escapeHtml(s.proofTimestampText || formatTs(s.linkClickedAt))}</td>
                <td class="py-2.5 px-3 whitespace-nowrap">${proofBtn}</td>
                <td class="py-2.5 px-3 text-right whitespace-nowrap">
                    <button type="button" onclick="resetPermitSubmissionByAdmin('${escapeJsString(s.subKey)}')"
                        title="Tandai permit jadi / reset status pengajuan"
                        class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-200 bg-white hover:bg-emerald-50 hover:text-emerald-700 text-gray-600 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-check text-[9px]"></i><span>Selesai / Reset</span>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function getAutoNationalHolidayLabel(isoDate) {
    const clean = typeof normalizeMasterTglMerahDateIso === 'function' ? normalizeMasterTglMerahDateIso(isoDate) : String(isoDate || '').trim();
    if (!clean) return '';
    if (typeof getIndonesiaNationalHolidayLabelForIso === 'function') {
        return getIndonesiaNationalHolidayLabelForIso(clean) || '';
    }
    return '';
}

function populateMasterTglMerahYearFilter() {
    const sel = document.getElementById('master-tgl-merah-year-filter');
    if (!sel) return;
    const prev = sel.value || 'all';
    const years = new Set([new Date().getFullYear(), 2025, 2026, 2027]);
    (Array.isArray(masterTglMerahState) ? masterTglMerahState : []).forEach(item => {
        const iso = typeof normalizeMasterTglMerahDateIso === 'function' ? normalizeMasterTglMerahDateIso(item?.tanggal) : '';
        if (iso) years.add(Number(iso.slice(0, 4)));
    });
    const sorted = Array.from(years).filter(y => !isNaN(y)).sort((a, b) => a - b);
    sel.innerHTML = `<option value="all">Semua Tahun</option>${sorted.map(y => `<option value="${y}">${y}</option>`).join('')}`;
    if (prev && Array.from(sel.options).some(o => o.value === prev)) {
        sel.value = prev;
    } else {
        sel.value = 'all';
    }
}

function updateMasterTglMerahAutoPreview() {
    const box = document.getElementById('master-tgl-merah-auto-preview');
    const dateVal = document.getElementById('master-tgl-merah-date')?.value || '';
    if (!box) return;
    const clean = typeof normalizeMasterTglMerahDateIso === 'function' ? normalizeMasterTglMerahDateIso(dateVal) : '';
    if (!clean) {
        box.innerHTML = `
            <p class="font-semibold text-red-700">Pilih tanggal merah perusahaan untuk tahun berjalan.</p>
            <p class="text-[10px] text-gray-500 mt-0.5">Keterangan hari libur dibaca otomatis dari Kalender Nasional Indonesia. Hari kerja pada tanggal ini otomatis dihitung <strong>indeks 25</strong> di Roster Personal.</p>
        `;
        return;
    }
    const dt = new Date(clean + 'T00:00:00');
    const dayName = typeof DAYS_FULL_ID !== 'undefined' ? (DAYS_FULL_ID[dt.getDay()] || '') : (typeof DAYS_SHORT_ID !== 'undefined' ? (DAYS_SHORT_ID[dt.getDay()] || '') : '');
    const mName = (typeof MONTH_NAMES_ID !== 'undefined' && MONTH_NAMES_ID[dt.getMonth()]) ? MONTH_NAMES_ID[dt.getMonth()] : '';
    const dateText = `${dayName ? dayName + ', ' : ''}${String(dt.getDate()).padStart(2, '0')} ${mName} ${dt.getFullYear()}`;
    const autoLabel = getAutoNationalHolidayLabel(clean);
    box.innerHTML = `
        <p class="font-semibold text-red-700 flex items-center gap-1.5">
            <i class="fa-solid fa-calendar-check text-[10px]"></i>
            <span>${escapeHtml(dateText)}</span>
        </p>
        <p class="text-[10.5px] text-gray-700 mt-1">
            Kalender Nasional: <strong class="${autoLabel ? 'text-red-700' : 'text-gray-600'}">${escapeHtml(autoLabel || 'Tanggal Merah Perusahaan (Custom)')}</strong>
        </p>
        <p class="text-[10px] text-gray-500 mt-0.5">Setiap hari kerja (Siang/Malam/Induksi) pada tanggal ini otomatis mendapat <strong>indeks 25</strong> di Roster Personal.</p>
    `;
}

function renderMasterTglMerahTable() {
    const tbody = document.getElementById('master-tgl-merah-tbody');
    if (!tbody) return;
    populateMasterTglMerahYearFilter();

    const query = (document.getElementById('master-tgl-merah-search')?.value || '').trim().toLowerCase();
    const yearFilter = document.getElementById('master-tgl-merah-year-filter')?.value || 'all';
    const normalized = typeof normalizeMasterTglMerahList === 'function'
        ? normalizeMasterTglMerahList(masterTglMerahState)
        : (Array.isArray(masterTglMerahState) ? [...masterTglMerahState] : []);

    const rows = normalized.filter(item => {
        const iso = item.tanggal;
        const yr = iso.slice(0, 4);
        if (yearFilter !== 'all' && yr !== yearFilter) return false;
        if (!query) return true;
        const dt = new Date(iso + 'T00:00:00');
        const dNum = String(dt.getDate()).padStart(2, '0');
        const mName = (typeof MONTH_NAMES_ID !== 'undefined' && MONTH_NAMES_ID[dt.getMonth()]) ? MONTH_NAMES_ID[dt.getMonth()] : '';
        const dayName = typeof DAYS_SHORT_ID !== 'undefined' ? (DAYS_SHORT_ID[dt.getDay()] || '') : '';
        const autoLabel = getAutoNationalHolidayLabel(iso);
        return `${iso} ${dNum} ${dayName} ${mName} ${yr} ${autoLabel}`.toLowerCase().includes(query);
    });

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="py-10 text-center text-xs text-gray-400">Belum ada data Tanggal Merah perusahaan. Klik <strong>Tambah Tgl Merah</strong> untuk menambahkan.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((item, idx) => {
        const dt = new Date(item.tanggal + 'T00:00:00');
        const dNum = String(dt.getDate()).padStart(2, '0');
        const dayShort = typeof DAYS_SHORT_ID !== 'undefined' ? (DAYS_SHORT_ID[dt.getDay()] || '') : '';
        const mName = (typeof MONTH_NAMES_ID !== 'undefined' && MONTH_NAMES_ID[dt.getMonth()]) ? MONTH_NAMES_ID[dt.getMonth()] : '-';
        const yr = dt.getFullYear();
        const autoLabel = getAutoNationalHolidayLabel(item.tanggal);
        const labelBadge = autoLabel
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200/80 text-red-700 font-semibold">${escapeHtml(autoLabel)}</span>`
            : '<span class="text-gray-400 italic">Tanggal Merah Perusahaan</span>';
        return `
            <tr class="bg-white even:bg-gray-50/60 hover:bg-red-50/30 transition-colors">
                <td class="py-2.5 px-4 text-center font-mono text-gray-500">${idx + 1}</td>
                <td class="py-2.5 px-4 font-mono font-bold text-red-600 whitespace-nowrap">${escapeHtml(dNum)}${dayShort ? ` <span class="text-[9px] font-sans font-medium text-gray-400">(${escapeHtml(dayShort)})</span>` : ''}</td>
                <td class="py-2.5 px-4 font-semibold text-gray-800 whitespace-nowrap">${escapeHtml(mName)}</td>
                <td class="py-2.5 px-4 font-mono text-gray-700 whitespace-nowrap">${yr}</td>
                <td class="py-2.5 px-4 text-gray-600">${labelBadge}</td>
                <td class="py-2.5 px-4 text-center whitespace-nowrap">
                    <button type="button" onclick="openMasterItemRowKebabMenu(this, event, 'tgl-merah', ${Number(item.id)})" title="Menu Opsi" aria-label="Menu Opsi"
                        class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer">
                        <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function formatMasterSpiDateLabel(item) {
    const iso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(item?.tanggal) : '';
    if (iso) {
        const dt = new Date(iso + 'T00:00:00');
        if (!isNaN(dt.getTime())) {
            const dayName = typeof DAYS_SHORT_ID !== 'undefined' ? (DAYS_SHORT_ID[dt.getDay()] || '') : '';
            const formatted = typeof formatDateID === 'function' ? formatDateID(iso) : iso;
            return dayName ? `${dayName}, ${formatted}` : formatted;
        }
        return iso;
    }
    const mName = (typeof MONTH_NAMES_ID !== 'undefined' && MONTH_NAMES_ID[Number(item?.bulan)]) ? MONTH_NAMES_ID[Number(item.bulan)] : '';
    return `${mName} ${Number(item?.tahun) || ''}`.trim();
}

function getKodeSpiForDate(dateOrYear, monthIdxFallback = null) {
    let targetIso = '';
    let y = NaN;
    let m = NaN;
    if (typeof dateOrYear === 'string') {
        targetIso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(dateOrYear) : '';
        if (targetIso) {
            y = Number(targetIso.slice(0, 4));
            m = Number(targetIso.slice(5, 7)) - 1;
        }
    } else if (dateOrYear && typeof dateOrYear === 'object') {
        targetIso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(dateOrYear.iso || dateOrYear.tanggal || '') : '';
        y = Number(dateOrYear.year ?? (targetIso ? targetIso.slice(0, 4) : NaN));
        m = Number(dateOrYear.monthIdx ?? (targetIso ? Number(targetIso.slice(5, 7)) - 1 : NaN));
    } else {
        y = Number(dateOrYear);
        m = Number(monthIdxFallback);
    }

    const list = Array.isArray(masterKodeSpiState) ? masterKodeSpiState : [];
    const exactDate = targetIso
        ? list.find(item => (typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(item?.tanggal) : '') === targetIso)
        : null;
    const matchItem = exactDate || ((!isNaN(y) && !isNaN(m))
        ? list.find(item => !(typeof normalizeMasterSpiDateIso === 'function' && normalizeMasterSpiDateIso(item?.tanggal)) && Number(item?.tahun) === y && Number(item?.bulan) === m)
        : null);

    if (matchItem) {
        return {
            found: true,
            isExactDate: Boolean(exactDate),
            record: matchItem,
            kodePengawas: String(matchItem.kodePengawas || '').trim().toUpperCase() || '',
            kodeOperator: String(matchItem.kodeOperator || '').trim().toUpperCase() || ''
        };
    }

    return {
        found: false,
        isExactDate: false,
        record: null,
        kodePengawas: '',
        kodeOperator: ''
    };
}

function getKodeSpiForMonth(year, monthIdx) {
    const dailyDateVal = document.getElementById('roster-daily-date')?.value || '';
    const dIso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(dailyDateVal) : '';
    if (dIso && Number(dIso.slice(0, 4)) === Number(year) && (Number(dIso.slice(5, 7)) - 1) === Number(monthIdx)) {
        return getKodeSpiForDate(dIso);
    }
    return getKodeSpiForDate(year, monthIdx);
}

function renderMasterKodeSpiTable() {
    const tbody = document.getElementById('master-kode-spi-tbody');
    if (!tbody) return;
    const query = (document.getElementById('master-spi-search')?.value || '').trim().toLowerCase();
    const todayIso = typeof getTodayISO === 'function' ? getTodayISO() : '';

    const sortKey = (s) => {
        const iso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(s?.tanggal) : '';
        if (iso) return iso;
        const yr = String(Number(s?.tahun) || 0).padStart(4, '0');
        const mo = String((Number(s?.bulan) || 0) + 1).padStart(2, '0');
        return `${yr}-${mo}-00`;
    };

    const rows = [...(Array.isArray(masterKodeSpiState) ? masterKodeSpiState : [])]
        .sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
        .filter(s => {
            if (!query) return true;
            const dateLabel = formatMasterSpiDateLabel(s);
            const cleanKet = typeof stripSpiDailyMetadata === 'function' ? stripSpiDailyMetadata(s.keterangan) : (s.keterangan || '');
            return `${s.tanggal || ''} ${dateLabel} ${s.kodePengawas} ${s.kodeOperator} ${cleanKet}`.toLowerCase().includes(query);
        });

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="py-10 text-center text-xs text-gray-400">Belum ada data Kode SPI harian. Klik <strong>Tambah / Update Kode SPI</strong> untuk menambahkan.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((s, idx) => {
        const cleanIso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(s.tanggal) : '';
        const isToday = Boolean(cleanIso && todayIso && cleanIso === todayIso);
        const activeBadge = isToday
            ? ' <span class="ml-1.5 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[8.5px] font-bold">Hari Ini</span>'
            : '';
        const dateDisplay = formatMasterSpiDateLabel(s);
        const cleanKet = typeof stripSpiDailyMetadata === 'function' ? stripSpiDailyMetadata(s.keterangan) : (s.keterangan || '');
        return `
                    <tr class="bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors">
                        <td class="py-2.5 px-4 text-center font-mono text-gray-500">${idx + 1}</td>
                        <td class="py-2.5 px-4 text-gray-800 font-semibold whitespace-nowrap">${escapeHtml(dateDisplay)}${activeBadge}</td>
                        <td class="py-2.5 px-4 whitespace-nowrap"><span class="px-2.5 py-0.5 rounded-lg bg-teal-50 border border-teal-200 font-mono font-bold text-teal-800">${escapeHtml(s.kodePengawas)}</span></td>
                        <td class="py-2.5 px-4 whitespace-nowrap"><span class="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 font-mono font-bold text-indigo-800">${escapeHtml(s.kodeOperator)}</span></td>
                        <td class="py-2.5 px-4 text-gray-600">${escapeHtml(cleanKet || '-')}</td>
                        <td class="py-2.5 px-4 text-center whitespace-nowrap">
                            <button type="button" onclick="openMasterItemRowKebabMenu(this, event, 'kode-spi', ${Number(s.id)})" title="Menu Opsi" aria-label="Menu Opsi"
                                class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer">
                                <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                            </button>
                        </td>
                    </tr>
                `;
    }).join('');
}

let masterManpowerPage = 1;
let masterManpowerPageSize = (typeof TABLE_PAGE_SIZE !== 'undefined') ? TABLE_PAGE_SIZE : 50;
let masterManpowerLastSig = '';

function onMasterManpowerSearchInput(inputEl) {
    if (typeof scheduleDebouncedSearch === 'function') {
        scheduleDebouncedSearch('master-mp-search', () => renderMasterManpowerTable(), inputEl, 140);
    } else {
        renderMasterManpowerTable();
    }
}

function onRosterSearchInput(inputEl) {
    if (typeof scheduleDebouncedSearch === 'function') {
        scheduleDebouncedSearch('roster-search', () => renderRosterTable(), inputEl, 150);
    } else {
        renderRosterTable();
    }
}

function renderMasterManpowerTable() {
    const tbody = document.getElementById('master-manpower-tbody');
    if (!tbody) return;
    const tableEl = tbody.closest('table');
    if (tableEl) tableEl.dataset.manualPagination = 'true';

    const rawQuery = (document.getElementById('master-mp-search')?.value || '').trim();
    const query = rawQuery.toLowerCase();
    const roleFilter = document.getElementById('master-mp-role-filter')?.value || 'all';
    const companyFilter = document.getElementById('master-mp-company-filter')?.value || 'all';

    const rows = manpowerState.filter(mp => {
        if (roleFilter !== 'all') {
            const matchedRole = typeof matchesMasterJabatan === 'function'
                ? matchesMasterJabatan(mp.jabatan, roleFilter)
                : String(mp.jabatan || '').trim().toLowerCase() === String(roleFilter).trim().toLowerCase();
            if (!matchedRole) return false;
        }
        if (companyFilter !== 'all' && String(mp.perusahaan || '').trim().toUpperCase() !== String(companyFilter).trim().toUpperCase()) return false;
        if (!query) return true;
        if (typeof matchesManpowerSearchQuery === 'function') {
            return matchesManpowerSearchQuery(mp, rawQuery);
        }
        return `${mp.nrp} ${mp.nama} ${mp.jabatan} ${mp.perusahaan} ${mp.domisili}`.toLowerCase().includes(query);
    });

    window.masterManpowerFilteredIds = rows.map(mp => String(mp.id));

    if (!rows.length) {
        masterManpowerPage = 1;
        tbody.innerHTML = '<tr><td colspan="7" class="py-10 text-center text-xs text-gray-400">Tidak ada data manpower yang cocok dengan filter.</td></tr>';
        if (tableEl && typeof renderSharedPaginationBar === 'function') {
            renderSharedPaginationBar(tableEl, 0, 1, masterManpowerPageSize, () => { });
        }
        return;
    }

    const pageSig = `${query}|${roleFilter}|${companyFilter}|${rows.length}`;
    if (pageSig !== masterManpowerLastSig) {
        masterManpowerPage = 1;
        masterManpowerLastSig = pageSig;
    }
    const effSize = typeof resolveEffectivePageSize === 'function'
        ? resolveEffectivePageSize(masterManpowerPageSize, rows.length)
        : (masterManpowerPageSize === 'all' ? Math.max(1, rows.length) : (parseInt(masterManpowerPageSize, 10) || 50));
    const totalPages = Math.max(1, Math.ceil(rows.length / effSize));
    if (masterManpowerPage > totalPages) masterManpowerPage = totalPages;
    if (masterManpowerPage < 1) masterManpowerPage = 1;

    const startIdx = (masterManpowerPage - 1) * effSize;
    const pageRows = rows.slice(startIdx, startIdx + effSize);

    tbody.innerHTML = pageRows.map((mp, idx) => {
        const outBadge = isPersonOutOfRoster(mp) ? ' <span class="text-red-600 font-semibold">(out)</span>' : '';
        const pwdVal = getManpowerPassword(mp);
        const maskedPwd = pwdVal ? '•'.repeat(Math.min(10, Math.max(6, pwdVal.length))) : '-';
        return `
                    <tr class="bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors">
                        <td class="py-2.5 px-4 text-center font-mono text-gray-500">${startIdx + idx + 1}</td>
                        <td class="py-2.5 px-4 whitespace-nowrap">
                            <button type="button" onclick="openManpowerDetailModal(${Number(mp.id)})"
                                title="Klik NRP untuk Edit atau Hapus data manpower"
                                class="font-mono font-semibold text-teal-600 hover:text-teal-800 hover:underline cursor-pointer focus:outline-none">${escapeHtml(mp.nrp)}</button>
                        </td>
                        <td class="py-2.5 px-4 text-gray-800 font-medium whitespace-nowrap">${escapeHtml(mp.nama)}${outBadge}</td>
                        <td class="py-2.5 px-4 text-gray-700 whitespace-nowrap">${escapeHtml(mp.jabatan || '-')}</td>
                        <td class="py-2.5 px-4 text-gray-700 whitespace-nowrap">${escapeHtml(mp.perusahaan || '-')}</td>
                        <td class="py-2.5 px-4 text-gray-600 whitespace-nowrap">${escapeHtml(mp.domisili || '-')}</td>
                        <td class="py-2.5 px-4 whitespace-nowrap">
                            <div class="inline-flex items-center gap-2">
                                <span id="master-mp-pwd-${Number(mp.id)}" data-revealed="0" class="font-mono text-gray-700 tracking-wider">${escapeHtml(maskedPwd)}</span>
                                <button type="button" onclick="toggleMasterMpPasswordVisibility(${Number(mp.id)})"
                                    title="Lihat / sembunyikan password"
                                    class="text-gray-400 hover:text-teal-600 transition-colors focus:outline-none cursor-pointer">
                                    <i id="master-mp-pwd-icon-${Number(mp.id)}" class="fa-regular fa-eye text-[11px]"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
    }).join('');

    if (tableEl && typeof renderSharedPaginationBar === 'function') {
        renderSharedPaginationBar(tableEl, rows.length, masterManpowerPage, masterManpowerPageSize, (nextPage) => {
            masterManpowerPage = nextPage;
            renderMasterManpowerTable();
            if (typeof syncBulkCheckboxesState === 'function') syncBulkCheckboxesState(tableEl);
            if (typeof scrollTableContainerTop === 'function') scrollTableContainerTop(tableEl);
        }, (nextSize) => {
            masterManpowerPageSize = nextSize;
            masterManpowerPage = 1;
            renderMasterManpowerTable();
            if (typeof syncBulkCheckboxesState === 'function') syncBulkCheckboxesState(tableEl);
            if (typeof scrollTableContainerTop === 'function') scrollTableContainerTop(tableEl);
        });
    }
}

function getManpowerPassword(mp) {
    if (!mp) return '';
    const custom = String(mp.password || '').trim();
    return custom || String(mp.nrp || '').trim();
}

function toggleMasterMpPasswordVisibility(mpId) {
    const mp = manpowerState.find(m => Number(m.id) === Number(mpId));
    const spanEl = document.getElementById(`master-mp-pwd-${Number(mpId)}`);
    const iconEl = document.getElementById(`master-mp-pwd-icon-${Number(mpId)}`);
    if (!mp || !spanEl) return;

    const pwdVal = getManpowerPassword(mp);
    const isRevealed = spanEl.dataset.revealed === '1';
    if (isRevealed) {
        spanEl.dataset.revealed = '0';
        spanEl.textContent = pwdVal ? '•'.repeat(Math.min(10, Math.max(6, pwdVal.length))) : '-';
        if (iconEl) iconEl.className = 'fa-regular fa-eye text-[11px]';
    } else {
        spanEl.dataset.revealed = '1';
        spanEl.textContent = pwdVal || '-';
        if (iconEl) iconEl.className = 'fa-regular fa-eye-slash text-[11px] text-teal-600';
    }
}

function confirmDeleteMasterManpower(mpId) {
    if (typeof isRealAdminLoggedIn === 'function' && !isRealAdminLoggedIn()) {
        showToast('Hanya Admin yang dapat menghapus data manpower.', 'warning');
        return;
    }
    const mp = manpowerState.find(m => Number(m.id) === Number(mpId));
    if (!mp) return;
    openConfirmDeleteModal({
        title: 'Hapus Master Manpower',
        message: `Hapus <strong>${escapeHtml(mp.nama)}</strong> (NRP: ${escapeHtml(mp.nrp)})? Seluruh tabel yang terkoneksi akan otomatis diperbarui.`,
        confirmText: 'Ya, Hapus',
        onConfirm: () => {
            if (typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('manpower', [mp]);
            manpowerState = manpowerState.filter(m => Number(m.id) !== Number(mpId));
            if (typeof deleteManpowerRowsFromSupabase === 'function' && mp.nrp) {
                deleteManpowerRowsFromSupabase([mp.nrp]);
            }
            syncAllMasterConnections(false);
            showToast(`Manpower ${mp.nama} dihapus dari Master Data & Supabase.`, 'info');
        }
    });
}

function renderMasterJabatanTable() {
    const tbody = document.getElementById('master-jabatan-tbody');
    if (!tbody) return;
    const query = (document.getElementById('master-jabatan-search')?.value || '').trim().toLowerCase();
    const rows = masterJabatanState.filter(j => !query || String(j.nama).toLowerCase().includes(query));

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-10 text-center text-xs text-gray-400">Tidak ada data jabatan yang cocok.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((j, idx) => {
        const docList = getAllowedDocsForRole(j.nama).map(k => DOC_RULES[k]?.label || k).join(', ');
        const mpCount = manpowerState.filter(m =>
            typeof matchesMasterJabatan === 'function'
                ? matchesMasterJabatan(m.jabatan, j.nama)
                : String(m.jabatan || '').trim().toLowerCase() === String(j.nama || '').trim().toLowerCase()
        ).length;
        return `
                    <tr class="bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors">
                        <td class="py-2.5 px-4 text-center font-mono text-gray-500">${idx + 1}</td>
                        <td class="py-2.5 px-4 text-gray-800 font-semibold whitespace-nowrap">${escapeHtml(j.nama)}</td>
                        <td class="py-2.5 px-4 text-gray-600">${escapeHtml(docList || '-')}</td>
                        <td class="py-2.5 px-4 text-center font-mono font-semibold text-teal-700">${mpCount} orang</td>
                        <td class="py-2.5 px-4 text-center whitespace-nowrap">
                            <button type="button" onclick="openMasterItemRowKebabMenu(this, event, 'jabatan', ${Number(j.id)})" title="Menu Opsi" aria-label="Menu Opsi"
                                class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer">
                                <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                            </button>
                        </td>
                    </tr>
                `;
    }).join('');
}

function renderMasterPerusahaanTable() {
    const tbody = document.getElementById('master-perusahaan-tbody');
    if (!tbody) return;
    const query = (document.getElementById('master-perusahaan-search')?.value || '').trim().toLowerCase();
    const rows = masterPerusahaanState.filter(p =>
        !query || `${p.kode} ${p.keterangan}`.toLowerCase().includes(query)
    );

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-10 text-center text-xs text-gray-400">Tidak ada data perusahaan yang cocok.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((p, idx) => {
        const mpCount = manpowerState.filter(m => m.perusahaan === p.kode).length;
        return `
                    <tr class="bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors">
                        <td class="py-2.5 px-4 text-center font-mono text-gray-500">${idx + 1}</td>
                        <td class="py-2.5 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">${escapeHtml(p.kode)}</td>
                        <td class="py-2.5 px-4 text-gray-700">${escapeHtml(p.keterangan || '-')}</td>
                        <td class="py-2.5 px-4 text-center font-mono font-semibold text-gray-700">${mpCount} orang</td>
                        <td class="py-2.5 px-4 text-center whitespace-nowrap">
                            <button type="button" onclick="openMasterItemRowKebabMenu(this, event, 'perusahaan', ${Number(p.id)})" title="Menu Opsi" aria-label="Menu Opsi"
                                class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer">
                                <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                            </button>
                        </td>
                    </tr>
                `;
    }).join('');
}

function isKomisioningUnitActive(u) {
    if (!u || typeof u !== 'object') return false;
    if (u.is_active === false || u.isActive === false) return false;
    if (u.media_links && u.media_links._unit_status && u.media_links._unit_status.inactive === true) return false;
    return true;
}

function getActiveKomisioningUnits() {
    return Array.isArray(komisioningState) ? komisioningState.filter(isKomisioningUnitActive) : [];
}

window.isKomisioningUnitActive = isKomisioningUnitActive;
window.getActiveKomisioningUnits = getActiveKomisioningUnits;

function normalizeUnitLokasiText(raw) {
    return String(raw || '').replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

function inferRosterLokasiForUnitCode(unitCode) {
    const clean = String(unitCode || '').trim().toUpperCase();
    if (!clean || clean === '-' || /^(SPARE|CADANGAN|STANDBY|STB|BACKUP)$/.test(clean)) return '';
    if (typeof rosterState === 'undefined' || !Array.isArray(rosterState) || !rosterState.length) return '';
    const normTarget = typeof normalizeUnitKey === 'function' ? normalizeUnitKey(clean) : clean.replace(/[^A-Z0-9]/g, '');
    const matchKeys = new Set([normTarget]);
    if (normTarget === 'CT52508') matchKeys.add('CT25508');
    if (normTarget === 'CT25508') matchKeys.add('CT52508');
    if (normTarget === 'LT52506') matchKeys.add('LT2506');
    if (normTarget === 'WT52654') matchKeys.add('WT2654');

    const counts = new Map();
    const recordPair = (uRaw, lRaw) => {
        const uStr = String(uRaw || '').trim().toUpperCase();
        const lStr = normalizeUnitLokasiText(lRaw);
        if (!uStr || uStr === '-' || !lStr || lStr === '-') return;
        const uk = typeof normalizeUnitKey === 'function' ? normalizeUnitKey(uStr) : uStr.replace(/[^A-Z0-9]/g, '');
        if (!matchKeys.has(uk)) return;
        counts.set(lStr, (counts.get(lStr) || 0) + 1);
    };

    for (let i = 0; i < rosterState.length; i++) {
        const r = rosterState[i];
        if (!r) continue;
        if (r.unitByMonth && typeof r.unitByMonth === 'object') {
            Object.values(r.unitByMonth).forEach(mv => {
                if (mv && typeof mv === 'object') recordPair(mv._unit, mv._lokasi);
            });
        }
        recordPair(r.unit, r.lokasi);
    }

    let bestLok = '';
    let bestCount = 0;
    counts.forEach((cnt, lok) => {
        if (cnt > bestCount) { bestCount = cnt; bestLok = lok; }
    });
    return bestLok;
}

function resolveMasterUnitLokasi(unitObj) {
    if (!unitObj || typeof unitObj !== 'object') return '';
    const stored = normalizeUnitLokasiText(unitObj.lokasi || unitObj.media_links?._unit_meta?.lokasi || '');
    if (stored && stored !== '-') return stored;
    return inferRosterLokasiForUnitCode(unitObj.no_unit);
}

function getMasterUnitLokasiForCode(unitCode) {
    const clean = String(unitCode || '').trim().toUpperCase();
    if (!clean || clean === '-' || /^(SPARE|CADANGAN|STANDBY|STB|BACKUP)$/.test(clean)) return '';
    if (typeof komisioningState === 'undefined' || !Array.isArray(komisioningState)) return '';
    const normTarget = typeof normalizeUnitKey === 'function' ? normalizeUnitKey(clean) : clean.replace(/[^A-Z0-9]/g, '');
    const found = komisioningState.find(u => {
        if (typeof isKomisioningUnitActive === 'function' && !isKomisioningUnitActive(u)) return false;
        const uUpper = String(u?.no_unit || '').trim().toUpperCase();
        return uUpper === clean || (normTarget && (typeof normalizeUnitKey === 'function' ? normalizeUnitKey(uUpper) : uUpper.replace(/[^A-Z0-9]/g, '')) === normTarget);
    });
    return found ? resolveMasterUnitLokasi(found) : '';
}

window.inferRosterLokasiForUnitCode = inferRosterLokasiForUnitCode;
window.resolveMasterUnitLokasi = resolveMasterUnitLokasi;
window.getMasterUnitLokasiForCode = getMasterUnitLokasiForCode;

function renderMasterUnitTable() {
    const tbody = document.getElementById('master-unit-tbody');
    if (!tbody) return;
    const query = (document.getElementById('master-unit-search')?.value || '').trim().toLowerCase();
    const catFilter = document.getElementById('master-unit-cat-filter')?.value || 'all';

    const lokDatalist = document.getElementById('roster-lokasi-datalist');
    if (lokDatalist) {
        const uniqLok = new Set();
        komisioningState.forEach(u => {
            const lk = resolveMasterUnitLokasi(u);
            if (lk && lk !== '-') uniqLok.add(lk);
        });
        if (typeof rosterState !== 'undefined' && Array.isArray(rosterState)) {
            rosterState.forEach(r => {
                const lk = normalizeUnitLokasiText(r?.lokasi);
                if (lk && lk !== '-') uniqLok.add(lk);
            });
        }
        lokDatalist.innerHTML = Array.from(uniqLok).sort((a, b) => a.localeCompare(b, 'id')).map(v => `<option value="${escapeHtml(v)}"></option>`).join('');
    }

    const rows = komisioningState.filter(u => {
        const cat = getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit);
        if (catFilter !== 'all' && cat !== catFilter) return false;
        if (!query) return true;
        const lok = resolveMasterUnitLokasi(u);
        return `${u.no_unit} ${u.model_tipe} ${lok}`.toLowerCase().includes(query);
    });

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="py-10 text-center text-xs text-gray-400">Tidak ada data unit atau area workshop yang cocok.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((u, idx) => {
        const cat = getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit);
        const isActive = isKomisioningUnitActive(u);
        const lok = resolveMasterUnitLokasi(u);
        const catBadgeMap = {
            lt_wt: '<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">LT &amp; WT</span>',
            driver_elf: '<span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">Driver Elf</span>',
            area_workshop: '<span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold">Area / Workshop</span>',
            lifting: '<span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-semibold">Lifting</span>'
        };
        const catBadge = catBadgeMap[cat] || catBadgeMap.lifting;
        const rowCls = isActive
            ? 'bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors'
            : 'master-unit-row-inactive bg-red-50/95 hover:bg-red-100/80 text-red-900 transition-colors';
        const inactiveBadge = isActive
            ? ''
            : '<span class="ml-1.5 px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-bold uppercase tracking-wide align-middle">Nonaktif</span>';
        return `
                    <tr class="${rowCls}">
                        <td class="py-2.5 px-4 text-center font-mono ${isActive ? 'text-gray-500' : 'text-red-700 font-semibold'}">${idx + 1}</td>
                        <td class="py-2.5 px-4 font-mono font-bold ${isActive ? 'text-gray-800' : 'text-red-700'} whitespace-nowrap">${escapeHtml(u.no_unit)}${inactiveBadge}</td>
                        <td class="py-2.5 px-4 ${isActive ? 'text-gray-700' : 'text-red-800 font-medium'} whitespace-nowrap">${escapeHtml(u.model_tipe || '-')}</td>
                        <td class="py-2.5 px-4 whitespace-nowrap">${catBadge}</td>
                        <td class="py-2.5 px-4 ${isActive ? (lok ? 'text-gray-700' : 'text-gray-400 italic') : 'text-red-800'} whitespace-nowrap">${escapeHtml(lok || '-')}</td>
                        <td class="py-2.5 px-4 text-center whitespace-nowrap">
                            <button type="button" onclick="openMasterItemRowKebabMenu(this, event, 'unit', ${Number(u.id)})" title="Menu Opsi" aria-label="Menu Opsi"
                                class="w-7 h-7 rounded-full hover:bg-gray-100 ${isActive ? 'text-gray-400 hover:text-gray-700' : 'text-red-600 hover:bg-red-200/70'} inline-flex items-center justify-center transition-colors cursor-pointer">
                                <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                            </button>
                        </td>
                    </tr>
                `;
    }).join('');
}

function renderMasterHmRentalTable() {
    const tbody = document.getElementById('master-hm-rental-tbody');
    if (!tbody) return;
    const query = (document.getElementById('master-hm-rental-search')?.value || '').trim().toLowerCase();
    const catFilter = document.getElementById('master-hm-rental-cat-filter')?.value || 'all';

    const rows = komisioningState.filter(u => {
        const isFleet = typeof isFleetEquipmentUnit === 'function'
            ? isFleetEquipmentUnit(u)
            : getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit) !== 'area_workshop';
        if (!isFleet) return false;
        const cat = getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit);
        if (catFilter !== 'all' && cat !== catFilter) return false;
        if (!query) return true;
        return `${u.no_unit} ${u.model_tipe}`.toLowerCase().includes(query);
    });

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-10 text-center text-xs text-gray-400">Tidak ada unit armada yang cocok. Tambahkan unit melalui menu Unit &amp; Area.</td></tr>';
        return;
    }

    const catBadgeMap = {
        lt_wt: '<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">LT &amp; WT</span>',
        driver_elf: '<span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">Driver Elf</span>',
        lifting: '<span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-semibold">Lifting</span>'
    };

    tbody.innerHTML = rows.map((u, idx) => {
        const cat = getUnitCategoryGroup(u.no_unit, u.model_tipe, u.kategori_unit);
        const isActive = isKomisioningUnitActive(u);
        const catBadge = catBadgeMap[cat] || catBadgeMap.lifting;
        const hmCharge = Number(u.hm_rate ?? 0);
        const rentalRate = Number(u.rental_rate ?? 0);
        const rowCls = isActive
            ? 'bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors'
            : 'master-unit-row-inactive bg-red-50/95 hover:bg-red-100/80 text-red-900 transition-colors';
        const inactiveBadge = isActive
            ? ''
            : '<span class="ml-1.5 px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-bold uppercase tracking-wide align-middle">Nonaktif</span>';
        return `
                    <tr class="${rowCls}">
                        <td class="py-2.5 px-4 text-center font-mono ${isActive ? 'text-gray-500' : 'text-red-700 font-semibold'}">${idx + 1}</td>
                        <td class="py-2.5 px-4 font-mono font-bold ${isActive ? 'text-gray-800' : 'text-red-700'} whitespace-nowrap">${escapeHtml(u.no_unit)}${inactiveBadge}</td>
                        <td class="py-2.5 px-4 ${isActive ? 'text-gray-700' : 'text-red-800 font-medium'} whitespace-nowrap">${escapeHtml(u.model_tipe || '-')}</td>
                        <td class="py-2.5 px-4 whitespace-nowrap">${catBadge}</td>
                        <td class="py-2.5 px-4 text-right font-mono font-semibold ${isActive ? 'text-gray-700' : 'text-red-800'} whitespace-nowrap">${hmCharge.toFixed(2)} Jam</td>
                        <td class="py-2.5 px-4 text-right font-mono font-semibold ${isActive ? 'text-teal-700' : 'text-red-800'} whitespace-nowrap">${formatRupiah(rentalRate)} / Jam</td>
                        <td class="py-2.5 px-4 text-center whitespace-nowrap">
                            <button type="button" onclick="openMasterItemModal('hm-rental', ${Number(u.id)})" title="Atur HM Charge & Rental Rate" aria-label="Atur HM Charge & Rental Rate"
                                class="w-7 h-7 rounded-full hover:bg-teal-50 ${isActive ? 'text-teal-600 hover:text-teal-800' : 'text-red-600 hover:bg-red-200/70'} inline-flex items-center justify-center transition-colors cursor-pointer">
                                <i class="fa-solid fa-pen-to-square text-xs"></i>
                            </button>
                        </td>
                    </tr>
                `;
    }).join('');
}

function onMasterUnitKategoriChange() {
    const kat = document.getElementById('master-unit-kategori')?.value || 'lifting';
    const labelEl = document.getElementById('master-unit-type-label');
    const typeInp = document.getElementById('master-unit-type');
    if (kat === 'area_workshop') {
        if (labelEl) labelEl.textContent = 'Keterangan / Lokasi (Opsional)';
        if (typeInp) typeInp.placeholder = 'Contoh: Oil Storage / Pitstop / Workshop Oilman';
    } else {
        if (labelEl) labelEl.textContent = 'Type Unit / Model *';
        if (typeInp) typeInp.placeholder = 'Contoh: Tadano GR-800EX (80T)';
    }
}

window.renderMasterHmRentalTable = renderMasterHmRentalTable;
window.onMasterUnitKategoriChange = onMasterUnitKategoriChange;

function populateMasterKodeUnitDatalist() {
    const dl = document.getElementById('master-kode-unit-datalist');
    if (!dl) return;
    const opts = [];
    const seen = new Set();
    const pushOpt = (code, label) => {
        const clean = String(code || '').trim().toUpperCase();
        if (!clean || clean === '-' || seen.has(clean)) return;
        seen.add(clean);
        opts.push(`<option value="${escapeHtml(clean)}">${escapeHtml(label ? `${clean} · ${label}` : clean)}</option>`);
    };
    if (Array.isArray(komisioningState)) {
        komisioningState.forEach(u => pushOpt(u.no_unit, u.model_tipe || ''));
    }
    if (typeof DEFAULT_OIL_STORAGE_BAYS !== 'undefined' && Array.isArray(DEFAULT_OIL_STORAGE_BAYS)) {
        DEFAULT_OIL_STORAGE_BAYS.forEach(b => pushOpt(b.code, `Oil Storage ${b.area || ''}`));
    }
    if (typeof DEFAULT_WASHPAD_BAYS !== 'undefined' && Array.isArray(DEFAULT_WASHPAD_BAYS)) {
        DEFAULT_WASHPAD_BAYS.forEach(b => pushOpt(b.code, `Washpad ${b.area || ''}`));
    }
    dl.innerHTML = opts.join('');
}

function renderMasterKodeRosterTable() {
    const tbody = document.getElementById('master-kode-roster-tbody');
    if (!tbody) return;
    const query = (document.getElementById('master-kode-search')?.value || '').trim().toLowerCase();
    const rows = masterKodeRosterState.filter(k =>
        !query || `${k.kode} ${k.artiSistem} ${k.unitTarget || ''} ${k.keterangan}`.toLowerCase().includes(query)
    );

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="py-10 text-center text-xs text-gray-400">Tidak ada kode roster yang cocok.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((k, idx) => {
        const meta = ROSTER_SYSTEM_ACTION_META[k.artiSistem] || ROSTER_SYSTEM_ACTION_META.LIBUR;
        const unitTarget = String(
            k.unitTarget || (typeof extractUnitTargetFromKeterangan === 'function' ? extractUnitTargetFromKeterangan(k.keterangan, k.kode) : '') || ''
        ).trim().toUpperCase();
        const unitCellHtml = unitTarget && unitTarget !== '-'
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold text-[9.5px]"><i class="fa-solid fa-star text-[8px]"></i>${escapeHtml(unitTarget)}</span>`
            : '<span class="text-[9.5px] text-gray-400">Ikut Batangan</span>';
        return `
                    <tr class="bg-white even:bg-gray-50/60 hover:bg-teal-50/30 transition-colors">
                        <td class="py-2.5 px-4 text-center font-mono text-gray-500">${idx + 1}</td>
                        <td class="py-2.5 px-4 font-mono font-bold text-gray-800 whitespace-nowrap">${escapeHtml(k.kode)}</td>
                        <td class="py-2.5 px-4 whitespace-nowrap"><span class="px-2.5 py-0.5 rounded-full text-[9px] font-semibold ${meta.badgeCls}">${escapeHtml(meta.label)}</span></td>
                        <td class="py-2.5 px-4 whitespace-nowrap">${unitCellHtml}</td>
                        <td class="py-2.5 px-4 text-gray-700">${escapeHtml(k.keterangan)}</td>
                        <td class="py-2.5 px-4 text-center whitespace-nowrap">
                            <button type="button" onclick="openMasterItemRowKebabMenu(this, event, 'kode-roster', ${Number(k.id)})" title="Menu Opsi" aria-label="Menu Opsi"
                                class="w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 inline-flex items-center justify-center transition-colors cursor-pointer">
                                <i class="fa-solid fa-ellipsis-vertical text-xs"></i>
                            </button>
                        </td>
                    </tr>
                `;
    }).join('');
}

function openInfoRoomHeaderKebabMenu(btn, event, infoId, canEdit, isAdmin) {
    if (typeof togglePantauKebabMenu !== 'function') return;
    const menuItems = [];
    if (canEdit) {
        menuItems.push({
            label: 'Edit Informasi',
            icon: 'fa-pen-to-square',
            onClick: () => openInformasiModal(infoId)
        });
    }
    if (isAdmin) {
        menuItems.push({
            dividerBefore: menuItems.length > 0,
            danger: true,
            label: 'Hapus Informasi',
            icon: 'fa-trash-can',
            onClick: () => confirmDeleteInformasi(infoId)
        });
    }
    togglePantauKebabMenu(btn, event, menuItems);
}
window.openInfoRoomHeaderKebabMenu = openInfoRoomHeaderKebabMenu;

function openQuickMenuLinkKebabMenu(btn, event, linkId, allowDelete) {
    if (typeof togglePantauKebabMenu !== 'function') return;
    const menuItems = [
        {
            label: 'Edit Link',
            icon: 'fa-pen-to-square',
            onClick: () => openMasterDocLinkModal(linkId)
        }
    ];
    if (allowDelete) {
        menuItems.push({
            dividerBefore: true,
            danger: true,
            label: 'Hapus Link',
            icon: 'fa-trash-can',
            onClick: () => deleteQuickMenuLink(linkId)
        });
    }
    togglePantauKebabMenu(btn, event, menuItems);
}
window.openQuickMenuLinkKebabMenu = openQuickMenuLinkKebabMenu;

function openMasterItemRowKebabMenu(btn, event, typeKey, itemId) {
    if (typeof togglePantauKebabMenu !== 'function') return;
    const items = [
        {
            label: 'Edit',
            icon: 'fa-pen-to-square',
            onClick: () => openMasterItemModal(typeKey, itemId)
        }
    ];
    if (typeKey === 'unit') {
        const unitObj = komisioningState.find(u => Number(u.id) === Number(itemId));
        const isActive = isKomisioningUnitActive(unitObj);
        items.push(isActive
            ? {
                dividerBefore: true,
                danger: true,
                label: 'Nonaktifkan Unit',
                icon: 'fa-ban',
                onClick: () => toggleMasterUnitActiveStatus(itemId)
            }
            : {
                dividerBefore: true,
                label: 'Aktifkan Unit',
                icon: 'fa-circle-check',
                onClick: () => toggleMasterUnitActiveStatus(itemId)
            }
        );
    }
    items.push({
        dividerBefore: true,
        danger: true,
        label: 'Hapus',
        icon: 'fa-trash-can',
        onClick: () => confirmDeleteMasterItem(typeKey, itemId)
    });
    togglePantauKebabMenu(btn, event, items);
}
window.openMasterItemRowKebabMenu = openMasterItemRowKebabMenu;

function toggleMasterUnitActiveStatus(unitId) {
    if ((typeof getNormalizedAccessRole === 'function' ? getNormalizedAccessRole() : 'admin') !== 'admin') {
        showToast('Akses terbatas: hanya Admin yang dapat mengubah status unit.', 'warning');
        return;
    }
    const u = komisioningState.find(x => Number(x.id) === Number(unitId));
    if (!u) return;
    const isActive = isKomisioningUnitActive(u);
    const executeToggle = () => {
        const nextActive = !isActive;
        u.is_active = nextActive;
        if (!u.media_links || typeof u.media_links !== 'object') u.media_links = {};
        if (!nextActive) {
            u.media_links._unit_status = { inactive: true };
        } else {
            delete u.media_links._unit_status;
        }
        window._pantauDataRev = (window._pantauDataRev || 0) + 1;
        renderMasterUnitTable();
        if (typeof renderMasterHmRentalTable === 'function') renderMasterHmRentalTable();
        if (typeof invalidateRosterMasterCodeCache === 'function') invalidateRosterMasterCodeCache();
        if (typeof populateRosterDatalists === 'function') populateRosterDatalists();
        if (typeof populateMasterKodeUnitDatalist === 'function') populateMasterKodeUnitDatalist();
        if (typeof syncMasterDropdownOptions === 'function') syncMasterDropdownOptions();
        if (typeof renderRosterTable === 'function') renderRosterTable();
        if (typeof renderRosterDailyView === 'function') renderRosterDailyView();
        if (typeof pushKomisioningRowsToSupabase === 'function') pushKomisioningRowsToSupabase([u]);
        if (typeof schedulePersistLocalCache === 'function') schedulePersistLocalCache();
        showToast(
            nextActive
                ? `Unit ${u.no_unit} diaktifkan kembali dan tersedia di pilihan Roster.`
                : `Unit ${u.no_unit} dinonaktifkan dan disembunyikan dari pilihan Roster.`,
            nextActive ? 'success' : 'warning'
        );
    };

    if (typeof openConfirmDeleteModal === 'function') {
        openConfirmDeleteModal({
            title: isActive ? 'Nonaktifkan Unit?' : 'Aktifkan Kembali Unit?',
            message: isActive
                ? `Unit <strong>${escapeHtml(u.no_unit)}</strong> akan ditandai merah dan tidak muncul lagi di pilihan unit Roster. Lanjutkan?`
                : `Unit <strong>${escapeHtml(u.no_unit)}</strong> akan diaktifkan kembali dan muncul lagi di pilihan unit Roster. Lanjutkan?`,
            confirmText: isActive ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan',
            confirmIcon: isActive ? 'fa-ban' : 'fa-circle-check',
            danger: isActive,
            onConfirm: executeToggle
        });
    } else {
        executeToggle();
    }
}
window.toggleMasterUnitActiveStatus = toggleMasterUnitActiveStatus;

let pendingMasterExcelUpload = { type: '', rows: [] };

function resetMasterItemExcelState() {
    pendingMasterExcelUpload = { type: '', rows: [] };
    const fileInput = document.getElementById('master-excel-file');
    const nameEl = document.getElementById('master-excel-filename');
    const sumEl = document.getElementById('master-excel-summary');
    const prevEl = document.getElementById('master-excel-preview');
    const btn = document.getElementById('btn-import-master-excel');
    const modeSel = document.getElementById('master-excel-save-mode');
    if (fileInput) fileInput.value = '';
    if (nameEl) nameEl.textContent = 'Pilih file Excel (.xlsx, .xls, .csv)';
    if (sumEl) { sumEl.classList.add('hidden'); sumEl.textContent = ''; }
    if (prevEl) { prevEl.classList.add('hidden'); prevEl.innerHTML = ''; }
    if (btn) btn.disabled = true;
    if (modeSel) modeSel.value = 'overwrite';
}

function switchMasterItemModalMode(mode = 'manual') {
    const isExcel = mode === 'excel';
    const formEl = document.getElementById('form-master-item');
    const excelEl = document.getElementById('master-item-excel-panel');
    const btnManual = document.getElementById('btn-master-mode-manual');
    const btnExcel = document.getElementById('btn-master-mode-excel');

    if (formEl) formEl.classList.toggle('hidden', isExcel);
    if (excelEl) {
        excelEl.classList.toggle('hidden', !isExcel);
        excelEl.classList.toggle('flex', isExcel);
    }
    if (btnManual && btnExcel) {
        const activeCls = 'py-1.5 px-3 rounded-lg text-xs font-semibold bg-white text-teal-600 shadow-sm transition-all flex items-center justify-center gap-1.5';
        const idleCls = 'py-1.5 px-3 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-800 transition-all flex items-center justify-center gap-1.5';
        btnManual.className = isExcel ? idleCls : activeCls;
        btnExcel.className = isExcel ? activeCls : idleCls;
    }
}

function openMasterItemModal(type, editId = null, initialMode = 'manual') {
    if ((typeof getNormalizedAccessRole === 'function' ? getNormalizedAccessRole() : 'admin') !== 'admin') return;
    const modal = document.getElementById('modal-master-item');
    const form = document.getElementById('form-master-item');
    if (!modal || !form) return;
    form.reset();
    resetMasterItemExcelState();

    document.getElementById('master-item-type').value = type;
    document.getElementById('master-item-edit-id').value = editId ? String(editId) : '';

    ['jabatan', 'perusahaan', 'unit', 'hm-rental', 'kode-roster', 'kode-spi', 'tgl-merah'].forEach(panelType => {
        document.getElementById(`master-fields-${panelType}`)?.classList.toggle('hidden', panelType !== type);
    });

    const supportsExcel = (type === 'kode-roster' || type === 'kode-spi') && !editId;
    const switcher = document.getElementById('master-mode-switcher');
    if (switcher) switcher.classList.toggle('hidden', !supportsExcel);

    const tplDesc = document.getElementById('master-excel-template-desc');
    if (tplDesc) {
        if (type === 'kode-roster') {
            tplDesc.textContent = 'Kolom: KODE ROSTER, PEMBACAAN SISTEM (SHIFT_1 / SHIFT_2 / LIBUR / CUTI / INDUKSI / MCU / TRAINING), UNIT SETTINGAN KHUSUS (opsional), KETERANGAN.';
        } else if (type === 'kode-spi') {
            tplDesc.textContent = 'Kolom: TANGGAL (YYYY-MM-DD atau DD/MM/YYYY), KODE PENGAWAS, KODE OPERATOR, KETERANGAN.';
        }
    }

    const titles = {
        jabatan: editId ? 'Edit Master Jabatan' : 'Tambah Jabatan Baru',
        perusahaan: editId ? 'Edit Master Perusahaan' : 'Tambah Perusahaan Baru',
        unit: editId ? 'Edit Unit / Area Workshop' : 'Tambah Unit / Area Workshop',
        'hm-rental': 'Atur HM Charge & Rental Rate',
        'kode-roster': editId ? 'Edit Kode Roster' : 'Tambah / Upload Kode Roster',
        'kode-spi': editId ? 'Edit Kode SPI Harian' : 'Tambah / Upload Kode SPI Harian',
        'tgl-merah': editId ? 'Edit Tanggal Merah' : 'Tambah Tanggal Merah'
    };
    document.getElementById('modal-master-title').textContent = titles[type] || 'Master Data';
    document.getElementById('btn-submit-master-text').textContent = editId ? 'Simpan Perubahan' : 'Simpan Data';

    switchMasterItemModalMode(supportsExcel && initialMode === 'excel' ? 'excel' : 'manual');

    if (type === 'jabatan' && editId) {
        const item = masterJabatanState.find(j => Number(j.id) === Number(editId));
        if (item) document.getElementById('master-jabatan-nama').value = item.nama;
    } else if (type === 'perusahaan' && editId) {
        const item = masterPerusahaanState.find(p => Number(p.id) === Number(editId));
        if (item) {
            document.getElementById('master-perusahaan-kode').value = item.kode;
            document.getElementById('master-perusahaan-nama').value = item.keterangan || '';
        }
    } else if (type === 'unit') {
        const lokasiInp = document.getElementById('master-unit-lokasi');
        if (editId) {
            const item = komisioningState.find(u => Number(u.id) === Number(editId));
            if (item) {
                document.getElementById('master-unit-no').value = item.no_unit;
                document.getElementById('master-unit-type').value = item.model_tipe || '';
                document.getElementById('master-unit-kategori').value = getUnitCategoryGroup(item.no_unit, item.model_tipe, item.kategori_unit);
                if (lokasiInp) lokasiInp.value = resolveMasterUnitLokasi(item);
            }
        } else {
            document.getElementById('master-unit-kategori').value = 'lifting';
            if (lokasiInp) lokasiInp.value = '';
        }
        onMasterUnitKategoriChange();
    } else if (type === 'hm-rental') {
        const hmRateInp = document.getElementById('master-hm-rental-hm-rate');
        const rentalRateInp = document.getElementById('master-hm-rental-rental-rate');
        const infoBox = document.getElementById('master-hm-rental-unit-info');
        const item = editId ? komisioningState.find(u => Number(u.id) === Number(editId)) : null;
        if (!item) {
            showToast('Data unit tidak ditemukan di Master Unit.', 'error');
            return;
        }
        const cat = getUnitCategoryGroup(item.no_unit, item.model_tipe, item.kategori_unit);
        const catLabelMap = { lifting: 'Lifting', lt_wt: 'LT & WT', driver_elf: 'Driver Elf' };
        if (infoBox) {
            infoBox.innerHTML = `<div class="font-mono font-bold text-gray-900">${escapeHtml(item.no_unit)}</div><div class="text-[11px] text-gray-600 mt-0.5">${escapeHtml(item.model_tipe || '-')} · <span class="font-semibold text-teal-700">${escapeHtml(catLabelMap[cat] || cat)}</span></div>`;
        }
        if (hmRateInp) hmRateInp.value = String(item.hm_rate ?? 8);
        if (rentalRateInp) rentalRateInp.value = String(item.rental_rate ?? 0);
    } else if (type === 'kode-roster') {
        populateMasterKodeUnitDatalist();
        const unitTargetInput = document.getElementById('master-kode-roster-unit-target');
        if (editId) {
            const item = masterKodeRosterState.find(k => Number(k.id) === Number(editId));
            if (item) {
                document.getElementById('master-kode-roster-code').value = item.kode;
                document.getElementById('master-kode-roster-action').value = item.artiSistem;
                if (unitTargetInput) unitTargetInput.value = item.unitTarget || '';
                document.getElementById('master-kode-roster-ket').value = item.keterangan;
            }
        } else if (unitTargetInput) {
            unitTargetInput.value = '';
        }
    } else if (type === 'kode-spi') {
        const dateEl = document.getElementById('master-spi-date');
        const todayIso = typeof getTodayISO === 'function' ? getTodayISO() : '';
        if (editId) {
            const item = masterKodeSpiState.find(s => Number(s.id) === Number(editId));
            if (item) {
                const itemIso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(item.tanggal) : '';
                if (dateEl) dateEl.value = itemIso || todayIso;
                document.getElementById('master-spi-pengawas').value = item.kodePengawas || '';
                document.getElementById('master-spi-operator').value = item.kodeOperator || '';
                document.getElementById('master-spi-ket').value = typeof stripSpiDailyMetadata === 'function' ? stripSpiDailyMetadata(item.keterangan) : (item.keterangan || '');
            }
        } else {
            const dailyDateStr = document.getElementById('roster-daily-date')?.value || '';
            const cleanDaily = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(dailyDateStr) : '';
            if (dateEl) dateEl.value = cleanDaily || todayIso;
        }
    } else if (type === 'tgl-merah') {
        const dateEl = document.getElementById('master-tgl-merah-date');
        const todayIso = typeof getTodayISO === 'function' ? getTodayISO() : '';
        if (editId) {
            const item = (Array.isArray(masterTglMerahState) ? masterTglMerahState : []).find(x => Number(x.id) === Number(editId));
            if (dateEl) dateEl.value = item?.tanggal || todayIso;
        } else if (dateEl) {
            dateEl.value = todayIso;
        }
        updateMasterTglMerahAutoPreview();
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeMasterItemModal() {
    const modal = document.getElementById('modal-master-item');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function handleMasterItemSubmit(event) {
    event.preventDefault();
    if ((typeof getNormalizedAccessRole === 'function' ? getNormalizedAccessRole() : 'admin') !== 'admin') {
        showToast('Akses terbatas: hanya Admin yang dapat mengubah Master Data.', 'warning');
        return;
    }
    const type = document.getElementById('master-item-type').value;
    const editId = Number(document.getElementById('master-item-edit-id').value) || 0;

    if (type === 'jabatan') {
        const nama = document.getElementById('master-jabatan-nama').value.trim();
        if (!nama) { showToast('Nama jabatan wajib diisi.', 'error'); return; }
        const dup = masterJabatanState.some(j => j.nama.toLowerCase() === nama.toLowerCase() && Number(j.id) !== editId);
        if (dup) { showToast(`Jabatan "${nama}" sudah terdaftar.`, 'error'); return; }

        let oldJabatanToDelete = '';
        let savedJabatan = null;
        if (editId) {
            const item = masterJabatanState.find(j => Number(j.id) === editId);
            if (!item) return;
            const oldName = item.nama;
            if (oldName && oldName.toLowerCase() !== nama.toLowerCase()) oldJabatanToDelete = oldName;
            item.nama = nama;
            savedJabatan = item;
            const touchedMpJab = [];
            manpowerState.forEach(m => {
                if (m.jabatan === oldName) {
                    m.jabatan = nama;
                    touchedMpJab.push(m);
                }
            });
            const touchedRosterJab = [];
            rosterState.forEach(r => {
                if (r.jabatan === oldName) {
                    r.jabatan = nama;
                    touchedRosterJab.push(r);
                }
            });
            informasiState.forEach(info => {
                if (Array.isArray(info.audiens)) {
                    info.audiens = info.audiens.map(a => a === oldName ? nama : a);
                }
            });
            if (touchedMpJab.length && typeof pushManpowerRowsToSupabase === 'function') {
                pushManpowerRowsToSupabase(touchedMpJab);
            }
            if (touchedRosterJab.length && typeof pushRosterRowsToSupabase === 'function') {
                pushRosterRowsToSupabase(touchedRosterJab);
            }
            showToast(`Jabatan diperbarui ke "${nama}" & tersinkron.`, 'success');
        } else {
            savedJabatan = { id: nextIdFor(masterJabatanState), nama };
            masterJabatanState.push(savedJabatan);
            showToast(`Jabatan "${nama}" ditambahkan & tersedia di semua filter.`, 'success');
        }
        if (oldJabatanToDelete && typeof deleteMasterJabatanFromSupabase === 'function') {
            deleteMasterJabatanFromSupabase([oldJabatanToDelete]);
        }
        if (savedJabatan && typeof pushMasterJabatanToSupabase === 'function') {
            pushMasterJabatanToSupabase([savedJabatan]);
        }
    } else if (type === 'perusahaan') {
        const kode = document.getElementById('master-perusahaan-kode').value.trim().toUpperCase();
        const keterangan = document.getElementById('master-perusahaan-nama').value.trim();
        if (!kode) { showToast('Kode perusahaan wajib diisi.', 'error'); return; }
        const dup = masterPerusahaanState.some(p => p.kode.toUpperCase() === kode && Number(p.id) !== editId);
        if (dup) { showToast(`Perusahaan "${kode}" sudah terdaftar.`, 'error'); return; }

        let oldPerusahaanToDelete = '';
        let savedPerusahaan = null;
        if (editId) {
            const item = masterPerusahaanState.find(p => Number(p.id) === editId);
            if (!item) return;
            const oldKode = item.kode;
            if (oldKode && oldKode.toUpperCase() !== kode) oldPerusahaanToDelete = oldKode;
            item.kode = kode;
            item.keterangan = keterangan;
            savedPerusahaan = item;
            const touchedMpComp = [];
            manpowerState.forEach(m => {
                if (m.perusahaan === oldKode) {
                    m.perusahaan = kode;
                    touchedMpComp.push(m);
                }
            });
            if (touchedMpComp.length && typeof pushManpowerRowsToSupabase === 'function') {
                pushManpowerRowsToSupabase(touchedMpComp);
            }
            showToast(`Perusahaan "${kode}" diperbarui & tersinkron.`, 'success');
        } else {
            savedPerusahaan = { id: nextIdFor(masterPerusahaanState), kode, keterangan };
            masterPerusahaanState.push(savedPerusahaan);
            showToast(`Perusahaan "${kode}" ditambahkan.`, 'success');
        }
        if (oldPerusahaanToDelete && typeof deleteMasterPerusahaanFromSupabase === 'function') {
            deleteMasterPerusahaanFromSupabase([oldPerusahaanToDelete]);
        }
        if (savedPerusahaan && typeof pushMasterPerusahaanToSupabase === 'function') {
            pushMasterPerusahaanToSupabase([savedPerusahaan]);
        }
    } else if (type === 'unit') {
        const noUnit = document.getElementById('master-unit-no').value.trim().toUpperCase();
        const kategoriUnit = document.getElementById('master-unit-kategori').value || 'lifting';
        const isArea = kategoriUnit === 'area_workshop';
        const rawModelTipe = document.getElementById('master-unit-type').value.trim();
        const modelTipe = isArea ? (rawModelTipe || 'Area / Workshop') : rawModelTipe;
        const lokasiVal = normalizeUnitLokasiText(document.getElementById('master-unit-lokasi')?.value || '');
        if (!noUnit || (!isArea && !modelTipe)) {
            showToast(isArea ? 'Nama Area / Workshop wajib diisi.' : 'Nama/No Unit dan Type Unit wajib diisi.', 'error');
            return;
        }

        const dup = komisioningState.some(u =>
            (normalizeUnitKey(u.no_unit) === normalizeUnitKey(noUnit) || String(u.no_unit || '').trim().toUpperCase() === noUnit)
            && Number(u.id) !== editId
        );
        if (dup) { showToast(`Unit/Area "${noUnit}" sudah ada di Master Unit & Area.`, 'error'); return; }

        let oldUnitToDelete = '';
        let oldLokasi = '';
        let savedUnit = null;
        if (editId) {
            const item = komisioningState.find(u => Number(u.id) === editId);
            if (!item) return;
            oldLokasi = resolveMasterUnitLokasi(item);
            const oldKey = normalizeUnitKey(item.no_unit);
            const oldUpper = String(item.no_unit || '').trim().toUpperCase();
            if (oldUpper && oldUpper !== noUnit) {
                oldUnitToDelete = oldUpper;
            }
            item.no_unit = noUnit;
            item.model_tipe = modelTipe;
            item.kategori_unit = kategoriUnit;
            item.lokasi = lokasiVal;
            if (!item.media_links || typeof item.media_links !== 'object') item.media_links = {};
            if (lokasiVal && lokasiVal !== '-') item.media_links._unit_meta = { lokasi: lokasiVal };
            else delete item.media_links._unit_meta;
            savedUnit = item;
            Object.values(hmUaRecordsState).forEach(rec => {
                if (normalizeUnitKey(rec.unit) === oldKey) rec.unit = noUnit;
            });
            if (Array.isArray(rentalBibState) && oldUpper !== noUnit) {
                rentalBibState.forEach(r => {
                    const rKey = normalizeUnitKey(typeof extractCleanUnitCodeForRental === 'function' ? extractCleanUnitCodeForRental(r.no_unit) : r.no_unit);
                    if (rKey === oldKey) {
                        r.no_unit = noUnit;
                        if (typeof pushRentalBibRowToSupabase === 'function') pushRentalBibRowToSupabase(r, { skipRerender: true });
                    }
                });
            }
            showToast(isArea ? `Area/Workshop "${noUnit}" diperbarui & tersedia di Roster.` : `Unit ${noUnit} diperbarui & tersinkron.`, 'success');
        } else {
            savedUnit = {
                id: nextIdFor(komisioningState),
                no_unit: noUnit,
                model_tipe: modelTipe,
                kategori_unit: kategoriUnit,
                lokasi: lokasiVal,
                hm_rate: isArea ? 0 : 8,
                rental_rate: 0,
                KOMISIONING_BIB: '',
                KOMISIONING_TIA: '',
                KOMISIONING_TMA: '',
                media_links: (lokasiVal && lokasiVal !== '-') ? { _unit_meta: { lokasi: lokasiVal } } : {}
            };
            komisioningState.push(savedUnit);
            showToast(
                isArea
                    ? `Area/Workshop "${noUnit}" ditambahkan & langsung dapat digunakan di kolom UNIT Roster.`
                    : `Unit ${noUnit} ditambahkan & otomatis terhubung ke HM Charge & Rental Rate, Roster, Komisioning, & HM/UA.`,
                'success'
            );
        }
        if (lokasiVal && lokasiVal !== '-' && typeof rosterState !== 'undefined' && Array.isArray(rosterState) && typeof setRosterRowMetaForMonth === 'function') {
            const activeYm = typeof getRosterActiveMonthYear === 'function' ? getRosterActiveMonthYear().ymKey : '';
            const normNo = normalizeUnitKey(noUnit);
            const touchedRoster = [];
            rosterState.forEach(r => {
                if (!r) return;
                const rUnit = typeof getRosterRowUnitForMonth === 'function' ? getRosterRowUnitForMonth(r, activeYm) : String(r.unit || '');
                const rUnitNorm = normalizeUnitKey(rUnit);
                if (!rUnitNorm || rUnitNorm !== normNo) return;
                const rawCurLok = activeYm && r.unitByMonth?.[activeYm]?._lokasi !== undefined
                    ? String(r.unitByMonth[activeYm]._lokasi || '').trim()
                    : String(r.lokasi || '').trim();
                const cleanCurLok = normalizeUnitLokasiText(rawCurLok);
                if (!cleanCurLok || cleanCurLok === '-' || (oldLokasi && cleanCurLok === oldLokasi && cleanCurLok !== lokasiVal)) {
                    setRosterRowMetaForMonth(r, activeYm, { lokasi: lokasiVal });
                    touchedRoster.push(r);
                }
            });
            if (touchedRoster.length && typeof pushRosterRowsToSupabase === 'function') {
                pushRosterRowsToSupabase(touchedRoster);
            }
        }
        if (typeof invalidateRosterMasterCodeCache === 'function') invalidateRosterMasterCodeCache();
        window._pantauDataRev = (window._pantauDataRev || 0) + 1;
        if (oldUnitToDelete && typeof deleteKomisioningRowsFromSupabase === 'function') {
            deleteKomisioningRowsFromSupabase([oldUnitToDelete]);
        }
        if (savedUnit && typeof pushKomisioningRowsToSupabase === 'function') {
            pushKomisioningRowsToSupabase([savedUnit]);
        }
    } else if (type === 'hm-rental') {
        const item = komisioningState.find(u => Number(u.id) === editId);
        if (!item) { showToast('Data unit tidak ditemukan di Master Unit.', 'error'); return; }
        const hmRate = Math.max(0, parseFloat(document.getElementById('master-hm-rental-hm-rate').value) || 0);
        const rawRentalVal = String(document.getElementById('master-hm-rental-rental-rate').value || '').replace(',', '.');
        const rentalRate = Math.max(0, parseFloat(rawRentalVal) || 0);
        item.hm_rate = hmRate;
        item.rental_rate = rentalRate;
        const unitKey = normalizeUnitKey(item.no_unit);
        if (Array.isArray(rentalBibState)) {
            rentalBibState.forEach(r => {
                const rKey = normalizeUnitKey(typeof extractCleanUnitCodeForRental === 'function' ? extractCleanUnitCodeForRental(r.no_unit) : r.no_unit);
                if (rKey === unitKey) {
                    let changed = false;
                    if ((Number(r.hm_charge) || 0) <= 0 && hmRate > 0) { r.hm_charge = Number(hmRate.toFixed(2)); changed = true; }
                    if ((Number(r.rental_rate) || 0) <= 0 && rentalRate > 0) { r.rental_rate = rentalRate; changed = true; }
                    if (changed) {
                        r.total = Math.round((Number(r.hm_charge) || 0) * (Number(r.rental_rate) || 0));
                        if (typeof pushRentalBibRowToSupabase === 'function') pushRentalBibRowToSupabase(r, { skipRerender: true });
                    }
                }
            });
        }
        if (typeof pushKomisioningRowsToSupabase === 'function') {
            pushKomisioningRowsToSupabase([item]);
        }
        showToast(`Tarif ${item.no_unit} (HM Charge: ${hmRate} Jam, Rental: ${formatRupiah(rentalRate)}) diperbarui & tersinkron.`, 'success');
    } else if (type === 'kode-roster') {
        const kode = document.getElementById('master-kode-roster-code').value.trim().toUpperCase();
        const artiSistem = document.getElementById('master-kode-roster-action').value || 'SHIFT_1';
        const rawUnitTarget = String(document.getElementById('master-kode-roster-unit-target')?.value || '').trim().toUpperCase();
        const unitTarget = (rawUnitTarget && rawUnitTarget !== '-') ? rawUnitTarget : '';
        const keterangan = document.getElementById('master-kode-roster-ket').value.trim()
            || (unitTarget ? `${artiSistem === 'SHIFT_2' ? 'SHIFT 2' : 'SHIFT 1'} · Settingan Khusus ${unitTarget}` : '');
        if (!kode || !keterangan) { showToast('Kode roster dan keterangan wajib diisi.', 'error'); return; }

        const dup = masterKodeRosterState.some(k => k.kode.toUpperCase() === kode && Number(k.id) !== editId);
        if (dup) { showToast(`Kode roster "${kode}" sudah terdaftar.`, 'error'); return; }

        let oldKodeToDelete = '';
        let savedItem = null;
        if (editId) {
            const item = masterKodeRosterState.find(k => Number(k.id) === editId);
            if (!item) return;
            if (item.kode && item.kode.toUpperCase() !== kode) oldKodeToDelete = item.kode.toUpperCase();
            item.kode = kode;
            item.artiSistem = artiSistem;
            item.unitTarget = unitTarget;
            item.keterangan = keterangan;
            savedItem = item;
            showToast(`Kode roster "${kode}"${unitTarget ? ` → Unit ${unitTarget}` : ''} (${keterangan}) diperbarui & tersinkron ke Roster & Roster Daily.`, 'success');
        } else {
            savedItem = {
                id: nextIdFor(masterKodeRosterState),
                kode,
                artiSistem,
                unitTarget,
                keterangan
            };
            masterKodeRosterState.push(savedItem);
            showToast(`Kode roster "${kode}"${unitTarget ? ` → Unit ${unitTarget}` : ''} ditambahkan ke Master Data & Roster Daily.`, 'success');
        }
        if (typeof invalidateRosterMasterCodeCache === 'function') invalidateRosterMasterCodeCache();
        if (oldKodeToDelete && typeof deleteMasterKodeRosterFromSupabase === 'function') {
            deleteMasterKodeRosterFromSupabase([oldKodeToDelete]);
        }
        if (savedItem && typeof pushMasterKodeRosterToSupabase === 'function') {
            pushMasterKodeRosterToSupabase([savedItem]);
        }
    } else if (type === 'kode-spi') {
        const rawTanggal = document.getElementById('master-spi-date')?.value || '';
        const tanggal = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(rawTanggal) : rawTanggal.trim();
        if (!tanggal) {
            showToast('Tanggal Berlaku Kode SPI wajib diisi.', 'error');
            return;
        }
        const tahun = Number(tanggal.slice(0, 4));
        const bulan = Number(tanggal.slice(5, 7)) - 1;
        const dateLabel = typeof formatDateID === 'function' ? formatDateID(tanggal) : tanggal;
        const kodePengawas = document.getElementById('master-spi-pengawas').value.trim().toUpperCase();
        const kodeOperator = document.getElementById('master-spi-operator').value.trim().toUpperCase();
        const rawKet = document.getElementById('master-spi-ket').value.trim();
        const keterangan = (typeof stripSpiDailyMetadata === 'function' ? stripSpiDailyMetadata(rawKet) : rawKet) || `Kode SPI Tgl ${dateLabel}`;
        if (!kodePengawas || !kodeOperator) {
            showToast('Kode SPI Pengawas dan Operator wajib diisi.', 'error');
            return;
        }

        const existingSameDate = masterKodeSpiState.find(s =>
            (typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(s.tanggal) : s.tanggal) === tanggal
            && Number(s.id) !== editId
        );
        let oldPeriodToDelete = null;
        let savedSpi = null;
        if (editId) {
            if (existingSameDate) {
                showToast(`Kode SPI untuk tanggal ${dateLabel} sudah ada. Edit langsung baris tersebut.`, 'error');
                return;
            }
            const item = masterKodeSpiState.find(s => Number(s.id) === editId);
            if (!item) return;
            if (Number(item.tahun) !== tahun || Number(item.bulan) !== bulan) {
                oldPeriodToDelete = { tanggal: item.tanggal || '', tahun: Number(item.tahun), bulan: Number(item.bulan) };
            }
            item.id = typeof makeMasterSpiDailyId === 'function' ? makeMasterSpiDailyId(tanggal, item.id) : item.id;
            item.tanggal = tanggal;
            item.tahun = tahun;
            item.bulan = bulan;
            item.kodePengawas = kodePengawas;
            item.kodeOperator = kodeOperator;
            item.keterangan = keterangan;
            savedSpi = item;
            showToast(`Kode SPI ${dateLabel} (${kodePengawas} / ${kodeOperator}) diperbarui & tersinkron ke Roster Daily.`, 'success');
        } else if (existingSameDate) {
            existingSameDate.tahun = tahun;
            existingSameDate.bulan = bulan;
            existingSameDate.kodePengawas = kodePengawas;
            existingSameDate.kodeOperator = kodeOperator;
            existingSameDate.keterangan = keterangan;
            savedSpi = existingSameDate;
            showToast(`Kode SPI ${dateLabel} diperbarui ke ${kodePengawas} / ${kodeOperator} & tersinkron ke Roster Daily.`, 'success');
        } else {
            savedSpi = {
                id: typeof makeMasterSpiDailyId === 'function' ? makeMasterSpiDailyId(tanggal, nextIdFor(masterKodeSpiState)) : nextIdFor(masterKodeSpiState),
                tanggal,
                tahun,
                bulan,
                kodePengawas,
                kodeOperator,
                keterangan
            };
            masterKodeSpiState.push(savedSpi);
            showToast(`Kode SPI ${dateLabel} ditambahkan & tersinkron ke Roster Daily.`, 'success');
        }
        if (oldPeriodToDelete && typeof deleteMasterKodeSpiFromSupabase === 'function') {
            deleteMasterKodeSpiFromSupabase([oldPeriodToDelete]);
        }
        if (savedSpi && typeof pushMasterKodeSpiToSupabase === 'function') {
            pushMasterKodeSpiToSupabase([savedSpi]);
        }
    } else if (type === 'tgl-merah') {
        const rawTanggal = document.getElementById('master-tgl-merah-date')?.value || '';
        const tanggal = typeof normalizeMasterTglMerahDateIso === 'function' ? normalizeMasterTglMerahDateIso(rawTanggal) : rawTanggal.trim();
        if (!tanggal) {
            showToast('Tanggal Merah wajib diisi.', 'error');
            return;
        }
        if (!Array.isArray(masterTglMerahState)) masterTglMerahState = [];
        const dup = masterTglMerahState.some(x =>
            (typeof normalizeMasterTglMerahDateIso === 'function' ? normalizeMasterTglMerahDateIso(x.tanggal) : x.tanggal) === tanggal
            && Number(x.id) !== editId
        );
        if (dup) {
            showToast(`Tanggal ${typeof formatDateID === 'function' ? formatDateID(tanggal) : tanggal} sudah terdaftar di Master Tanggal Merah.`, 'error');
            return;
        }

        let oldDateToDelete = '';
        let savedItem = null;
        if (editId) {
            const item = masterTglMerahState.find(x => Number(x.id) === editId);
            if (!item) return;
            if (item.tanggal && item.tanggal !== tanggal) oldDateToDelete = item.tanggal;
            item.id = typeof makeMasterTglMerahId === 'function' ? makeMasterTglMerahId(tanggal, item.id) : item.id;
            item.tanggal = tanggal;
            savedItem = item;
            showToast(`Tanggal Merah diperbarui ke ${typeof formatDateID === 'function' ? formatDateID(tanggal) : tanggal} & tersinkron ke Indeks Roster Personal.`, 'success');
        } else {
            savedItem = {
                id: typeof makeMasterTglMerahId === 'function' ? makeMasterTglMerahId(tanggal, nextIdFor(masterTglMerahState)) : nextIdFor(masterTglMerahState),
                tanggal
            };
            masterTglMerahState.push(savedItem);
            showToast(`Tanggal Merah ${typeof formatDateID === 'function' ? formatDateID(tanggal) : tanggal} ditambahkan & tersinkron ke Indeks Roster Personal.`, 'success');
        }
        masterTglMerahState = typeof normalizeMasterTglMerahList === 'function' ? normalizeMasterTglMerahList(masterTglMerahState) : masterTglMerahState;
        if (typeof saveMasterTglMerahLocal === 'function') saveMasterTglMerahLocal();
        if (oldDateToDelete && typeof deleteMasterTglMerahFromSupabase === 'function') {
            deleteMasterTglMerahFromSupabase([oldDateToDelete]);
        }
        if (savedItem && typeof pushMasterTglMerahToSupabase === 'function') {
            pushMasterTglMerahToSupabase([savedItem]);
        }
    }

    closeMasterItemModal();
    syncAllMasterConnections(false);
}

function downloadMasterItemExcelTemplate() {
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }
    const type = document.getElementById('master-item-type')?.value || 'kode-roster';
    const wb = XLSX.utils.book_new();
    if (type === 'kode-spi') {
        const todayIso = typeof getTodayISO === 'function' ? getTodayISO() : '2026-12-01';
        const dBase = new Date(todayIso + 'T00:00:00');
        const fmtIso = (offsetDays) => {
            const d = new Date(dBase.getTime() + offsetDays * 86400000);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${dd}`;
        };
        const d1 = fmtIso(0), d2 = fmtIso(1), d3 = fmtIso(2);
        const aoa = [
            ['TANGGAL', 'KODE PENGAWAS', 'KODE OPERATOR', 'KETERANGAN'],
            [d1, 'GUNAKAN', 'APD', `Kode SPI Tgl ${d1}`],
            [d2, 'PATUHI', 'RAMBU', `Kode SPI Tgl ${d2}`],
            [d3, 'UTAMAKAN', 'SAFETY', `Kode SPI Tgl ${d3}`]
        ];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!cols'] = [{ wch: 14 }, { wch: 18 }, { wch: 18 }, { wch: 30 }];
        XLSX.utils.book_append_sheet(wb, ws, 'Template Kode SPI');
        XLSX.writeFile(wb, `Template_Master_Kode_SPI_${todayIso}.xlsx`);
        showToast('Template Excel Master Kode SPI Harian berhasil diunduh.', 'success');
        return;
    }

    const aoa = [
        ['KODE ROSTER', 'PEMBACAAN SISTEM', 'UNIT SETTINGAN KHUSUS', 'KETERANGAN'],
        ['DWS', 'SHIFT_1', '', 'SHIFT 1 (Reguler ikut Unit Batangan)'],
        ['NWS', 'SHIFT_2', '', 'SHIFT 2 (Reguler ikut Unit Batangan)'],
        ['DS08', 'SHIFT_1', 'WT2645', 'SHIFT 1 · Settingan Khusus WT2645'],
        ['NS08', 'SHIFT_2', 'WT2645', 'SHIFT 2 · Settingan Khusus WT2645'],
        ['OOFF', 'LIBUR', '', 'LIBUR / OFF'],
        ['CCUTI', 'CUTI', '', 'CUTI']
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [{ wch: 15 }, { wch: 18 }, { wch: 24 }, { wch: 36 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Template Kode Roster');
    XLSX.writeFile(wb, 'Template_Master_Kode_Roster.xlsx');
    showToast('Template Excel Master Kode Roster berhasil diunduh.', 'success');
}

function downloadMasterKodeRosterExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }
    const aoa = [['NO', 'KODE ROSTER', 'PEMBACAAN SISTEM', 'UNIT SETTINGAN KHUSUS', 'KETERANGAN']];
    masterKodeRosterState.forEach((k, idx) => {
        aoa.push([idx + 1, k.kode || '', k.artiSistem || 'SHIFT_1', k.unitTarget || '', k.keterangan || '']);
    });
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [{ wch: 5 }, { wch: 15 }, { wch: 18 }, { wch: 24 }, { wch: 36 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Master Kode Roster');
    XLSX.writeFile(wb, `Master_Kode_Roster_${getTodayISO()}.xlsx`);
    showToast(`Berhasil mengekspor ${masterKodeRosterState.length} Kode Roster ke Excel.`, 'success');
}

function downloadMasterKodeSpiExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }
    const sortKey = (s) => {
        const iso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(s?.tanggal) : '';
        if (iso) return iso;
        return `${String(Number(s?.tahun) || 0).padStart(4, '0')}-${String((Number(s?.bulan) || 0) + 1).padStart(2, '0')}-00`;
    };
    const sorted = [...masterKodeSpiState].sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
    const aoa = [['NO', 'TANGGAL', 'KODE PENGAWAS', 'KODE OPERATOR', 'KETERANGAN']];
    sorted.forEach((s, idx) => {
        const dateVal = (typeof normalizeMasterSpiDateIso === 'function' && normalizeMasterSpiDateIso(s.tanggal)) || formatMasterSpiDateLabel(s);
        const cleanKet = typeof stripSpiDailyMetadata === 'function' ? stripSpiDailyMetadata(s.keterangan) : (s.keterangan || '');
        aoa.push([idx + 1, dateVal, s.kodePengawas || '', s.kodeOperator || '', cleanKet]);
    });
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [{ wch: 5 }, { wch: 16 }, { wch: 18 }, { wch: 18 }, { wch: 32 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Master Kode SPI');
    XLSX.writeFile(wb, `Master_Kode_SPI_${getTodayISO()}.xlsx`);
    showToast(`Berhasil mengekspor ${sorted.length} Kode SPI ke Excel.`, 'success');
}

function parseMasterKodeRosterAction(rawAction, kodeFallback = '') {
    const s = String(rawAction || '').trim().toUpperCase();
    if (s) {
        if (/SHIFT[\s_\-]?2|\bS2\b|MALAM|\bNWS\b|^N$/.test(s)) return 'SHIFT_2';
        if (/SHIFT[\s_\-]?1|\bS1\b|SIANG|\bDWS\b|^D$/.test(s)) return 'SHIFT_1';
        if (/LIBUR|\bO+FF\b/.test(s)) return 'LIBUR';
        if (/CUTI|CCUTI/.test(s)) return 'CUTI';
        if (/INDUKSI|INDK/.test(s)) return 'INDUKSI';
        if (/MCU|MEDICAL/.test(s)) return 'MCU';
        if (/TRAINING|\bTR\b/.test(s)) return 'TRAINING';
        if (/SAKIT/.test(s)) return 'SAKIT';
        if (/IZIN|IJIN/.test(s)) return 'IZIN';
    }
    const k = String(kodeFallback || '').trim().toUpperCase();
    if (/^O+FF/.test(k)) return 'LIBUR';
    if (/CUTI/.test(k)) return 'CUTI';
    if (/^INDK|INDUKSI/.test(k)) return 'INDUKSI';
    if (/^MCU|^[DN]MC(?:U)?(?:\d*)?$/.test(k)) return 'MCU';
    if (/^TR/.test(k)) return 'TRAINING';
    if (/^N/.test(k) || k === 'S2') return 'SHIFT_2';
    return 'SHIFT_1';
}

function parseMasterSpiMonthYear(rawMonth, rawYear) {
    let monthIdx = -1;
    let year = parseInt(String(rawYear || '').replace(/[^0-9]/g, ''), 10);
    if (isNaN(year) || year < 2020 || year > 2099) year = NaN;

    if (rawMonth instanceof Date && !isNaN(rawMonth.getTime())) {
        monthIdx = rawMonth.getMonth();
        if (isNaN(year)) year = rawMonth.getFullYear();
        return { monthIdx, year: isNaN(year) ? new Date().getFullYear() : year };
    }
    if (typeof rawMonth === 'number' && rawMonth > 25000 && rawMonth < 80000) {
        const dt = new Date(Math.round((Math.floor(rawMonth) - 25569) * 86400 * 1000));
        if (!isNaN(dt.getTime())) {
            monthIdx = dt.getUTCMonth();
            if (isNaN(year)) year = dt.getUTCFullYear();
            return { monthIdx, year: isNaN(year) ? new Date().getFullYear() : year };
        }
    }

    const s = String(rawMonth ?? '').trim();
    if (!s) return { monthIdx: -1, year: isNaN(year) ? new Date().getFullYear() : year };

    // Format YYYY-MM atau MM/YYYY
    const ymMatch = s.match(/^(\d{4})[\-\/](\d{1,2})$/);
    if (ymMatch) {
        const y = parseInt(ymMatch[1], 10);
        const m = parseInt(ymMatch[2], 10);
        if (m >= 1 && m <= 12) return { monthIdx: m - 1, year: isNaN(year) ? y : year };
    }
    const myMatch = s.match(/^(\d{1,2})[\-\/](\d{4})$/);
    if (myMatch) {
        const m = parseInt(myMatch[1], 10);
        const y = parseInt(myMatch[2], 10);
        if (m >= 1 && m <= 12) return { monthIdx: m - 1, year: isNaN(year) ? y : year };
    }

    // Angka bulan 1..12
    if (/^\d{1,2}$/.test(s)) {
        const m = parseInt(s, 10);
        if (m >= 1 && m <= 12) return { monthIdx: m - 1, year: isNaN(year) ? new Date().getFullYear() : year };
    }

    // Nama bulan (ID / EN), opsional diikuti tahun mis. "November 2026"
    const yearInMonth = s.match(/\b(20\d{2})\b/);
    if (yearInMonth && isNaN(year)) year = parseInt(yearInMonth[1], 10);

    const low = s.toLowerCase();
    const monthTokens = [
        ['januari', 'january', 'jan'],
        ['februari', 'february', 'feb'],
        ['maret', 'march', 'mar'],
        ['april', 'apr'],
        ['mei', 'may'],
        ['juni', 'june', 'jun'],
        ['juli', 'july', 'jul'],
        ['agustus', 'august', 'agu', 'agt', 'aug'],
        ['september', 'sept', 'sep'],
        ['oktober', 'october', 'okt', 'oct'],
        ['november', 'nopember', 'nov', 'nop'],
        ['desember', 'december', 'des', 'dec']
    ];
    for (let i = 0; i < monthTokens.length; i++) {
        if (monthTokens[i].some(tok => new RegExp(`\\b${tok}\\b`, 'i').test(low))) {
            monthIdx = i;
            break;
        }
    }
    return { monthIdx, year: isNaN(year) ? new Date().getFullYear() : year };
}

function parseMasterSpiDateInput(rawDateVal) {
    if (rawDateVal instanceof Date && !isNaN(rawDateVal.getTime())) {
        const y = rawDateVal.getFullYear();
        const m = String(rawDateVal.getMonth() + 1).padStart(2, '0');
        const d = String(rawDateVal.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    if (typeof rawDateVal === 'number' && rawDateVal > 25000 && rawDateVal < 80000) {
        const dt = new Date(Math.round((Math.floor(rawDateVal) - 25569) * 86400 * 1000));
        if (!isNaN(dt.getTime())) {
            return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
        }
    }
    const s = String(rawDateVal ?? '').trim();
    if (!s) return '';
    const isoDirect = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(s) : '';
    if (isoDirect) return isoDirect;

    const dmy = s.match(/^(\d{1,2})[\-\/\.](\d{1,2})[\-\/\.](\d{4})$/);
    if (dmy) {
        const dd = parseInt(dmy[1], 10);
        const mm = parseInt(dmy[2], 10);
        const yyyy = parseInt(dmy[3], 10);
        if (yyyy >= 2020 && yyyy <= 2099 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
            return `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
        }
    }
    const dMonY = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
    if (dMonY) {
        const dd = parseInt(dMonY[1], 10);
        const parsedMY = parseMasterSpiMonthYear(dMonY[2], dMonY[3]);
        if (parsedMY.monthIdx >= 0 && dd >= 1 && dd <= 31) {
            return `${parsedMY.year}-${String(parsedMY.monthIdx + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
        }
    }
    return '';
}

function handleMasterItemExcelFileChange(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    if (typeof XLSX === 'undefined') {
        showToast('Library Excel (SheetJS) belum termuat.', 'error');
        return;
    }
    const type = document.getElementById('master-item-type')?.value || 'kode-roster';
    const nameEl = document.getElementById('master-excel-filename');
    const sumEl = document.getElementById('master-excel-summary');
    const prevEl = document.getElementById('master-excel-preview');
    const btn = document.getElementById('btn-import-master-excel');
    if (nameEl) nameEl.textContent = file.name;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = new Uint8Array(e.target.result);
            const wb = XLSX.read(data, { type: 'array' });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
            const normHdr = (v) => String(v || '').replace(/\r?\n/g, ' ').replace(/[^a-zA-Z0-9]+/g, ' ').trim().toLowerCase();

            const parsed = [];
            if (type === 'kode-roster') {
                let hdrIdx = aoa.findIndex(r => Array.isArray(r) && r.some(c => ['kode roster', 'kode', 'code'].includes(normHdr(c))));
                if (hdrIdx < 0) hdrIdx = 0;
                const hdr = (aoa[hdrIdx] || []).map(normHdr);
                const findCol = (aliases) => hdr.findIndex(h => aliases.includes(h));

                let kodeCol = findCol(['kode roster', 'kode', 'code', 'kode shift']);
                let actionCol = findCol(['pembacaan sistem', 'arti sistem', 'arti', 'sistem', 'shift', 'status', 'kategori', 'tipe']);
                let unitCol = findCol(['unit settingan khusus', 'unit target', 'target unit', 'unit khusus', 'settingan khusus', 'unit', 'no unit', 'no lambung']);
                let ketCol = findCol(['keterangan', 'keterangan kode', 'ket', 'deskripsi', 'catatan', 'remarks']);

                // Fallback jika file tanpa header resmi (kolom 0=Kode, 1=Pembacaan, 2=Unit, 3=Keterangan)
                if (kodeCol < 0) {
                    kodeCol = 0;
                    actionCol = hdr.length >= 2 ? 1 : -1;
                    unitCol = hdr.length >= 4 ? 2 : -1;
                    ketCol = hdr.length >= 4 ? 3 : (hdr.length === 3 ? 2 : -1);
                }

                for (let r = hdrIdx + 1; r < aoa.length; r++) {
                    const row = aoa[r];
                    if (!Array.isArray(row)) continue;
                    const kode = String(row[kodeCol] ?? '').trim().toUpperCase();
                    if (!kode || kode === '-' || /^(NO|KODE|KODE ROSTER)$/i.test(kode)) continue;
                    const rawAct = actionCol >= 0 ? row[actionCol] : '';
                    const artiSistem = parseMasterKodeRosterAction(rawAct, kode);
                    const rawUnit = unitCol >= 0 ? String(row[unitCol] ?? '').trim().toUpperCase() : '';
                    const unitTarget = (rawUnit && rawUnit !== '-' && rawUnit !== 'IKUT BATANGAN') ? rawUnit : '';
                    const rawKet = ketCol >= 0 ? String(row[ketCol] ?? '').trim() : '';
                    const defaultKet = unitTarget
                        ? `${artiSistem === 'SHIFT_2' ? 'SHIFT 2' : 'SHIFT 1'} · Settingan Khusus ${unitTarget}`
                        : (ROSTER_SYSTEM_ACTION_META[artiSistem]?.label || artiSistem);
                    parsed.push({ kode, artiSistem, unitTarget, keterangan: rawKet || defaultKet });
                }
            } else if (type === 'kode-spi') {
                let hdrIdx = aoa.findIndex(r => Array.isArray(r) && r.some(c => ['tanggal', 'tgl', 'date', 'bulan', 'month', 'bulan tahun', 'periode', 'kode pengawas', 'kode spi pengawas', 'pengawas'].includes(normHdr(c))));
                if (hdrIdx < 0) hdrIdx = 0;
                const hdr = (aoa[hdrIdx] || []).map(normHdr);
                const findCol = (aliases) => hdr.findIndex(h => aliases.includes(h));

                const tglCol = findCol(['tanggal', 'tgl', 'date', 'tanggal berlaku']);
                const bulanCol = findCol(['bulan', 'month', 'bulan tahun', 'periode', 'bulan berlaku']);
                const tahunCol = findCol(['tahun', 'year']);
                const pengawasCol = findCol(['kode pengawas', 'kode spi pengawas', 'spi pengawas', 'pengawas', 'gl']);
                const operatorCol = findCol(['kode operator', 'kode spi operator', 'spi operator', 'operator', 'opt']);
                const ketCol = findCol(['keterangan', 'ket', 'deskripsi', 'catatan']);

                for (let r = hdrIdx + 1; r < aoa.length; r++) {
                    const row = aoa[r];
                    if (!Array.isArray(row)) continue;
                    const rawTgl = tglCol >= 0 ? row[tglCol] : row[0];
                    const tanggalIso = parseMasterSpiDateInput(rawTgl);
                    const rawBulan = bulanCol >= 0 ? row[bulanCol] : (tglCol < 0 ? row[0] : '');
                    const rawTahun = tahunCol >= 0 ? row[tahunCol] : '';
                    const parsedMY = tanggalIso
                        ? { monthIdx: Number(tanggalIso.slice(5, 7)) - 1, year: Number(tanggalIso.slice(0, 4)) }
                        : parseMasterSpiMonthYear(rawBulan, rawTahun);
                    const defaultPIdx = tglCol >= 0 ? 1 : 2;
                    const defaultOIdx = tglCol >= 0 ? 2 : 3;
                    const kodePengawas = String((pengawasCol >= 0 ? row[pengawasCol] : row[defaultPIdx]) ?? '').trim().toUpperCase();
                    const kodeOperator = String((operatorCol >= 0 ? row[operatorCol] : row[defaultOIdx]) ?? '').trim().toUpperCase();
                    if ((!tanggalIso && parsedMY.monthIdx < 0) || (!kodePengawas && !kodeOperator)) continue;
                    const rawKet = ketCol >= 0 ? String(row[ketCol] ?? '').trim() : '';
                    const fallbackKet = tanggalIso
                        ? `Kode SPI Tgl ${tanggalIso}`
                        : `Kode SPI Bulan ${MONTH_NAMES_ID[parsedMY.monthIdx] || ''} ${parsedMY.year}`;
                    parsed.push({
                        tanggal: tanggalIso,
                        bulan: parsedMY.monthIdx,
                        tahun: parsedMY.year,
                        kodePengawas: kodePengawas || '-',
                        kodeOperator: kodeOperator || '-',
                        keterangan: rawKet || fallbackKet
                    });
                }
            }

            pendingMasterExcelUpload = { type, rows: parsed };

            if (parsed.length > 0) {
                if (sumEl) {
                    sumEl.textContent = `${parsed.length} baris siap diimport`;
                    sumEl.classList.remove('hidden');
                }
                if (prevEl) {
                    const sample = parsed.slice(0, 5);
                    if (type === 'kode-roster') {
                        prevEl.innerHTML = `
                            <table class="w-full text-left text-[10px]">
                                <thead class="bg-gray-50 border-b border-gray-200 text-gray-600">
                                    <tr><th class="py-1.5 px-2.5">Kode</th><th class="py-1.5 px-2.5">Sistem</th><th class="py-1.5 px-2.5">Unit Khusus</th><th class="py-1.5 px-2.5">Keterangan</th></tr>
                                </thead>
                                <tbody class="divide-y divide-gray-100">
                                    ${sample.map(x => `<tr><td class="py-1.5 px-2.5 font-mono font-bold">${escapeHtml(x.kode)}</td><td class="py-1.5 px-2.5">${escapeHtml(x.artiSistem)}</td><td class="py-1.5 px-2.5 font-mono text-indigo-700">${escapeHtml(x.unitTarget || '-')}</td><td class="py-1.5 px-2.5 truncate max-w-[140px]">${escapeHtml(x.keterangan)}</td></tr>`).join('')}
                                </tbody>
                            </table>
                            ${parsed.length > 5 ? `<p class="px-2.5 py-1 bg-gray-50 text-[9.5px] text-gray-500 border-t border-gray-100">+ ${parsed.length - 5} baris lainnya...</p>` : ''}
                        `;
                    } else {
                        prevEl.innerHTML = `
                            <table class="w-full text-left text-[10px]">
                                <thead class="bg-gray-50 border-b border-gray-200 text-gray-600">
                                    <tr><th class="py-1.5 px-2.5">Tanggal</th><th class="py-1.5 px-2.5">Pengawas</th><th class="py-1.5 px-2.5">Operator</th></tr>
                                </thead>
                                <tbody class="divide-y divide-gray-100">
                                    ${sample.map(x => `<tr><td class="py-1.5 px-2.5 font-semibold">${escapeHtml(formatMasterSpiDateLabel(x))}</td><td class="py-1.5 px-2.5 font-mono font-bold text-teal-700">${escapeHtml(x.kodePengawas)}</td><td class="py-1.5 px-2.5 font-mono font-bold text-indigo-700">${escapeHtml(x.kodeOperator)}</td></tr>`).join('')}
                                </tbody>
                            </table>
                            ${parsed.length > 5 ? `<p class="px-2.5 py-1 bg-gray-50 text-[9.5px] text-gray-500 border-t border-gray-100">+ ${parsed.length - 5} baris lainnya...</p>` : ''}
                        `;
                    }
                    prevEl.classList.remove('hidden');
                }
                if (btn) btn.disabled = false;
            } else {
                if (sumEl) {
                    sumEl.textContent = '0 baris valid ditemukan · periksa format header Excel';
                    sumEl.classList.remove('hidden');
                }
                if (prevEl) { prevEl.classList.add('hidden'); prevEl.innerHTML = ''; }
                if (btn) btn.disabled = true;
            }
        } catch (err) {
            console.error('Gagal membaca Excel Master Data:', err);
            showToast('File Excel tidak dapat dibaca. Pastikan format .xlsx/.xls/.csv valid.', 'error');
            resetMasterItemExcelState();
        } finally {
            event.target.value = '';
        }
    };
    reader.onerror = () => {
        showToast('File Excel Master Data gagal dibaca.', 'error');
        resetMasterItemExcelState();
        event.target.value = '';
    };
    reader.readAsArrayBuffer(file);
}

async function handleMasterItemExcelImport() {
    if ((typeof getNormalizedAccessRole === 'function' ? getNormalizedAccessRole() : 'admin') !== 'admin') return;
    const { type, rows } = pendingMasterExcelUpload || {};
    if (!type || !Array.isArray(rows) || !rows.length) return;
    const saveMode = document.getElementById('master-excel-save-mode')?.value || 'overwrite';

    if (saveMode === 'replace_all') {
        const masterLabel = type === 'kode-spi' ? 'Master Kode SPI' : 'Master Kode Roster';
        const confirmed = await new Promise((resolve) => {
            if (typeof openConfirmDeleteModal === 'function') {
                openConfirmDeleteModal({
                    title: `Ganti Semua Data ${masterLabel}?`,
                    message: `Mode <strong>Ganti Semua</strong> akan mengganti seluruh data ${escapeHtml(masterLabel)} yang ada dengan <strong>${rows.length} baris</strong> dari file Excel ini.`,
                    confirmText: 'Ya, Ganti Semua',
                    confirmIcon: 'fa-rotate',
                    onConfirm: () => resolve(true),
                    onCancel: () => resolve(false)
                });
            } else {
                resolve(window.confirm(`Ganti semua data ${masterLabel} dengan ${rows.length} baris baru dari Excel?`));
            }
        });
        if (!confirmed) return;
    }

    const task = async () => {
        let added = 0;
        let updated = 0;
        let skipped = 0;

        if (type === 'kode-roster') {
            const removedKodes = [];
            const touchedKodes = [];
            if (saveMode === 'replace_all') {
                const nextSet = new Set(rows.map(x => x.kode.toUpperCase()));
                masterKodeRosterState.forEach(old => {
                    if (old.kode && !nextSet.has(old.kode.toUpperCase())) removedKodes.push(old.kode.toUpperCase());
                });
                let nid = 1;
                const dedup = new Map();
                rows.forEach(item => dedup.set(item.kode.toUpperCase(), item));
                masterKodeRosterState = Array.from(dedup.values()).map(item => ({
                    id: nid++,
                    kode: item.kode,
                    artiSistem: item.artiSistem,
                    unitTarget: item.unitTarget || '',
                    keterangan: item.keterangan
                }));
                added = masterKodeRosterState.length;
                touchedKodes.push(...masterKodeRosterState);
            } else {
                rows.forEach(item => {
                    const existing = masterKodeRosterState.find(k => String(k.kode || '').trim().toUpperCase() === item.kode);
                    if (existing) {
                        if (saveMode === 'append') {
                            skipped++;
                        } else {
                            existing.artiSistem = item.artiSistem;
                            existing.unitTarget = item.unitTarget || '';
                            existing.keterangan = item.keterangan;
                            touchedKodes.push(existing);
                            updated++;
                        }
                    } else {
                        const created = {
                            id: nextIdFor(masterKodeRosterState),
                            kode: item.kode,
                            artiSistem: item.artiSistem,
                            unitTarget: item.unitTarget || '',
                            keterangan: item.keterangan
                        };
                        masterKodeRosterState.push(created);
                        touchedKodes.push(created);
                        added++;
                    }
                });
            }

            if (typeof invalidateRosterMasterCodeCache === 'function') invalidateRosterMasterCodeCache();
            if (removedKodes.length && typeof deleteMasterKodeRosterFromSupabase === 'function') {
                await deleteMasterKodeRosterFromSupabase(removedKodes).catch(() => { });
            }
            if (touchedKodes.length && typeof pushMasterKodeRosterToSupabase === 'function') {
                const ok = await pushMasterKodeRosterToSupabase(touchedKodes);
                if (ok === null && typeof isSupabaseConfigured === 'function' && isSupabaseConfigured()) {
                    alert('Peringatan: Data Master Kode Roster gagal tersimpan ke Supabase. Periksa koneksi internet Anda lalu coba upload ulang.');
                }
            }
            showToast(formatUploadResultToast('Master Kode Roster', { added, updated, skipped }, saveMode), 'success');
        } else if (type === 'kode-spi') {
            const spiItemKey = (s) => {
                const iso = typeof normalizeMasterSpiDateIso === 'function' ? normalizeMasterSpiDateIso(s?.tanggal) : '';
                return iso || `${Number(s?.tahun)}-${Number(s?.bulan)}`;
            };
            const removedPeriods = [];
            const touchedSpis = [];
            if (saveMode === 'replace_all') {
                const nextSet = new Set(rows.map(x => spiItemKey(x)));
                masterKodeSpiState.forEach(old => {
                    const pk = spiItemKey(old);
                    if (!nextSet.has(pk)) removedPeriods.push({ tanggal: old.tanggal || '', tahun: Number(old.tahun), bulan: Number(old.bulan) });
                });
                const dedup = new Map();
                rows.forEach(item => dedup.set(spiItemKey(item), item));
                let nid = 1;
                masterKodeSpiState = Array.from(dedup.values()).map(item => ({
                    id: typeof makeMasterSpiDailyId === 'function' ? makeMasterSpiDailyId(item.tanggal, nid++) : nid++,
                    tanggal: item.tanggal || '',
                    tahun: item.tahun,
                    bulan: item.bulan,
                    kodePengawas: item.kodePengawas,
                    kodeOperator: item.kodeOperator,
                    keterangan: item.keterangan
                }));
                added = masterKodeSpiState.length;
                touchedSpis.push(...masterKodeSpiState);
            } else {
                rows.forEach(item => {
                    const itemKey = spiItemKey(item);
                    const existing = masterKodeSpiState.find(s => spiItemKey(s) === itemKey);
                    if (existing) {
                        if (saveMode === 'append') {
                            skipped++;
                        } else {
                            existing.tanggal = item.tanggal || existing.tanggal || '';
                            existing.tahun = item.tahun;
                            existing.bulan = item.bulan;
                            existing.kodePengawas = item.kodePengawas;
                            existing.kodeOperator = item.kodeOperator;
                            existing.keterangan = item.keterangan;
                            touchedSpis.push(existing);
                            updated++;
                        }
                    } else {
                        const created = {
                            id: typeof makeMasterSpiDailyId === 'function' ? makeMasterSpiDailyId(item.tanggal, nextIdFor(masterKodeSpiState)) : nextIdFor(masterKodeSpiState),
                            tanggal: item.tanggal || '',
                            tahun: item.tahun,
                            bulan: item.bulan,
                            kodePengawas: item.kodePengawas,
                            kodeOperator: item.kodeOperator,
                            keterangan: item.keterangan
                        };
                        masterKodeSpiState.push(created);
                        touchedSpis.push(created);
                        added++;
                    }
                });
            }

            if (removedPeriods.length && typeof deleteMasterKodeSpiFromSupabase === 'function') {
                await deleteMasterKodeSpiFromSupabase(removedPeriods).catch(() => { });
            }
            if (touchedSpis.length && typeof pushMasterKodeSpiToSupabase === 'function') {
                const ok = await pushMasterKodeSpiToSupabase(touchedSpis);
                if (ok === null && typeof isSupabaseConfigured === 'function' && isSupabaseConfigured()) {
                    alert('Peringatan: Data Master Kode SPI gagal tersimpan ke Supabase. Periksa koneksi internet Anda lalu coba upload ulang.');
                }
            }
            showToast(formatUploadResultToast('Master Kode SPI', { added, updated, skipped }, saveMode), 'success');
        }

        if (typeof finishUploadProgressVisual === 'function') {
            await finishUploadProgressVisual('Master Data berhasil tersimpan!');
        }
        resetMasterItemExcelState();
        closeMasterItemModal();
        syncAllMasterConnections(false);
    };

    if (typeof runWithUploadButtonLoading === 'function') {
        await runWithUploadButtonLoading('btn-import-master-excel', task, 'Menyimpan ke Supabase...');
    } else {
        await task();
    }
}

function confirmDeleteMasterItem(type, id) {
    if ((typeof getNormalizedAccessRole === 'function' ? getNormalizedAccessRole() : 'admin') !== 'admin') {
        showToast('Akses terbatas: hanya Admin yang dapat menghapus Master Data.', 'warning');
        return;
    }
    const labelMap = {
        jabatan: () => masterJabatanState.find(j => Number(j.id) === Number(id))?.nama,
        perusahaan: () => masterPerusahaanState.find(p => Number(p.id) === Number(id))?.kode,
        unit: () => komisioningState.find(u => Number(u.id) === Number(id))?.no_unit,
        'kode-roster': () => masterKodeRosterState.find(k => Number(k.id) === Number(id))?.kode,
        'kode-spi': () => {
            const s = masterKodeSpiState.find(x => Number(x.id) === Number(id));
            return s ? `Kode SPI ${formatMasterSpiDateLabel(s)} (${s.kodePengawas}/${s.kodeOperator})` : null;
        },
        'tgl-merah': () => {
            const t = (Array.isArray(masterTglMerahState) ? masterTglMerahState : []).find(x => Number(x.id) === Number(id));
            if (!t) return null;
            const autoLabel = getAutoNationalHolidayLabel(t.tanggal);
            const dateStr = typeof formatDateID === 'function' ? formatDateID(t.tanggal) : t.tanggal;
            return autoLabel ? `Tgl Merah ${dateStr} (${autoLabel})` : `Tgl Merah ${dateStr}`;
        }
    };
    const targetLabel = labelMap[type]?.() || `#${id}`;
    openConfirmDeleteModal({
        title: 'Hapus Item Master Data?',
        message: `Apakah Anda yakin ingin menghapus <strong>${escapeHtml(targetLabel)}</strong> dari Master Data? Perubahan akan tersinkron ke tabel & filter terkait.`,
        confirmText: 'Ya, Hapus',
        onConfirm: () => {
            if (type === 'jabatan') {
                const delObj = masterJabatanState.find(j => Number(j.id) === Number(id));
                const delNama = delObj?.nama;
                if (delObj && typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('master_jabatan', [delObj]);
                masterJabatanState = masterJabatanState.filter(j => Number(j.id) !== Number(id));
                if (delNama && typeof deleteMasterJabatanFromSupabase === 'function') deleteMasterJabatanFromSupabase([delNama]);
            }
            if (type === 'perusahaan') {
                const delObj = masterPerusahaanState.find(p => Number(p.id) === Number(id));
                const delKode = delObj?.kode;
                if (delObj && typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('master_perusahaan', [delObj]);
                masterPerusahaanState = masterPerusahaanState.filter(p => Number(p.id) !== Number(id));
                if (delKode && typeof deleteMasterPerusahaanFromSupabase === 'function') deleteMasterPerusahaanFromSupabase([delKode]);
            }
            if (type === 'unit') {
                const delObj = komisioningState.find(u => Number(u.id) === Number(id));
                const delUnit = delObj?.no_unit;
                if (delObj && typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('komisioning', [delObj]);
                komisioningState = komisioningState.filter(u => Number(u.id) !== Number(id));
                if (delUnit && typeof deleteKomisioningRowsFromSupabase === 'function') deleteKomisioningRowsFromSupabase([delUnit]);
            }
            if (type === 'kode-roster') {
                const delObj = masterKodeRosterState.find(k => Number(k.id) === Number(id));
                const delKode = delObj?.kode;
                if (delObj && typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('master_kode_roster', [delObj]);
                masterKodeRosterState = masterKodeRosterState.filter(k => Number(k.id) !== Number(id));
                if (typeof invalidateRosterMasterCodeCache === 'function') invalidateRosterMasterCodeCache();
                if (delKode && typeof deleteMasterKodeRosterFromSupabase === 'function') {
                    deleteMasterKodeRosterFromSupabase([delKode]);
                }
            }
            if (type === 'kode-spi') {
                const delSpi = masterKodeSpiState.find(s => Number(s.id) === Number(id));
                if (delSpi && typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('master_kode_spi', [delSpi]);
                masterKodeSpiState = masterKodeSpiState.filter(s => Number(s.id) !== Number(id));
                if (delSpi && typeof deleteMasterKodeSpiFromSupabase === 'function') {
                    deleteMasterKodeSpiFromSupabase([delSpi]);
                }
            }
            if (type === 'tgl-merah') {
                const delTgl = (Array.isArray(masterTglMerahState) ? masterTglMerahState : []).find(x => Number(x.id) === Number(id));
                if (delTgl && typeof pushItemsToRecycleBin === 'function') pushItemsToRecycleBin('master_tgl_merah', [delTgl]);
                masterTglMerahState = (Array.isArray(masterTglMerahState) ? masterTglMerahState : []).filter(x => Number(x.id) !== Number(id));
                if (typeof saveMasterTglMerahLocal === 'function') saveMasterTglMerahLocal();
                if (delTgl?.tanggal && typeof deleteMasterTglMerahFromSupabase === 'function') {
                    deleteMasterTglMerahFromSupabase([delTgl.tanggal]);
                }
            }
            syncAllMasterConnections(false);
            showToast(`Item Master Data "${targetLabel}" dihapus.`, 'info');
        }
    });
}

/* =====================================================================
 * 10. INISIALISASI APLIKASI SAAT HALAMAN SELESAI DIMUAT
 * ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Tampilkan tanggal hari ini pada pill header
    const datePillSpan = document.querySelector('#current-date-pill span');
    if (datePillSpan) {
        const daysID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        const now = new Date();
        datePillSpan.textContent = `${daysID[now.getDay()]}, ${formatDateID(getTodayISO())}`;
    }

    // Sinkronkan default bulan/tahun filter dengan tanggal sekarang
    const now = new Date();
    const currMonth = String(now.getMonth());
    const currYear = String(now.getFullYear());
    ['atr-monitoring-month', 'atr-weekly-month', 'atr-upload-month', 'absensi-monthly-month', 'ua-weekly-month', 'ua-mtd-month', 'hmua-upload-month', 'rental-filter-month', 'crane-filter-month', 'roster-filter-month', 'roster-personal-month'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = currMonth;
    });
    ['atr-monitoring-year', 'atr-weekly-year', 'atr-monthly-year', 'atr-upload-year', 'absensi-monthly-year', 'ua-weekly-year', 'ua-mtd-year', 'hmua-upload-year', 'rental-filter-year', 'crane-filter-year', 'roster-filter-year', 'roster-personal-year'].forEach(id => {
        const el = document.getElementById(id);
        if (el && Array.from(el.options).some(o => o.value === currYear)) el.value = currYear;
    });
    const dailyDateInput = document.getElementById('roster-daily-date');
    if (dailyDateInput && !dailyDateInput.value) dailyDateInput.value = getTodayISO();

    // Inisialisasi dropdown week kalender & grafik
    populateKpiWeekFilters();
    populateAtrMonitoringPeriodOptions();
    populateAtrUploadWeekOptions();
    populateHmUaUploadWeekOptions();
    toggleHmUaUploadTargetFields();
    initCharts();

    // Muat cache lokal instan (0 query); sinkronisasi Supabase & Realtime dijalankan setelah sesi login aktif
    if (typeof hydrateStateFromLocalCache === 'function') {
        hydrateStateFromLocalCache();
    }
    syncMasterDropdownOptions();
    renderRosterLegend();
    setActiveUserProfile(activeUserProfileKey, false);
    renderManpowerTable();
    renderKomisioningTable();
    renderRentalBibTable();
    renderBigCraneTimeframeTable();
    if (typeof initOperasionalSeState === 'function') initOperasionalSeState();
    if (typeof initUniversalTablePagination === 'function') initUniversalTablePagination();
    if (typeof initUniversalTableBulkSelect === 'function') initUniversalTableBulkSelect();
    renderRosterTable();
    if (typeof initRosterSubViews === 'function') initRosterSubViews();
    if (typeof currentPantauSession !== 'undefined' && currentPantauSession) {
        renderMasterDataSection();
    }
    renderInformasiSection();

    // Tutup semua dropdown sidebar saat pertama kali masuk halaman Beranda utama
    SIDEBAR_DROPDOWN_KEYS.forEach(key => setSidebarDropdown(key, false));
});

/* =====================================================================
 * RIWAYAT PERUBAHAN ROSTER (LOG BARIS, UNIT, LOKASI, TUKAR NAMA, JADWAL)
 * ===================================================================== */
const PANTAU_ROSTER_CHANGE_LOG_LS_KEY = 'pantau_se_roster_change_logs_v1';
const PANTAU_ROSTER_CHANGE_LOG_MAX = 200;
let _rosterChangeLogCache = null;
let _rosterChangeLogFilterType = 'all';
let _rosterChangeLogCloudMissing = false;

function loadRosterChangeLogsLocal() {
    if (Array.isArray(_rosterChangeLogCache)) return _rosterChangeLogCache;
    try {
        const raw = localStorage.getItem(PANTAU_ROSTER_CHANGE_LOG_LS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        _rosterChangeLogCache = Array.isArray(parsed) ? parsed.slice(0, PANTAU_ROSTER_CHANGE_LOG_MAX) : [];
    } catch (_) {
        _rosterChangeLogCache = [];
    }
    return _rosterChangeLogCache;
}

function saveRosterChangeLogsLocal(list = null) {
    const arr = Array.isArray(list) ? list : loadRosterChangeLogsLocal();
    const sorted = arr
        .filter(it => it && it.id)
        .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
        .slice(0, PANTAU_ROSTER_CHANGE_LOG_MAX);
    _rosterChangeLogCache = sorted;
    try {
        localStorage.setItem(PANTAU_ROSTER_CHANGE_LOG_LS_KEY, JSON.stringify(sorted));
    } catch (_) { /* ignore quota */ }
    return sorted;
}

function resolveRosterChangeLogActor() {
    const profile = (typeof getActiveUserProfile === 'function') ? getActiveUserProfile() : null;
    const actor = (typeof getCurrentRosterActor === 'function') ? getCurrentRosterActor() : null;
    const nama = String(actor?.nama || profile?.nama || 'Admin').trim() || 'Admin';
    const nrp = String(actor?.nrp || profile?.nrp || '').trim();
    const role = String(profile?.jabatan || profile?.role || (actor?.isAdmin ? 'Admin' : 'PIC Roster')).trim();
    return { nama, nrp, role };
}

function recordRosterChangeLog({ actionType = 'cells', targetNrp = '', targetNama = '', summary = '', details = {} } = {}) {
    if (!summary) return null;
    const actor = resolveRosterChangeLogActor();
    const { ymKey } = (typeof getRosterActiveMonthYear === 'function') ? getRosterActiveMonthYear() : { ymKey: '' };
    const entry = {
        id: `rcl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        created_at: new Date().toISOString(),
        scope_key: String(typeof activeRosterSubMenu !== 'undefined' ? activeRosterSubMenu : 'all') || 'all',
        ym_key: String(ymKey || ''),
        action_type: String(actionType || 'cells'),
        target_nrp: String(targetNrp || ''),
        target_nama: String(targetNama || ''),
        summary: String(summary || ''),
        details: details && typeof details === 'object' ? details : {},
        changed_by_nrp: actor.nrp,
        changed_by_nama: actor.nama,
        changed_by_role: actor.role
    };

    const existing = loadRosterChangeLogsLocal().filter(x => x && x.id !== entry.id);
    saveRosterChangeLogsLocal([entry, ...existing]);

    if (typeof pushRosterChangeLogToSupabase === 'function') {
        pushRosterChangeLogToSupabase(entry).then((ok) => {
            if (ok) _rosterChangeLogCloudMissing = false;
        }).catch(() => { /* ignore */ });
    }
    return entry;
}

function formatRosterChangeLogTimestamp(isoStr) {
    const dt = new Date(isoStr || '');
    if (Number.isNaN(dt.getTime())) return '-';
    try {
        const dateStr = dt.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            timeZone: 'Asia/Makassar'
        });
        const timeStr = dt.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Makassar'
        }).replace('.', ':');
        return `${dateStr} · ${timeStr} WITA`;
    } catch (_) {
        return dt.toISOString().slice(0, 16).replace('T', ' ');
    }
}

function getRosterChangeLogMeta(actionType) {
    const t = String(actionType || '').toLowerCase();
    if (t === 'swap_person') return { label: 'Tukar Nama', badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'fa-right-left' };
    if (t === 'replace_person') return { label: 'Ganti Nama', badgeCls: 'bg-sky-50 text-sky-700 border-sky-200', icon: 'fa-user-pen' };
    if (t === 'nrp') return { label: 'Ubah NRP', badgeCls: 'bg-cyan-50 text-cyan-700 border-cyan-200', icon: 'fa-id-card' };
    if (t === 'unit') return { label: 'Unit', badgeCls: 'bg-teal-50 text-teal-700 border-teal-200', icon: 'fa-truck-pickup' };
    if (t === 'lokasi') return { label: 'Lokasi', badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-location-dot' };
    if (t === 'off') return { label: 'Hari OFF', badgeCls: 'bg-red-50 text-red-700 border-red-200', icon: 'fa-calendar-xmark' };
    if (t === 'spare_generate') return { label: 'Generate Spare', badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'fa-wand-magic-sparkles' };
    if (t === 'undo') return { label: 'Undo', badgeCls: 'bg-amber-50 text-amber-800 border-amber-200', icon: 'fa-rotate-left' };
    if (t === 'redo') return { label: 'Redo', badgeCls: 'bg-amber-50 text-amber-800 border-amber-200', icon: 'fa-rotate-right' };
    return { label: 'Jadwal', badgeCls: 'bg-slate-100 text-slate-700 border-slate-200', icon: 'fa-calendar-days' };
}

function ensureRosterChangeLogModalDom() {
    let modal = document.getElementById('modal-roster-change-log');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-roster-change-log';
    modal.className = 'fixed inset-0 z-[110] hidden items-center justify-center p-3 sm:p-4 bg-gray-900/60 backdrop-blur-xs';
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeRosterChangeLogModal();
    });

    modal.innerHTML = `
        <div role="dialog" aria-modal="true" class="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden">
            <div class="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
                <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-clock-rotate-left text-sm"></i>
                    </div>
                    <div class="min-w-0">
                        <h3 class="text-sm font-bold text-gray-800 truncate">Riwayat Perubahan Roster</h3>
                        <p class="text-[11px] text-gray-500 truncate">Perubahan terakhir pada NRP, Nama, Unit, Lokasi, OFF &amp; Jadwal beserta pengubahnya</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="refreshRosterChangeLogModal(true)" title="Muat ulang dari Supabase"
                        class="w-8 h-8 rounded-xl border border-gray-200 bg-white hover:bg-indigo-50 text-indigo-600 flex items-center justify-center transition-colors cursor-pointer">
                        <i id="roster-log-refresh-icon" class="fa-solid fa-arrows-rotate text-xs"></i>
                    </button>
                    <button type="button" onclick="closeRosterChangeLogModal()" title="Tutup"
                        class="w-8 h-8 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-500 flex items-center justify-center transition-colors cursor-pointer">
                        <i class="fa-solid fa-xmark text-xs"></i>
                    </button>
                </div>
            </div>

            <div class="px-4 py-2.5 border-b border-gray-100 bg-gray-50/70 space-y-2 shrink-0">
                <div class="flex flex-wrap items-center gap-1.5" id="roster-log-filter-bar">
                    <button type="button" data-log-filter="all" onclick="setRosterChangeLogFilter('all')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-600 text-white cursor-pointer">Semua</button>
                    <button type="button" data-log-filter="person" onclick="setRosterChangeLogFilter('person')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 cursor-pointer">Nama / NRP</button>
                    <button type="button" data-log-filter="unit" onclick="setRosterChangeLogFilter('unit')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 cursor-pointer">Unit</button>
                    <button type="button" data-log-filter="lokasi" onclick="setRosterChangeLogFilter('lokasi')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 cursor-pointer">Lokasi</button>
                    <button type="button" data-log-filter="cells" onclick="setRosterChangeLogFilter('cells')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 cursor-pointer">Jadwal</button>
                    <button type="button" data-log-filter="off" onclick="setRosterChangeLogFilter('off')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 cursor-pointer">Hari OFF</button>
                    <button type="button" data-log-filter="undo" onclick="setRosterChangeLogFilter('undo')" class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 cursor-pointer">Undo / Redo</button>
                </div>
                <div class="relative">
                    <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[11px]"></i>
                    <input type="text" id="roster-log-search" oninput="renderRosterChangeLogModalList()"
                        placeholder="Cari nama karyawan, NRP, pengubah, unit, atau rincian perubahan..."
                        class="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                </div>
                <div id="roster-log-cloud-notice" class="hidden px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[10.5px] text-amber-800 flex items-start gap-2">
                    <i class="fa-solid fa-circle-info mt-0.5 shrink-0"></i>
                    <span>Tabel <code>roster_change_logs</code> belum tersedia di Supabase · log sementara hanya tersimpan di perangkat ini. Jalankan file <code>supabase/setup_roster_change_logs.sql</code> agar sinkron lintas admin.</span>
                </div>
            </div>

            <div id="roster-log-list-host" class="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2.5"></div>
        </div>
    `;

    document.body.appendChild(modal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeRosterChangeLogModal();
        }
    });
    return modal;
}

function setRosterChangeLogFilter(filterKey) {
    _rosterChangeLogFilterType = String(filterKey || 'all');
    const bar = document.getElementById('roster-log-filter-bar');
    if (bar) {
        bar.querySelectorAll('button[data-log-filter]').forEach(btn => {
            const active = btn.dataset.logFilter === _rosterChangeLogFilterType;
            btn.className = active
                ? 'px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-600 text-white cursor-pointer'
                : 'px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer';
        });
    }
    renderRosterChangeLogModalList();
}

function renderRosterChangeLogModalList() {
    const host = document.getElementById('roster-log-list-host');
    const notice = document.getElementById('roster-log-cloud-notice');
    if (!host) return;
    if (notice) notice.classList.toggle('hidden', !_rosterChangeLogCloudMissing);

    const q = String(document.getElementById('roster-log-search')?.value || '').trim().toLowerCase();
    const list = loadRosterChangeLogsLocal();
    const filtered = list.filter(it => {
        const type = String(it.action_type || '').toLowerCase();
        if (_rosterChangeLogFilterType !== 'all') {
            if (_rosterChangeLogFilterType === 'person' && type !== 'swap_person' && type !== 'replace_person' && type !== 'nrp') return false;
            else if (_rosterChangeLogFilterType === 'undo' && type !== 'undo' && type !== 'redo') return false;
            else if (_rosterChangeLogFilterType === 'cells' && type !== 'cells' && type !== 'spare_generate') return false;
            else if (_rosterChangeLogFilterType !== 'person' && _rosterChangeLogFilterType !== 'undo' && _rosterChangeLogFilterType !== 'cells' && type !== _rosterChangeLogFilterType) return false;
        }
        if (!q) return true;
        const samplesText = Array.isArray(it.details?.samples) ? it.details.samples.join(' ') : '';
        const hay = `${it.summary || ''} ${it.target_nama || ''} ${it.target_nrp || ''} ${it.changed_by_nama || ''} ${it.changed_by_nrp || ''} ${samplesText}`.toLowerCase();
        return hay.includes(q);
    });

    if (!filtered.length) {
        host.innerHTML = `
            <div class="py-12 text-center space-y-2">
                <div class="w-11 h-11 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                    <i class="fa-solid fa-clock-rotate-left text-base"></i>
                </div>
                <p class="text-xs font-semibold text-gray-500">Belum ada catatan perubahan roster yang cocok.</p>
                <p class="text-[10.5px] text-gray-400">Setiap ubahan Nama, Unit, Lokasi, OFF, Jadwal, atau Undo akan langsung tercatat di sini.</p>
            </div>
        `;
        return;
    }

    host.innerHTML = filtered.map(it => {
        const meta = getRosterChangeLogMeta(it.action_type);
        const samples = Array.isArray(it.details?.samples) ? it.details.samples : [];
        const samplesHtml = samples.length > 1
            ? `<div class="mt-1.5 pl-2.5 border-l-2 border-indigo-200 space-y-0.5 text-[10.5px] text-gray-500">${samples.map(s => `<div>${escapeHtml(s)}</div>`).join('')}${(Number(it.details?.count || 0) > samples.length) ? `<div class="italic text-gray-400">+${Number(it.details.count) - samples.length} perubahan lainnya</div>` : ''}</div>`
            : '';
        const actorMeta = it.changed_by_nrp
            ? `${escapeHtml(it.changed_by_nama || 'Admin')} (${escapeHtml(it.changed_by_nrp)})`
            : escapeHtml(it.changed_by_nama || 'Admin');

        return `
            <div class="rounded-xl border border-gray-200 bg-white p-3 shadow-2xs space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[9.5px] font-bold ${meta.badgeCls}">
                        <i class="fa-solid ${meta.icon} text-[9px]"></i>
                        <span>${escapeHtml(meta.label)}</span>
                    </span>
                    <span class="text-[10px] font-mono text-gray-400">${escapeHtml(formatRosterChangeLogTimestamp(it.created_at))}</span>
                </div>
                <p class="text-xs font-semibold text-gray-800 leading-relaxed">${escapeHtml(it.summary || '-')}</p>
                ${samplesHtml}
                <div class="pt-1 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-gray-500">
                    <span><i class="fa-solid fa-user-pen text-indigo-500 mr-1"></i>Diubah oleh: <strong class="text-gray-700">${actorMeta}</strong></span>
                    ${it.ym_key ? `<span class="font-mono text-[9.5px] text-gray-400">Periode ${escapeHtml(typeof formatRosterChangeLogYmLabel === 'function' ? formatRosterChangeLogYmLabel(it.ym_key) : it.ym_key)}</span>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function formatRosterChangeLogYmLabel(ymKey) {
    const raw = String(ymKey || '').trim();
    const m = raw.match(/^(\d{4})-(\d{1,2})$/);
    if (!m) return raw;
    const idx = parseInt(m[2], 10);
    const mon = (typeof MONTH_NAMES_ID !== 'undefined' && MONTH_NAMES_ID[idx]) ? MONTH_NAMES_ID[idx] : m[2];
    return `${mon} ${m[1]}`.trim();
}

async function refreshRosterChangeLogModal(showSpin = false) {
    const icon = document.getElementById('roster-log-refresh-icon');
    if (showSpin && icon) icon.classList.add('fa-spin');
    try {
        if (typeof pullRosterChangeLogsFromSupabase === 'function') {
            const res = await pullRosterChangeLogsFromSupabase(150, Boolean(showSpin));
            _rosterChangeLogCloudMissing = Boolean(res?.missingTable);
            if (res?.ok && Array.isArray(res.rows)) {
                const map = new Map();
                loadRosterChangeLogsLocal().forEach(it => { if (it?.id) map.set(it.id, it); });
                res.rows.forEach(it => { if (it?.id) map.set(it.id, it); });
                saveRosterChangeLogsLocal(Array.from(map.values()));
            }
        }
    } finally {
        if (icon) icon.classList.remove('fa-spin');
        renderRosterChangeLogModalList();
    }
}

function openRosterChangeLogModal() {
    const modal = ensureRosterChangeLogModalDom();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    renderRosterChangeLogModalList();
    refreshRosterChangeLogModal(false);
}

function closeRosterChangeLogModal() {
    const modal = document.getElementById('modal-roster-change-log');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

window.openRosterChangeLogModal = openRosterChangeLogModal;
window.closeRosterChangeLogModal = closeRosterChangeLogModal;
window.refreshRosterChangeLogModal = refreshRosterChangeLogModal;
window.setRosterChangeLogFilter = setRosterChangeLogFilter;
window.handleRosterNamaDirectFocus = handleRosterNamaDirectFocus;
window.handleRosterNamaDirectInput = handleRosterNamaDirectInput;
window.handleRosterNamaDirectKeydown = handleRosterNamaDirectKeydown;
window.commitRosterNamaDirectInput = commitRosterNamaDirectInput;
