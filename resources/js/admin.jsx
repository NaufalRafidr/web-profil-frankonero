import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
    Archive,
    ArrowUpRight,
    BriefcaseBusiness,
    Building2,
    Check,
    CircleUserRound,
    Eye,
    EyeOff,
    FileText,
    GalleryHorizontalEnd,
    LayoutDashboard,
    LogOut,
    Mail,
    Menu,
    Pencil,
    Plus,
    Rocket,
    RotateCcw,
    Save,
    Search,
    Settings,
    Sparkles,
    Target,
    Trash2,
    X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    createPublishedPortfolioContent,
    getPortfolioContent,
    normalizeListItems,
    normalizePortfolioContent,
    portfolio,
} from './data/portfolio';
import { RichText, RichTextEditor } from './components/RichText';

const ConfirmationContext = createContext(null);

function useConfirmation() {
    const requestConfirmation = useContext(ConfirmationContext);

    if (!requestConfirmation) throw new Error('useConfirmation must be used within ConfirmationProvider.');

    return requestConfirmation;
}

function ConfirmationProvider({ children }) {
    const [dialog, setDialog] = useState(null);

    useEffect(() => {
        if (!dialog) return undefined;

        const previousOverflow = document.body.style.overflow;
        const handleKeydown = (event) => event.key === 'Escape' && closeDialog(false);
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeydown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeydown);
        };
    }, [dialog]);

    const requestConfirmation = (options) => new Promise((resolve) => {
        setDialog({
            title: 'Konfirmasi penghapusan',
            message: 'Apakah Anda yakin ingin menghapus data ini?',
            confirmLabel: 'Ya, hapus',
            ...options,
            resolve,
        });
    });

    const closeDialog = (confirmed) => {
        if (!dialog) return;

        dialog.resolve(confirmed);
        setDialog(null);
    };

    return (
        <ConfirmationContext.Provider value={requestConfirmation}>
            {children}
            <AnimatePresence>
                {dialog && (
                    <motion.div className="fixed inset-0 z-[200] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => closeDialog(false)}>
                        <motion.div role="alertdialog" aria-modal="true" aria-labelledby="confirmation-title" aria-describedby="confirmation-message" className="w-full max-w-md border border-white/15 bg-[#171a1d] shadow-[0_30px_90px_rgba(0,0,0,0.55)]" initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} onMouseDown={(event) => event.stopPropagation()}>
                            <div className="flex items-start gap-4 p-6 sm:p-7">
                                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-red-400/30 bg-red-400/[0.07] text-red-300"><Trash2 size={19} /></span>
                                <div><p className="text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-red-300">Tindakan permanen</p><h2 id="confirmation-title" className="mt-2 font-display text-2xl text-white">{dialog.title}</h2><p id="confirmation-message" className="mt-3 text-sm leading-6 text-white/45">{dialog.message}</p></div>
                            </div>
                            <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] p-5 sm:flex-row sm:justify-end sm:px-7">
                                <button type="button" autoFocus onClick={() => closeDialog(false)} className="min-h-10 border border-white/10 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/55 transition hover:border-white/30 hover:text-white">Batal</button>
                                <button type="button" onClick={() => closeDialog(true)} className="inline-flex min-h-10 items-center justify-center gap-2 bg-red-500 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-red-400"><Trash2 size={14} /> {dialog.confirmLabel}</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </ConfirmationContext.Provider>
    );
}

const navigation = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile & Hero', icon: CircleUserRound },
    { id: 'journey', label: 'Career Journey', icon: Archive },
    { id: 'projects', label: 'Projects', icon: BriefcaseBusiness },
    { id: 'futurePlans', label: 'Future Plans', icon: Target },
    { id: 'gallery', label: 'Activity Gallery', icon: GalleryHorizontalEnd },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'contact', label: 'Contact', icon: Mail },
];

const collectionConfig = {
    journey: {
        title: 'Career Journey',
        description: 'Kelola periode pendidikan, organisasi, internship, dan perjalanan karier.',
        singular: 'Journey entry',
        fields: [
            ['year', 'Tahun / Periode'],
            ['type', 'Tipe'],
            ['title', 'Judul / Posisi'],
            ['institution', 'Institusi / Perusahaan'],
            ['description', 'Deskripsi (Paragraf Pembuka)', 'richtext'],
            ['achievement', 'The Experience', 'richtext'],
            ['keyAchievement', 'Achievement', 'list'],
            ['image', 'Foto Dokumentasi', 'image'],
        ],
    },
    projects: {
        title: 'Projects',
        description: 'Atur karya terpilih, teknologi, status, dan cerita di balik setiap proyek.',
        singular: 'Project',
        fields: [
            ['title', 'Nama Project'],
            ['category', 'Kategori'],
            ['status', 'Status Project'],
            ['description', 'Deskripsi (Paragraf Pembuka)', 'richtext'],
            ['longDescription', 'Behind the Project', 'richtext'],
            ['tech', 'Project Highlights', 'list'],
            ['image', 'Foto Thumbnail', 'image'],
        ],
    },
    futurePlans: {
        title: 'Future Plans',
        description: 'Susun roadmap dan indikator progres untuk chapter kehidupan berikutnya.',
        singular: 'Future goal',
        fields: [
            ['horizon', 'Horizon'],
            ['timeframe', 'Target Waktu'],
            ['title', 'Nama Target'],
            ['description', 'Deskripsi', 'textarea'],
            ['progress', 'Progress (%)', 'number'],
        ],
    },
    gallery: {
        title: 'Activity Gallery',
        description: 'Kurasi dokumentasi kegiatan, kategori, dan kisah singkat setiap foto.',
        singular: 'Gallery photo',
        fields: [
            ['title', 'Judul Kegiatan'],
            ['category', 'Kategori'],
            ['date', 'Tanggal / Tahun'],
            ['description', 'Deskripsi', 'textarea'],
            ['image', 'Foto Kegiatan', 'image'],
        ],
    },
    companies: {
        title: 'Companies & Experience',
        description: 'Kelola perusahaan yang dimiliki atau dijalankan, sekaligus perusahaan tempat pemilik website memiliki pengalaman kerja.',
        singular: 'Company',
        fields: [
            ['initials', 'Kode / Inisial'],
            ['entryType', 'Jenis Keterlibatan', 'select', ['Owned Company', 'Work Experience']],
            ['name', 'Nama Perusahaan'],
            ['role', 'Peran / Posisi'],
            ['period', 'Periode'],
            ['description', 'Deskripsi / Kontribusi', 'textarea'],
            ['logo', 'Logo Perusahaan', 'image'],
            ['website', 'Website', 'url'],
        ],
    },
};

const newItemTemplates = {
    journey: {
        year: '',
        type: '',
        title: '',
        institution: '',
        description: '',
        achievement: '',
        keyAchievement: [''],
        image: '',
    },
    projects: {
        title: '',
        category: '',
        status: '',
        description: '',
        longDescription: '',
        tech: [''],
        image: '',
    },
    futurePlans: {
        horizon: '',
        timeframe: '',
        title: '',
        description: '',
        progress: '',
    },
    gallery: {
        title: '',
        category: '',
        date: '',
        description: '',
        image: '',
    },
    companies: {
        initials: '',
        entryType: '',
        name: '',
        role: '',
        period: '',
        description: '',
        logo: '',
        website: '',
    },
};

const fieldPlaceholders = {
    journey: {
        year: 'Contoh: 2020–2024',
        type: 'Contoh: Education, Organization, Internship, atau Career',
        title: 'Masukkan judul perjalanan atau posisi',
        institution: 'Masukkan nama institusi atau perusahaan',
        description: 'Ceritakan ringkasan pengalaman pada periode ini',
        achievement: 'Jelaskan pengalaman dan pencapaian utama',
        keyAchievement: 'Masukkan achievement',
    },
    projects: {
        title: 'Masukkan nama project',
        category: 'Contoh: Digital Product',
        status: 'Contoh: In Progress atau Completed',
        description: 'Tuliskan ringkasan singkat project',
        longDescription: 'Ceritakan proses, tantangan, dan hasil project',
        tech: 'Masukkan highlight project',
    },
    futurePlans: {
        horizon: 'Contoh: Short-Term',
        timeframe: 'Contoh: 1–2 tahun',
        title: 'Masukkan nama target',
        description: 'Jelaskan target dan langkah yang direncanakan',
        progress: 'Contoh: 50',
    },
    gallery: {
        title: 'Masukkan judul kegiatan',
        category: 'Contoh: Education atau Personal Activities',
        date: 'Contoh: Desember 2026',
        description: 'Ceritakan kegiatan atau momen pada foto',
    },
    companies: {
        initials: 'Contoh: FN',
        entryType: 'Pilih jenis keterlibatan',
        name: 'Masukkan nama perusahaan',
        role: 'Masukkan peran atau posisi',
        period: 'Contoh: 2024–Present',
        description: 'Jelaskan perusahaan, peran, dan kontribusi Anda',
        website: 'Contoh: https://perusahaan.com',
    },
};

