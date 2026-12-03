/* =====================================================================
 * PANTAU SE — KONTROL AKSES 4 ROLE, NAVIGASI HP, DRAWER SUB-MENU,
 *             GLOBAL SEARCHING, & HALAMAN PROFIL
 *
 * 4 Role Akses:
 *   1. admin    : Full akses (termasuk Master Data & Atur PIC Roster)
 *   2. gl       : Semua menu operasional KECUALI Master Data; Roster ikut PIC
 *   3. section  : Sama seperti GL (tanpa Master Data; Roster ikut PIC)
 *   4. karyawan : Manpower (hanya Beranda, KPI SE, Roster, & Profil — desktop & HP)
 * ===================================================================== */

const profilMenuOpenState = {}; // { [menuKey]: boolean }

function getNormalizedAccessRole() {
    const actor = (typeof getCurrentRosterActor === 'function')
        ? getCurrentRosterActor()
        : null;
    if (actor && actor.type) {
        const t = String(actor.type).toLowerCase();
        if (t === 'admin' || t === 'gl' || t === 'section') return t;
        return 'karyawan';
    }
    const prof = (typeof getActiveUserProfile === 'function') ? getActiveUserProfile() : null;
    const t = String(prof?.type || 'karyawan').toLowerCase();
    if (t === 'admin' || t === 'gl' || t === 'section') return t;
    return 'karyawan';
}

function getAccessRoleMeta(role = getNormalizedAccessRole()) {
    switch (role) {
        case 'admin':
            return {
                key: 'admin',
                label: 'Admin',
                fullLabel: 'Admin — Full Akses',
                badgeCls: 'bg-teal-50 text-teal-700 border-teal-200',
                heroBadgeCls: 'bg-white/15 text-emerald-100 border-white/25',
                icon: 'fa-shield-halved'
            };
        case 'gl':
            return {
                key: 'gl',
                label: 'Group Leader (GL)',
                fullLabel: 'Group Leader (GL)',
                badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                heroBadgeCls: 'bg-indigo-400/25 text-indigo-100 border-indigo-300/35',
                icon: 'fa-user-tie'
            };
        case 'section':
            return {
                key: 'section',
                label: 'Section',
                fullLabel: 'Section Head',
                badgeCls: 'bg-purple-50 text-purple-700 border-purple-200',
                heroBadgeCls: 'bg-purple-400/25 text-purple-100 border-purple-300/35',
                icon: 'fa-user-shield'
            };
        default:
            return {
                key: 'karyawan',
                label: 'Manpower',
                fullLabel: 'Manpower SE',
                badgeCls: 'bg-sky-50 text-sky-700 border-sky-200',
                heroBadgeCls: 'bg-sky-400/25 text-sky-100 border-sky-300/35',
                icon: 'fa-hard-hat'
            };
    }
}

function isManpowerViewOnlyUser() {
    return getNormalizedAccessRole() === 'karyawan';
}

function getManpowerTeamInfo() {
    const role = getNormalizedAccessRole();
    if (role !== 'karyawan') {
        return {
            isManpower: false,
            viewOnly: false,
            team: null,
            jabatan: '',
            nrp: '',
            canAccessKpi: true,
            allowedKpiTabs: ['lifting', 'ltwt', 'uahm', 'atr'],
            defaultKpiTab: 'lifting',
            allowedRosterSubTabs: null,
            defaultRosterSubTab: 'all',
            allowedDailyFormats: ['ltwt', 'lifting', 'driver'],
            defaultDailyFormat: 'ltwt'
        };
    }

    const actor = (typeof getCurrentRosterActor === 'function') ? getCurrentRosterActor() : null;
    const prof = (typeof getActiveUserProfile === 'function') ? getActiveUserProfile() : null;
    const nrp = String(actor?.nrp || prof?.nrp || '').trim();
    let jabatan = String(actor?.jabatan || prof?.jabatan || '').trim();
    if (!jabatan && nrp) {
        const nrpLow = nrp.toLowerCase();
        const mpRec = (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState))
            ? manpowerState.find(m => String(m.nrp || '').trim().toLowerCase() === nrpLow)
            : null;
        const rosRec = (!mpRec && typeof rosterState !== 'undefined' && Array.isArray(rosterState))
            ? rosterState.find(r => String(r.nrp || '').trim().toLowerCase() === nrpLow)
            : null;
        jabatan = String(mpRec?.jabatan || rosRec?.jabatan || '').trim();
    }
    const canon = (typeof normalizeJabatanCanonicalKey === 'function')
        ? normalizeJabatanCanonicalKey(jabatan)
        : jabatan.toLowerCase();

    if (canon === 'driver_elf' || canon === 'driver_truck') {
        return {
            isManpower: true,
            viewOnly: true,
            team: 'driver',
            jabatan,
            nrp,
            canAccessKpi: false,
            allowedKpiTabs: [],
            defaultKpiTab: 'lifting',
            allowedRosterSubTabs: ['driver-elf'],
            defaultRosterSubTab: 'driver-elf',
            allowedDailyFormats: ['driver'],
            defaultDailyFormat: 'driver'
        };
    }

    if (canon === 'operator_lt_wt' || canon === 'oilman' || canon === 'washingman') {
        const defaultRosterSubTab = canon === 'oilman'
            ? 'oilman'
            : (canon === 'washingman' ? 'washingman' : 'operator-lt-wt');
        return {
            isManpower: true,
            viewOnly: true,
            team: 'ltwt',
            jabatan,
            nrp,
            canAccessKpi: true,
            allowedKpiTabs: ['ltwt', 'lifting', 'uahm', 'atr'],
            defaultKpiTab: 'ltwt',
            allowedRosterSubTabs: ['operator-lt-wt', 'oilman', 'washingman'],
            defaultRosterSubTab,
            allowedDailyFormats: ['ltwt'],
            defaultDailyFormat: 'ltwt'
        };
    }

    const liftingSubTabs = ['operator-crane', 'operator-telehandler', 'operator-forklift', 'rigger-lowboy'];
    const hasExcaRows = (typeof rosterState !== 'undefined' && Array.isArray(rosterState) && typeof matchesRosterSubMenu === 'function')
        ? rosterState.some(r => matchesRosterSubMenu(r.jabatan, 'operator-exca-dozer'))
        : false;
    if (canon === 'operator_exca_dozer' || hasExcaRows) {
        liftingSubTabs.splice(3, 0, 'operator-exca-dozer');
    }

    const liftingDefaultMap = {
        operator_crane: 'operator-crane',
        operator_telehandler: 'operator-telehandler',
        operator_forklift: 'operator-forklift',
        operator_exca_dozer: 'operator-exca-dozer',
        rigger_helper_lowboy: 'rigger-lowboy'
    };

    return {
        isManpower: true,
        viewOnly: true,
        team: 'lifting',
        jabatan,
        nrp,
        canAccessKpi: true,
        allowedKpiTabs: ['lifting', 'ltwt', 'uahm', 'atr'],
        defaultKpiTab: 'lifting',
        allowedRosterSubTabs: liftingSubTabs,
        defaultRosterSubTab: liftingDefaultMap[canon] || 'operator-crane',
        allowedDailyFormats: ['lifting'],
        defaultDailyFormat: 'lifting'
    };
}

function isRealAdminLoggedIn() {
    const authSess = (typeof getPantauAuthSession === 'function') ? getPantauAuthSession() : null;
    if (authSess && authSess.loggedIn) {
        return String(authSess.type || '').toLowerCase() === 'admin';
    }
    return getNormalizedAccessRole() === 'admin';
}

function isDesktopViewport() {
    return typeof window !== 'undefined' && window.innerWidth >= 1024;
}

function resolveAllowedNavigationTarget(section, subSection = null) {
    const role = getNormalizedAccessRole();
    const teamInfo = getManpowerTeamInfo();
    const sec = String(section || 'informasi');
    const sub = subSection ? String(subSection) : '';

    // Menu Profil di desktop disembunyikan untuk Admin/GL/Section, tetapi dibuka untuk akun Manpower
    if (sec === 'profil' && isDesktopViewport() && role !== 'karyawan') {
        return { section: 'informasi', subSection: '', redirected: true, reason: '' };
    }

    if (role === 'admin') {
        return { section: sec, subSection: sub, redirected: false };
    }

    if (role === 'gl' || role === 'section') {
        if (sec === 'master') {
            return { section: 'informasi', subSection: '', redirected: true, reason: 'Menu Master Data khusus untuk akses Admin.' };
        }
        return { section: sec, subSection: sub, redirected: false };
    }

    // Manpower (karyawan): Driver Elf hanya Beranda, Roster, Profil; tim lain Beranda, KPI SE, Roster, Profil
    const allowedManpowerSections = teamInfo.canAccessKpi
        ? ['informasi', 'dashboard', 'roster', 'profil']
        : ['informasi', 'roster', 'profil'];
    if (!allowedManpowerSections.includes(sec)) {
        const msg = teamInfo.canAccessKpi
            ? 'Akses Manpower hanya mencakup Beranda, KPI SE, Roster, dan Profil.'
            : 'Akses Driver Elf hanya mencakup Beranda, Roster, dan Profil.';
        return { section: 'informasi', subSection: '', redirected: true, reason: msg };
    }
    if (sec === 'dashboard' && sub && sub !== 'kpi-se') {
        return { section: 'dashboard', subSection: 'kpi-se', redirected: true, reason: 'Pada akses Manpower, Dashboard yang tersedia adalah KPI SE.' };
    }
    if (sec === 'roster' && sub && !['roster-all', 'roster-personal', 'roster-daily'].includes(sub)) {
        const normSub = (typeof normalizeRosterSubMenuKey === 'function') ? normalizeRosterSubMenuKey(sub) : (sub === 'driver-truck' ? 'driver-elf' : sub);
        if (Array.isArray(teamInfo.allowedRosterSubTabs) && !teamInfo.allowedRosterSubTabs.includes(normSub)) {
            return { section: 'roster', subSection: teamInfo.defaultRosterSubTab, redirected: normSub !== 'all', reason: '' };
        }
        return { section: sec, subSection: normSub, redirected: false };
    }
    return { section: sec, subSection: sub, redirected: false };
}

function getSectionSubMenusForRole(section, role = getNormalizedAccessRole()) {
    const map = {
        dashboard: role === 'karyawan'
            ? []
            : [
                { key: 'kpi-se', label: 'KPI SE', icon: 'fa-gauge-high' },
                { key: 'kpi-pengawas', label: 'KPI Pengawas', icon: 'fa-user-tie' },
                { key: 'dokumen-analisis', label: 'Dokumen Analisis', icon: 'fa-file-shield', badgeId: 'sidebar-warning-badge' }
            ],
        performa: role === 'karyawan'
            ? []
            : [
                { key: 'atr', label: 'Data ATR', icon: 'fa-clipboard-check' },
                { key: 'absensi', label: 'Data Absensi Harian', icon: 'fa-user-clock' },
                { key: 'input-kpi-pengawas', label: 'Input KPI Pengawas', icon: 'fa-pen-to-square' }
            ],
        utilitas: role === 'karyawan'
            ? []
            : [
                { key: 'hm', label: 'HM & UA', icon: 'fa-stopwatch' },
                { key: 'rental', label: 'Rental BIB', icon: 'fa-file-invoice-dollar' },
                { key: 'crane', label: 'Time Frame Big Crane', icon: 'fa-tower-observation' },
                { key: 'komisioning', label: 'Data Komisioning Unit', icon: 'fa-truck-monster' }
            ],
        operasional: role === 'karyawan'
            ? []
            : [
                { key: 'lt-wt', label: 'Lubetruck / Watertruck', icon: 'fa-oil-can' },
                { key: 'lifting', label: 'Lifting', icon: 'fa-dolly' }
            ],
        roster: [
            { key: 'roster-all', label: 'Roster ALL', icon: 'fa-table-cells' },
            { key: 'roster-personal', label: 'Roster Personal', icon: 'fa-calendar-day' },
            { key: 'roster-daily', label: 'Roster Daily', icon: 'fa-clipboard-list' }
        ],
        master: role === 'admin'
            ? [
                { key: 'manpower', label: 'Nama Manpower', icon: 'fa-users' },
                { key: 'jabatan', label: 'Jabatan', icon: 'fa-briefcase' },
                { key: 'perusahaan', label: 'Perusahaan', icon: 'fa-building' },
                { key: 'unit', label: 'Unit, HM & Rental Rate', icon: 'fa-truck-monster' },
                { key: 'kode-roster', label: 'Kode Roster', icon: 'fa-calendar-check' },
                { key: 'kode-spi', label: 'Kode SPI', icon: 'fa-shield' },
                { key: 'tgl-merah', label: 'Tgl Merah', icon: 'fa-calendar-xmark' }
            ]
            : []
    };
    return map[section] || [];
}

function getSectionDisplayMeta(section, role = getNormalizedAccessRole()) {
    const meta = {
        informasi: { title: 'Beranda', icon: 'fa-house' },
        dashboard: { title: role === 'karyawan' ? 'KPI SE' : 'Dashboard', icon: 'fa-chart-pie' },
        manpower: { title: 'Data Manpower', icon: 'fa-id-card-clip' },
        performa: { title: 'Performa Manpower', icon: 'fa-chart-line' },
        utilitas: { title: 'Utilitas & Operasi Unit', icon: 'fa-gears' },
        operasional: { title: 'Operasional SE', icon: 'fa-truck-fast' },
        roster: { title: 'Roster SE', icon: 'fa-calendar-days' },
        master: { title: 'Master Data', icon: 'fa-database' },
        searching: { title: 'Searching', icon: 'fa-magnifying-glass' },
        profil: { title: 'Profil', icon: 'fa-user' }
    };
    return meta[section] || { title: 'Menu', icon: 'fa-bars' };
}

function handleDesktopDashboardClick() {
    const role = getNormalizedAccessRole();
    if (role === 'karyawan') {
        navigateTo('dashboard', 'kpi-se');
        return;
    }
    toggleSidebarDropdown('dashboard');
}

/* =====================================================================
 * 1. SINKRONISASI SIDEBAR DESKTOP & HEADER SESUAI 4 ROLE
 * ===================================================================== */

function syncDesktopSidebarForRole(role = getNormalizedAccessRole()) {
    const isAdmin = role === 'admin';
    const isManpower = role === 'karyawan';
    const teamInfo = getManpowerTeamInfo();
    const isDriver = isManpower && !teamInfo.canAccessKpi;

    const setVis = (id, show) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('hidden', !show);
    };

    // Menu utama desktop (Driver Elf hanya Beranda, Roster, & Profil; LTWT/Lifting tambah KPI SE & Tema)
    setVis('sidebar-btn-informasi', true);
    setVis('sidebar-group-dashboard', !isDriver);
    setVis('sidebar-btn-manpower', !isManpower);
    setVis('sidebar-group-performa', !isManpower);
    setVis('sidebar-group-utilitas', !isManpower);
    setVis('sidebar-group-operasional', !isManpower);
    setVis('sidebar-group-roster', true);
    setVis('sidebar-btn-master', isAdmin);
    setVis('sidebar-btn-profil', isManpower);
    setVis('sidebar-group-tema', !isDriver);

    const footerCard = document.getElementById('sidebar-footer-card');
    if (footerCard) {
        footerCard.classList.toggle('cursor-pointer', isManpower);
        footerCard.classList.toggle('hover:bg-gray-100/70', isManpower);
        footerCard.title = isManpower ? 'Buka Profil Akun (Foto, Kontak, Email & Tema)' : '';
    }

    // Dashboard pada akses Manpower langsung menjadi KPI SE tanpa submenu
    const dashLabel = document.getElementById('sidebar-dashboard-label');
    const dashChev = document.getElementById('dashboard-chevron');
    const dashSub = document.getElementById('dashboard-submenu');
    if (dashLabel) dashLabel.textContent = isManpower ? 'KPI SE' : 'Dashboard';
    if (dashChev) dashChev.classList.toggle('hidden', isManpower);
    if (dashSub && isManpower) dashSub.classList.add('hidden');
}

/* =====================================================================
 * 2. MOBILE BOTTOM NAVIGATION BAR & TOP-RIGHT SUB-MENU SIDEBAR DRAWER
 * ===================================================================== */

function getMobileDockItemsForRole(role = getNormalizedAccessRole()) {
    if (role === 'karyawan') {
        const teamInfo = getManpowerTeamInfo();
        if (!teamInfo.canAccessKpi) {
            return [
                { id: 'informasi', label: 'Beranda', icon: 'fa-house', section: 'informasi', sub: '' },
                { id: 'roster', label: 'Roster', icon: 'fa-calendar-days', section: 'roster', sub: 'roster-all' },
                { id: 'profil', label: 'Profil', icon: 'fa-user', section: 'profil', sub: '' }
            ];
        }
        return [
            { id: 'informasi', label: 'Beranda', icon: 'fa-house', section: 'informasi', sub: '' },
            { id: 'dashboard', label: 'KPI SE', icon: 'fa-chart-pie', section: 'dashboard', sub: 'kpi-se' },
            { id: 'roster', label: 'Roster', icon: 'fa-calendar-days', section: 'roster', sub: 'roster-all' },
            { id: 'profil', label: 'Profil', icon: 'fa-user', section: 'profil', sub: '' }
        ];
    }
    return [
        { id: 'informasi', label: 'Beranda', icon: 'fa-house', section: 'informasi', sub: '' },
        { id: 'dashboard', label: 'KPI', icon: 'fa-chart-pie', section: 'dashboard', sub: 'kpi-se' },
        { id: 'manpower', label: 'Manpower', icon: 'fa-id-card-clip', section: 'manpower', sub: '' },
        { id: 'searching', label: 'Searching', icon: 'fa-magnifying-glass', section: 'searching', sub: '' },
        { id: 'profil', label: 'Profil', icon: 'fa-user', section: 'profil', sub: '' }
    ];
}

let _mobDockRenderedSignature = '';
let _mobDockSlidingTimer = null;

function positionMobileNavActivePill(animate = true) {
    const grid = document.getElementById('mobile-bottom-nav-grid');
    if (!grid) return;
    const pill = document.getElementById('mobile-nav-active-pill');
    const activeBtn = grid.querySelector('.mob-nav-btn.is-active');
    if (!pill || !activeBtn) {
        if (pill) pill.style.opacity = '0';
        return;
    }

    const w = activeBtn.offsetWidth;
    const x = activeBtn.offsetLeft;
    if (!w) return;

    const wasReady = pill.classList.contains('is-ready');
    if (!animate || !wasReady) {
        pill.classList.remove('is-ready', 'is-sliding');
        pill.style.width = `${w}px`;
        pill.style.transform = `translate3d(${x}px, 0, 0)`;
        // Aktifkan transisi mulus pada frame berikutnya setelah posisi awal terpasang
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                pill.classList.add('is-ready');
            });
        });
        return;
    }

    pill.classList.add('is-sliding');
    pill.style.width = `${w}px`;
    pill.style.transform = `translate3d(${x}px, 0, 0)`;
    if (_mobDockSlidingTimer) clearTimeout(_mobDockSlidingTimer);
    _mobDockSlidingTimer = setTimeout(() => {
        pill.classList.remove('is-sliding');
        _mobDockSlidingTimer = null;
    }, 420);
}

function isMobileSubMenuPage(activeSection, activeSub, role = getNormalizedAccessRole()) {
    if (activeSection === 'informasi' && typeof activeInfoChatId !== 'undefined' && activeInfoChatId !== null) {
        return true;
    }
    if (activeSection === 'dashboard' && activeSub && activeSub !== 'kpi-se') {
        return true;
    }
    const overflowSections = ['performa', 'utilitas', 'operasional', 'roster', 'master'];
    if (role !== 'karyawan' && overflowSections.includes(activeSection)) {
        return true;
    }
    if (role === 'karyawan' && activeSection === 'roster' && activeSub && activeSub !== 'roster-all') {
        return true;
    }
    return false;
}

function ensureMobileHeaderBrandLogo() {
    const header = document.querySelector('#app-main-shell > header');
    if (!header || header.querySelector('#mobile-header-brand-center')) return;
    const brandWrap = document.createElement('div');
    brandWrap.id = 'mobile-header-brand-center';
    brandWrap.className = 'mobile-header-brand-center lg:hidden';
    brandWrap.setAttribute('aria-label', 'PANTAU SE');
    brandWrap.innerHTML = `
        <img src="https://lh3.googleusercontent.com/d/1iR-F3CTOyqFaBQL0o6VzKHFvKS7Oq1cR"
            onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='https://drive.google.com/thumbnail?id=1iR-F3CTOyqFaBQL0o6VzKHFvKS7Oq1cR&sz=w600';}"
            alt="PANTAU SE" class="mobile-brand-logo-light select-none" draggable="false">
        <span class="mobile-brand-logo-dark select-none">
            <span class="mobile-brand-pantau-text">PANTAU</span>
            <img src="https://lh3.googleusercontent.com/d/1_KcyfAgnSHAVqitfBtZO0gvi_aUNW65F"
                onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='icons/favicon.png';}"
                alt="SE" class="mobile-brand-se-icon select-none" draggable="false">
        </span>
    `;
    header.appendChild(brandWrap);
}

function updateMobileNavigationUi(activeSection = currentSection, activeSub = currentSubSection) {
    ensureMobileHeaderBrandLogo();
    const role = getNormalizedAccessRole();
    const grid = document.getElementById('mobile-bottom-nav-grid');
    const dockEl = document.getElementById('mobile-bottom-nav-dock');
    const backBtnEl = document.getElementById('mobile-subpage-back-btn');
    const isSubMenu = isMobileSubMenuPage(activeSection, activeSub, role);
    const wasDockHidden = dockEl ? dockEl.classList.contains('hidden') : false;

    if (dockEl) dockEl.classList.toggle('hidden', isSubMenu);
    if (backBtnEl) {
        backBtnEl.classList.toggle('hidden', !isSubMenu);
        backBtnEl.classList.toggle('flex', isSubMenu);
    }
    if (document.body) {
        document.body.classList.toggle('is-mobile-subpage', isSubMenu);
    }

    if (grid) {
        const items = getMobileDockItemsForRole(role);
        const teamInfo = getManpowerTeamInfo();
        const overflowSections = ['performa', 'utilitas', 'operasional', 'roster', 'master'];
        const highlightedTab = (role !== 'karyawan' && overflowSections.includes(activeSection))
            ? 'profil'
            : activeSection;

        if (dockEl) {
            dockEl.classList.toggle('is-3-cols', items.length === 3);
            dockEl.classList.toggle('is-4-cols', items.length === 4);
        }

        const signature = `${role}:${teamInfo.team || 'all'}:${items.map(i => i.id).join(',')}`;
        const needsRebuild = _mobDockRenderedSignature !== signature || !grid.querySelector('#mobile-nav-active-pill');

        const gridColsCls = items.length === 3 ? 'grid-cols-3' : (items.length === 4 ? 'grid-cols-4' : 'grid-cols-5');
        grid.className = `relative z-[1] grid ${gridColsCls} items-center gap-0.5`;

        const unreadInfoCount = typeof getUnreadInformasiCount === 'function' ? getUnreadInformasiCount() : 0;

        if (needsRebuild) {
            _mobDockRenderedSignature = signature;
            const buttonsHtml = items.map(item => {
                const isAct = highlightedTab === item.id;
                const onclickCall = item.sub
                    ? `navigateTo('${item.section}', '${item.sub}')`
                    : `navigateTo('${item.section}')`;

                const mobBadgeHtml = item.id === 'informasi'
                    ? `<span id="mobile-informasi-badge" class="${unreadInfoCount > 0 ? 'inline-flex' : 'hidden'} items-center justify-center min-w-[14px] h-[14px] px-1 rounded-full text-[8px] font-bold leading-none absolute -top-1.5 -right-2.5 ${isAct ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'} shadow-xs transition-colors duration-200">${unreadInfoCount > 99 ? '99+' : (unreadInfoCount > 0 ? unreadInfoCount : '')}</span>`
                    : '';

                return `
                    <button type="button" onclick="${onclickCall}" data-mobnav="${item.id}"
                        class="mob-nav-btn ${isAct ? 'is-active' : ''} flex flex-col items-center justify-center py-1.5 px-0.5 rounded-full bg-transparent focus:outline-none">
                        <span class="mob-nav-icon flex items-center justify-center relative">
                            <i class="fa-solid ${item.icon} text-[15.5px]"></i>
                            ${mobBadgeHtml}
                        </span>
                        <span class="mob-nav-label text-[10.5px] font-semibold leading-none mt-1 truncate max-w-full">${escapeHtml(item.label)}</span>
                    </button>
                `;
            }).join('');

            grid.innerHTML = `<div id="mobile-nav-active-pill" aria-hidden="true"></div>${buttonsHtml}`;
            positionMobileNavActivePill(false);
            setTimeout(() => positionMobileNavActivePill(false), 120);
        } else {
            // Update kelas aktif in-place tanpa rebuild DOM agar pill meluncur mulus
            grid.querySelectorAll('.mob-nav-btn[data-mobnav]').forEach(btn => {
                const isAct = btn.getAttribute('data-mobnav') === highlightedTab;
                btn.classList.toggle('is-active', isAct);
            });

            const badgeEl = document.getElementById('mobile-informasi-badge');
            if (badgeEl) {
                const infoActive = highlightedTab === 'informasi';
                badgeEl.classList.toggle('hidden', unreadInfoCount <= 0);
                badgeEl.classList.toggle('inline-flex', unreadInfoCount > 0);
                badgeEl.textContent = unreadInfoCount > 99 ? '99+' : (unreadInfoCount > 0 ? String(unreadInfoCount) : '');
                badgeEl.classList.toggle('bg-white', infoActive);
                badgeEl.classList.toggle('text-gray-900', infoActive);
                badgeEl.classList.toggle('bg-gray-900', !infoActive);
                badgeEl.classList.toggle('text-white', !infoActive);
            }

            if (!isSubMenu) {
                positionMobileNavActivePill(!wasDockHidden);
            }
        }
    }

    // Tombol Sidebar Sub-Menu di Pojok Kanan Atas HP (tampil HANYA jika menu aktif punya sub-menu)
    const subMenus = getSectionSubMenusForRole(activeSection, role);
    const subBtn = document.getElementById('btn-mobile-submenu-drawer');
    if (subBtn) {
        const showBtn = subMenus.length > 0;
        subBtn.classList.toggle('hidden', !showBtn);
        subBtn.classList.toggle('flex', showBtn);
        if (showBtn) {
            const secMeta = getSectionDisplayMeta(activeSection, role);
            subBtn.title = `Sub-menu ${secMeta.title}`;
        }
    }

    // Jika drawer sub-menu sedang terbuka, perbarui isinya agar selalu sinkron
    const drawer = document.getElementById('mobile-submenu-drawer');
    if (drawer && !drawer.classList.contains('hidden')) {
        if (subMenus.length === 0) closeMobileSubmenuDrawer();
        else renderMobileSubmenuDrawerContent(activeSection, activeSub);
    }

    // Tutup tray aksi panah > dan filter slide jika sedang berpindah halaman
    if (typeof closeAllMobileActionGroups === 'function') closeAllMobileActionGroups();
    if (typeof closeMobileFilterDrawer === 'function') closeMobileFilterDrawer(true);
    if (typeof syncMobileActionGroupVisibility === 'function') syncMobileActionGroupVisibility();
    if (typeof syncMobileDockScrollState === 'function') syncMobileDockScrollState();
}

function renderMobileSubmenuDrawerContent(section = currentSection, subSection = currentSubSection) {
    const role = getNormalizedAccessRole();
    const subMenus = getSectionSubMenusForRole(section, role);
    const secMeta = getSectionDisplayMeta(section, role);

    const titleEl = document.getElementById('mobile-submenu-drawer-title');
    const iconEl = document.getElementById('mobile-submenu-drawer-icon');
    const listEl = document.getElementById('mobile-submenu-drawer-list');
    if (!listEl) return;

    if (titleEl) titleEl.textContent = secMeta.title;
    if (iconEl) iconEl.className = `fa-solid ${secMeta.icon} text-teal-600 text-sm`;

    const activeSubKey = section === 'roster' ? activeRosterViewMode : subSection;
    listEl.innerHTML = subMenus.map(sm => {
        const isAct = sm.key === activeSubKey;
        const badgeCount = sm.badgeId ? (document.getElementById(sm.badgeId)?.textContent || '').trim() : '';
        const badgeHtml = (badgeCount && Number(badgeCount) > 0)
            ? `<span class="px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 text-[11px] lg:text-[9px] font-bold">${escapeHtml(badgeCount)}</span>`
            : '';

        return `
            <button type="button" onclick="navigateTo('${section}', '${sm.key}'); closeMobileSubmenuDrawer();"
                class="w-full flex items-center justify-between gap-2.5 px-3.5 py-3 lg:py-2.5 rounded-xl text-[14px] lg:text-xs transition-all text-left ${isAct ? 'bg-teal-50 text-teal-700 font-bold border border-teal-200/80 shadow-2xs' : 'text-gray-700 hover:bg-gray-100 font-medium border border-transparent'}">
                <span class="flex items-center gap-2.5 min-w-0">
                    <span class="w-2 h-2 rounded-full shrink-0 ${isAct ? 'bg-teal-500' : 'bg-gray-300'}"></span>
                    <i class="fa-solid ${sm.icon || 'fa-circle'} w-4 text-center text-[14px] lg:text-[11px] ${isAct ? 'text-teal-600' : 'text-gray-400'} shrink-0"></i>
                    <span class="truncate">${escapeHtml(sm.label)}</span>
                </span>
                ${badgeHtml}
            </button>
        `;
    }).join('');
}

function openMobileSubmenuDrawer() {
    const role = getNormalizedAccessRole();
    const subMenus = getSectionSubMenusForRole(currentSection, role);
    if (!subMenus.length) return;

    renderMobileSubmenuDrawerContent(currentSection, currentSubSection);
    const drawer = document.getElementById('mobile-submenu-drawer');
    const panel = document.getElementById('mobile-submenu-drawer-panel');
    if (drawer) {
        drawer.classList.remove('hidden');
        drawer.classList.add('flex');
        requestAnimationFrame(() => {
            if (panel) panel.classList.remove('translate-x-full');
        });
    }
}

function closeMobileSubmenuDrawer() {
    const drawer = document.getElementById('mobile-submenu-drawer');
    const panel = document.getElementById('mobile-submenu-drawer-panel');
    if (!drawer) return;
    if (panel) panel.classList.add('translate-x-full');
    setTimeout(() => {
        drawer.classList.add('hidden');
        drawer.classList.remove('flex');
    }, 180);
}

/* =====================================================================
 * 3. HALAMAN GLOBAL SEARCHING (MENU, SUB-MENU, & KARYAWAN LINTAS MENU)
 * ===================================================================== */

function getSearchableMenuCatalog(role = getNormalizedAccessRole()) {
    const teamInfo = getManpowerTeamInfo();
    const items = [
        { title: 'Beranda', parent: 'Menu Utama', keywords: 'beranda informasi pengumuman safety alert obrolan chat', icon: 'fa-house', action: () => navigateTo('informasi') }
    ];
    if (teamInfo.canAccessKpi) {
        items.push(
            { title: 'KPI SE', parent: 'Dashboard', keywords: 'dashboard kpi se performa unit lubetruck watertruck washing ua', icon: 'fa-gauge-high', action: () => navigateTo('dashboard', 'kpi-se') }
        );
    }

    if (role !== 'karyawan') {
        items.push(
            { title: 'KPI Pengawas', parent: 'Dashboard', keywords: 'dashboard kpi pengawas gl group leader sap closing sqi', icon: 'fa-user-tie', action: () => navigateTo('dashboard', 'kpi-pengawas') },
            { title: 'Dokumen Analisis', parent: 'Dashboard', keywords: 'dashboard dokumen analisis early warning expired permit bib tia mcu sio', icon: 'fa-file-shield', action: () => navigateTo('dashboard', 'dokumen-analisis') },
            { title: 'Data Manpower', parent: 'Menu Utama', keywords: 'data manpower karyawan pegawai permit bib tia mcu lototo simpol sio ketinggian', icon: 'fa-id-card-clip', action: () => navigateTo('manpower') },
            { title: 'Data ATR (Monitoring)', parent: 'Performa Manpower', keywords: 'performa data atr monitoring bapak asuh grade', icon: 'fa-clipboard-check', action: () => { navigateTo('performa', 'atr'); if (typeof switchAtrSubView === 'function') switchAtrSubView('monitoring'); } },
            { title: 'ATR Weekly', parent: 'Performa Manpower → Data ATR', keywords: 'atr weekly mingguan week', icon: 'fa-calendar-week', action: () => { navigateTo('performa', 'atr'); if (typeof switchAtrSubView === 'function') switchAtrSubView('weekly'); } },
            { title: 'ATR Monthly', parent: 'Performa Manpower → Data ATR', keywords: 'atr monthly bulanan tahunan pembinaan', icon: 'fa-calendar-days', action: () => { navigateTo('performa', 'atr'); if (typeof switchAtrSubView === 'function') switchAtrSubView('monthly'); } },
            { title: 'Riwayat Punishment', parent: 'Performa Manpower → Data ATR', keywords: 'punishment cc st sp1 sp2 sp3 phk pembinaan eviden foto', icon: 'fa-gavel', action: () => { navigateTo('performa', 'atr'); if (typeof switchAtrSubView === 'function') switchAtrSubView('punishment'); } },
            { title: 'Data Absensi Harian', parent: 'Performa Manpower', keywords: 'absensi harian cekin telat nc sakit izin cuti', icon: 'fa-user-clock', action: () => navigateTo('performa', 'absensi') },
            { title: 'Input KPI Pengawas', parent: 'Performa Manpower', keywords: 'input kpi pengawas gl sap sqi closing rate', icon: 'fa-pen-to-square', action: () => navigateTo('performa', 'input-kpi-pengawas') },
            { title: 'HM & UA', parent: 'Utilitas & Operasi Unit', keywords: 'hm ua hour meter utilitas availability daily weekly mtd', icon: 'fa-stopwatch', action: () => navigateTo('utilitas', 'hm') },
            { title: 'Rental BIB', parent: 'Utilitas & Operasi Unit', keywords: 'rental bib tagihan hm charge rate', icon: 'fa-file-invoice-dollar', action: () => navigateTo('utilitas', 'rental') },
            { title: 'Time Frame Big Crane', parent: 'Utilitas & Operasi Unit', keywords: 'time frame big crane schedule aktual', icon: 'fa-tower-observation', action: () => navigateTo('utilitas', 'crane') },
            { title: 'Data Komisioning Unit', parent: 'Utilitas & Operasi Unit', keywords: 'komisioning unit bib tia tma alat berat', icon: 'fa-truck-monster', action: () => navigateTo('utilitas', 'komisioning') },
            { title: 'Lubetruck / Watertruck', parent: 'Operasional SE', keywords: 'operasional lubetruck watertruck lt wt washing greasing', icon: 'fa-oil-can', action: () => navigateTo('operasional', 'lt-wt') },
            { title: 'Lifting', parent: 'Operasional SE', keywords: 'operasional lifting wo crane rigger lowboy', icon: 'fa-dolly', action: () => navigateTo('operasional', 'lifting') }
        );
    }

    // Roster SE (semua role)
    items.push(
        { title: 'Roster ALL', parent: 'Roster SE', keywords: 'roster all jadwal bulanan shift dws nws off pic', icon: 'fa-table-cells', action: () => navigateTo('roster', 'roster-all') },
        { title: 'Roster Personal', parent: 'Roster SE', keywords: 'roster personal kalender bulanan individu', icon: 'fa-calendar-day', action: () => navigateTo('roster', 'roster-personal') },
        { title: 'Roster Daily', parent: 'Roster SE', keywords: 'roster daily harian settingan ltwt lifting driver spi', icon: 'fa-clipboard-list', action: () => navigateTo('roster', 'roster-daily') }
    );

    // Sub-tab kategori di Roster ALL
    if (typeof ROSTER_SUBMENU_CONFIG !== 'undefined') {
        Object.entries(ROSTER_SUBMENU_CONFIG).forEach(([key, cfg]) => {
            if (key === 'all') return;
            if (teamInfo.isManpower && Array.isArray(teamInfo.allowedRosterSubTabs) && !teamInfo.allowedRosterSubTabs.includes(key)) return;
            items.push({
                title: `Roster ${cfg.label}`,
                parent: 'Roster SE → Roster ALL',
                keywords: `roster ${cfg.label.toLowerCase()} ${key}`,
                icon: 'fa-calendar-check',
                action: () => navigateTo('roster', key)
            });
        });
    }

    // Master Data (Khusus Admin)
    if (role === 'admin') {
        items.push(
            { title: 'Master Nama Manpower', parent: 'Master Data', keywords: 'master data manpower karyawan password', icon: 'fa-users', action: () => navigateTo('master', 'manpower') },
            { title: 'Master Jabatan', parent: 'Master Data', keywords: 'master data jabatan role posisi', icon: 'fa-briefcase', action: () => navigateTo('master', 'jabatan') },
            { title: 'Master Perusahaan', parent: 'Master Data', keywords: 'master data perusahaan kontraktor ppa bjm srj', icon: 'fa-building', action: () => navigateTo('master', 'perusahaan') },
            { title: 'Master Unit, HM Charge & Rental Rate', parent: 'Master Data', keywords: 'master data unit hm charge rate rental', icon: 'fa-truck-monster', action: () => navigateTo('master', 'unit') },
            { title: 'Master Kode Roster', parent: 'Master Data', keywords: 'master data kode roster dws nws off cuti mcu', icon: 'fa-calendar-check', action: () => navigateTo('master', 'kode-roster') },
            { title: 'Master Kode SPI', parent: 'Master Data', keywords: 'master data kode spi pengawas operator', icon: 'fa-shield', action: () => navigateTo('master', 'kode-spi') },
            { title: 'Master Tanggal Merah', parent: 'Master Data', keywords: 'master data tanggal merah tgl merah libur nasional lembur indeks 25', icon: 'fa-calendar-xmark', action: () => navigateTo('master', 'tgl-merah') }
        );
    }

    if (!isDesktopViewport() || role === 'karyawan') {
        items.push(
            { title: 'Profil Akun', parent: 'Menu Utama', keywords: 'profil akun keluar logout menu lainnya', icon: 'fa-user', action: () => navigateTo('profil') }
        );
    }

    return items;
}