function cloneContent(value) {
    return JSON.parse(JSON.stringify(value));
}

function isExampleValue(value) {
    if (typeof value !== 'string') return false;

    const plainValue = value.replace(/<[^>]+>/g, '').trim();

    return /^\[[^\]]+\]$/.test(plainValue);
}

function getInitialContent() {
    try {
        const adminContent = window.localStorage.getItem('museum-admin-content')
            || window.localStorage.getItem('museum-admin-draft');

        return adminContent ? cloneContent(normalizePortfolioContent(JSON.parse(adminContent))) : cloneContent(normalizePortfolioContent(portfolio));
    } catch {
        return cloneContent(portfolio);
    }
}

function cacheAdminContent(content, publishedContent) {
    window.localStorage.setItem('museum-admin-content', JSON.stringify(content));
    window.localStorage.removeItem('museum-admin-draft');

    if (publishedContent) {
        window.localStorage.setItem('museum-portfolio-content', JSON.stringify(publishedContent));
    }
}

async function getServerContent() {
    const response = await fetch('/admin/portfolio-content', {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        throw new Error('Konten dashboard tidak dapat dimuat dari server.');
    }

    return response.json();
}

async function updateServerContent(content, publishedContent) {
    const payload = { content };

    if (publishedContent) {
        payload.published_content = publishedContent;
    }

    const response = await fetch('/admin/portfolio-content', {
        method: 'PUT',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
        },
        body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok) {
        const validationMessage = Object.values(result.errors || {}).flat()[0];

        throw new Error(validationMessage || result.message || 'Konten dashboard gagal disimpan ke server.');
    }

    return result;
}

function getItemTitle(item) {
    return item.title || item.name || item.horizon || 'Untitled entry';
}

function getItemMeta(section, item) {
    const metaBySection = {
        journey: `${item.year} · ${item.institution}`,
        projects: `${item.category} · ${item.status}`,
        futurePlans: `${item.horizon} · ${item.timeframe}`,
        gallery: `${item.category} · ${item.date}`,
        companies: `${item.role} · ${item.period}`,
    };

    return metaBySection[section];
}

function Sidebar({ activeSection, isOpen, onClose, onNavigate, ownerName, siteName, logoUrl }) {
    const siteInitial = siteName.trim().charAt(0).toUpperCase() || 'M';
    const requestConfirmation = useConfirmation();

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const desktopMediaQuery = window.matchMedia('(min-width: 64rem)');
        const handleKeydown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        const handleDesktopViewport = (event) => {
            if (event.matches) onClose();
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeydown);
        desktopMediaQuery.addEventListener('change', handleDesktopViewport);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeydown);
            desktopMediaQuery.removeEventListener('change', handleDesktopViewport);
        };
    }, [isOpen, onClose]);

    const confirmLogout = async (event) => {
        event.preventDefault();

        const logoutForm = event.currentTarget;
        const confirmed = await requestConfirmation({
            title: 'Konfirmasi logout',
            message: 'Apakah Anda yakin ingin keluar dari dashboard admin?',
            confirmLabel: 'Ya, logout',
        });

        if (confirmed) {
            logoutForm.submit();
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.button
                        type="button"
                        aria-label="Tutup menu"
                        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>

            <aside className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[min(18rem,calc(100vw-2rem))] flex-col overflow-hidden border-r border-white/[0.07] bg-[#0b0d0f] transition-transform duration-300 lg:w-[18rem] lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="admin-sidebar__header flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
                    <a href="/" className="group flex items-center gap-3" aria-label="Kembali ke portfolio">
                        <span className={`grid size-9 shrink-0 place-items-center overflow-hidden border border-gold/50 transition group-hover:border-gold ${logoUrl ? 'p-1 group-hover:bg-gold/10' : 'font-display text-lg text-gold group-hover:bg-gold group-hover:text-ink'}`}>
                            {logoUrl ? <img src={logoUrl} alt="" aria-hidden="true" className="size-full object-contain" /> : siteInitial}
                        </span>
                        <span>
                            <span className="block max-w-40 truncate text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/80">{siteName}</span>
                            <span className="mt-0.5 block text-[0.55rem] uppercase tracking-[0.23em] text-white/30">Admin Console</span>
                        </span>
                    </a>
                    <button type="button" onClick={onClose} className="grid size-9 place-items-center text-white/50 lg:hidden" aria-label="Tutup sidebar"><X size={18} /></button>
                </div>

                <div className="admin-sidebar__content min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
                    <p className="px-2 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-white/35">Content Collection</p>
                    <nav className="admin-sidebar__nav mt-2 grid gap-0.5" aria-label="Navigasi admin">
                        {navigation.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onNavigate(id)}
                                className={`admin-sidebar__nav-item group flex min-h-8 w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-[0.8rem] leading-4 font-medium transition ${activeSection === id ? 'bg-gold text-ink' : 'text-white/60 hover:bg-white/[0.04] hover:text-white'}`}
                            >
                                <Icon size={16} />
                                <span>{label}</span>
                                {activeSection === id && <span className="ml-auto size-1.5 rounded-full bg-ink" />}
                            </button>
                        ))}
                    </nav>

                    <div className="admin-sidebar__system mt-3 border-t border-white/[0.07] pt-3">
                        <p className="px-2 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-white/35">System</p>
                        <button type="button" onClick={() => onNavigate('settings')} className={`admin-sidebar__system-button mt-2 flex min-h-8 w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-[0.8rem] leading-4 transition ${activeSection === 'settings' ? 'bg-gold text-ink' : 'text-white/60 hover:bg-white/[0.04] hover:text-white'}`}><Settings size={16} /> Settings {activeSection === 'settings' && <span className="ml-auto size-1.5 rounded-full bg-ink" />}</button>
                    </div>
                </div>

                <div className="admin-sidebar__footer shrink-0 border-t border-white/[0.07] p-3">
                    <div className="admin-sidebar__profile flex items-center gap-2.5 rounded-sm bg-white/[0.035] p-2.5">
                        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gold/15 font-display text-base text-gold">A</div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[0.8rem] font-semibold text-white">{ownerName}</p>
                            <p className="mt-0.5 text-[0.55rem] uppercase tracking-[0.16em] text-white/40">Portfolio owner</p>
                        </div>
                        <form method="POST" action="/admin/logout" onSubmit={confirmLogout}>
                            <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.content || ''} />
                            <button type="submit" className="grid size-8 place-items-center text-white/30 transition hover:text-white" aria-label="Keluar dari dashboard" title="Keluar"><LogOut size={15} /></button>
                        </form>
                    </div>
                </div>
            </aside>
        </>
    );
}

function Topbar({ activeSection, onMenu, status }) {
    const activeLabel = navigation.find((item) => item.id === activeSection)?.label || (activeSection === 'settings' ? 'Settings' : 'Dashboard');

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0e1012]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-4">
                <button type="button" onClick={onMenu} className="grid size-10 shrink-0 place-items-center border border-white/10 text-white/60 lg:hidden" aria-label="Buka menu"><Menu size={19} /></button>
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{activeLabel}</p>
                    <p className="mt-1 hidden text-[0.55rem] uppercase tracking-[0.18em] text-white/30 sm:block">{status}</p>
                </div>
            </div>
        </header>
    );
}

function StatCard({ icon: Icon, label, value, note, delay }) {
    return (
        <motion.article
            className="border border-white/[0.08] bg-[#131619] p-5 sm:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
        >
            <div className="flex items-start justify-between gap-4">
                <span className="grid size-11 place-items-center rounded-sm bg-gold/10 text-gold"><Icon size={19} /></span>
                <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-2.5 py-1 text-[0.5rem] font-semibold uppercase tracking-[0.13em] text-emerald-300">Active</span>
            </div>
            <p className="mt-7 font-display text-4xl text-white">{value}</p>
            <p className="mt-2 text-xs font-semibold text-white/70">{label}</p>
            <p className="mt-2 text-[0.64rem] leading-5 text-white/30">{note}</p>
        </motion.article>
    );
}