let lastGlobalSearchMenuActions = [];

function triggerGlobalSearchMenuAction(idx) {
    const fn = lastGlobalSearchMenuActions[idx];
    if (typeof fn === 'function') fn();
}

function jumpSearchToManpower(nrp) {
    navigateTo('manpower');
    const inp = document.getElementById('manpower-search');
    if (inp) { inp.value = nrp || ''; renderManpowerTable(true); }
}

function jumpSearchToAtr(nrp, subView = 'monitoring') {
    navigateTo('performa', 'atr');
    if (typeof switchAtrSubView === 'function') switchAtrSubView(subView);
    const inputId = subView === 'weekly'
        ? 'atr-weekly-search'
        : (subView === 'monthly'
            ? 'atr-monthly-search'
            : (subView === 'punishment' ? 'punishment-history-search' : 'atr-monitoring-search'));
    const inp = document.getElementById(inputId);
    if (inp) {
        inp.value = nrp || '';
        if (subView === 'weekly' && typeof renderAtrWeeklyTable === 'function') renderAtrWeeklyTable();
        else if (subView === 'monthly' && typeof renderAtrMonthlyTable === 'function') renderAtrMonthlyTable();
        else if (subView === 'punishment' && typeof renderPunishmentHistoryTable === 'function') renderPunishmentHistoryTable();
        else if (typeof renderPerformaManpower === 'function') renderPerformaManpower('atr-monitoring');
    }
}

function jumpSearchToAbsensi(nrp) {
    navigateTo('performa', 'absensi');
    const inp = document.getElementById('absensi-monitoring-search');
    if (inp) { inp.value = nrp || ''; inp.dispatchEvent(new Event('input', { bubbles: true })); }
}

function jumpSearchToRosterAll(nrp) {
    navigateTo('roster', 'all');
    const inp = document.getElementById('roster-search');
    if (inp) { inp.value = nrp || ''; inp.dispatchEvent(new Event('input', { bubbles: true })); }
}

function jumpSearchToRosterPersonal(mpId) {
    const mp = manpowerState.find(m => Number(m.id) === Number(mpId));
    navigateTo('roster', 'roster-personal');
    const searchEl = document.getElementById('roster-personal-search');
    if (searchEl) searchEl.value = '';
    const matchRow = mp
        ? rosterState.find(r => String(r.nrp).trim().toLowerCase() === String(mp.nrp).trim().toLowerCase())
        : null;
    if (matchRow && typeof isRosterRowInMonth === 'function' && typeof getLatestRosterMonthForRow === 'function') {
        const mSel = document.getElementById('roster-personal-month');
        const ySel = document.getElementById('roster-personal-year');
        const curYm = `${ySel?.value || '2026'}-${mSel?.value ?? '10'}`;
        if (!isRosterRowInMonth(matchRow, curYm)) {
            const latest = getLatestRosterMonthForRow(matchRow);
            if (latest && mSel && ySel) {
                if (!Array.from(ySel.options).some(o => Number(o.value) === latest.year)) {
                    const opt = document.createElement('option');
                    opt.value = String(latest.year);
                    opt.textContent = String(latest.year);
                    ySel.appendChild(opt);
                }
                mSel.value = String(latest.monthIdx);
                ySel.value = String(latest.year);
            }
        }
    }
    if (typeof populateRosterPersonalSelect === 'function') populateRosterPersonalSelect(false);
    const sel = document.getElementById('roster-personal-person');
    if (sel && matchRow) {
        sel.value = String(matchRow.id);
    }
    if (typeof renderRosterPersonalCalendar === 'function') renderRosterPersonalCalendar();
}

function onGlobalSearchInput(inputEl) {
    const clearBtn = document.getElementById('btn-global-search-clear');
    const rawVal = String(inputEl?.value ?? document.getElementById('global-search-input')?.value ?? '').trim();
    if (clearBtn) clearBtn.classList.toggle('hidden', !rawVal);
    if (typeof scheduleDebouncedSearch === 'function') {
        scheduleDebouncedSearch('global-search', () => renderGlobalSearchResults(), inputEl, 140);
    } else {
        renderGlobalSearchResults();
    }
}

function clearGlobalSearchInput() {
    const inp = document.getElementById('global-search-input');
    if (inp) {
        inp.value = '';
        inp.focus();
    }
    renderGlobalSearchResults();
}

function renderGlobalSearchSection() {
    renderGlobalSearchResults();
    setTimeout(() => {
        const inp = document.getElementById('global-search-input');
        if (inp && window.innerWidth >= 1024) inp.focus();
    }, 30);
}

function renderGlobalSearchResults() {
    const container = document.getElementById('global-search-results');
    const clearBtn = document.getElementById('btn-global-search-clear');
    const rawQuery = String(document.getElementById('global-search-input')?.value || '').trim();
    const query = rawQuery.toLowerCase();
    if (clearBtn) clearBtn.classList.toggle('hidden', !rawQuery);
    if (!container) return;

    const role = getNormalizedAccessRole();
    const catalog = getSearchableMenuCatalog(role);
    lastGlobalSearchMenuActions = [];

    // Jika belum mengetik -> tampilkan pintasan cepat menu & panduan pencarian
    if (!query) {
        const quickMenu = catalog.slice(0, 12);
        const quickChipsHtml = quickMenu.map(item => {
            const idx = lastGlobalSearchMenuActions.push(item.action) - 1;
            return `
                <button type="button" onclick="triggerGlobalSearchMenuAction(${idx})"
                    class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white hover:bg-teal-50/70 border border-gray-200 hover:border-teal-300 text-left transition-all shadow-2xs">
                    <span class="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                        <i class="fa-solid ${item.icon} text-xs"></i>
                    </span>
                    <div class="min-w-0">
                        <p class="text-[11px] font-bold text-gray-800 truncate">${escapeHtml(item.title)}</p>
                        <p class="text-[9px] text-gray-400 truncate">${escapeHtml(item.parent)}</p>
                    </div>
                </button>
            `;
        }).join('');

        container.innerHTML = `
            <div class="space-y-3">
                <div class="p-3 rounded-xl bg-teal-50/70 border border-teal-200/80 flex items-start gap-2.5">
                    <i class="fa-solid fa-lightbulb text-teal-600 mt-0.5 text-xs shrink-0"></i>
                    <p class="text-[10.5px] text-teal-900 leading-relaxed">
                        Ketik <strong>nama menu / sub-menu</strong> (mis. <em>ATR</em>, <em>Lifting</em>, <em>Roster Daily</em>, <em>HM</em>) atau ketik <strong>nama / NRP karyawan</strong> untuk langsung melihat data karyawan di masing-masing menu.
                    </p>
                </div>
                <div>
                    <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Pintasan Menu Cepat</p>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        ${quickChipsHtml}
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // 1. Cari Menu & Sub-Menu
    const matchedMenus = catalog.filter(item =>
        `${item.title} ${item.parent} ${item.keywords}`.toLowerCase().includes(query)
    );

    // 2. Cari Karyawan di Masing-Masing Menu
    const mpList = (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState)) ? manpowerState : [];
    const matchedEmployees = mpList.filter(mp =>
        typeof matchesManpowerSearchQuery === 'function'
            ? matchesManpowerSearchQuery(mp, rawQuery)
            : `${mp.nrp || ''} ${mp.nama || ''} ${mp.jabatan || ''} ${mp.perusahaan || ''} ${mp.domisili || ''}`.toLowerCase().includes(query)
    ).slice(0, 40);

    if (!matchedMenus.length && !matchedEmployees.length) {
        container.innerHTML = `
            <div class="py-12 px-4 text-center space-y-2 bg-white rounded-xl border border-gray-200">
                <div class="w-10 h-10 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                    <i class="fa-solid fa-magnifying-glass text-sm"></i>
                </div>
                <p class="text-xs font-bold text-gray-700">Tidak ada hasil untuk "${escapeHtml(rawQuery)}"</p>
                <p class="text-[10px] text-gray-400">Coba kata kunci menu lain atau masukkan nama / NRP karyawan.</p>
            </div>
        `;
        return;
    }

    let html = '';

    if (matchedMenus.length > 0) {
        const menuCards = matchedMenus.map(item => {
            const idx = lastGlobalSearchMenuActions.push(item.action) - 1;
            return `
                <button type="button" onclick="triggerGlobalSearchMenuAction(${idx})"
                    class="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white hover:bg-teal-50/60 border border-gray-200 hover:border-teal-300 text-left transition-all shadow-2xs">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                            <i class="fa-solid ${item.icon} text-xs"></i>
                        </span>
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-gray-800 truncate">${escapeHtml(item.title)}</p>
                            <p class="text-[9.5px] text-gray-400 truncate">${escapeHtml(item.parent)}</p>
                        </div>
                    </div>
                    <i class="fa-solid fa-chevron-right text-[10px] text-gray-300 shrink-0"></i>
                </button>
            `;
        }).join('');

        html += `
            <div class="space-y-2">
                <div class="flex items-center justify-between">
                    <p class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Menu &amp; Sub-Menu (${matchedMenus.length})</p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${menuCards}
                </div>
            </div>
        `;
    }

    if (matchedEmployees.length > 0) {
        const empCards = matchedEmployees.map(mp => {
            const nrpSafe = escapeJsString(mp.nrp || '');
            const rosterRow = (typeof rosterState !== 'undefined' && Array.isArray(rosterState))
                ? rosterState.find(r => String(r.nrp || '').trim().toLowerCase() === String(mp.nrp || '').trim().toLowerCase())
                : null;
            const punishCount = (typeof punishmentHistoryState !== 'undefined' && Array.isArray(punishmentHistoryState))
                ? punishmentHistoryState.filter(p => Number(p.mpId) === Number(mp.id) || String(p.nrp || '').trim().toLowerCase() === String(mp.nrp || '').trim().toLowerCase()).length
                : 0;
            const empRoleLower = String(mp.jabatan || '').trim().toLowerCase();
            const isGlEmp = empRoleLower.includes('group leader') || empRoleLower === 'gl' || empRoleLower.startsWith('gl ') || empRoleLower.includes('pengawas') || empRoleLower.includes('section') || /\bsec\.?\s*head\b/.test(empRoleLower);
            const outTag = (typeof isPersonOutOfRoster === 'function' && isPersonOutOfRoster(mp))
                ? ' <span class="text-red-600 font-bold">(out)</span>'
                : '';

            const menuPills = [];
            if (role !== 'karyawan') {
                menuPills.push(`
                    <button type="button" onclick="openManpowerDetailModal(${Number(mp.id)})"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-600 text-teal-700 hover:text-white border border-teal-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-id-card text-[9px]"></i>
                        <span>Detail Manpower</span>
                    </button>
                    <button type="button" onclick="jumpSearchToManpower('${nrpSafe}')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-id-card-clip text-teal-600 text-[9px]"></i>
                        <span>Data Manpower</span>
                    </button>
                    <button type="button" onclick="jumpSearchToAtr('${nrpSafe}', 'monitoring')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-clipboard-check text-emerald-600 text-[9px]"></i>
                        <span>Data ATR</span>
                    </button>
                    <button type="button" onclick="jumpSearchToAtr('${nrpSafe}', 'monthly')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-calendar-days text-indigo-600 text-[9px]"></i>
                        <span>ATR Monthly</span>
                    </button>
                    <button type="button" onclick="jumpSearchToAbsensi('${nrpSafe}')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-user-clock text-sky-600 text-[9px]"></i>
                        <span>Absensi</span>
                    </button>
                `);
            }

            if (rosterRow) {
                const unitNote = rosterRow.unit && rosterRow.unit !== '-' ? ` · ${rosterRow.unit}` : '';
                menuPills.push(`
                    <button type="button" onclick="jumpSearchToRosterAll('${nrpSafe}')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-table-cells text-teal-600 text-[9px]"></i>
                        <span>Roster ALL${escapeHtml(unitNote)}</span>
                    </button>
                    <button type="button" onclick="jumpSearchToRosterPersonal(${Number(mp.id)})"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-calendar-day text-emerald-600 text-[9px]"></i>
                        <span>Roster Personal</span>
                    </button>
                `);
            }

            if (role !== 'karyawan' && isGlEmp) {
                menuPills.push(`
                    <button type="button" onclick="navigateTo('dashboard', 'kpi-pengawas')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-chart-line text-[9px]"></i>
                        <span>KPI Pengawas</span>
                    </button>
                `);
            }

            if (role !== 'karyawan' && punishCount > 0) {
                menuPills.push(`
                    <button type="button" onclick="jumpSearchToAtr('${nrpSafe}', 'punishment')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-gavel text-[9px]"></i>
                        <span>Punishment (${punishCount})</span>
                    </button>
                `);
            }

            if (role === 'admin') {
                menuPills.push(`
                    <button type="button" onclick="navigateTo('master', 'manpower')"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 text-[10px] font-semibold transition-colors">
                        <i class="fa-solid fa-database text-[9px]"></i>
                        <span>Master Data</span>
                    </button>
                `);
            }

            return `
                <div class="p-3.5 rounded-xl bg-white border border-gray-200 shadow-2xs space-y-2.5">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="w-9 h-9 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                ${escapeHtml(typeof buildInitialsFromName === 'function' ? buildInitialsFromName(mp.nama) : String(mp.nama || 'SE').slice(0, 2).toUpperCase())}
                            </div>
                            <div class="min-w-0">
                                <p class="text-xs font-bold text-gray-900 truncate">${escapeHtml(mp.nama)}${outTag}</p>
                                <p class="text-[10px] text-gray-500 truncate">
                                    <span class="font-mono text-teal-700 font-semibold">${escapeHtml(mp.nrp)}</span>
                                    · ${escapeHtml(mp.jabatan || '-')} · ${escapeHtml(mp.perusahaan || '-')}
                                </p>
                            </div>
                        </div>
                        ${rosterRow ? `<span class="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold shrink-0">Di Roster</span>` : ''}
                    </div>
                    <div>
                        <p class="text-[9px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">Buka di Menu:</p>
                        <div class="flex flex-wrap gap-1.5">
                            ${menuPills.join('')}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        html += `
            <div class="space-y-2">
                <p class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Karyawan Ditemukan (${matchedEmployees.length})</p>
                <div class="space-y-2">
                    ${empCards}
                </div>
            </div>
        `;
    }

    container.innerHTML = `<div class="space-y-4">${html}</div>`;
}

/* =====================================================================
 * 4. HALAMAN PROFIL (AKUN + MENU SISA BER-DROPDOWN UNTUK ADMIN/GL/SECTION)
 * ===================================================================== */

function toggleProfilMenuDropdown(menuKey) {
    profilMenuOpenState[menuKey] = !profilMenuOpenState[menuKey];
    const subEl = document.getElementById(`profil-submenu-${menuKey}`);
    const chevEl = document.getElementById(`profil-chevron-${menuKey}`);
    const isOpen = Boolean(profilMenuOpenState[menuKey]);
    if (subEl) subEl.classList.toggle('hidden', !isOpen);
    if (chevEl) chevEl.classList.toggle('rotate-90', isOpen);
}

function getProfilOverflowMenuGroups(role = getNormalizedAccessRole()) {
    if (role === 'karyawan') return [];

    const groups = [
        {
            key: 'performa',
            title: 'Performa Manpower',
            icon: 'fa-chart-line',
            iconBg: 'bg-emerald-50 text-emerald-600',
            subMenus: getSectionSubMenusForRole('performa', role)
        },
        {
            key: 'utilitas',
            title: 'Utilitas & Operasi Unit',
            icon: 'fa-gears',
            iconBg: 'bg-sky-50 text-sky-600',
            subMenus: getSectionSubMenusForRole('utilitas', role)
        },
        {
            key: 'operasional',
            title: 'Operasional SE',
            icon: 'fa-truck-fast',
            iconBg: 'bg-amber-50 text-amber-600',
            subMenus: getSectionSubMenusForRole('operasional', role)
        },
        {
            key: 'roster',
            title: 'Roster SE',
            icon: 'fa-calendar-days',
            iconBg: 'bg-teal-50 text-teal-600',
            subMenus: getSectionSubMenusForRole('roster', role)
        }
    ];

    if (role === 'admin') {
        groups.push({
            key: 'master',
            title: 'Master Data',
            icon: 'fa-database',
            iconBg: 'bg-purple-50 text-purple-600',
            subMenus: getSectionSubMenusForRole('master', role)
        });
    }

    return groups;
}

/* =====================================================================
 * 4A. PENYIMPANAN FOTO PROFIL LOKAL PERMANEN (KHUSUS PERANGKAT KARYAWAN)
 *     - Dual-layer: localStorage (instan) + IndexedDB (tahan lama)
 *     - Tidak di-upload ke server; tetap ada sampai diganti / uninstall app
 * ===================================================================== */

const PANTAU_PROFILE_PHOTO_LS_KEY = 'pantau_se_profile_photos_v1';
const PANTAU_PROFILE_PHOTO_IDB_NAME = 'PantauSE_ProfilePhotoDB';
const PANTAU_PROFILE_PHOTO_IDB_STORE = 'photos';
const _pantauProfilePhotoMemCache = new Map();

function getProfilePhotoStorageKey(actor = null) {
    const a = actor || (typeof getCurrentRosterActor === 'function' ? getCurrentRosterActor() : null);
    const session = typeof getPantauAuthSession === 'function' ? getPantauAuthSession() : null;
    const nrp = String(a?.nrp || session?.nrp || '').trim().toLowerCase();
    if (nrp && nrp !== 'admin') return `nrp:${nrp}`;
    const pKey = String(session?.profileKey || a?.profileKey || 'admin').trim().toLowerCase();
    return `key:${pKey || 'admin'}`;
}

function readLocalProfilePhotoMap() {
    try {
        const raw = localStorage.getItem(PANTAU_PROFILE_PHOTO_LS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
        return {};
    }
}

function readLocalProfilePhotoSync(storageKey) {
    if (!storageKey) return '';
    if (_pantauProfilePhotoMemCache.has(storageKey)) {
        return _pantauProfilePhotoMemCache.get(storageKey) || '';
    }
    const map = readLocalProfilePhotoMap();
    const val = typeof map[storageKey] === 'string' ? map[storageKey] : '';
    if (val) _pantauProfilePhotoMemCache.set(storageKey, val);
    return val;
}

function writeLocalProfilePhotoLS(storageKey, dataUrl) {
    try {
        const map = readLocalProfilePhotoMap();
        if (dataUrl) map[storageKey] = dataUrl;
        else delete map[storageKey];
        localStorage.setItem(PANTAU_PROFILE_PHOTO_LS_KEY, JSON.stringify(map));
    } catch (_) {
        /* fallback tetap tersimpan di IndexedDB */
    }
}

function openProfilePhotoIdb() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB tidak tersedia'));
            return;
        }
        const req = indexedDB.open(PANTAU_PROFILE_PHOTO_IDB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(PANTAU_PROFILE_PHOTO_IDB_STORE)) {
                db.createObjectStore(PANTAU_PROFILE_PHOTO_IDB_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB foto profil'));
    });
}

async function readLocalProfilePhotoFromIdb(storageKey) {
    if (!storageKey) return '';
    try {
        const db = await openProfilePhotoIdb();
        return await new Promise((resolve) => {
            const tx = db.transaction(PANTAU_PROFILE_PHOTO_IDB_STORE, 'readonly');
            const req = tx.objectStore(PANTAU_PROFILE_PHOTO_IDB_STORE).get(storageKey);
            req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : '');
            req.onerror = () => resolve('');
        });
    } catch (_) {
        return '';
    }
}

async function saveLocalProfilePhoto(storageKey, dataUrl) {
    if (!storageKey) return;
    _pantauProfilePhotoMemCache.set(storageKey, dataUrl || '');
    writeLocalProfilePhotoLS(storageKey, dataUrl);
    try {
        const db = await openProfilePhotoIdb();
        await new Promise((resolve) => {
            const tx = db.transaction(PANTAU_PROFILE_PHOTO_IDB_STORE, 'readwrite');
            const store = tx.objectStore(PANTAU_PROFILE_PHOTO_IDB_STORE);
            if (dataUrl) store.put(dataUrl, storageKey);
            else store.delete(storageKey);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
    } catch (_) {
        /* localStorage tetap menyimpan salinan */
    }
    try {
        if (navigator.storage && typeof navigator.storage.persist === 'function') {
            navigator.storage.persist().catch(() => { });
        }
    } catch (_) { /* ignore */ }
}

function compressProfileImageFile(file, maxSize = 360, quality = 0.84) {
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
                    const side = Math.min(img.width, img.height);
                    const sx = Math.max(0, (img.width - side) / 2);
                    const sy = Math.max(0, (img.height - side) / 2);
                    const outSize = Math.min(maxSize, side || maxSize);
                    const canvas = document.createElement('canvas');
                    canvas.width = outSize;
                    canvas.height = outSize;
                    const ctx = canvas.getContext('2d');
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, sx, sy, side, side, 0, 0, outSize, outSize);
                    const dataUrl = canvas.toDataURL('image/jpeg', quality);
                    resolve(dataUrl);
                } catch (err) {
                    reject(err);
                }
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function syncSidebarUserAvatarPhoto() {
    const sideAvatar = document.getElementById('sidebar-user-avatar');
    if (!sideAvatar) return;
    const session = typeof getPantauAuthSession === 'function' ? getPantauAuthSession() : null;
    const storageKey = getProfilePhotoStorageKey();
    const applyPhoto = (photoUrl) => {
        if (photoUrl) {
            sideAvatar.innerHTML = `<img src="${photoUrl}" alt="Foto Profil" class="w-full h-full object-cover rounded-full">`;
            sideAvatar.classList.add('overflow-hidden', 'p-0');
        } else {
            const initials = session?.avatar || (typeof buildInitialsFromName === 'function' ? buildInitialsFromName(session?.nama || 'SE') : 'SE');
            sideAvatar.textContent = initials;
            sideAvatar.classList.remove('overflow-hidden', 'p-0');
        }
    };
    const syncPhoto = readLocalProfilePhotoSync(storageKey);
    applyPhoto(syncPhoto);
    if (!syncPhoto) {
        readLocalProfilePhotoFromIdb(storageKey).then((idbPhoto) => {
            if (idbPhoto) {
                _pantauProfilePhotoMemCache.set(storageKey, idbPhoto);
                writeLocalProfilePhotoLS(storageKey, idbPhoto);
                applyPhoto(idbPhoto);
            }
        });
    }
}

function getActiveProfileDataContext() {
    const actor = (typeof getCurrentRosterActor === 'function')
        ? getCurrentRosterActor()
        : { type: 'karyawan', nrp: '', nama: 'Pengguna', jabatan: '' };
    const session = typeof getPantauAuthSession === 'function' ? getPantauAuthSession() : null;
    const nrpRaw = String(actor.nrp || session?.nrp || '').trim();
    const matchedMp = (typeof manpowerState !== 'undefined' && Array.isArray(manpowerState) && nrpRaw && nrpRaw.toUpperCase() !== 'ADMIN')
        ? manpowerState.find(m => String(m.nrp || '').trim().toLowerCase() === nrpRaw.toLowerCase())
        : null;

    const isMpAccount = Boolean(matchedMp) || Boolean(nrpRaw && nrpRaw.toUpperCase() !== 'ADMIN');
    const nama = String(matchedMp?.nama || actor.nama || session?.nama || 'Pengguna').trim();
    const jabatan = String(matchedMp?.jabatan || actor.jabatan || session?.jabatan || '').trim();
    const perusahaan = String(matchedMp?.perusahaan || session?.perusahaan || '').trim();
    const domisili = String(matchedMp?.domisili || session?.domisili || '').trim();
    const kontak = String(matchedMp?.kontak || session?.kontak || '').trim();
    const email = String(matchedMp?.email || session?.email || '').trim();
    const storageKey = getProfilePhotoStorageKey(actor);

    return {
        actor,
        session,
        matchedMp,
        isMpAccount,
        nrp: nrpRaw,
        nama,
        jabatan,
        perusahaan,
        domisili,
        kontak,
        email,
        storageKey
    };
}

function triggerProfilPhotoPicker() {
    const input = document.getElementById('profil-photo-file-input');
    if (!input) return;
    input.value = '';
    input.click();
}

function updateProfilModalPhotoPreview(photoUrl) {
    const prevEl = document.getElementById('profil-modal-avatar-preview');
    const removeBtn = document.getElementById('btn-profil-remove-photo');
    if (prevEl) {
        if (photoUrl) {
            prevEl.innerHTML = `<img src="${photoUrl}" alt="Foto Profil" class="w-full h-full object-cover rounded-full">`;
        } else {
            prevEl.innerHTML = `<i class="fa-solid fa-user-tie text-2xl"></i>`;
        }
    }
    if (removeBtn) {
        removeBtn.classList.toggle('hidden', !photoUrl);
    }
}

async function handleProfilPhotoSelected(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    try {
        const compressedDataUrl = await compressProfileImageFile(file, 360, 0.85);
        const ctx = getActiveProfileDataContext();
        await saveLocalProfilePhoto(ctx.storageKey, compressedDataUrl);
        updateProfilModalPhotoPreview(compressedDataUrl);
        syncSidebarUserAvatarPhoto();
        if (currentSection === 'profil') renderProfilSection();
        if (typeof showToast === 'function') {
            showToast('Foto profil berhasil diperbarui & disimpan di cache lokal perangkat.', 'success');
        }
    } catch (err) {
        console.error('Gagal memproses foto profil:', err);
        if (typeof showToast === 'function') {
            showToast(err?.message || 'Gagal memproses foto profil. Coba pilih gambar lain.', 'error');
        }
    } finally {
        if (event?.target) event.target.value = '';
    }
}

async function handleRemoveProfilPhoto() {
    const ctx = getActiveProfileDataContext();
    await saveLocalProfilePhoto(ctx.storageKey, '');
    updateProfilModalPhotoPreview('');
    syncSidebarUserAvatarPhoto();
    if (currentSection === 'profil') renderProfilSection();
    if (typeof showToast === 'function') {
        showToast('Foto profil lokal dihapus.', 'info');
    }
}

function setProfilEditError(msg = '') {
    const box = document.getElementById('profil-edit-error-box');
    const txt = document.getElementById('profil-edit-error-text');
    if (!box || !txt) return;
    if (msg) {
        txt.textContent = msg;
        box.classList.remove('hidden');
    } else {
        txt.textContent = '';
        box.classList.add('hidden');
    }
}

function openProfilEditContactModal() {
    const modal = document.getElementById('modal-profil-edit-contact');
    if (!modal) return;
    const ctx = getActiveProfileDataContext();
    setProfilEditError('');

    const nameEl = document.getElementById('profil-edit-readonly-name');
    const metaEl = document.getElementById('profil-edit-readonly-meta');
    const kontakInp = document.getElementById('profil-edit-kontak');
    const emailInp = document.getElementById('profil-edit-email');
    const fieldsWrap = document.getElementById('profil-edit-contact-fields');
    const saveBtn = document.getElementById('btn-save-profil-contact');

    if (nameEl) nameEl.textContent = ctx.nama || 'Pengguna';
    const metaParts = [];
    if (ctx.nrp && ctx.nrp.toUpperCase() !== 'ADMIN') metaParts.push(`NRP: ${ctx.nrp}`);
    if (ctx.jabatan) metaParts.push(ctx.jabatan);
    if (ctx.perusahaan) metaParts.push(ctx.perusahaan);
    if (ctx.domisili) metaParts.push(ctx.domisili);
    if (metaEl) metaEl.textContent = metaParts.join(' • ') || 'Support Equipment';

    if (kontakInp) kontakInp.value = ctx.kontak || '';
    if (emailInp) emailInp.value = ctx.email || '';

    // Untuk akun Admin bawaan tanpa record MP, tetap tampilkan edit foto & kontak lokal; untuk MP simpan juga ke Supabase
    if (fieldsWrap) fieldsWrap.classList.remove('hidden');
    if (saveBtn) saveBtn.disabled = false;

    const currentPhoto = readLocalProfilePhotoSync(ctx.storageKey);
    updateProfilModalPhotoPreview(currentPhoto);
    if (!currentPhoto) {
        readLocalProfilePhotoFromIdb(ctx.storageKey).then((idbPhoto) => {
            if (idbPhoto) {
                _pantauProfilePhotoMemCache.set(ctx.storageKey, idbPhoto);
                writeLocalProfilePhotoLS(ctx.storageKey, idbPhoto);
                updateProfilModalPhotoPreview(idbPhoto);
            }
        });
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeProfilEditContactModal() {
    const modal = document.getElementById('modal-profil-edit-contact');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    setProfilEditError('');
}

async function handleSaveProfilContact(event) {
    if (event) event.preventDefault();
    setProfilEditError('');

    const kontakRaw = String(document.getElementById('profil-edit-kontak')?.value || '').trim();
    const emailRaw = String(document.getElementById('profil-edit-email')?.value || '').trim();

    if (kontakRaw && !/^[0-9+\-\s()]{6,20}$/.test(kontakRaw)) {
        setProfilEditError('Format No HP tidak valid. Gunakan angka (contoh: 085828006588).');
        return;
    }
    if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
        setProfilEditError('Format email tidak valid. Contoh: nama@perusahaan.com');
        return;
    }

    const saveBtn = document.getElementById('btn-save-profil-contact');
    const saveLbl = document.getElementById('btn-save-profil-contact-label');
    if (saveBtn) saveBtn.disabled = true;
    if (saveLbl) saveLbl.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin mr-1"></i>Menyimpan...';

    try {
        const ctx = getActiveProfileDataContext();

        // 1. Update di state manpowerState bila akun terdaftar sebagai MP
        if (ctx.matchedMp) {
            ctx.matchedMp.kontak = kontakRaw;
            ctx.matchedMp.email = emailRaw;
        }

        // 2. Update sesi login permanen (localStorage + IndexedDB)
        if (ctx.session) {
            ctx.session.kontak = kontakRaw;
            ctx.session.email = emailRaw;
            if (typeof persistAuthSession === 'function') {
                await persistAuthSession(ctx.session);
            }
        }

        // 3. Sinkronkan HANYA kolom kontak & email ke Supabase untuk akun MP
        if (ctx.isMpAccount && ctx.nrp && typeof isSupabaseConfigured === 'function' && isSupabaseConfigured() && typeof getPantauSeConfig === 'function') {
            try {
                const cfg = getPantauSeConfig();
                const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/manpower?nrp=eq.${encodeURIComponent(ctx.nrp)}`, {
                    method: 'PATCH',
                    headers: {
                        apikey: cfg.SUPABASE_ANON_KEY,
                        Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`,
                        'Content-Type': 'application/json',
                        Prefer: 'return=minimal'
                    },
                    body: JSON.stringify({
                        kontak: kontakRaw,
                        email: emailRaw,
                        updated_at: new Date().toISOString()
                    })
                });
                if (!res.ok) {
                    console.warn('PATCH kontak/email ke Supabase merespons:', res.status);
                }
            } catch (err) {
                console.warn('Update kontak/email ke Supabase gagal (tersimpan lokal):', err);
            }
        }

        // 4. Perbarui cache lokal & tampilan terkait
        try {
            if (typeof persistLocalCacheNow === 'function') persistLocalCacheNow();
            if (typeof renderManpowerTable === 'function') renderManpowerTable();
            if (typeof renderMasterDataSection === 'function') renderMasterDataSection();
        } catch (_) { /* ignore */ }

        renderProfilSection();
        closeProfilEditContactModal();

        if (typeof showToast === 'function') {
            showToast('No HP & Email berhasil diperbarui.', 'success');
        }
    } finally {
        if (saveBtn) saveBtn.disabled = false;
        if (saveLbl) saveLbl.textContent = 'Simpan Perubahan';
    }
}