function Overview({ content, onNavigate, siteName }) {
    const stats = [
        [Archive, 'Journey entries', content.journey.length, `${content.journey.filter((item) => item.publicationStatus === 'published').length} published · ${content.journey.filter((item) => item.publicationStatus === 'draft').length} draft`],
        [BriefcaseBusiness, 'Projects', content.projects.length, `${content.projects.filter((item) => item.publicationStatus === 'published').length} published · ${content.projects.filter((item) => item.publicationStatus === 'draft').length} draft`],
        [GalleryHorizontalEnd, 'Gallery photos', content.gallery.length, `${content.gallery.filter((item) => item.publicationStatus === 'published').length} published · ${content.gallery.filter((item) => item.publicationStatus === 'draft').length} draft`],
        [Building2, 'Companies & experience', content.companies.length, `${content.companies.filter((item) => item.publicationStatus === 'published').length} published · ${content.companies.filter((item) => item.publicationStatus === 'draft').length} draft`],
    ];
    const draftCollections = [
        ['Career Journey', 'journey'],
        ['Projects', 'projects'],
        ['Future Plans', 'futurePlans'],
        ['Activity Gallery', 'gallery'],
        ['Companies & Experience', 'companies'],
    ].map(([label, section]) => ({
        label,
        section,
        count: content[section].filter((item) => item.publicationStatus === 'draft').length,
    })).filter(({ count }) => count > 0);
    const totalDrafts = draftCollections.reduce((total, collection) => total + collection.count, 0);

    return (
        <div className="grid gap-7">
            <motion.section
                className="relative overflow-hidden border border-gold/20 bg-gradient-to-br from-[#1c1b17] to-[#111315] p-6 sm:p-9"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="absolute -right-24 -top-32 size-80 rounded-full border border-gold/10" />
                <div className="absolute -right-10 -top-20 size-52 rounded-full border border-gold/10" />
                <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-gold"><Sparkles size={14} /> {siteName} Control Room</div>
                        <h1 className="mt-5 max-w-2xl font-display text-4xl leading-tight text-white sm:text-5xl">Selamat datang kembali, {content.owner.name}.</h1>
                        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45">Kelola seluruh chapter perjalanan Anda dari satu ruang. Konten yang dipublikasikan akan muncul pada portfolio setelah halaman direfresh.</p>
                    </div>
                    <button type="button" onClick={() => onNavigate('profile')} className="flex min-h-11 w-fit items-center gap-3 border border-gold/40 px-5 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-ink">Continue curating <ArrowUpRight size={15} /></button>
                </div>
            </motion.section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(([Icon, label, value, note], index) => <StatCard key={label} icon={Icon} label={label} value={value} note={note} delay={0.08 * index} />)}
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
                <article className="border border-white/[0.08] bg-[#131619]">
                    <div className="flex items-center justify-between border-b border-white/[0.07] p-5 sm:px-6">
                        <div><h2 className="text-sm font-semibold text-white">Draft untuk ditinjau</h2><p className="mt-1 text-[0.62rem] text-white/30">Konten yang belum tampil di portfolio publik.</p></div>
                        <span className="flex items-center gap-2 text-xs text-gold"><FileText size={16} /> {totalDrafts} draft</span>
                    </div>
                    <div className="grid gap-2 p-4 sm:p-5">
                        {draftCollections.length > 0 ? draftCollections.map(({ label, section, count }) => (
                            <button type="button" key={section} onClick={() => onNavigate(section)} className="group flex min-h-12 items-center gap-3 rounded-sm px-3 text-left text-xs text-white/60 transition hover:bg-white/[0.04] hover:text-white">
                                <span className="min-w-0 flex-1 truncate">{label}</span>
                                <span className="text-amber-300">{count} {count === 1 ? 'draft' : 'drafts'}</span>
                                <ArrowUpRight size={14} className="text-white/25 transition group-hover:text-gold" />
                            </button>
                        )) : <p className="px-3 py-4 text-xs leading-5 text-white/40">Tidak ada draft tertunda. Semua konten tersimpan sudah dipublikasikan.</p>}
                    </div>
                </article>

                <article className="border border-white/[0.08] bg-[#131619]">
                    <div className="border-b border-white/[0.07] p-5 sm:px-6"><h2 className="text-sm font-semibold text-white">Quick actions</h2><p className="mt-1 text-[0.62rem] text-white/30">Jalan cepat untuk memperbarui koleksi.</p></div>
                    <div className="grid gap-2 p-4">
                        {[
                            [Plus, 'Add a new project', 'projects'],
                            [FileText, 'Update career journey', 'journey'],
                            [GalleryHorizontalEnd, 'Curate activity gallery', 'gallery'],
                            [Mail, 'Review contact details', 'contact'],
                        ].map(([Icon, label, section]) => (
                            <button type="button" key={label} onClick={() => onNavigate(section)} className="group flex items-center gap-3 rounded-sm p-3 text-left text-xs text-white/50 transition hover:bg-white/[0.04] hover:text-white"><span className="grid size-9 place-items-center bg-white/[0.04] text-gold"><Icon size={16} /></span><span>{label}</span><ArrowUpRight size={14} className="ml-auto opacity-0 transition group-hover:opacity-100" /></button>
                        ))}
                    </div>
                </article>
            </section>
        </div>
    );
}

function Field({ label, children, full = false }) {
    return <label className={`grid gap-2.5 ${full ? 'md:col-span-2' : ''}`}><span className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-white/35">{label}</span>{children}</label>;
}

const inputClass = 'min-h-11 w-full border border-white/10 bg-[#0d0f11] px-3.5 text-base text-white outline-none transition placeholder:text-white/15 focus:border-gold/70 sm:text-sm';
const textareaClass = `${inputClass} resize-none py-3 leading-6`;

function ImageField({ value = '', onChange, imageLabel = 'Foto', maxDimension = 1600 }) {
    const [source, setSource] = useState(() => value.startsWith('data:image/') ? 'device' : 'link');
    const [error, setError] = useState('');
    const requestConfirmation = useConfirmation();

    const selectSource = async (nextSource) => {
        if (nextSource === 'link' && value.startsWith('data:image/')) {
            const confirmed = await requestConfirmation({
                title: `Ganti sumber ${imageLabel.toLowerCase()}?`,
                message: `${imageLabel} yang dipilih dari perangkat akan dihapus dari field ini.`,
                confirmLabel: 'Ya, ganti',
            });
            if (!confirmed) return;
            onChange('');
        }

        setSource(nextSource);
        setError('');
    };
    const removeImage = async () => {
        const confirmed = await requestConfirmation({
            title: `Hapus ${imageLabel.toLowerCase()}?`,
            message: `${imageLabel} akan dihapus dari konten ini. Tindakan ini baru tersimpan setelah Anda menyimpan perubahan.`,
        });
        if (!confirmed) return;

        onChange('');
        setError('');
    };

    const handleFile = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Pilih file gambar seperti JPG, PNG, atau WebP.');
            return;
        }

        if (file.size > 12 * 1024 * 1024) {
            setError('Ukuran file maksimal 12 MB.');
            return;
        }

        try {
            const dataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('File tidak dapat dibaca.'));
                reader.onload = () => {
                    const image = new Image();
                    image.onerror = () => reject(new Error(`File ${imageLabel.toLowerCase()} tidak valid.`));
                    image.onload = () => {
                        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(image.width * scale));
                        canvas.height = Math.max(1, Math.round(image.height * scale));
                        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
                        const outputType = file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg';
                        resolve(canvas.toDataURL(outputType, outputType === 'image/png' ? undefined : 0.82));
                    };
                    image.src = reader.result;
                };
                reader.readAsDataURL(file);
            });

            onChange(dataUrl);
            setSource('device');
            setError('');
        } catch (fileError) {
            setError(fileError.message || `${imageLabel} gagal dimuat. Coba pilih file lain.`);
        }
    };

    return (
        <div className="grid gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label={`Sumber ${imageLabel.toLowerCase()}`}>
                <button type="button" onClick={() => selectSource('link')} className={`min-h-9 border px-3 text-[0.58rem] font-semibold uppercase tracking-[0.12em] transition ${source === 'link' ? 'border-gold/60 bg-gold/10 text-gold' : 'border-white/10 text-white/40 hover:text-white'}`}>Kirim link</button>
                <button type="button" onClick={() => selectSource('device')} className={`min-h-9 border px-3 text-[0.58rem] font-semibold uppercase tracking-[0.12em] transition ${source === 'device' ? 'border-gold/60 bg-gold/10 text-gold' : 'border-white/10 text-white/40 hover:text-white'}`}>Pilih dari perangkat</button>
            </div>
            {source === 'link' ? (
                <input type="url" className={inputClass} value={value.startsWith('data:image/') ? '' : value} placeholder="https://contoh.com/foto.jpg" onChange={(event) => onChange(event.target.value)} />
            ) : (
                <input type="file" accept="image/*" className={`${inputClass} py-2 file:mr-3 file:border-0 file:bg-gold file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink`} onChange={handleFile} />
            )}
            <p className="text-[0.62rem] leading-5 text-white/30">{imageLabel} dari perangkat akan dikompres, lalu disimpan ke server bersama konten saat form disimpan. Maksimal 12 MB sebelum dikompres.</p>
            {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
            {value && (
                <div className="flex flex-wrap items-start gap-3">
                    <img src={value} alt={`Preview ${imageLabel.toLowerCase()}`} className="max-h-40 w-fit max-w-full border border-white/10 object-contain" />
                    <button type="button" onClick={removeImage} className="min-h-9 border border-red-400/30 px-3 text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-red-300 transition hover:border-red-400/60 hover:bg-red-400/10">Hapus {imageLabel.toLowerCase()}</button>
                </div>
            )}
        </div>
    );
}