function renderProfilSection() {
    const host = document.getElementById('profil-content-host');
    if (!host) return;

    const ctx = getActiveProfileDataContext();
    const role = getNormalizedAccessRole();
    const roleMeta = getAccessRoleMeta(role);
    const matchedMp = ctx.matchedMp;

    const savedPhoto = readLocalProfilePhotoSync(ctx.storageKey);
    const avatarInnerHtml = savedPhoto
        ? `<img src="${savedPhoto}" alt="Foto Profil" class="w-full h-full object-cover rounded-full">`
        : `<i class="fa-solid fa-user-tie text-[26px] text-zinc-100"></i>`;

    const metaTokens = [ctx.jabatan || roleMeta.label, ctx.perusahaan, ctx.domisili].filter(Boolean);
    const roleMetaLine = metaTokens.join(' • ');
    const nrpLineHtml = (ctx.nrp && ctx.nrp.toUpperCase() !== 'ADMIN')
        ? `<p class="text-[16.5px] lg:text-[12.5px] font-bold text-zinc-300 mt-0.5 font-mono truncate">NRP: ${escapeHtml(ctx.nrp)}</p>`
        : '';

    const kontakDisplay = ctx.kontak ? escapeHtml(ctx.kontak) : '<span class="italic text-zinc-400 font-normal">Belum diisi</span>';
    const emailDisplay = ctx.email ? escapeHtml(ctx.email) : '<span class="italic text-zinc-400 font-normal">Belum diisi</span>';

    const contactLinesHtml = (ctx.isMpAccount || ctx.kontak || ctx.email)
        ? `
            <div class="mt-1.5 space-y-0.5">
                <p class="flex items-center gap-1.5 text-[15px] lg:text-[11.5px] font-semibold text-emerald-300 font-mono truncate">
                    <i class="fa-brands fa-whatsapp text-[16px] lg:text-[13px] text-emerald-400 shrink-0"></i>
                    <span class="truncate pr-1">${kontakDisplay}</span>
                </p>
                <p class="flex items-center gap-1.5 text-[14.5px] lg:text-[11px] font-medium text-zinc-200 truncate">
                    <i class="fa-regular fa-envelope text-[14.5px] lg:text-[11px] text-zinc-400 shrink-0"></i>
                    <span class="truncate pr-1">${emailDisplay}</span>
                </p>
            </div>
        `
        : '';

    // 1. Kartu Hero Akun Pengguna (Mengikuti Palet Tema Aktif + Edit Pensil & Edit Foto Lokal)
    const heroRoleBadgeHtml = role === 'karyawan'
        ? '<span></span>'
        : `
            <span class="inline-flex items-center gap-1.5 px-3 py-1 lg:px-2.5 lg:py-0.5 rounded-full border text-[12.5px] lg:text-[9px] font-bold ${roleMeta.heroBadgeCls} truncate">
                <i class="fa-solid ${roleMeta.icon} text-[11.5px] lg:text-[8.5px] shrink-0"></i>
                <span class="truncate">${escapeHtml(roleMeta.fullLabel)}</span>
            </span>
        `;
    const heroHtml = `
        <div class="pantau-profil-hero rounded-2xl bg-gradient-to-r from-[#141418] via-[#1E2026] to-[#2B2D35] text-white p-4 sm:p-5 shadow-md space-y-3.5">
            <!-- Baris Atas: Role Badge (Admin/GL/Section) + Tombol Pensil Edit + Tombol Keluar -->
            <div class="flex items-center justify-between gap-2">
                ${heroRoleBadgeHtml}
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="openProfilEditContactModal()"
                        title="Edit Foto, No HP & Email"
                        aria-label="Edit Foto, No HP dan Email"
                        class="w-9 h-9 lg:w-8 lg:h-8 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white inline-flex items-center justify-center transition-colors">
                        <i class="fa-solid fa-pen text-[14px] lg:text-[11px]"></i>
                    </button>
                    <button type="button" onclick="confirmPantauLogout()"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 lg:px-3 lg:py-1.5 rounded-xl bg-white/15 hover:bg-red-500/90 border border-white/20 text-white text-[14.5px] lg:text-[11px] font-semibold transition-colors">
                        <i class="fa-solid fa-right-from-bracket text-[14px] lg:text-[11px]"></i>
                        <span>Keluar</span>
                    </button>
                </div>
            </div>

            <!-- Baris Identitas Detail MP (Avatar Bulat + Kamera Lokal + Nama, NRP, Jabatan•Perusahaan•Domisili, WA, Email) -->
            <div class="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <button type="button" onclick="triggerProfilPhotoPicker()"
                    title="Ketuk untuk ubah foto profil (tersimpan di local cache)"
                    aria-label="Ubah foto profil"
                    class="relative w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full bg-white/12 border-2 border-white/35 text-zinc-100 flex items-center justify-center shrink-0 shadow-inner group focus:outline-none">
                    <span id="profil-hero-avatar-media" class="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                        ${avatarInnerHtml}
                    </span>
                    <span class="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white text-[#18181B] border-2 border-[#1E2026] shadow-md flex items-center justify-center group-hover:scale-105 transition-transform">
                        <i class="fa-solid fa-camera text-[9.5px]"></i>
                    </span>
                </button>
                <div class="min-w-0 flex-1">
                    <h3 class="text-[22px] sm:text-[23px] lg:text-[18px] font-extrabold tracking-wide text-white uppercase truncate leading-tight">
                        ${escapeHtml(ctx.nama || 'Pengguna')}
                    </h3>
                    ${nrpLineHtml}
                    <p class="text-[14px] lg:text-[10.5px] font-medium text-zinc-300 uppercase tracking-wide mt-0.5 truncate">
                        ${escapeHtml(roleMetaLine)}
                    </p>
                    ${contactLinesHtml}
                </div>
            </div>
        </div>
    `;

    // 2. Menu Lainnya untuk Admin, GL, & Section (dengan panah bawah dropdown seperti Sidebar Desktop)
    const overflowGroups = getProfilOverflowMenuGroups(role);
    let overflowMenuHtml = '';
    if (overflowGroups.length > 0) {
        const cardsHtml = overflowGroups.map(grp => {
            const hasSub = grp.subMenus && grp.subMenus.length > 0;
            const isOpen = Boolean(profilMenuOpenState[grp.key]);
            const subHtml = hasSub
                ? `
                    <div id="profil-submenu-${grp.key}" class="${isOpen ? '' : 'hidden'} mt-1.5 ml-3 pl-3 border-l-2 border-teal-100 space-y-1 pb-1">
                        ${grp.subMenus.map(sm => `
                            <button type="button" onclick="navigateTo('${grp.key}', '${sm.key}')"
                                class="w-full flex items-center justify-between gap-2 px-3 py-2.5 lg:py-2 rounded-xl text-[13.5px] lg:text-xs font-medium text-gray-700 hover:bg-teal-50 hover:text-teal-700 text-left transition-colors">
                                <span class="truncate">${escapeHtml(sm.label)}</span>
                                <i class="fa-solid fa-chevron-right text-[12px] lg:text-[9px] text-gray-300 shrink-0"></i>
                            </button>
                        `).join('')}
                    </div>
                `
                : '';

            return `
                <div class="rounded-xl bg-white border border-gray-200/90 p-2 shadow-2xs">
                    <button type="button" onclick="${hasSub ? `toggleProfilMenuDropdown('${grp.key}')` : `navigateTo('${grp.key}')`}"
                        class="w-full flex items-center justify-between gap-3 px-3 py-3 lg:px-2.5 lg:py-2 rounded-xl hover:bg-gray-50 transition-colors text-left focus:outline-none">
                        <span class="text-[14.5px] lg:text-xs font-bold text-gray-800 truncate min-w-0">${escapeHtml(grp.title)}</span>
                        ${hasSub ? `<i id="profil-chevron-${grp.key}" class="fa-solid fa-chevron-right text-[14px] lg:text-xs text-gray-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-90' : ''}"></i>` : `<i class="fa-solid fa-chevron-right text-[13px] lg:text-[10px] text-gray-300 shrink-0"></i>`}
                    </button>
                    ${subHtml}
                </div>
            `;
        }).join('');

        overflowMenuHtml = `
            <div class="space-y-2.5 lg:space-y-2">
                <p class="px-1 text-[13.5px] lg:text-[10px] font-bold uppercase tracking-wider text-gray-400">Menu Lainnya</p>
                <div class="space-y-2">
                    ${cardsHtml}
                </div>
            </div>
        `;
    }

    // 3. Info Legalitas Pribadi & Pintasan Roster Personal (jika akun terdaftar di Data Manpower)
    let personalCardHtml = '';
    if (matchedMp) {
        const allowedDocs = typeof getAllowedDocsForRole === 'function' ? getAllowedDocsForRole(matchedMp.jabatan) : [];
        const docLabels = {
            PERMIT_BIB: 'Permit BIB',
            PERMIT_TIA: 'Permit TIA',
            MCU: 'MCU Ulang (9 Bln)',
            LOTOTO: 'LOTOTO',
            SIMPOL: 'SIMPOL',
            SIO: 'SIO',
            KETINGGIAN: 'Sert. Ketinggian'
        };
        const docItemsHtml = allowedDocs.map(docKey => {
            const dt = docKey === 'MCU'
                ? (typeof getEffectiveMcuDate === 'function' ? getEffectiveMcuDate(matchedMp) : (matchedMp.docs?.MCU || ''))
                : (matchedMp.docs?.[docKey] || '');
            const ev = typeof evaluateDocumentStatus === 'function' ? evaluateDocumentStatus(docKey, dt) : null;
            const dateDisplay = dt ? (typeof formatDateID === 'function' ? formatDateID(dt) : dt) : 'Belum diisi';
            const statusText = ev ? ev.subText : '-';
            const statusCls = ev ? ev.subColor : 'text-gray-400';
            return `
                <div class="flex items-center justify-between gap-2 py-2.5 lg:py-2">
                    <span class="text-[14.5px] lg:text-[11px] font-semibold text-gray-600">${escapeHtml(docLabels[docKey] || docKey)}</span>
                    <div class="text-right">
                        <p class="text-[14.5px] lg:text-[11px] font-bold text-gray-800 font-mono">${escapeHtml(dateDisplay)}</p>
                        ${dt ? `<p class="text-[12px] lg:text-[9px] ${statusCls}">${escapeHtml(statusText)}</p>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        personalCardHtml = `
            <div class="bg-white rounded-2xl border border-gray-200 shadow-2xs p-4 space-y-3">
                <div class="flex items-center justify-between gap-2">
                    <h4 class="text-[14.5px] lg:text-xs font-bold text-gray-800 flex items-center gap-2">
                        <span>Status Dokumen &amp; Legalitas Saya</span>
                    </h4>
                    <button type="button" onclick="jumpSearchToRosterPersonal(${Number(matchedMp.id)})"
                        class="inline-flex items-center gap-1 px-3 py-1.5 lg:px-2.5 lg:py-1 rounded-lg bg-teal-50 hover:bg-teal-600 text-teal-700 hover:text-white border border-teal-200 text-[13px] lg:text-[10px] font-semibold transition-colors shrink-0">
                        <span>Roster Saya</span>
                    </button>
                </div>
                <div class="divide-y divide-gray-100">
                    ${docItemsHtml || '<p class="text-[14px] lg:text-xs text-gray-400 py-2">Belum ada data dokumen.</p>'}
                </div>
            </div>
        `;
    }

    const activeThemeMeta = typeof getActivePantauThemeMeta === 'function'
        ? getActivePantauThemeMeta()
        : { id: 'porcelain-obsidian', name: 'Porcelain Glossy', swatches: ['#F3F4F6', '#FFFFFF', '#18181B'] };

    const themeMenuCardHtml = `
        <div class="space-y-2.5 lg:space-y-2">
            <p class="px-1 text-[13.5px] lg:text-[10px] font-bold uppercase tracking-wider text-gray-400">Tampilan</p>
            <div class="rounded-xl bg-white border border-gray-200/90 p-2 shadow-2xs">
                <button type="button" onclick="openPantauThemeModal()"
                    class="w-full flex items-center justify-between gap-3 px-3 py-3 lg:px-2.5 lg:py-2 rounded-xl hover:bg-gray-50 transition-colors text-left focus:outline-none">
                    <span class="min-w-0">
                        <span class="block text-[14.5px] lg:text-xs font-bold text-gray-800 truncate">Tema</span>
                        <span id="profil-theme-active-name" class="block text-[13px] lg:text-[10px] text-gray-500 truncate mt-0.5">${escapeHtml(activeThemeMeta.name)}</span>
                    </span>
                    <span class="flex items-center gap-2 shrink-0">
                        <span id="profil-theme-active-dots" class="inline-flex items-center -space-x-1">
                            ${(activeThemeMeta.swatches || []).slice(0, 3).map(c => `<span class="w-4 h-4 lg:w-3.5 lg:h-3.5 rounded-full border border-white shadow-2xs" style="background:${c};"></span>`).join('')}
                        </span>
                        <i class="fa-solid fa-chevron-right text-[13px] lg:text-[10px] text-gray-300 shrink-0"></i>
                    </span>
                </button>
            </div>
        </div>
    `;

    host.innerHTML = `
        <div class="max-w-2xl mx-auto w-full space-y-4">
            ${heroHtml}
            ${overflowMenuHtml}
            ${personalCardHtml}
            ${themeMenuCardHtml}
            <p class="lg:hidden text-center text-[14px] italic font-normal text-[#D2CBC0] pt-4 pb-1 select-none tracking-wide">created by @fadilm</p>
        </div>
    `;

    // Pulihkan foto profil dari IndexedDB jika localStorage belum memuatnya
    if (!savedPhoto) {
        readLocalProfilePhotoFromIdb(ctx.storageKey).then((idbPhoto) => {
            if (!idbPhoto) return;
            _pantauProfilePhotoMemCache.set(ctx.storageKey, idbPhoto);
            writeLocalProfilePhotoLS(ctx.storageKey, idbPhoto);
            const mediaHost = document.getElementById('profil-hero-avatar-media');
            if (mediaHost) {
                mediaHost.innerHTML = `<img src="${idbPhoto}" alt="Foto Profil" class="w-full h-full object-cover rounded-full">`;
            }
            syncSidebarUserAvatarPhoto();
        });
    }
}

/* =====================================================================
 * 5. MOBILE MINIMALIST TOOLBARS:
 *    - TOMBOL PANAH '>' ANIMASI KELUAR MENU DOWNLOAD/UPLOAD/TAMBAH (ICON-ONLY DI HP)
 *    - LOGO FILTER -> SLIDE DRAWER KANAN KE KIRI UNTUK SEMUA HALAMAN
 * ===================================================================== */

let mobileMinimalToolbarsInitialized = false;
const mobileFilterGroupRegistry = new Map();
let activeMobileFilterDrawerState = null; // { key, title, restores: [{ el, parent, nextSibling }] }
let _mobFilterCloseTimer = 0;

const MOBILE_ACTION_GROUP_SPECS = [
    { key: 'manpower-actions', selectors: ['#section-manpower button[onclick="downloadManpowerExcel()"]', '#section-manpower button[onclick="openManpowerModal()"]'] },
    { key: 'atr-top-actions', selectors: ['#btn-atr-download', '#btn-atr-open-upload'] },
    { key: 'atr-monthly-actions', selectors: ['#atr-view-monthly button[onclick="openPunishmentModal()"]'] },
    { key: 'atr-punishment-actions', selectors: ['#atr-view-punishment button[onclick="openPunishmentModal()"]'] },
    { key: 'absensi-actions', selectors: ['#btn-absensi-download', '#btn-absensi-open-upload'] },
    { key: 'hmua-actions', selectors: ['#btn-hmua-open-upload'] },
    { key: 'rental-actions', selectors: ['#utilitas-tab-rental button[onclick="openRentalModal()"]'] },
    { key: 'crane-actions', selectors: ['#utilitas-tab-crane button[onclick="openCraneScheduleModal()"]'] },
    { key: 'komisioning-actions', selectors: ['#utilitas-tab-komisioning button[onclick="downloadKomisioningExcel()"]', '#utilitas-tab-komisioning button[onclick="openKomisioningModal()"]'] },
    { key: 'ops-ltwt-actions', selectors: ['#operasional-tab-lt-wt button[onclick="exportOpsLtWtExcel()"]', '#operasional-tab-lt-wt button[onclick="openOpsLtWtUploadModal()"]'] },
    { key: 'ops-lifting-actions', selectors: ['#operasional-tab-lifting button[onclick="exportOpsLiftingExcel()"]', '#operasional-tab-lifting button[onclick="openOpsLiftingUploadModal()"]'] },
    { key: 'roster-all-actions', selectors: ['#roster-view-all button[onclick="downloadRosterAllExcel()"]', '#btn-roster-upload', '#btn-roster-add-person', '#btn-toggle-roster-info'] },
    { key: 'roster-daily-actions', mobileToggleHostSelector: '#roster-daily-mob-tools-host', selectors: ['#btn-roster-daily-save-default', '#btn-roster-daily-save-daily', '#roster-view-daily button[onclick="syncRosterDailyFromRoster(true)"]', '#roster-view-daily button[onclick="resetRosterDailyTemplate()"]', '#btn-copy-roster-daily'] },
    { key: 'master-mp-actions', selectors: ['#master-tab-manpower button[onclick="openManpowerModal()"]'] },
    { key: 'master-jab-actions', selectors: ['#master-tab-jabatan button[onclick="openMasterItemModal(\'jabatan\')"]'] },
    { key: 'master-comp-actions', selectors: ['#master-tab-perusahaan button[onclick="openMasterItemModal(\'perusahaan\')"]'] },
    { key: 'master-unit-actions', selectors: ['#master-tab-unit button[onclick="openMasterItemModal(\'unit\')"]'] },
    { key: 'master-koderoster-actions', selectors: ['#master-tab-kode-roster button[onclick="downloadMasterKodeRosterExcel()"]', '#master-tab-kode-roster button[onclick="openMasterItemModal(\'kode-roster\')"]'] },
    { key: 'master-kodespi-actions', selectors: ['#master-tab-kode-spi button[onclick="downloadMasterKodeSpiExcel()"]', '#master-tab-kode-spi button[onclick="openMasterItemModal(\'kode-spi\')"]'] },
    { key: 'master-tglmerah-actions', selectors: ['#master-tab-tgl-merah button[onclick="openMasterItemModal(\'tgl-merah\')"]'] }
];

const MOBILE_FILTER_GROUP_SPECS = [
    {
        key: 'beranda-filter',
        title: 'Filter Beranda',
        items: [
            { selector: '#info-category-filter', label: 'Kategori Informasi' }
        ]
    },
    {
        key: 'kpi-se-filter',
        title: 'Filter KPI SE',
        items: [
            { selector: '#kpi-se-barmenu', label: 'Menu KPI SE', isBarMenu: true },
            { selector: '#filter-kpi-se-week', label: 'Periode Weekly' },
            { selector: '#sub-kpi-se button[onclick="resetDashboardFilters()"]', label: 'Pintasan Periode', isInlineBtn: true }
        ]
    },
    {
        key: 'kpi-pengawas-filter',
        title: 'Filter KPI Pengawas',
        items: [
            { selector: '#dash-kpi-week-filter', label: 'Periode Week' }
        ]
    },
    {
        key: 'doc-analisis-filter',
        title: 'Filter Dokumen Analisis',
        items: [
            { selector: '#doc-analisis-view-barmenu', label: 'Tampilan', isBarMenu: true },
            { selector: '#doc-analisis-scope-tabs', label: 'Sumber Dokumen', isBarMenu: true },
            { selector: '#doc-analisis-type-filter', label: 'Jenis Dokumen' },
            { selector: '#doc-analisis-priority-filter', label: 'Prioritas' }
        ]
    },
    {
        key: 'atr-monitoring-filter',
        title: 'Filter Monitoring ATR',
        items: [
            { selector: '#atr-bar-menu', label: 'Menu Data ATR', isBarMenu: true },
            { selector: '#atr-role-filter', label: 'Jabatan' },
            { selector: '#atr-monitoring-mode', label: 'Mode Periode' },
            { selector: '#atr-monitoring-week', label: 'Periode Week' },
            { selector: '#atr-monitoring-month', label: 'Bulan' },
            { selector: '#atr-monitoring-year', label: 'Tahun' }
        ]
    },
    {
        key: 'atr-weekly-filter',
        title: 'Filter ATR Weekly',
        items: [
            { selector: '#atr-bar-menu', label: 'Menu Data ATR', isBarMenu: true },
            { selector: '#atr-weekly-month', label: 'Bulan' },
            { selector: '#atr-weekly-year', label: 'Tahun' }
        ]
    },
    {
        key: 'atr-monthly-filter',
        title: 'Filter ATR Monthly',
        items: [
            { selector: '#atr-bar-menu', label: 'Menu Data ATR', isBarMenu: true },
            { selector: '#atr-monthly-year', label: 'Tahun', companionLabelFor: 'atr-monthly-year' },
            { selector: '#atr-monthly-punishment-filter', label: 'Status Pembinaan' }
        ]
    },
    {
        key: 'punishment-filter',
        title: 'Filter Riwayat Punishment',
        items: [
            { selector: '#atr-bar-menu', label: 'Menu Data ATR', isBarMenu: true },
            { selector: '#punishment-filter-category', label: 'Kategori' },
            { selector: '#punishment-filter-level', label: 'Tingkat Punishment' },
            { selector: '#punishment-filter-year', label: 'Tahun' }
        ]
    },
    {
        key: 'absensi-monitoring-filter',
        title: 'Filter Monitoring Absensi',
        items: [
            { selector: '#absensi-bar-menu', label: 'Menu Absensi', isBarMenu: true },
            { selector: '#absensi-monitoring-date', label: 'Tanggal Absensi' },
            { selector: '#absensi-shift-filter', label: 'Shift Kerja' },
            { selector: '#absensi-color-filter', label: 'Status (Hijau / Merah)', isBarMenu: true }
        ]
    },
    {
        key: 'absensi-monthly-filter',
        title: 'Filter Absensi Monthly',
        items: [
            { selector: '#absensi-bar-menu', label: 'Menu Absensi', isBarMenu: true },
            { selector: '#absensi-monthly-month', label: 'Bulan' },
            { selector: '#absensi-monthly-year', label: 'Tahun' }
        ]
    },
    {
        key: 'input-kpi-filter',
        title: 'Filter Input KPI Pengawas',
        items: [
            { selector: '#input-kpi-week-filter', label: 'Periode Week' }
        ]
    },
    {
        key: 'hm-unit-filter',
        title: 'Filter HM Unit',
        items: [
            { selector: '#hmua-bar-menu', label: 'Menu HM & UA', isBarMenu: true },
            { selector: '#hmua-filter-date', label: 'Tanggal Monitoring' },
            { selector: '#hm-unit-shift-filter', label: 'Shift Kerja' },
            { selector: '#hm-unit-category-filter', label: 'Kategori Unit' }
        ]
    },
    {
        key: 'ua-unit-filter',
        title: 'Filter UA Unit',
        items: [
            { selector: '#hmua-bar-menu', label: 'Menu HM & UA', isBarMenu: true },
            { selector: '#ua-unit-filter-date', label: 'Tanggal Monitoring' },
            { selector: '#ua-unit-category-filter', label: 'Kategori Unit' }
        ]
    },
    {
        key: 'ua-weekly-filter',
        title: 'Filter UA Weekly',
        items: [
            { selector: '#hmua-bar-menu', label: 'Menu HM & UA', isBarMenu: true },
            { selector: '#ua-weekly-month', label: 'Bulan' },
            { selector: '#ua-weekly-year', label: 'Tahun' },
            { selector: '#ua-weekly-category-filter', label: 'Kategori Unit' }
        ]
    },
    {
        key: 'ua-mtd-filter',
        title: 'Filter UA MTD',
        items: [
            { selector: '#hmua-bar-menu', label: 'Menu HM & UA', isBarMenu: true },
            { selector: '#ua-mtd-month', label: 'Bulan' },
            { selector: '#ua-mtd-year', label: 'Tahun' },
            { selector: '#ua-mtd-category-filter', label: 'Kategori Unit' }
        ]
    },
    {
        key: 'rental-filter',
        title: 'Filter Rental BIB',
        items: [
            { selector: '#rental-filter-month', label: 'Bulan' },
            { selector: '#rental-filter-year', label: 'Tahun' }
        ]
    },
    {
        key: 'crane-filter',
        title: 'Filter Big Crane',
        items: [
            { selector: '#crane-filter-month', label: 'Bulan' },
            { selector: '#crane-filter-year', label: 'Tahun' }
        ]
    },
    {
        key: 'ops-ltwt-filter',
        title: 'Filter Lubetruck / Watertruck',
        items: [
            { selector: '#ops-mob-switcher-track', label: 'Menu Operasional SE', isBarMenu: true },
            { selector: '#ops-ltwt-filter-week', label: 'Week (Tanggal)' },
            { selector: '#ops-ltwt-filter-job', label: 'Jenis Job' },
            { selector: '#ops-ltwt-filter-shift', label: 'Shift' },
            { selector: '#ops-ltwt-filter-status', label: 'Status' }
        ]
    },
    {
        key: 'ops-lifting-filter',
        title: 'Filter Operasional Lifting',
        items: [
            { selector: '#ops-mob-switcher-track', label: 'Menu Operasional SE', isBarMenu: true },
            { selector: '#ops-lifting-filter-week', label: 'Week (Tanggal)' },
            { selector: '#ops-lifting-filter-kategori', label: 'Kategori' },
            { selector: '#ops-lifting-filter-shift', label: 'Shift' },
            { selector: '#ops-lifting-filter-status', label: 'Status' }
        ]
    },
    {
        key: 'roster-all-filter',
        title: 'Filter Roster ALL',
        items: [
            { selector: '#roster-all-barmenu', label: 'Kategori Jabatan', isBarMenu: true },
            { selector: '#roster-filter-month', label: 'Bulan' },
            { selector: '#roster-filter-year', label: 'Tahun' }
        ]
    },
    {
        key: 'roster-personal-filter',
        title: 'Filter Roster Personal',
        items: [
            { selector: '#roster-personal-person', label: 'Pilih Personil' },
            { selector: '#roster-view-personal .inline-flex.items-center.gap-1.bg-gray-50', label: 'Bulan & Tahun', isPeriodBox: true }
        ]
    },
    {
        key: 'roster-daily-filter',
        title: 'Filter Roster Daily',
        triggerInsideStartSelector: '#roster-daily-mob-tools-host',
        items: [
            { selector: '#roster-daily-barmenu', label: 'Format Settingan', isBarMenu: true },
            { selector: '#roster-daily-date', label: 'Tanggal', wrapParent: true },
            { selector: '#roster-daily-shift', label: 'Shift Kerja', wrapParent: true }
        ]
    },
    {
        key: 'master-mp-filter',
        title: 'Filter Master Manpower',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true },
            { selector: '#master-mp-role-filter', label: 'Jabatan' },
            { selector: '#master-mp-company-filter', label: 'Perusahaan' }
        ]
    },
    {
        key: 'master-jabatan-filter',
        title: 'Menu & Filter Jabatan',
        triggerInsideEndSelector: '#master-jabatan-search-wrap',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true }
        ]
    },
    {
        key: 'master-perusahaan-filter',
        title: 'Menu & Filter Perusahaan',
        triggerInsideEndSelector: '#master-perusahaan-search-wrap',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true }
        ]
    },
    {
        key: 'master-unit-filter',
        title: 'Filter Master Unit',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true },
            { selector: '#master-unit-cat-filter', label: 'Kategori Unit' }
        ]
    },
    {
        key: 'master-koderoster-filter',
        title: 'Menu & Filter Kode Roster',
        triggerInsideEndSelector: '#master-kode-search-wrap',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true }
        ]
    },
    {
        key: 'master-kodespi-filter',
        title: 'Menu & Filter Kode SPI',
        triggerInsideEndSelector: '#master-spi-search-wrap',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true }
        ]
    },
    {
        key: 'master-tglmerah-filter',
        title: 'Menu & Filter Tanggal Merah',
        triggerInsideEndSelector: '#master-tgl-merah-search-wrap',
        items: [
            { selector: '#master-subtab-bar', label: 'Menu Master Data', isBarMenu: true },
            { selector: '#master-tgl-merah-year-filter', label: 'Tahun' }
        ]
    }
];

let activeFloatingActionState = null; // { wrap, tray, toggleBtn }

function positionFloatingActionTray(tray, toggleBtn) {
    if (!tray || !toggleBtn) return;
    const rect = toggleBtn.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;

    if (rect.width === 0 || rect.bottom < 40 || rect.top > vh) {
        closeAllMobileActionGroups(null);
        return;
    }

    // Ukur lebar/tinggi tray setelah terpasang di body
    const trayRect = tray.getBoundingClientRect();
    const trayW = trayRect.width || 96;
    const trayH = trayRect.height || 48;

    // Default: rata kanan terhadap tombol titik 3, jatuh tepat di bawahnya
    let left = rect.right - trayW;
    if (left < 10) left = Math.max(10, rect.left);
    if (left + trayW > vw - 10) left = Math.max(10, vw - trayW - 10);

    let top = rect.bottom + 8;
    const bottomSafe = vh - 86; // ruang aman di atas floating bottom nav
    if (top + trayH > bottomSafe && rect.top - trayH - 8 >= 54) {
        top = rect.top - trayH - 8;
    }

    tray.style.left = `${Math.round(left)}px`;
    tray.style.top = `${Math.round(top)}px`;
}

function closeAllMobileActionGroups(exceptWrap = null) {
    if (activeFloatingActionState && activeFloatingActionState.wrap !== exceptWrap) {
        const { wrap, tray, toggleBtn } = activeFloatingActionState;
        activeFloatingActionState = null;
        if (wrap) wrap.classList.remove('is-open');
        if (toggleBtn) {
            toggleBtn.classList.remove('is-open');
            toggleBtn.setAttribute('aria-expanded', 'false');
        }
        if (tray) {
            tray.classList.remove('is-floating-open', 'is-floating-visible');
            tray.style.left = '';
            tray.style.top = '';
            if (wrap && tray.parentNode !== wrap) {
                wrap.appendChild(tray);
            }
        }
    }
    document.querySelectorAll('.mob-act-wrap.is-open').forEach(w => {
        if (w === exceptWrap) return;
        w.classList.remove('is-open');
        const t = w._mobActToggle || w.querySelector('.mob-act-toggle');
        if (t) {
            t.classList.remove('is-open');
            t.setAttribute('aria-expanded', 'false');
        }
    });
}

function toggleMobileActionGroup(wrapEl) {
    if (!wrapEl) return;
    const tray = wrapEl._mobActTray || wrapEl.querySelector('.mob-act-tray');
    const toggleBtn = wrapEl._mobActToggle || wrapEl.querySelector('.mob-act-toggle');
    if (!tray || !toggleBtn) return;

    const willOpen = !wrapEl.classList.contains('is-open');
    closeAllMobileActionGroups(willOpen ? wrapEl : null);

    if (!willOpen) {
        closeAllMobileActionGroups(null);
        return;
    }

    wrapEl.classList.add('is-open');
    toggleBtn.classList.add('is-open');
    toggleBtn.setAttribute('aria-expanded', 'true');

    // Portal ke document.body agar menu ngambang bebas dari clipping overflow/backdrop-filter kartu
    document.body.appendChild(tray);
    tray.classList.add('is-floating-open');
    positionFloatingActionTray(tray, toggleBtn);
    activeFloatingActionState = { wrap: wrapEl, tray, toggleBtn };

    requestAnimationFrame(() => {
        if (activeFloatingActionState && activeFloatingActionState.tray === tray) {
            positionFloatingActionTray(tray, toggleBtn);
            tray.classList.add('is-floating-visible');
        }
    });
}

function syncMobileActionGroupVisibility() {
    document.querySelectorAll('.mob-act-wrap').forEach(wrap => {
        const tray = wrap._mobActTray || wrap.querySelector('.mob-act-tray');
        const toggleBtn = wrap._mobActToggle || wrap.querySelector('.mob-act-toggle');
        if (!tray) return;
        const buttons = Array.from(tray.children).filter(el => el.tagName === 'BUTTON');
        const hasVisibleBtn = buttons.some(btn => !btn.classList.contains('hidden'));
        wrap.classList.toggle('mob-act-empty', !hasVisibleBtn);
        if (toggleBtn && toggleBtn.parentNode !== wrap) {
            toggleBtn.classList.toggle('mob-act-empty', !hasVisibleBtn);
            toggleBtn.classList.toggle('hidden', !hasVisibleBtn);
        }
        if (!hasVisibleBtn && wrap.classList.contains('is-open')) {
            closeAllMobileActionGroups(null);
        }
    });
}

function isFilterItemNonDefault(el) {
    if (!el) return false;
    if (el.tagName === 'SELECT') {
        const val = String(el.value || '').trim().toLowerCase();
        return val !== '' && val !== 'all' && el.selectedIndex > 0;
    }
    return false;
}

function updateMobileFilterActiveDots() {
    mobileFilterGroupRegistry.forEach((entry, key) => {
        const dot = entry.triggerBtn?.querySelector('.mob-flt-dot');
        if (!dot) return;
        const hasActive = entry.items.some(it => {
            if (it.controlEl && it.controlEl.id === 'absensi-color-filter') {
                return typeof absensiColorFilter !== 'undefined' && absensiColorFilter !== 'all';
            }
            if (it.isBarMenu) return false;
            const target = it.controlEl || it.el;
            if (!target || target.classList.contains('hidden')) return false;
            return isFilterItemNonDefault(target);
        });
        dot.classList.toggle('hidden', !hasActive);
    });
}

function syncMobileFilterFieldVisibility() {
    const body = document.getElementById('mob-filter-sheet-body');
    if (!body) return;
    body.querySelectorAll('.mob-flt-field').forEach(field => {
        if (field.dataset.isBarMenu === '1') {
            const btns = Array.from(field.querySelectorAll('button'));
            const hasVisible = btns.some(b => !b.classList.contains('hidden'));
            field.classList.toggle('is-hidden-ctrl', btns.length > 0 && !hasVisible);
            return;
        }
        const ctrlId = field.dataset.ctrlId;
        const ctrl = ctrlId ? document.getElementById(ctrlId) : field.querySelector('select, input, button');
        const isHidden = Boolean(ctrl && ctrl.classList.contains('hidden'));
        field.classList.toggle('is-hidden-ctrl', isHidden);
    });
}

function openMobileFilterDrawer(groupKey) {
    const entry = mobileFilterGroupRegistry.get(groupKey);
    const portal = document.getElementById('mob-filter-sheet-portal');
    const panel = document.getElementById('mob-filter-sheet-panel');
    const titleEl = document.getElementById('mob-filter-sheet-title');
    const bodyEl = document.getElementById('mob-filter-sheet-body');
    if (!entry || !portal || !panel || !bodyEl) return;

    // Tutup drawer lain yang mungkin terbuka terlebih dahulu
    if (activeMobileFilterDrawerState || _mobFilterCloseTimer) {
        closeMobileFilterDrawer(true);
    }
    closeAllMobileActionGroups();
    if (typeof closeMobileSubmenuDrawer === 'function') closeMobileSubmenuDrawer();

    if (titleEl) titleEl.textContent = entry.title || 'Filter';
    bodyEl.innerHTML = '';

    const restores = [];
    entry.items.forEach(item => {
        const el = item.el;
        if (!el || !el.parentNode) return;
        restores.push({ el, parent: el.parentNode, nextSibling: el.nextSibling });

        const fieldWrap = document.createElement('div');
        fieldWrap.className = 'mob-flt-field space-y-1.5';
        if (item.isBarMenu) fieldWrap.dataset.isBarMenu = '1';
        const ctrlEl = item.controlEl || el;
        if (ctrlEl && ctrlEl.id) fieldWrap.dataset.ctrlId = ctrlEl.id;

        const lbl = document.createElement('label');
        lbl.className = 'block text-[10.5px] font-bold uppercase tracking-wider text-gray-500';
        lbl.textContent = item.label || 'Filter';
        if (ctrlEl && ctrlEl.id && !item.isBarMenu) lbl.setAttribute('for', ctrlEl.id);

        fieldWrap.appendChild(lbl);
        fieldWrap.appendChild(el);
        bodyEl.appendChild(fieldWrap);
    });

    activeMobileFilterDrawerState = { key: groupKey, title: entry.title, restores };
    syncMobileFilterFieldVisibility();

    portal.classList.remove('hidden');
    portal.classList.add('flex');
    requestAnimationFrame(() => {
        panel.classList.remove('translate-x-full');
    });
}

function closeMobileFilterDrawer(immediate = false) {
    const portal = document.getElementById('mob-filter-sheet-portal');
    const panel = document.getElementById('mob-filter-sheet-panel');
    if (!portal || !panel) return;

    if (_mobFilterCloseTimer) {
        clearTimeout(_mobFilterCloseTimer);
        _mobFilterCloseTimer = 0;
    }

    const restoreNow = () => {
        if (activeMobileFilterDrawerState && Array.isArray(activeMobileFilterDrawerState.restores)) {
            activeMobileFilterDrawerState.restores.forEach(r => {
                if (r.parent && r.el) {
                    if (r.nextSibling && r.nextSibling.parentNode === r.parent) {
                        r.parent.insertBefore(r.el, r.nextSibling);
                    } else {
                        r.parent.appendChild(r.el);
                    }
                }
            });
            activeMobileFilterDrawerState = null;
        }
        portal.classList.add('hidden');
        portal.classList.remove('flex');
        updateMobileFilterActiveDots();
    };

    panel.classList.add('translate-x-full');
    if (immediate) {
        restoreNow();
    } else {
        _mobFilterCloseTimer = setTimeout(() => {
            _mobFilterCloseTimer = 0;
            restoreNow();
        }, 190);
    }
}