function ProfileEditor({ content, publishedContent, onSave, onReset }) {
    const [draftProfile, setDraftProfile] = useState(() => ({
        owner: cloneContent(content.owner),
        site: cloneContent(content.site),
    }));
    const [validationError, setValidationError] = useState('');
    const owner = draftProfile.owner;
    const site = draftProfile.site;

    useEffect(() => {
        setDraftProfile({
            owner: cloneContent(content.owner),
            site: cloneContent(content.site),
        });
    }, [content.owner, content.site]);

    const updateOwner = (field, value) => setDraftProfile((current) => ({
        ...current,
        owner: { ...current.owner, [field]: value },
    }));
    const updateSite = (field, value) => setDraftProfile((current) => ({
        ...current,
        site: { ...current.site, [field]: value },
    }));
    const buildNextContent = () => ({
        ...content,
        owner: cloneContent(owner),
        site: cloneContent(site),
    });
    const resetProfile = () => {
        const resetContent = {
            ...content,
            owner: cloneContent(publishedContent.owner),
            site: cloneContent(publishedContent.site),
        };

        setDraftProfile({ owner: resetContent.owner, site: resetContent.site });
        setValidationError('');
        onReset(resetContent);
    };
    const saveProfile = (event) => {
        event.preventDefault();

        const requiredValues = [
            site.name,
            site.exhibitionLabel,
            owner.name,
            owner.role,
            owner.description,
            owner.principle,
            owner.navbarImage,
            owner.portrait,
        ];

        if (requiredValues.some((value) => !String(value || '').trim()) || owner.interests.length === 0) {
            setValidationError('Semua kolom Profile & Hero wajib diisi sebelum disimpan.');
            return;
        }

        setValidationError('');
        onSave(buildNextContent());
    };

    return (
        <div className="grid gap-6 xl:grid-cols-[1fr_0.42fr]">
            <form onSubmit={saveProfile} className="border border-white/[0.08] bg-[#131619]">
                <PageSectionHeader
                    eyebrow="Main identity"
                    title="Profile & Hero"
                    description="Lengkapi seluruh kolom, lalu simpan untuk memperbarui tampilan Profile & Hero kepada pengunjung."
                />
                <div className="grid gap-6 p-5 md:grid-cols-2 sm:p-7">
                    <Field label="Nama Website" full><input required className={inputClass} value={site.name} onChange={(event) => updateSite('name', event.target.value)} /></Field>
                    <Field label="Label Kecil" full>
                        <input
                            required
                            maxLength={120}
                            className={inputClass}
                            value={site.exhibitionLabel}
                            placeholder="Exhibition 001 · The Beginning"
                            onChange={(event) => updateSite('exhibitionLabel', event.target.value)}
                        />
                        <span className="text-[0.62rem] leading-5 text-white/30">Teks ini tampil sebagai label emas di bagian paling atas Hero halaman Home.</span>
                    </Field>
                    <Field label="Nama Lengkap"><input required className={inputClass} value={owner.name} onChange={(event) => updateOwner('name', event.target.value)} /></Field>
                    <Field label="Bidang Keahlian"><input required className={inputClass} value={owner.role} onChange={(event) => updateOwner('role', event.target.value)} /></Field>
                    <Field label="Deskripsi Personal" full><textarea required rows="5" className={textareaClass} value={owner.description} onChange={(event) => updateOwner('description', event.target.value)} /></Field>
                    <Field label="Keahlian (pisahkan dengan koma)" full><input required className={inputClass} value={owner.interests.join(', ')} onChange={(event) => updateOwner('interests', event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} /></Field>
                    <Field label="Prinsip Hidup" full><textarea required rows="3" className={textareaClass} value={owner.principle} onChange={(event) => updateOwner('principle', event.target.value)} /></Field>
                    <div className="grid gap-6 border-t border-white/[0.07] pt-6 md:col-span-2">
                        <section className="grid gap-4 border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
                            <div>
                                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-gold">Foto Profil</p>
                                <p className="mt-1.5 text-xs leading-5 text-white/35">Foto utama berukuran besar yang tampil pada bagian Hero halaman Home.</p>
                            </div>
                            <ImageField value={owner.portrait} onChange={(value) => updateOwner('portrait', value)} />
                        </section>
                        <section className="grid gap-4 border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
                            <div>
                                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-gold">Foto Navbar</p>
                                <p className="mt-1.5 text-xs leading-5 text-white/35">Foto kecil yang tampil di samping nama website pada navbar halaman publik.</p>
                            </div>
                            <ImageField value={owner.navbarImage} onChange={(value) => updateOwner('navbarImage', value)} />
                        </section>
                    </div>
                </div>
                <div className="flex flex-col gap-4 border-t border-white/[0.07] p-5 sm:px-7 sm:py-6">
                    {validationError && <p role="alert" className="text-sm text-red-300">{validationError}</p>}
                    <div className="flex flex-wrap justify-end gap-2">
                    <button type="button" onClick={resetProfile} className="inline-flex min-h-10 items-center gap-2 border border-white/10 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/50 transition hover:border-white/30 hover:text-white"><RotateCcw size={14} /> Reset</button>
                    <button type="submit" className="inline-flex min-h-10 items-center gap-2 bg-emerald-500 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-emerald-400"><Save size={14} /> Simpan</button>
                    </div>
                </div>
            </form>
            <aside className="h-fit border border-white/[0.08] bg-[#131619] p-5 sm:p-6">
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-gold">Live preview</p>
                <div className="relative mt-5 aspect-[4/5] overflow-hidden bg-[#0b0d0f]">
                    {owner.portrait ? <img src={owner.portrait} alt="Preview profil" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-white/20"><CircleUserRound size={48} /></div>}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                    <div className="absolute inset-x-4 bottom-4"><p className="text-[0.5rem] uppercase tracking-[0.2em] text-gold">Currently</p><p className="mt-1 font-display text-xl text-white">{owner.role}</p></div>
                </div>
                <p className="mt-5 text-xs leading-6 text-white/35">Preview lengkap tetap tersedia melalui tombol <span className="text-white/60">Preview</span> di bagian atas.</p>
            </aside>
        </div>
    );
}

function PageSectionHeader({ eyebrow, title, description, action }) {
    return (
        <div className="flex flex-col gap-5 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div><p className="text-[0.56rem] font-semibold uppercase tracking-[0.22em] text-gold">{eyebrow}</p><h1 className="mt-2 font-display text-3xl text-white sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-xs leading-6 text-white/35">{description}</p></div>
            {action}
        </div>
    );
}

function getItemCategory(section, item) {
    const categoryBySection = {
        journey: item.type,
        projects: item.category,
        futurePlans: item.horizon,
        gallery: item.category,
        companies: item.role,
    };

    return categoryBySection[section] || '-';
}

function SectionHeadingEditor({ section, heading, onSave }) {
    const [draftHeading, setDraftHeading] = useState(() => cloneContent(heading));
    const config = collectionConfig[section];

    useEffect(() => {
        setDraftHeading(cloneContent(heading));
    }, [heading, section]);

    const updateHeading = (field, value) => setDraftHeading((current) => ({ ...current, [field]: value }));
    const cancelChanges = () => setDraftHeading(cloneContent(heading));
    const saveHeading = (event) => {
        event.preventDefault();
        onSave(section, cloneContent(draftHeading));
    };

    return (
        <form onSubmit={saveHeading} className="border border-white/[0.08] bg-[#131619]">
            <PageSectionHeader eyebrow="Section heading" title={`Judul ${config.title}`} description="Atur tulisan yang tampil di atas daftar konten pada halaman user." />
            <div className="grid gap-6 p-5 md:grid-cols-2 sm:p-7">
                <Field label="Label kecil" full><input required className={inputClass} value={draftHeading.eyebrow} onChange={(event) => updateHeading('eyebrow', event.target.value)} /></Field>
                <Field label="Judul utama" full><input required className={inputClass} value={draftHeading.title} onChange={(event) => updateHeading('title', event.target.value)} /></Field>
                <Field label="Deskripsi" full><textarea required rows="4" className={textareaClass} value={draftHeading.description} onChange={(event) => updateHeading('description', event.target.value)} /></Field>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] p-5 sm:px-7 sm:py-6">
                <button type="button" onClick={cancelChanges} className="inline-flex min-h-10 items-center gap-2 border border-white/10 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/50 transition hover:border-white/30 hover:text-white"><X size={14} /> Batal</button>
                <button type="submit" className="inline-flex min-h-10 items-center gap-2 bg-emerald-500 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-emerald-400"><Save size={14} /> Simpan judul</button>
            </div>
        </form>
    );
}

function CollectionManager({ section, sectionHeading, items, editor, onAdd, onEdit, onDelete, onCancelEdit, onSaveItem, onSaveSectionHeading }) {
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const config = collectionConfig[section];
    const filteredItems = useMemo(() => items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => statusFilter === 'all' || item.publicationStatus === statusFilter)
        .filter(({ item }) => JSON.stringify(item).toLowerCase().includes(query.toLowerCase())), [items, query, statusFilter]);
    const publishedCount = items.filter((item) => item.publicationStatus === 'published').length;

    return (
        <div className="grid gap-6">
            <SectionHeadingEditor section={section} heading={sectionHeading} onSave={onSaveSectionHeading} />
            <section className="border border-white/[0.08] bg-[#131619]">
            <PageSectionHeader
                eyebrow={`${items.length} collection items`}
                title={config.title}
                description={config.description}
                action={<button type="button" onClick={onAdd} className="flex min-h-11 w-fit items-center gap-2 bg-gold px-5 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink transition hover:bg-[#dbb970]"><Plus size={15} /> Add entry</button>}
            />
            <div className="flex flex-col gap-4 border-b border-white/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <label className="relative w-full max-w-md"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari dalam koleksi..." className="h-10 w-full border border-white/10 bg-[#0d0f11] pl-9 pr-3 text-xs text-white outline-none placeholder:text-white/20 focus:border-gold/50" /></label>
                <div className="flex flex-wrap items-center gap-3">
                    <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 border border-white/10 bg-[#0d0f11] px-3 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-white/60 outline-none focus:border-gold/50" aria-label="Filter status publikasi">
                        <option value="all">Semua status</option>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                    </select>
                    <p className="text-[0.56rem] uppercase tracking-[0.16em] text-white/25">{publishedCount} published · {items.length - publishedCount} draft</p>
                </div>
            </div>
            <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(10rem,0.75fr)_9rem_5rem] gap-5 border-b border-white/[0.07] px-6 py-4 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-white/35 md:grid">
                <span>Nama konten</span>
                <span>Kategori</span>
                <span>Status</span>
                <span className="text-right">Aksi</span>
            </div>
            <div className="grid gap-3 p-4 sm:p-6">
                <AnimatePresence mode="popLayout">
                    {filteredItems.map(({ item, index }) => (
                        <motion.div layout key={`${getItemTitle(item)}-${index}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                            <article className={`group grid gap-4 border bg-[#0f1113] p-4 transition md:grid-cols-[minmax(0,1.5fr)_minmax(10rem,0.75fr)_9rem_5rem] md:items-center md:gap-5 md:px-6 ${editor?.index === index ? 'border-gold/40' : 'border-white/[0.07] hover:border-white/15'}`}>
                                <button type="button" onClick={() => onEdit(index)} className={`min-w-0 text-left ${section === 'gallery' ? 'flex items-center gap-4' : ''}`}>
                                    {section === 'gallery' && (
                                        <span className="grid size-16 shrink-0 place-items-center overflow-hidden border border-white/10 bg-white/[0.03] sm:size-20">
                                            {item.image ? <img src={item.image} alt={`Preview ${getItemTitle(item)}`} className="size-full object-cover" /> : <GalleryHorizontalEnd size={22} className="text-white/20" />}
                                        </span>
                                    )}
                                    <span className="min-w-0 flex-1">
                                        <span className="mb-1 block text-[0.52rem] font-semibold uppercase tracking-[0.15em] text-white/25 md:hidden">Nama konten</span>
                                        <span className="block truncate text-sm font-semibold text-white/85">{getItemTitle(item)}</span>
                                        <span className="mt-1 block truncate text-[0.62rem] text-white/30">{getItemMeta(section, item)}</span>
                                    </span>
                                </button>
                                <div><span className="mb-1 block text-[0.52rem] font-semibold uppercase tracking-[0.15em] text-white/25 md:hidden">Kategori</span><span className="text-sm text-white/60">{getItemCategory(section, item)}</span></div>
                                <div><span className="mb-1 block text-[0.52rem] font-semibold uppercase tracking-[0.15em] text-white/25 md:hidden">Status</span><span className={`text-sm font-bold ${item.publicationStatus === 'published' ? 'text-emerald-400' : 'text-amber-300'}`}>{item.publicationStatus === 'published' ? 'Publish' : 'Draft'}</span></div>
                                <div className="flex items-center gap-2 md:justify-end">
                                    <button type="button" onClick={() => onEdit(index)} className="grid size-9 place-items-center text-white/40 transition hover:text-gold" aria-label={`Edit ${getItemTitle(item)}`}><Pencil size={15} /></button>
                                    <button type="button" onClick={() => onDelete(index)} className="grid size-9 place-items-center text-white/30 transition hover:text-red-300" aria-label={`Hapus ${getItemTitle(item)}`}><Trash2 size={15} /></button>
                                </div>
                            </article>
                            <AnimatePresence>{editor?.index === index && <InlineContentEditor key={`editor-${section}-${index}`} editor={editor} onClose={onCancelEdit} onSave={onSaveItem} />}</AnimatePresence>
                        </motion.div>
                    ))}
                </AnimatePresence>
                <AnimatePresence>{editor?.index === null && <NewContentEditorWindow key={`editor-${section}-new`} editor={editor} onClose={onCancelEdit} onSave={onSaveItem} />}</AnimatePresence>
                {filteredItems.length === 0 && !editor && <div className="grid min-h-56 place-items-center text-center"><div><Search size={28} className="mx-auto text-white/15" /><p className="mt-4 text-sm text-white/40">Tidak ada item yang cocok.</p></div></div>}
            </div>
            </section>
        </div>
    );
}

function ContactEditor({ content, onSave }) {
    const [draftContact, setDraftContact] = useState(() => cloneContent(content.contact));
    const contactFields = [
        ['Email', 'email'],
        ['WhatsApp', 'whatsapp'],
        ['LinkedIn', 'linkedin'],
        ['Instagram', 'instagram'],
    ];

    useEffect(() => {
        setDraftContact(cloneContent(content.contact));
    }, [content.contact]);

    const updateContact = (field, value) => setDraftContact((current) => ({ ...current, [field]: value }));
    const cancelChanges = () => setDraftContact(cloneContent(content.contact));
    const saveContact = (event) => {
        event.preventDefault();
        onSave({ ...content, contact: cloneContent(draftContact) });
    };

    return (
        <form onSubmit={saveContact} className="border border-white/[0.08] bg-[#131619]">
            <PageSectionHeader eyebrow="Contact" title="Contact Information" description="Atur tulisan pembuka serta informasi kontak dan sosial media yang ditampilkan kepada pengunjung." />
            <div className="grid gap-6 p-5 md:grid-cols-2 sm:p-7">
                <div className="md:col-span-2">
                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-gold">Tulisan pembuka</p>
                    <p className="mt-1 text-xs leading-5 text-white/30">Konten yang tampil di atas daftar kontak dan sosial media.</p>
                </div>
                <Field label="Label kecil" full><input required className={inputClass} value={draftContact.eyebrow} onChange={(event) => updateContact('eyebrow', event.target.value)} /></Field>
                <Field label="Judul utama" full><input required className={inputClass} value={draftContact.title} onChange={(event) => updateContact('title', event.target.value)} /></Field>
                <Field label="Deskripsi" full><textarea required rows="4" className={textareaClass} value={draftContact.description} onChange={(event) => updateContact('description', event.target.value)} /></Field>

                <div className="border-t border-white/[0.07] pt-6 md:col-span-2">
                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-gold">Kontak & sosial media</p>
                    <p className="mt-1 text-xs leading-5 text-white/30">Empat kanal personal yang ditampilkan pada halaman Contact.</p>
                </div>
                {contactFields.map(([label, field]) => <Field key={field} label={label}><input required className={inputClass} value={draftContact[field]} onChange={(event) => updateContact(field, event.target.value)} /></Field>)}
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] p-5 sm:px-7 sm:py-6">
                <button type="button" onClick={cancelChanges} className="inline-flex min-h-10 items-center gap-2 border border-white/10 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/50 transition hover:border-white/30 hover:text-white"><X size={14} /> Batal</button>
                <button type="submit" className="inline-flex min-h-10 items-center gap-2 bg-emerald-500 px-4 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-emerald-400"><Save size={14} /> Simpan</button>
            </div>
        </form>
    );
}

function ContactInbox() {
    const [messages, setMessages] = useState([]);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [deletingMessageId, setDeletingMessageId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const requestConfirmation = useConfirmation();

    const loadMessages = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch('/admin/contact-messages', { headers: { Accept: 'application/json' } });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Daftar pesan gagal dimuat.');
            setMessages(result.data || []);
        } catch (loadError) {
            setError(loadError.message || 'Daftar pesan gagal dimuat.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { loadMessages(); }, []);

    const openMessage = async (id) => {
        setError('');

        try {
            const response = await fetch(`/admin/contact-messages/${id}`, { headers: { Accept: 'application/json' } });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Pesan gagal dibuka.');
            setSelectedMessage(result.data);
            setMessages((current) => current.map((item) => item.id === id ? { ...item, read_at: result.data.read_at } : item));
        } catch (openError) {
            setError(openError.message || 'Pesan gagal dibuka.');
        }
    };

    const deleteMessage = async (message) => {
        const confirmed = await requestConfirmation({
            title: 'Hapus pesan?',
            message: `Pesan dari “${message.name}” akan dihapus secara permanen.`,
        });
        if (!confirmed) return;

        setDeletingMessageId(message.id);
        setError('');

        try {
            const response = await fetch(`/admin/contact-messages/${message.id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Pesan gagal dihapus.');

            setMessages((current) => current.filter((item) => item.id !== message.id));
            setSelectedMessage(null);
        } catch (deleteError) {
            setError(deleteError.message || 'Pesan gagal dihapus.');
        } finally {
            setDeletingMessageId(null);
        }
    };

    const formatDate = (value) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

    return (
        <section className="border border-white/[0.08] bg-[#131619]">
            <PageSectionHeader
                eyebrow={`${messages.filter((message) => !message.read_at).length} pesan belum dibuka`}
                title="Pesan dari Pengunjung"
                description="Pesan yang dikirim melalui formulir Contact akan tersimpan di sini."
                action={<button type="button" onClick={loadMessages} className="min-h-10 border border-white/10 px-4 text-[0.58rem] font-semibold uppercase tracking-[0.15em] text-white/60 transition hover:border-gold/50 hover:text-gold">Muat ulang</button>}
            />
            <div className="grid gap-5 p-4 sm:p-6">
                {error && <p role="alert" className="border border-red-400/20 bg-red-400/[0.05] px-4 py-3 text-xs text-red-300">{error}</p>}
                {isLoading ? <p className="py-5 text-sm text-white/40">Memuat pesan...</p> : messages.length === 0 ? <p className="py-5 text-sm text-white/40">Belum ada pesan dari pengunjung.</p> : (
                    <div className="grid gap-2">
                        {messages.map((message) => (
                            <div key={message.id}>
                                <button
                                    type="button"
                                    onClick={() => openMessage(message.id)}
                                    aria-expanded={selectedMessage?.id === message.id}
                                    className={`grid w-full gap-2 border p-4 text-left transition sm:grid-cols-[1fr_auto] sm:items-center ${selectedMessage?.id === message.id ? 'border-gold/40 bg-gold/[0.04]' : 'border-white/[0.07] bg-[#0f1113] hover:border-white/20'}`}
                                >
                                    <span className="min-w-0"><span className="flex items-center gap-2 text-sm font-semibold text-white/85">{!message.read_at && <span className="size-1.5 shrink-0 rounded-full bg-gold" />}{message.name}</span><span className="mt-1 block truncate text-xs text-white/35">{message.email} · {message.subject}</span></span>
                                    <span className="text-[0.62rem] text-white/30">{formatDate(message.created_at)}</span>
                                </button>
                                <AnimatePresence initial={false}>
                                    {selectedMessage?.id === message.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="overflow-hidden"
                                        >
                                            <article className="border border-t-0 border-gold/30 bg-[#0f1113] p-5 sm:p-6">
                                                <div className="flex flex-col gap-2 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-start sm:justify-between">
                                                    <div><p className="text-[0.58rem] font-semibold uppercase tracking-[0.17em] text-gold">{selectedMessage.subject}</p><h3 className="mt-2 text-lg font-semibold text-white">{selectedMessage.name}</h3><a href={`mailto:${selectedMessage.email}`} className="mt-1 inline-block text-xs text-white/45 hover:text-gold">{selectedMessage.email}</a></div>
                                                    <time className="text-[0.62rem] text-white/30">{formatDate(selectedMessage.created_at)}</time>
                                                </div>
                                                <p className="whitespace-pre-wrap break-words py-5 text-sm leading-7 text-white/70">{selectedMessage.message}</p>
                                                <div className="flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-4">
                                                    <button type="button" onClick={() => setSelectedMessage(null)} className="inline-flex min-h-10 items-center gap-2 border border-white/10 px-4 text-[0.6rem] font-semibold uppercase tracking-[0.15em] text-white/60 transition hover:border-white/30 hover:text-white"><X size={14} /> Tutup</button>
                                                    <button type="button" onClick={() => deleteMessage(selectedMessage)} disabled={deletingMessageId === selectedMessage.id} className="inline-flex min-h-10 items-center gap-2 border border-red-400/25 px-4 text-[0.6rem] font-semibold uppercase tracking-[0.15em] text-red-300 transition hover:border-red-400/60 hover:bg-red-400/[0.06] disabled:cursor-wait disabled:opacity-50"><Trash2 size={14} /> {deletingMessageId === selectedMessage.id ? 'Menghapus...' : 'Hapus'}</button>
                                                </div>
                                            </article>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

function NewContentEditorWindow({ editor, onClose, onSave }) {
    useEffect(() => {
        const handleKeydown = (event) => event.key === 'Escape' && onClose();
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeydown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeydown);
        };
    }, [onClose]);

    return (
        <motion.div className="fixed inset-0 z-[100] overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
            <div className="mx-auto flex min-h-full w-full max-w-3xl items-center" onMouseDown={(event) => event.stopPropagation()}>
                <div className="w-full py-3 sm:py-6">
                    <InlineContentEditor editor={editor} onClose={onClose} onSave={onSave} variant="modal" />
                </div>
            </div>
        </motion.div>
    );
}

function InlineContentEditor({ editor, onClose, onSave, variant = 'inline' }) {
    const [draft, setDraft] = useState(() => {
        const initialDraft = cloneContent(editor.item);

        collectionConfig[editor.section].fields.forEach(([field, , type]) => {
            if (type === 'list') {
                const listItems = normalizeListItems(initialDraft[field]).filter((item) => !isExampleValue(item));
                initialDraft[field] = listItems.length > 0 ? listItems : [''];
            } else if (isExampleValue(initialDraft[field])) {
                initialDraft[field] = '';
            }
        });

        return initialDraft;
    });
    const config = collectionConfig[editor.section];
    const isModal = variant === 'modal';
    const requestConfirmation = useConfirmation();

    const updateField = (field, value, type) => {
        let nextValue = value;
        if (type === 'tags') nextValue = value.split(',').map((item) => item.trim()).filter(Boolean);
        if (type === 'number') nextValue = value === '' ? '' : Number(value);
        setDraft((current) => ({ ...current, [field]: nextValue }));
    };
    const prepareDraft = () => {
        const preparedDraft = cloneContent(draft);

        config.fields.forEach(([field, , type]) => {
            if (type === 'list') preparedDraft[field] = normalizeListItems(preparedDraft[field]);
        });

        return preparedDraft;
    };
    const updateListItem = (field, index, value) => {
        setDraft((current) => ({
            ...current,
            [field]: current[field].map((item, itemIndex) => itemIndex === index ? value : item),
        }));
    };
    const addListItem = (field) => {
        setDraft((current) => ({ ...current, [field]: [...current[field], ''] }));
    };
    const removeListItem = async (field, index, label) => {
        const confirmed = await requestConfirmation({
            title: `Hapus ${label.toLowerCase()}?`,
            message: `Poin ${index + 1} akan dihapus dari form ini.`,
        });
        if (!confirmed) return;

        setDraft((current) => {
            const nextItems = current[field].filter((_, itemIndex) => itemIndex !== index);

            return { ...current, [field]: nextItems.length > 0 ? nextItems : [''] };
        });
    };

    return (
        <motion.form
            className={`overflow-hidden bg-[#171a1d] shadow-[0_20px_45px_rgba(0,0,0,0.32)] ${isModal ? 'border border-white/15' : 'border-x border-b border-gold/30'}`}
            initial={isModal ? { opacity: 0, y: 18, scale: 0.98 } : { opacity: 0, height: 0 }}
            animate={isModal ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, height: 'auto' }}
            exit={isModal ? { opacity: 0, y: 12, scale: 0.98 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            onSubmit={(event) => event.preventDefault()}
        >
                <div className="flex items-center justify-between border-b border-white/[0.07] p-5 sm:px-7"><div><p className="text-[0.55rem] uppercase tracking-[0.2em] text-gold">{editor.index === null ? 'Tambah konten' : 'Edit konten'}</p><h2 className="mt-2 font-display text-3xl text-white">{config.singular}</h2></div><button type="button" onClick={onClose} className="grid size-10 place-items-center border border-white/10 text-white/50 transition hover:text-white" aria-label="Tutup editor"><X size={18} /></button></div>
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
                    {config.fields.map(([field, label, type = 'text', options = []]) => {
                        const isWide = type === 'list' || ['description', 'longDescription', 'achievement', 'image', 'website', 'tech'].includes(field);
                        const value = type === 'tags' ? (draft[field] || []).join(', ') : (draft[field] ?? '');
                        const placeholder = fieldPlaceholders[editor.section]?.[field] || `Masukkan ${label.toLowerCase()}`;
                        if (type === 'image') {
                            return <div key={field} className={`grid gap-2.5 ${isWide ? 'md:col-span-2' : ''}`}><span className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-white/35">{label}</span><ImageField value={value} onChange={(nextValue) => updateField(field, nextValue, type)} /></div>;
                        }
                        if (type === 'richtext') {
                            return <div key={field} className={`grid gap-2.5 ${isWide ? 'md:col-span-2' : ''}`}><span className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-white/35">{label}</span><RichTextEditor value={value} placeholder={placeholder} onChange={(nextValue) => updateField(field, nextValue, type)} /></div>;
                        }
                        if (type === 'list') {
                            return (
                                <div key={field} className={`grid gap-3 ${isWide ? 'md:col-span-2' : ''}`}>
                                    <span className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-white/35">{label}</span>
                                    <div className="grid gap-2.5">
                                        {value.map((item, index) => (
                                            <div key={`${field}-${index}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                                                <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
                                                <input type="text" className={inputClass} value={item} placeholder={`${placeholder} ${index + 1}`} onChange={(event) => updateListItem(field, index, event.target.value)} />
                                                <button type="button" onClick={() => removeListItem(field, index, label)} className="grid size-11 place-items-center border border-white/10 text-white/35 transition hover:border-red-400/40 hover:text-red-300" aria-label={`Hapus ${label.toLowerCase()} ${index + 1}`}><Trash2 size={15} /></button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-[0.62rem] text-white/30">Setiap kolom akan tampil sebagai satu poin secara menurun.</p>
                                        <button type="button" onClick={() => addListItem(field)} className="inline-flex min-h-9 items-center gap-2 border border-gold/30 px-3 text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-gold transition hover:bg-gold/10"><Plus size={14} /> Tambah poin</button>
                                    </div>
                                </div>
                            );
                        }
                        if (type === 'select') {
                            return <Field key={field} label={label} full={isWide}><select className={`${inputClass} ${value ? 'text-white' : 'text-white/25'}`} value={value} onChange={(event) => updateField(field, event.target.value, type)}><option value="" disabled>{placeholder}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></Field>;
                        }
                        return (
                            <Field key={field} label={label} full={isWide}>
                                {type === 'textarea' ? <textarea rows="4" className={textareaClass} value={value} placeholder={placeholder} onChange={(event) => updateField(field, event.target.value, type)} /> : <input type={type === 'number' ? 'number' : type === 'url' ? 'url' : 'text'} min={type === 'number' ? 0 : undefined} max={type === 'number' ? 100 : undefined} className={inputClass} value={value} placeholder={placeholder} onChange={(event) => updateField(field, event.target.value, type)} />}
                            </Field>
                        );
                    })}
                </div>
                <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-end sm:px-7">
                    <button type="button" onClick={onClose} className="min-h-11 border border-white/10 px-5 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-white/50 transition hover:border-white/30 hover:text-white">Batal</button>
                    <button type="button" onClick={() => onSave(prepareDraft(), 'draft')} className="flex min-h-11 items-center justify-center gap-2 border border-amber-300/30 px-5 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-amber-200 transition hover:bg-amber-300/10"><Save size={14} /> Simpan sebagai Draft</button>
                    <button type="button" onClick={() => onSave(prepareDraft(), 'published')} className="flex min-h-11 items-center justify-center gap-2 bg-emerald-500 px-5 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-emerald-400"><Rocket size={14} /> Publish</button>
                </div>
        </motion.form>
    );
}

function Toast({ message }) {
    return (
        <AnimatePresence>
            {message && <motion.div className="fixed bottom-4 left-4 right-4 z-[120] flex items-center gap-3 border border-gold/30 bg-[#17191b] px-5 py-4 text-xs text-white shadow-2xl sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><span className="grid size-7 place-items-center rounded-full bg-gold text-ink"><Check size={14} /></span>{message}</motion.div>}
        </AnimatePresence>
    );
}

function PasswordVisibilityButton({ isVisible, label, onToggle }) {
    const Icon = isVisible ? Eye : EyeOff;

    return (
        <button type="button" onClick={onToggle} aria-label={`${isVisible ? 'Sembunyikan' : 'Tampilkan'} ${label}`} aria-pressed={isVisible} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center text-white/40 transition hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
            <Icon size={17} aria-hidden="true" />
        </button>
    );
}

function AdminLogoSettingsPanel({ logo, onSave }) {
    const [draftLogo, setDraftLogo] = useState(logo || '');

    useEffect(() => {
        setDraftLogo(logo || '');
    }, [logo]);

    const saveLogo = (event) => {
        event.preventDefault();
        onSave(draftLogo);
    };

    return (
        <section>
            <div className="mb-8">
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-gold">Brand settings</p>
                <h1 className="mt-3 font-display text-3xl text-white sm:text-4xl">Logo dashboard admin</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/45">Unggah logo yang akan tampil di pojok kiri atas dashboard. Jika dikosongkan, favicon website akan digunakan.</p>
            </div>

            <form onSubmit={saveLogo} className="grid gap-5 border border-white/[0.08] bg-[#131619] p-5 sm:p-8">
                <ImageField value={draftLogo} onChange={setDraftLogo} imageLabel="Logo" maxDimension={512} />
                <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-5">
                    <button type="button" onClick={() => setDraftLogo(logo || '')} className="min-h-11 border border-white/10 px-5 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-white/50 transition hover:border-white/30 hover:text-white">Batalkan perubahan</button>
                    <button type="submit" className="flex min-h-11 items-center gap-2 bg-gold px-5 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-ink transition hover:bg-[#dbb970]"><Save size={15} /> Simpan logo</button>
                </div>
            </form>
        </section>
    );
}

function SettingsPanel({ onSaved }) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [visiblePasswords, setVisiblePasswords] = useState({ current: false, new: false, confirmation: false });
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const togglePasswordVisibility = (field) => {
        setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }));
    };

    const updatePassword = async (event) => {
        event.preventDefault();
        setError('');
        setIsSaving(true);

        try {
            const response = await fetch('/admin/settings/password', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    password,
                    password_confirmation: passwordConfirmation,
                }),
            });
            const result = await response.json();

            if (!response.ok) {
                setError(result.errors?.current_password?.[0] || result.errors?.password?.[0] || result.message || 'Password gagal diperbarui.');
                return;
            }

            setCurrentPassword('');
            setPassword('');
            setPasswordConfirmation('');
            onSaved(result.message);
        } catch {
            setError('Tidak dapat terhubung ke server. Coba lagi.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="max-w-3xl">
            <div className="mb-8">
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-gold">System settings</p>
                <h1 className="mt-3 font-display text-3xl text-white sm:text-4xl">Password dashboard</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/45">Perbarui password yang digunakan untuk masuk ke dashboard admin.</p>
            </div>

            <form onSubmit={updatePassword} className="grid gap-5 border border-white/[0.08] bg-[#131619] p-5 sm:p-8">
                <div className="grid gap-2 text-xs text-white/55">
                    <label htmlFor="current_password">Password saat ini</label>
                    <div className="relative">
                        <input id="current_password" name="current_password" type={visiblePasswords.current ? 'text' : 'password'} autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="min-h-11 w-full border border-white/10 bg-[#0d0f11] px-3.5 pr-12 text-sm text-white outline-none focus:border-gold/70" />
                        <PasswordVisibilityButton isVisible={visiblePasswords.current} label="password saat ini" onToggle={() => togglePasswordVisibility('current')} />
                    </div>
                </div>
                <div className="grid gap-2 text-xs text-white/55">
                    <label htmlFor="new_password">Password baru</label>
                    <div className="relative">
                        <input id="new_password" name="password" type={visiblePasswords.new ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="min-h-11 w-full border border-white/10 bg-[#0d0f11] px-3.5 pr-12 text-sm text-white outline-none focus:border-gold/70" />
                        <PasswordVisibilityButton isVisible={visiblePasswords.new} label="password baru" onToggle={() => togglePasswordVisibility('new')} />
                    </div>
                    <span className="text-[0.65rem] text-white/30">Minimal 8 karakter.</span>
                </div>
                <div className="grid gap-2 text-xs text-white/55">
                    <label htmlFor="password_confirmation">Konfirmasi password baru</label>
                    <div className="relative">
                        <input id="password_confirmation" name="password_confirmation" type={visiblePasswords.confirmation ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} className="min-h-11 w-full border border-white/10 bg-[#0d0f11] px-3.5 pr-12 text-sm text-white outline-none focus:border-gold/70" />
                        <PasswordVisibilityButton isVisible={visiblePasswords.confirmation} label="konfirmasi password baru" onToggle={() => togglePasswordVisibility('confirmation')} />
                    </div>
                </div>
                {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
                <div className="border-t border-white/[0.07] pt-5">
                    <button type="submit" disabled={isSaving} className="flex min-h-11 items-center gap-2 bg-gold px-5 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-ink transition hover:bg-[#dbb970] disabled:cursor-wait disabled:opacity-60"><Save size={15} /> {isSaving ? 'Menyimpan...' : 'Simpan password'}</button>
                </div>
            </form>
        </section>
    );
}

function AdminApp() {
    const [content, setContent] = useState(getInitialContent);
    const [publishedContent, setPublishedContent] = useState(() => cloneContent(getPortfolioContent()));
    const [activeSection, setActiveSection] = useState('overview');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [editor, setEditor] = useState(null);
    const [toast, setToast] = useState('');
    const [status, setStatus] = useState('Menghubungkan ke server...');
    const requestConfirmation = useConfirmation();
    const serverSaveQueue = useRef(Promise.resolve());
    const hasPendingLocalChanges = useRef(false);

    useEffect(() => {
        let isActive = true;

        const synchronizeContent = async () => {
            try {
                const serverContent = await getServerContent();

                if (!isActive || hasPendingLocalChanges.current) return;

                if (serverContent.content) {
                    const normalizedContent = normalizePortfolioContent(serverContent.content);
                    const normalizedPublishedContent = serverContent.published_content
                        ? createPublishedPortfolioContent(serverContent.published_content)
                        : createPublishedPortfolioContent(normalizedContent);

                    setContent(cloneContent(normalizedContent));
                    setPublishedContent(cloneContent(normalizedPublishedContent));
                    cacheAdminContent(normalizedContent, normalizedPublishedContent);
                    setStatus('Semua perubahan tersimpan di server');

                    return;
                }

                const localContent = getInitialContent();
                const localPublishedContent = createPublishedPortfolioContent(localContent);
                const migratedContent = await updateServerContent(localContent, localPublishedContent);

                if (!isActive || hasPendingLocalChanges.current) return;

                setContent(cloneContent(normalizePortfolioContent(migratedContent.content)));
                setPublishedContent(cloneContent(createPublishedPortfolioContent(migratedContent.published_content)));
                cacheAdminContent(migratedContent.content, migratedContent.published_content);
                setStatus('Data lokal berhasil dipindahkan ke server');
                setToast('Konten dashboard kini tersimpan dan dapat dilihat dari semua perangkat.');
            } catch (error) {
                if (!isActive) return;

                setStatus('Gagal terhubung ke server');
                setToast(error.message || 'Konten server tidak dapat dimuat. Data lokal tetap aman.');
            }
        };

        synchronizeContent();

        return () => {
            isActive = false;
        };
    }, []);

    useEffect(() => {
        if (!toast) return undefined;
        const timeout = window.setTimeout(() => setToast(''), 3200);
        return () => window.clearTimeout(timeout);
    }, [toast]);

    useEffect(() => {
        const currentSiteName = content.site.name.trim() || 'Personal Museum';
        document.title = `Admin Console — ${currentSiteName}`;
    }, [content.site.name]);

    const navigate = (section) => {
        setActiveSection(section);
        setIsSidebarOpen(false);
        setEditor(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const enqueueServerSave = (nextContent, nextPublishedContent) => {
        hasPendingLocalChanges.current = true;
        setStatus('Menyimpan ke server...');

        serverSaveQueue.current = serverSaveQueue.current
            .catch(() => undefined)
            .then(() => updateServerContent(nextContent, nextPublishedContent))
            .then((savedContent) => {
                if (savedContent.published_content) {
                    setPublishedContent(cloneContent(createPublishedPortfolioContent(savedContent.published_content)));
                }

                hasPendingLocalChanges.current = false;
                setStatus('Semua perubahan tersimpan di server');
            })
            .catch((error) => {
                hasPendingLocalChanges.current = false;
                setStatus('Gagal menyimpan ke server');
                setToast(error.message || 'Perubahan belum tersimpan ke server. Coba lagi.');
            });
    };

    const persistContent = (nextContent) => {
        const nextPublishedContent = createPublishedPortfolioContent(nextContent);

        cacheAdminContent(nextContent, nextPublishedContent);
        enqueueServerSave(nextContent, nextPublishedContent);
    };

    const persistAdminContent = (nextContent) => {
        cacheAdminContent(nextContent);
        enqueueServerSave(nextContent);
    };

    const saveProfile = (nextContent) => {
        const nextPublishedContent = createPublishedPortfolioContent(nextContent);

        setContent(nextContent);
        setPublishedContent(cloneContent(nextPublishedContent));
        persistContent(nextContent);
        setToast('Profile & Hero berhasil disimpan.');
    };

    const resetProfile = (nextContent) => {
        setContent(nextContent);
        persistAdminContent(nextContent);
        setToast('Profile & Hero dikembalikan ke versi terakhir yang dipublikasikan.');
    };

    const openNewItem = (section) => setEditor({ section, index: null, item: { ...cloneContent(newItemTemplates[section]), publicationStatus: 'draft' } });
    const openExistingItem = (section, index) => setEditor((current) => current?.section === section && current?.index === index ? null : { section, index, item: cloneContent(content[section][index]) });

    const saveItem = (item, publicationStatus) => {
        const savedItem = { ...item, publicationStatus };
        const items = [...content[editor.section]];
        if (editor.index === null) items.push(savedItem);
        else items[editor.index] = savedItem;
        const nextContent = { ...content, [editor.section]: items };

        setContent(nextContent);
        persistContent(nextContent);
        setEditor(null);
        setToast(publicationStatus === 'published' ? 'Item berhasil dipublikasikan.' : 'Item berhasil disimpan sebagai draft.');
    };

    const deleteItem = async (section, index) => {
        const item = content[section][index];
        const confirmed = await requestConfirmation({
            title: `Hapus “${getItemTitle(item)}”?`,
            message: `Konten ini akan dihapus dari ${collectionConfig[section].title} dan tidak lagi tampil pada halaman user.`,
        });
        if (!confirmed) return;

        const nextContent = { ...content, [section]: content[section].filter((_, itemIndex) => itemIndex !== index) };

        setContent(nextContent);
        persistContent(nextContent);
        setEditor(null);
        setToast('Item berhasil dihapus.');
    };

    const saveContact = (nextContent) => {
        setContent(nextContent);
        persistContent(nextContent);
        setToast('Informasi Contact berhasil disimpan.');
    };

    const saveSectionHeading = (section, heading) => {
        const nextContent = {
            ...content,
            sectionHeadings: {
                ...content.sectionHeadings,
                [section]: heading,
            },
        };

        setContent(nextContent);
        persistContent(nextContent);
        setToast(`Judul ${collectionConfig[section].title} berhasil disimpan.`);
    };

    const saveAdminLogo = (adminLogo) => {
        const nextContent = {
            ...content,
            site: {
                ...content.site,
                adminLogo,
            },
        };

        setContent(nextContent);
        persistAdminContent(nextContent);
        setToast(adminLogo ? 'Logo dashboard berhasil disimpan.' : 'Logo dashboard dikembalikan ke favicon website.');
    };

    const renderContent = () => {
        if (activeSection === 'overview') return <Overview content={content} onNavigate={navigate} siteName={content.site.name || 'Personal Museum'} />;
        if (activeSection === 'profile') return <ProfileEditor content={content} publishedContent={publishedContent} onSave={saveProfile} onReset={resetProfile} />;
        if (activeSection === 'contact') return <ContactEditor content={content} onSave={saveContact} />;
        if (activeSection === 'settings') return (
            <div className="grid max-w-3xl gap-12">
                <AdminLogoSettingsPanel logo={content.site.adminLogo} onSave={saveAdminLogo} />
                <SettingsPanel onSaved={(message) => { setStatus('Password updated just now'); setToast(message); }} />
            </div>
        );
        return <CollectionManager section={activeSection} sectionHeading={content.sectionHeadings[activeSection]} items={content[activeSection]} editor={editor} onAdd={() => openNewItem(activeSection)} onEdit={(index) => openExistingItem(activeSection, index)} onDelete={(index) => deleteItem(activeSection, index)} onCancelEdit={() => setEditor(null)} onSaveItem={saveItem} onSaveSectionHeading={saveSectionHeading} />;
    };

    return (
        <div className="min-h-screen bg-[#0e1012] text-white selection:bg-gold selection:text-ink">
            <Sidebar activeSection={activeSection} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} onNavigate={navigate} ownerName={content.owner.name} siteName={content.site.name || 'Personal Museum'} logoUrl={content.site.adminLogo} />
            <div className="min-h-screen lg:pl-[18rem]">
                <Topbar activeSection={activeSection} onMenu={() => setIsSidebarOpen(true)} status={status} />
                <main className="p-4 sm:p-7 lg:p-9">
                    <div className="mx-auto max-w-[96rem]">{renderContent()}</div>
                </main>
            </div>
            <Toast message={toast} />
        </div>
    );
}

createRoot(document.getElementById('admin-app')).render(
    <React.StrictMode>
        <ConfirmationProvider>
            <AdminApp />
        </ConfirmationProvider>
    </React.StrictMode>,
);