function initMobileMinimalToolbars() {
    if (mobileMinimalToolbarsInitialized || typeof document === 'undefined') return;
    mobileMinimalToolbarsInitialized = true;

    // Tandai badge angka pada Info Settingan agar tetap tampak mungil di pojok ikon pada mode HP
    const rosterInfoBadge = document.getElementById('roster-info-toggle-badge');
    if (rosterInfoBadge) rosterInfoBadge.setAttribute('data-mob-keep-badge', '1');

    // 2. Bangun Grup Tombol Pill Titik 3 (Menu Ngambang Icon-Only di HP)
    MOBILE_ACTION_GROUP_SPECS.forEach(spec => {
        const foundBtns = spec.selectors
            .map(sel => document.querySelector(sel))
            .filter(Boolean);
        if (!foundBtns.length) return;

        const firstBtn = foundBtns[0];
        const parent = firstBtn.parentNode;
        if (!parent || firstBtn.closest('.mob-act-wrap')) return;

        const wrap = document.createElement('div');
        wrap.className = 'mob-act-wrap inline-flex items-center';
        wrap.dataset.mobActKey = spec.key;

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'mob-act-toggle lg:hidden';
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.setAttribute('aria-haspopup', 'menu');
        toggleBtn.title = 'Menu Aksi';
        toggleBtn.innerHTML = '<i class="fa-solid fa-ellipsis-vertical mob-act-dots text-[13px]"></i>';
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileActionGroup(wrap);
        });

        const tray = document.createElement('div');
        tray.className = 'mob-act-tray';
        tray.setAttribute('role', 'menu');
        wrap._mobActTray = tray;
        wrap._mobActToggle = toggleBtn;
        toggleBtn._mobActWrap = wrap;
        tray._mobActWrap = wrap;

        // Tutup menu ngambang otomatis setelah tombol aksi di dalamnya diklik
        tray.addEventListener('click', (e) => {
            if (e.target.closest('button') && !isDesktopViewport()) {
                setTimeout(() => closeAllMobileActionGroups(null), 0);
            }
        });

        parent.insertBefore(wrap, firstBtn);
        const toggleHost = spec.mobileToggleHostSelector ? document.querySelector(spec.mobileToggleHostSelector) : null;
        if (toggleHost) {
            toggleHost.appendChild(toggleBtn);
        } else {
            wrap.appendChild(toggleBtn);
        }
        wrap.appendChild(tray);

        foundBtns.forEach(btn => {
            // Pastikan tombol punya tooltip informatif saat menjadi icon-only di HP
            if (!btn.getAttribute('title')) {
                const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim();
                if (txt) btn.setAttribute('title', txt);
            }
            tray.appendChild(btn);
        });
    });

    // 3. Bangun Grup Logo Filter -> Slide Drawer dari Kanan ke Kiri
    MOBILE_FILTER_GROUP_SPECS.forEach(spec => {
        const resolvedItems = [];
        spec.items.forEach(it => {
            const rawEl = document.querySelector(it.selector);
            if (!rawEl) return;
            const moveEl = it.wrapParent && rawEl.parentElement ? rawEl.parentElement : rawEl;
            if (it.isPeriodBox) moveEl.classList.add('mob-flt-period-box');
            if (it.isInlineBtn) moveEl.classList.add('mob-flt-inline-btn');
            if (it.isBarMenu) moveEl.classList.add('mob-flt-bar-menu');
            if (it.companionLabelFor) {
                const compLbl = document.querySelector(`label[for="${it.companionLabelFor}"]`);
                if (compLbl) compLbl.classList.add('hidden', 'lg:inline');
            }
            // Pada Roster Daily, label desktop di dalam wrapper ikut tersembunyi di dalam drawer karena drawer punya label seragam
            if (it.wrapParent) {
                const innerLbl = moveEl.querySelector('label');
                if (innerLbl) innerLbl.classList.add('hidden', 'lg:inline');
            }
            resolvedItems.push({
                el: moveEl,
                controlEl: rawEl,
                label: it.label,
                isBarMenu: Boolean(it.isBarMenu)
            });
        });

        if (!resolvedItems.length) return;

        // Buat tombol Logo Filter khusus mode HP
        const triggerBtn = document.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.className = 'mob-flt-trigger lg:hidden inline-flex items-center justify-center relative w-8 h-8 rounded-full border border-gray-200 bg-white hover:bg-teal-50 text-gray-600 hover:text-teal-700 shadow-2xs transition-colors shrink-0';
        triggerBtn.dataset.mobFltKey = spec.key;
        triggerBtn.title = spec.title || 'Filter';
        triggerBtn.innerHTML = `
            <i class="fa-solid fa-filter text-[11px]"></i>
            <span class="mob-flt-dot hidden absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-teal-500 ring-2 ring-white"></span>
        `;
        triggerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openMobileFilterDrawer(spec.key);
        });

        const insideStartHost = spec.triggerInsideStartSelector ? document.querySelector(spec.triggerInsideStartSelector) : null;
        const insideHost = spec.triggerInsideEndSelector ? document.querySelector(spec.triggerInsideEndSelector) : null;
        if (insideStartHost) {
            insideStartHost.insertBefore(triggerBtn, insideStartHost.firstChild);
        } else if (insideHost) {
            insideHost.appendChild(triggerBtn);
        } else {
            const firstNonBar = resolvedItems.find(it => !it.isBarMenu) || resolvedItems[0];
            const anchorEl = firstNonBar.el;
            const parent = anchorEl?.parentNode;
            if (!parent) return;
            parent.insertBefore(triggerBtn, anchorEl);
        }

        // Tandai setiap kontrol filter agar di HP tersembunyi (masuk drawer) tanpa mengubah posisi DOM di Desktop
        resolvedItems.forEach(item => {
            item.el.classList.add('mob-flt-hidden-mobile');
        });

        mobileFilterGroupRegistry.set(spec.key, {
            key: spec.key,
            title: spec.title,
            triggerBtn,
            items: resolvedItems
        });
    });

    // Listener global: sinkronisasi field dinamis (mis. ATR mode Weekly <-> Monthly) saat berubah di dalam drawer,
    // dan otomatis tutup drawer ketika user memilih tab Bar Menu di dalam Filter
    const sheetBody = document.getElementById('mob-filter-sheet-body');
    if (sheetBody) {
        sheetBody.addEventListener('change', () => {
            setTimeout(() => {
                syncMobileFilterFieldVisibility();
                updateMobileFilterActiveDots();
            }, 0);
        });
        sheetBody.addEventListener('click', (e) => {
            if (e.target.closest('.mob-flt-bar-menu button') && !isDesktopViewport()) {
                setTimeout(() => closeMobileFilterDrawer(), 60);
            }
        });
    }

    // Tutup menu ngambang titik 3 ketika klik di luar atau saat halaman di-scroll
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.mob-act-wrap') && !e.target.closest('.mob-act-toggle') && !e.target.closest('.mob-act-tray.is-floating-open')) {
            closeAllMobileActionGroups();
        }
    });

    window.addEventListener('scroll', () => {
        if (activeFloatingActionState) {
            positionFloatingActionTray(activeFloatingActionState.tray, activeFloatingActionState.toggleBtn);
        }
    }, { passive: true });

    // Tutup drawer & tray saat tekan Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileFilterDrawer();
            closeAllMobileActionGroups();
        }
    });

    syncMobileActionGroupVisibility();
    updateMobileFilterActiveDots();
}

/* =====================================================================
 * 5B. EFEK TRANSPARAN GLOSSY MOBILE BOTTOM BAR SAAT MENU DI-SCROLL
 * ===================================================================== */

let _mobDockScrollRaf = 0;

function hasActiveSectionScrolledContent() {
    if (window.innerWidth >= 1024) return false;
    const winY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    if (winY > 4) return true;

    const activeSec = document.querySelector('main section.spa-section:not(.hidden)');
    if (!activeSec) return false;

    const scrollables = activeSec.querySelectorAll('.overflow-y-auto, .overflow-auto');
    for (let i = 0; i < scrollables.length; i++) {
        if (scrollables[i].scrollTop > 4) {
            return true;
        }
    }
    return false;
}

function syncMobileDockScrollState() {
    if (window.innerWidth >= 1024) return;
    const nav = document.getElementById('mobile-bottom-nav');
    if (!nav) return;
    const nextScrolled = hasActiveSectionScrolledContent();
    if (nav.classList.contains('is-scrolled') !== nextScrolled) {
        nav.classList.toggle('is-scrolled', nextScrolled);
    }
}

function initMobileDockScrollGlass() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.__pantauMobDockScrollReady) return;
    window.__pantauMobDockScrollReady = true;

    const scheduleSync = (ev) => {
        // Jangan jalankan kalkulasi bottom-dock HP saat pengguna membuka di Desktop
        if (window.innerWidth >= 1024) return;
        const target = ev && ev.target;
        if (target && target !== document && target !== window) {
            // Abaikan scroll murni horizontal pada tabel agar geser tabel tetap 60fps tanpa memicu blur dock
            if (target.scrollTop === 0 && target.classList && target.classList.contains('overflow-x-auto')) {
                return;
            }
            if (target.closest && target.closest('div[id^="modal-"], #mobile-submenu-drawer, #mob-filter-sheet-portal')) {
                return;
            }
        }
        if (_mobDockScrollRaf) return;
        _mobDockScrollRaf = requestAnimationFrame(() => {
            _mobDockScrollRaf = 0;
            syncMobileDockScrollState();
        });
    };

    window.addEventListener('scroll', scheduleSync, { passive: true });
    document.addEventListener('scroll', scheduleSync, { capture: true, passive: true });
    syncMobileDockScrollState();
}

/* =====================================================================
 * 5B. DESKTOP HOVER AUTO-EXPAND ICON RAIL SIDEBAR (ZERO-DELAY + ON/OFF)
 * ===================================================================== */

const PANTAU_SIDEBAR_AUTOHOVER_LS_KEY = 'pantau_se_sidebar_auto_hover_v1';
let _desktopSidebarAutoHover = true;

function readDesktopSidebarAutoHoverPref() {
    try {
        const saved = localStorage.getItem(PANTAU_SIDEBAR_AUTOHOVER_LS_KEY);
        if (saved === '0' || saved === 'false') return false;
        return true;
    } catch (_) {
        return true;
    }
}

function applyDesktopSidebarAutoHoverUi(enabled) {
    _desktopSidebarAutoHover = Boolean(enabled);
    const sidebar = document.getElementById('desktop-sidebar');
    const toggleBtn = document.getElementById('btn-sidebar-autohide-toggle');
    const labelEl = document.getElementById('sidebar-autohide-switch-text');

    if (toggleBtn) {
        toggleBtn.classList.toggle('is-on', _desktopSidebarAutoHover);
        toggleBtn.setAttribute('aria-checked', _desktopSidebarAutoHover ? 'true' : 'false');
        toggleBtn.title = _desktopSidebarAutoHover
            ? 'Auto Buka/Tutup Sidebar: ON (klik untuk menonaktifkan & kunci sidebar terbuka)'
            : 'Auto Buka/Tutup Sidebar: OFF (sidebar terkunci terbuka — klik untuk aktifkan animasi hover)';
    }
    if (labelEl) {
        labelEl.textContent = _desktopSidebarAutoHover ? 'ON' : 'OFF';
    }

    if (typeof document !== 'undefined' && document.body) {
        document.body.classList.toggle('sidebar-pinned-open', !_desktopSidebarAutoHover);
    }
    if (sidebar) {
        if (!_desktopSidebarAutoHover) {
            sidebar.classList.add('is-sidebar-expanded');
        }
    }
}

function toggleDesktopSidebarAutoHover() {
    const nextVal = !_desktopSidebarAutoHover;
    try {
        localStorage.setItem(PANTAU_SIDEBAR_AUTOHOVER_LS_KEY, nextVal ? '1' : '0');
    } catch (_) { /* ignore */ }
    applyDesktopSidebarAutoHoverUi(nextVal);
}

function initDesktopHoverSidebar() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.__pantauHoverSidebarReady) return;
    window.__pantauHoverSidebarReady = true;

    const sidebar = document.getElementById('desktop-sidebar');
    if (!sidebar) return;

    applyDesktopSidebarAutoHoverUi(readDesktopSidebarAutoHoverPref());

    let isPointerInside = false;

    const expandSidebar = () => {
        if (!isDesktopViewport()) return;
        if (!sidebar.classList.contains('is-sidebar-expanded')) {
            sidebar.classList.add('is-sidebar-expanded');
        }
    };

    const collapseSidebar = () => {
        if (!_desktopSidebarAutoHover) return;
        if (sidebar.classList.contains('is-sidebar-expanded')) {
            sidebar.classList.remove('is-sidebar-expanded');
        }
    };

    sidebar.addEventListener('mouseenter', () => {
        isPointerInside = true;
        if (!_desktopSidebarAutoHover) return;
        expandSidebar();
    });

    sidebar.addEventListener('mouseleave', () => {
        isPointerInside = false;
        if (!_desktopSidebarAutoHover) return;
        collapseSidebar();
    });

    // Proximity trigger instan tanpa delay: langsung buka saat mendekat & langsung tutup saat menjauh
    document.addEventListener('mousemove', (e) => {
        if (!isDesktopViewport() || !_desktopSidebarAutoHover) return;
        if (document.body.classList.contains('table-drag-panning')) return;
        const expanded = sidebar.classList.contains('is-sidebar-expanded');
        if (!expanded) {
            if (e.clientX <= 76 || (e.clientX <= 92 && e.movementX < 0)) {
                expandSidebar();
            }
        } else if (!isPointerInside) {
            const rightEdge = sidebar.getBoundingClientRect().right;
            if (e.clientX > rightEdge) {
                collapseSidebar();
            }
        }
    }, { passive: true });

    // Aksesibilitas keyboard (hanya untuk Tab keyboard :focus-visible agar klik mouse tidak menahan close)
    sidebar.addEventListener('focusin', (e) => {
        if (!_desktopSidebarAutoHover) return;
        if (e.target && typeof e.target.matches === 'function' && e.target.matches(':focus-visible')) {
            expandSidebar();
        }
    });
    sidebar.addEventListener('focusout', () => {
        if (!_desktopSidebarAutoHover) return;
        requestAnimationFrame(() => {
            if (!isPointerInside && !sidebar.contains(document.activeElement)) {
                collapseSidebar();
            }
        });
    });

    window.addEventListener('blur', () => {
        isPointerInside = false;
        collapseSidebar();
    });
}

/* =====================================================================
 * 5C. SISTEM 6 TEMA TAMPILAN (KLASIK COKLAT, EMERALD GLASS, PORCELAIN, CLOUD ICE, DARK GLASS, SOFT PASTEL)
 * ===================================================================== */

const PANTAU_THEME_LS_KEY = 'pantau_se_theme_v1';

const PANTAU_THEME_CATALOG = [
    {
        id: 'warm-linen',
        name: 'Klasik Coklat',
        desc: 'Dominan coklat espresso & krem linen hangat yang nyaman di mata',
        themeColor: '#F2EEE7',
        swatches: ['#F2EEE7', '#FCFAF7', '#6B4B34', '#CBB69D'],
        preview: {
            canvas: 'linear-gradient(135deg, #EFE9DE 0%, #F7F3EC 55%, #E8DFD2 100%)',
            rail: '#ECE4D8',
            card: '#FCFAF7',
            border: 'rgba(107, 75, 52, 0.16)',
            accent: '#5C3D28',
            pillSoft: '#EADFD1',
            dot2: '#B08968'
        }
    },
    {
        id: 'emerald-glass',
        name: 'Glassmorphism Hijau',
        desc: 'Kaca buram transparan bernuansa hijau emerald & aqua lembut',
        themeColor: '#F3F9F7',
        swatches: ['#E7F2EF', '#FFFFFF', '#1B7361', '#7BB8A4'],
        preview: {
            canvas: 'radial-gradient(circle at 18% 20%, rgba(27,115,97,0.24), transparent 60%), radial-gradient(circle at 86% 24%, rgba(56,189,248,0.22), transparent 60%), linear-gradient(135deg, #E8F2EF 0%, #F3F8F6 100%)',
            rail: 'rgba(250, 253, 252, 0.80)',
            card: 'rgba(255, 255, 255, 0.82)',
            border: 'rgba(27, 115, 97, 0.18)',
            accent: '#1B7361',
            pillSoft: '#D5E9E1',
            dot2: '#3D967E'
        }
    },
    {
        id: 'porcelain-obsidian',
        name: 'Porcelain Glossy',
        desc: 'Putih porselen bersih dengan aksen obsidian charcoal modern',
        themeColor: '#F4F4F5',
        swatches: ['#F2F3F5', '#FFFFFF', '#18181B', '#D4D6DC'],
        preview: {
            canvas: 'linear-gradient(145deg, #F1F2F4 0%, #F8F9FB 50%, #ECEEF1 100%)',
            rail: 'rgba(247, 248, 250, 0.90)',
            card: 'rgba(255, 255, 255, 0.96)',
            border: 'rgba(24, 24, 27, 0.09)',
            accent: '#18181B',
            pillSoft: '#E8EAEE',
            dot2: '#71717A'
        }
    },
    {
        id: 'cloud-ice',
        name: 'Cloud Ice Mist',
        desc: 'Nuansa biru es sejuk, kartu putih salju & aksen hitam tajam',
        themeColor: '#E8EEF7',
        swatches: ['#DDE7F6', '#FFFFFF', '#0E1117', '#6E95DB'],
        preview: {
            canvas: 'linear-gradient(160deg, #F0F3F8 0%, #E7EEF8 48%, #D8E4F5 100%)',
            rail: 'rgba(243, 246, 252, 0.88)',
            card: 'rgba(255, 255, 255, 0.92)',
            border: 'rgba(92, 126, 188, 0.18)',
            accent: '#0E1117',
            pillSoft: '#DCE7F9',
            dot2: '#DF6B6B'
        }
    },
    {
        id: 'obsidian-glass',
        name: 'Dark Glassmorphism',
        desc: 'Kaca buram gelap smoked charcoal dengan aura hangat, aksen lime lembut & tombol putih kontras',
        themeColor: '#1E1D20',
        isDark: true,
        swatches: ['#232124', '#3E3C42', '#FFFFFF', '#B6E682'],
        preview: {
            canvas: 'radial-gradient(circle at 26% 24%, rgba(224, 118, 58, 0.36), transparent 58%), radial-gradient(circle at 82% 76%, rgba(182, 230, 130, 0.18), transparent 56%), linear-gradient(150deg, #2D2729 0%, #1F1E22 52%, #171619 100%)',
            rail: 'rgba(62, 60, 66, 0.72)',
            card: 'rgba(72, 70, 76, 0.58)',
            border: 'rgba(255, 255, 255, 0.18)',
            accent: '#FFFFFF',
            ctaText: '#18181B',
            pillSoft: 'rgba(255, 255, 255, 0.16)',
            dot2: '#B6E682'
        }
    },
    {
        id: 'soft-pastel',
        name: 'Soft Pastel UI',
        desc: 'Desain matte flat modern tanpa blur dengan palet mint, pink, krem, lilac & aksen hitam tegas',
        themeColor: '#F5F5F7',
        swatches: ['#D1E6E2', '#FFD4EA', '#FEE7A6', '#E2CEF4'],
        preview: {
            canvas: '#F5F5F7',
            rail: '#FFFFFF',
            card: '#FFFFFF',
            card2: '#D1E6E2',
            card3: '#FFD4EA',
            border: '#EAEAEF',
            accent: '#111114',
            pillSoft: '#FEE7A6',
            dot2: '#E2CEF4'
        }
    }
];

function getSavedPantauThemeId() {
    try {
        const saved = localStorage.getItem(PANTAU_THEME_LS_KEY);
        if (PANTAU_THEME_CATALOG.some(t => t.id === saved)) return saved;
    } catch (_) { /* ignore */ }
    return 'porcelain-obsidian';
}

function getActivePantauThemeMeta() {
    const cur = document.documentElement.getAttribute('data-pantau-theme') || getSavedPantauThemeId();
    return PANTAU_THEME_CATALOG.find(t => t.id === cur) || PANTAU_THEME_CATALOG[2];
}

function applyPantauTheme(themeId, persist = true) {
    const meta = PANTAU_THEME_CATALOG.find(t => t.id === themeId) || PANTAU_THEME_CATALOG[2];
    document.documentElement.setAttribute('data-pantau-theme', meta.id);
    if (document.body) {
        document.body.setAttribute('data-pantau-theme', meta.id);
    }

    if (persist) {
        try {
            localStorage.setItem(PANTAU_THEME_LS_KEY, meta.id);
        } catch (_) { /* ignore */ }
    }

    const themeMetaEl = document.getElementById('pantau-theme-color-meta');
    if (themeMetaEl) themeMetaEl.setAttribute('content', meta.themeColor);
    const msNavEl = document.querySelector('meta[name="msapplication-navbutton-color"]');
    if (msNavEl) msNavEl.setAttribute('content', meta.themeColor);
    const colorSchemeEl = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeEl) colorSchemeEl.setAttribute('content', meta.isDark ? 'dark' : 'light');
    document.documentElement.style.backgroundColor = meta.themeColor;
    if (typeof syncMobileThemeColor === 'function') syncMobileThemeColor('app');
    if (typeof syncChartJsColorsForTheme === 'function') syncChartJsColorsForTheme(Boolean(meta.isDark));
    if (document.getElementById('kpi-ltwt-pica-pareto') && typeof renderKpiSeLtWtDashboard === 'function') {
        renderKpiSeLtWtDashboard();
    }

    const profName = document.getElementById('profil-theme-active-name');
    if (profName) profName.textContent = meta.name;
    const profDots = document.getElementById('profil-theme-active-dots');
    if (profDots) {
        profDots.innerHTML = meta.swatches.slice(0, 3)
            .map(c => `<span class="w-3.5 h-3.5 rounded-full border border-white shadow-2xs" style="background:${c};"></span>`)
            .join('');
    }

    renderPantauThemeModalOptions();
}

function renderPantauThemeModalOptions() {
    const grid = document.getElementById('pantau-theme-options-grid');
    if (!grid) return;
    const activeId = getActivePantauThemeMeta().id;

    grid.innerHTML = PANTAU_THEME_CATALOG.map((t, idx) => {
        const isActive = t.id === activeId;
        const p = t.preview;
        const ctaColor = p.ctaText || '#FFFFFF';
        const miniDotBg = t.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.90)';
        return `
            <button type="button" onclick="applyPantauTheme('${t.id}', true)"
                class="pantau-theme-option-card ${isActive ? 'is-selected' : ''} group text-left rounded-2xl p-3 border transition-all focus:outline-none">
                <!-- Mini Visual Preview -->
                <div class="relative h-24 rounded-xl overflow-hidden border mb-2.5 p-2 flex gap-1.5"
                    style="background: ${p.canvas}; border-color: ${p.border};">
                    <!-- Mini Rail -->
                    <div class="w-5 h-full rounded-lg flex flex-col items-center py-1.5 gap-1.5 shrink-0"
                        style="background: ${p.rail}; border: 1px solid ${p.border};">
                        <span class="w-2.5 h-2.5 rounded-full" style="background: ${p.accent};"></span>
                        <span class="w-2.5 h-2.5 rounded-full border" style="background: ${miniDotBg}; border-color: ${p.border};"></span>
                        <span class="w-2.5 h-2.5 rounded-full border" style="background: ${miniDotBg}; border-color: ${p.border};"></span>
                    </div>
                    <!-- Mini Canvas Content -->
                    <div class="flex-1 flex flex-col gap-1.5 min-w-0">
                        <div class="h-4 rounded-md px-1.5 flex items-center justify-between"
                            style="background: ${p.card}; border: 1px solid ${p.border};">
                            <span class="w-10 h-1.5 rounded-full opacity-75" style="background: ${p.accent};"></span>
                            <span class="px-1.5 py-0.5 rounded-full text-[6px] font-bold leading-none" style="background: ${p.accent}; color: ${ctaColor};">CTA</span>
                        </div>
                        <div class="flex-1 grid grid-cols-2 gap-1.5">
                            <div class="rounded-lg p-1.5 flex flex-col justify-between"
                                style="background: ${p.card2 || p.card}; border: 1px solid ${p.border};">
                                <span class="w-8 h-1 rounded-full" style="background: ${p.pillSoft};"></span>
                                <div class="flex items-end gap-1 h-6">
                                    <span class="flex-1 h-3 rounded-t-xs" style="background: ${p.pillSoft};"></span>
                                    <span class="flex-1 h-5 rounded-t-xs" style="background: ${p.accent};"></span>
                                    <span class="flex-1 h-4 rounded-t-xs" style="background: ${p.dot2};"></span>
                                </div>
                            </div>
                            <div class="rounded-lg p-1.5 flex flex-col justify-between"
                                style="background: ${p.card3 || p.card}; border: 1px solid ${p.border};">
                                <span class="w-9 h-1.5 rounded-full" style="background: ${p.pillSoft};"></span>
                                <span class="w-full h-2.5 rounded-md" style="background: ${p.pillSoft};"></span>
                                <span class="w-7 h-1.5 rounded-full" style="background: ${p.dot2}; opacity: 0.90;"></span>
                            </div>
                        </div>
                    </div>
                    ${isActive ? `
                        <span class="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8.5px] font-extrabold shadow-sm"
                            style="background: ${p.accent}; color: ${ctaColor};">
                            <i class="fa-solid fa-check text-[7.5px]"></i>
                            <span>Aktif</span>
                        </span>
                    ` : ''}
                </div>

                <!-- Nama & Deskripsi Tema -->
                <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                        <p class="text-xs font-extrabold text-gray-900 leading-tight truncate">${idx + 1}. ${escapeHtml(t.name)}</p>
                        <p class="text-[10px] text-gray-500 mt-0.5 leading-snug">${escapeHtml(t.desc)}</p>
                    </div>
                    <div class="flex items-center -space-x-1 shrink-0 pt-0.5">
                        ${t.swatches.map(c => `<span class="w-3.5 h-3.5 rounded-full border border-white shadow-2xs" style="background:${c};"></span>`).join('')}
                    </div>
                </div>
            </button>
        `;
    }).join('');
}

function openPantauThemeModal() {
    const modal = document.getElementById('modal-pantau-theme');
    if (!modal) return;
    renderPantauThemeModalOptions();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closePantauThemeModal() {
    const modal = document.getElementById('modal-pantau-theme');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function initMobileKeyboardChatGuard() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.__pantauMobKeyboardGuardReady) return;
    window.__pantauMobKeyboardGuardReady = true;

    let baseHeight = Math.max(window.innerHeight || 0, window.visualViewport?.height || 0);
    let blurTimer = null;

    const isEditableTextEl = (el) => {
        if (!el || el === document.body) return false;
        const tag = String(el.tagName || '').toUpperCase();
        if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
        if (tag === 'INPUT') {
            const tp = String(el.type || 'text').toLowerCase();
            if (['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color', 'hidden'].includes(tp)) return false;
            return !el.readOnly && !el.disabled;
        }
        return Boolean(el.isContentEditable);
    };

    const isChatInputEl = (el) => {
        if (!el) return false;
        if (el.getAttribute && el.getAttribute('data-info-chat-input') === '1') return true;
        return Boolean(el.closest && el.closest('#info-chat-composer-bar'));
    };

    const clearChatViewFit = (chatView) => {
        if (!chatView || chatView.dataset.kbFit !== '1') return;
        chatView.style.removeProperty('flex');
        chatView.style.removeProperty('height');
        chatView.style.removeProperty('max-height');
        chatView.style.removeProperty('min-height');
        delete chatView.dataset.kbFit;
    };

    const syncKeyboardState = () => {
        const isMobile = !isDesktopViewport();
        const chatView = document.getElementById('informasi-chat-view');
        if (!isMobile) {
            document.body.classList.remove('is-mobile-keyboard-open', 'is-mobile-chat-typing', 'is-mobile-chat-overlay-kb');
            document.documentElement.style.removeProperty('--mobile-kb-inset');
            document.documentElement.style.removeProperty('--mobile-vv-height');
            document.documentElement.style.removeProperty('--mobile-chat-top');
            clearChatViewFit(chatView);
            return;
        }

        const activeEl = document.activeElement;
        const textFocused = isEditableTextEl(activeEl);
        const chatFocused = textFocused && isChatInputEl(activeEl);
        const vv = window.visualViewport;
        const winH = window.innerHeight || 0;
        const vvH = vv ? vv.height : winH;
        const vvTop = vv ? vv.offsetTop : 0;

        if (!textFocused) {
            baseHeight = Math.max(winH, vvH);
        }

        const visibleBottom = winH > 0
            ? Math.min(vv ? Math.round(vvH + vvTop) : winH, winH)
            : Math.round(vvH + vvTop);
        const kbInset = Math.max(0, Math.round(winH - vvH - vvTop));
        const shrinkDelta = Math.max(0, Math.round(baseHeight - Math.min(vvH, winH || vvH)));
        // Hanya anggap keyboard terbuka jika ada input teks aktif DAN viewport menyusut nyata (> 120px)
        // Mencegah animasi address bar saat scroll ke bawah menyembunyikan tombol Kembali (<)
        const kbVisible = textFocused && (kbInset > 120 || shrinkDelta > 140);
        const hideBottomNav = chatFocused || kbVisible;
        const overlayMode = chatFocused && kbInset > 50;

        document.documentElement.style.setProperty('--mobile-kb-inset', `${kbInset}px`);
        document.documentElement.style.setProperty('--mobile-vv-height', `${visibleBottom}px`);
        document.body.classList.toggle('is-mobile-keyboard-open', hideBottomNav);
        document.body.classList.toggle('is-mobile-chat-typing', chatFocused);
        document.body.classList.toggle('is-mobile-chat-overlay-kb', overlayMode);

        // Kolom chat ikut naik mengikuti keyboard: matikan flex-1 & kunci tinggi kartu obrolan di atas keyboard
        if (chatView) {
            const kbActiveForChat = kbInset > 50 || shrinkDelta > 80 || vvH < baseHeight - 80 || winH < baseHeight - 80;
            if (chatFocused && kbActiveForChat && !chatView.classList.contains('hidden')) {
                if (window.scrollY > 0) window.scrollTo(0, 0);
                const top = Math.max(0, Math.round(chatView.getBoundingClientRect().top));
                document.documentElement.style.setProperty('--mobile-chat-top', `${top}px`);
                const targetH = Math.max(140, Math.round(visibleBottom - top - 6));
                chatView.style.setProperty('flex', '0 0 auto', 'important');
                chatView.style.setProperty('height', `${targetH}px`, 'important');
                chatView.style.setProperty('max-height', `${targetH}px`, 'important');
                chatView.style.setProperty('min-height', '0px', 'important');
                chatView.dataset.kbFit = '1';
            } else {
                clearChatViewFit(chatView);
                if (!chatFocused) {
                    document.documentElement.style.removeProperty('--mobile-chat-top');
                }
            }
        }

        if (chatFocused) {
            // Jaga layar chat tetap diam (tidak ikut terdorong naik keluar layar atas)
            if (window.scrollY > 0) window.scrollTo(0, 0);
            const msgBox = document.getElementById('info-chat-scroll-body') || document.getElementById('info-chat-messages');
            if (msgBox) {
                requestAnimationFrame(() => {
                    msgBox.scrollTop = msgBox.scrollHeight;
                });
            }
        }
    };

    window.syncMobileKeyboardChatGuard = syncKeyboardState;

    document.addEventListener('focusin', (e) => {
        if (blurTimer) { clearTimeout(blurTimer); blurTimer = null; }
        if (!isDesktopViewport() && isEditableTextEl(e.target)) {
            syncKeyboardState();
            if (isChatInputEl(e.target)) {
                // Cegah browser mendorong seluruh dokumen ke atas saat keyboard beranimasi muncul
                [30, 120, 260, 450, 700].forEach((delay) => {
                    setTimeout(() => {
                        if (window.scrollY > 0) window.scrollTo(0, 0);
                        syncKeyboardState();
                    }, delay);
                });
            }
        }
    }, true);

    document.addEventListener('focusout', () => {
        if (blurTimer) clearTimeout(blurTimer);
        blurTimer = setTimeout(() => {
            blurTimer = null;
            syncKeyboardState();
        }, 120);
    }, true);

    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncKeyboardState, { passive: true });
        window.visualViewport.addEventListener('scroll', syncKeyboardState, { passive: true });
    }
    window.addEventListener('resize', syncKeyboardState, { passive: true });
    window.addEventListener('orientationchange', () => {
        setTimeout(() => {
            baseHeight = Math.max(window.innerHeight || 0, window.visualViewport?.height || 0);
            syncKeyboardState();
        }, 250);
    });
}

function initPantauThemeSystem() {
    applyPantauTheme(getSavedPantauThemeId(), false);
}

/* =====================================================================
 * 5B. TOMBOL CLEAR (X) UNIVERSAL PADA SEMUA KOLOM SEARCHING
 * ===================================================================== */

function attachClearButtonToSearchInput(inputEl) {
    if (!inputEl || inputEl.dataset.clearBtnAttached === '1') return;
    const parent = inputEl.parentElement;
    if (!parent) return;
    // Lewati input yang sudah memiliki tombol clear khusus (mis. roster-daily-search, global-search-input)
    if (parent.querySelector('button[id*="clear"], .pantau-search-clear-btn')) {
        inputEl.dataset.clearBtnAttached = '1';
        return;
    }

    inputEl.dataset.clearBtnAttached = '1';
    if (getComputedStyle(parent).position === 'static') {
        parent.classList.add('relative');
    }
    inputEl.classList.add('has-search-clear-btn');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pantau-search-clear-btn hidden';
    btn.title = 'Hapus teks pencarian';
    btn.setAttribute('aria-label', 'Hapus teks pencarian');
    btn.innerHTML = '<i class="fa-solid fa-xmark text-[10px]"></i>';

    const syncVisibility = () => {
        const hasVal = String(inputEl.value || '').length > 0;
        btn.classList.toggle('hidden', !hasVal);
    };

    btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
    });
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!inputEl.value) return;
        inputEl.value = '';
        syncVisibility();
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        inputEl.focus();
    });

    inputEl.addEventListener('input', syncVisibility);
    inputEl.addEventListener('change', syncVisibility);
    inputEl.addEventListener('focus', syncVisibility);
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && inputEl.value) {
            e.preventDefault();
            inputEl.value = '';
            syncVisibility();
            inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
    });

    parent.appendChild(btn);
    syncVisibility();
}

function initUniversalSearchClearButtons(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    const selector = 'input[type="text"][id*="search"], input[type="search"], input[type="text"][placeholder^="Cari "]';
    root.querySelectorAll(selector).forEach(attachClearButtonToSearchInput);
}

/* =====================================================================
 * 6. APPLY ROLE & NAVIGASI TERPADU (DIPANGGIL SAAT LOGIN / GANTI ROLE / INIT)
 * ===================================================================== */

let _lastAppliedAccessUserSig = '';

function applyRoleAccessAndNavigationUi() {
    const role = getNormalizedAccessRole();
    const teamInfo = getManpowerTeamInfo();
    const userSig = `${role}|${teamInfo.team || 'staff'}|${teamInfo.jabatan}|${teamInfo.nrp}`;
    const isUserChanged = _lastAppliedAccessUserSig !== userSig;
    _lastAppliedAccessUserSig = userSig;

    syncDesktopSidebarForRole(role);

    if (isUserChanged) {
        if (typeof activeRosterSubMenu !== 'undefined') {
            activeRosterSubMenu = teamInfo.isManpower ? teamInfo.defaultRosterSubTab : 'all';
        }
        if (typeof resetRosterPersonalDefaultToSelf === 'function') {
            resetRosterPersonalDefaultToSelf();
        }
    }

    if (typeof syncKpiSeTabsForUser === 'function') {
        syncKpiSeTabsForUser(isUserChanged);
    }
    if (typeof syncRosterCategoryBarForUser === 'function') {
        syncRosterCategoryBarForUser();
    }
    if (typeof syncRosterDailyFormatsForUser === 'function') {
        syncRosterDailyFormatsForUser(isUserChanged);
    }
    if (typeof refreshAllBulkSelectTablesForRole === 'function') {
        refreshAllBulkSelectTablesForRole();
    }

    const check = resolveAllowedNavigationTarget(currentSection, currentSubSection);
    if (check.redirected) {
        navigateTo(check.section, check.subSection || null);
        return;
    }

    updateMobileNavigationUi(currentSection, currentSubSection);
    syncMobileActionGroupVisibility();
    if (currentSection === 'profil') renderProfilSection();
    if (currentSection === 'searching') renderGlobalSearchResults();
}

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        initPantauThemeSystem();
        ensureMobileHeaderBrandLogo();
        initUniversalSearchClearButtons();
        initMobileMinimalToolbars();
        initMobileDockScrollGlass();
        initMobileKeyboardChatGuard();
        initDesktopHoverSidebar();
        setTimeout(() => {
            initUniversalSearchClearButtons();
            applyRoleAccessAndNavigationUi();
        }, 40);
    });
}

if (typeof window !== 'undefined') {
    let _lastDesktopState = isDesktopViewport();
    window.addEventListener('resize', () => {
        const nowDesktop = isDesktopViewport();
        if (nowDesktop !== _lastDesktopState) {
            _lastDesktopState = nowDesktop;
            if (nowDesktop) {
                closeMobileFilterDrawer(true);
                closeAllMobileActionGroups();
                if (currentSection === 'profil' && getNormalizedAccessRole() !== 'karyawan') {
                    navigateTo('informasi');
                }
            }
        }
        if (!nowDesktop && typeof positionMobileNavActivePill === 'function') {
            positionMobileNavActivePill(false);
        }
    });
}
