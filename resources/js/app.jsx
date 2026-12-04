import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
    ArrowDown,
    ArrowRight,
    ArrowUp,
    AtSign,
    ChevronLeft,
    ChevronRight,
    Clock3,
    ExternalLink,
    Mail,
    Menu,
    MessageCircle,
    Share2,
    X,
} from 'lucide-react';
import {
    AnimatePresence,
    motion,
    useReducedMotion,
    useScroll,
    useSpring,
} from 'framer-motion';
import { normalizeListItems, portfolio } from './data/portfolio';
import { RichText } from './components/RichText';

const siteName = portfolio.site.name.trim() || 'Personal Museum';

const navItems = [
    ['home', 'Home'],
    ['journey', 'Journey'],
    ['projects', 'Projects'],
    ['future', 'Future'],
    ['gallery', 'Gallery'],
    ['companies', 'Companies'],
    ['contact', 'Contact'],
];

const galleryCategories = [
    'All',
    'Education',
    'Organization',
    'Internship',
    'Projects',
    'Events',
    'Personal Activities',
];

function getOptimizedImageUrl(source, width = 640) {
    try {
        const imageUrl = new URL(source);
        if (!imageUrl.hostname.endsWith('unsplash.com')) return source;

        imageUrl.searchParams.set('w', String(width));
        imageUrl.searchParams.set('q', '65');

        return imageUrl.toString();
    } catch {
        return source;
    }
}

function slugify(value) {
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function getDetailRoute() {
    const match = window.location.pathname.match(/^\/(journey|projects)\/([^/]+)\/?$/);
    if (!match) return null;

    const collection = match[1] === 'journey' ? 'journey' : 'projects';
    const item = portfolio[collection].find((entry) => slugify(entry.title) === match[2]);

    return item ? { collection, item } : null;
}

function MuseumLabel({ children }) {
    return (
        <div className="flex min-w-0 items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-gold">
            <span className="h-px w-8 shrink-0 bg-gold/70" />
            <span className="min-w-0 break-words">{children}</span>
        </div>
    );
}

function SectionHeading({ chapter, eyebrow, title, description, align = 'left' }) {
    return (
        <div className={`flex flex-col gap-5 ${align === 'center' ? 'mx-auto max-w-3xl items-center text-center' : 'max-w-3xl'}`}>
            <div className="flex items-center gap-4">
                <span className="font-display text-4xl text-white/15 sm:text-5xl">{chapter}</span>
                <MuseumLabel>{eyebrow}</MuseumLabel>
            </div>
            <h2 className="text-balance font-display text-4xl leading-[1.05] text-ivory sm:text-5xl lg:text-6xl">
                {title}
            </h2>
            {description && <p className="max-w-2xl text-sm leading-7 text-muted sm:text-base">{description}</p>}
        </div>
    );
}

function Reveal({ children, className = '', delay = 0 }) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={reduceMotion ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    );
}

function Modal({ children, onClose, label }) {
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        const handleKeydown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeydown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeydown);
        };
    }, [onClose]);

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center overscroll-contain bg-black/80 p-3 backdrop-blur-xl sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={label}
                className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl overflow-y-auto overscroll-contain border border-white/10 bg-charcoal shadow-2xl sm:max-h-[90vh]"
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-black/55 text-white transition hover:border-gold hover:text-gold focus:outline-none focus:ring-2 focus:ring-gold"
                    aria-label="Tutup dialog"
                >
                    <X size={18} />
                </button>
                {children}
            </motion.div>
        </motion.div>
    );
}

function Navbar({ activeSection }) {
    const [isOpen, setIsOpen] = useState(false);
    const siteInitial = siteName.charAt(0).toUpperCase();
    const navbarImage = portfolio.owner.navbarImage;

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const desktopMediaQuery = window.matchMedia('(min-width: 64rem)');
        const handleKeydown = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };
        const handleDesktopViewport = (event) => {
            if (event.matches) setIsOpen(false);
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeydown);
        desktopMediaQuery.addEventListener('change', handleDesktopViewport);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeydown);
            desktopMediaQuery.removeEventListener('change', handleDesktopViewport);
        };
    }, [isOpen]);

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-ink/75 backdrop-blur-xl">
                <div className="page-shell flex h-[5.5rem] items-center justify-between">
                    <a href="#home" className="group flex items-center gap-4" aria-label="Kembali ke beranda">
                        <span className="grid size-16 place-items-center overflow-hidden border border-gold/50 font-display text-2xl text-gold transition group-hover:border-gold">
                            {navbarImage ? <img src={navbarImage} alt={`Foto ${portfolio.owner.name}`} className="size-full object-cover" /> : siteInitial}
                        </span>
                        <span className="hidden max-w-56 text-[0.9rem] font-semibold uppercase leading-5 tracking-[0.18em] text-white/90 sm:block">
                            {siteName}
                        </span>
                    </a>

                    <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
                        {navItems.map(([id, label]) => (
                            <a
                                key={id}
                                href={`#${id}`}
                                className={`nav-link ${activeSection === id ? 'nav-link-active' : ''}`}
                            >
                                {label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            className="grid size-10 place-items-center border border-white/15 text-white lg:hidden"
                            onClick={() => setIsOpen((value) => !value)}
                            aria-expanded={isOpen}
                            aria-controls="mobile-navigation"
                            aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                        >
                            {isOpen ? <X size={19} /> : <Menu size={19} />}
                        </button>
                    </div>
                </div>
            </header>

            {createPortal(
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            className="fixed inset-x-0 bottom-0 top-[5.5rem] z-40 isolate lg:hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <button type="button" className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setIsOpen(false)} aria-label="Tutup menu navigasi" />
                            <motion.nav
                                id="mobile-navigation"
                                className="relative z-10 max-h-full overflow-y-auto overscroll-contain border-t border-white/10 bg-ink px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 shadow-2xl"
                                initial={{ y: -16 }}
                                animate={{ y: 0 }}
                                exit={{ y: -16 }}
                                aria-label="Navigasi mobile"
                            >
                                <div className="grid gap-1">
                                    {navItems.map(([id, label], index) => (
                                        <a
                                            key={id}
                                            href={`#${id}`}
                                            onClick={() => setIsOpen(false)}
                                            className={`flex min-h-12 items-center justify-between border-b border-white/[0.06] py-3 text-sm uppercase tracking-[0.18em] ${activeSection === id ? 'text-gold' : 'text-white/70'}`}
                                        >
                                            <span>{label}</span>
                                            <span className="text-xs text-gold">0{index + 1}</span>
                                        </a>
                                    ))}
                                </div>
                            </motion.nav>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body,
            )}
        </>
    );
}

function Hero() {
    const reduceMotion = useReducedMotion();

    return (
        <section id="home" className="relative flex min-h-dvh items-center overflow-hidden pb-16 pt-32">
            <div className="hero-grid absolute inset-0 opacity-40" />
            <div className="absolute -right-32 top-20 size-[34rem] rounded-full bg-gold/[0.06] blur-[120px]" />
            <div className="absolute left-[8%] top-32 hidden h-[56%] w-px bg-gradient-to-b from-transparent via-gold/30 to-transparent lg:block" />

            <div className="page-shell relative grid min-w-0 items-center gap-16 lg:grid-cols-[1.1fr_0.75fr]">
                <div className="relative z-10 min-w-0">
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.7 }}
                    >
                        <MuseumLabel>{portfolio.site.exhibitionLabel}</MuseumLabel>
                    </motion.div>
                    <motion.p
                        className="mt-8 text-xs uppercase tracking-[0.28em] text-white/50"
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                    >
                        Welcome to the story of
                    </motion.p>
                    <motion.h1
                        className="mt-4 max-w-full break-words font-display text-[clamp(3.25rem,15vw,8.5rem)] leading-[0.82] tracking-[-0.045em] text-ivory lg:max-w-4xl lg:text-balance lg:text-[clamp(4rem,10vw,8.5rem)]"
                        initial={reduceMotion ? false : { opacity: 0, y: 45 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {portfolio.owner.name}
                    </motion.h1>
                    <motion.div
                        className="mt-8 grid max-w-3xl gap-8 border-l border-gold/60 pl-6 sm:grid-cols-[1fr_auto] sm:items-end sm:pl-8"
                        initial={reduceMotion ? false : { opacity: 0, x: -18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.65, duration: 0.8 }}
                    >
                        <div>
                            <p className="max-w-xl text-sm leading-7 text-muted sm:text-base">{portfolio.owner.description}</p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {portfolio.owner.interests.map((interest) => (
                                    <span key={interest} className="museum-tag">{interest}</span>
                                ))}
                            </div>
                            {portfolio.owner.principle && (
                                <blockquote className="mt-6 max-w-xl border-t border-white/10 pt-5">
                                    <p className="text-[0.55rem] font-semibold uppercase tracking-[0.22em] text-gold">Prinsip hidup</p>
                                    <p className="mt-2 font-display text-lg italic leading-7 text-ivory/85 sm:text-xl">{portfolio.owner.principle}</p>
                                </blockquote>
                            )}
                        </div>
                        <a href="#journey" className="gold-button group">
                            Explore my journey
                            <ArrowDown size={16} className="transition group-hover:translate-y-1" />
                        </a>
                    </motion.div>
                </div>

                <motion.div
                    className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.94, x: 25 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ delay: 0.45, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="absolute -inset-4 border border-gold/15" />
                    <div className="absolute -inset-8 border border-white/[0.05]" />
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                        <img
                            src={getOptimizedImageUrl(portfolio.owner.portrait, 960)}
                            alt="Placeholder foto profil profesional"
                            decoding="async"
                            className="h-full w-full object-cover opacity-90 transition duration-700 hover:scale-105 hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
                        <div className="absolute inset-x-6 bottom-6 flex items-end justify-between">
                            <div>
                                <p className="text-[0.6rem] uppercase tracking-[0.28em] text-gold">Currently</p>
                                <p className="mt-1 font-display text-2xl text-white">{portfolio.owner.role}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[0.55rem] uppercase tracking-[0.28em] text-white/35 lg:flex">
                <span>Scroll to explore</span>
                <span className="h-px w-12 bg-white/20" />
            </div>
        </section>
    );
}

function useMuseumCarousel() {
    const carouselRef = useRef(null);
    const dragStateRef = useRef({ active: false, moved: false, velocity: 0 });
    const dragFrameRef = useRef(null);
    const momentumFrameRef = useRef(null);
    const suppressClickRef = useRef(false);

    useEffect(() => () => {
        if (momentumFrameRef.current) {
            window.cancelAnimationFrame(momentumFrameRef.current);
        }
        if (dragFrameRef.current) {
            window.cancelAnimationFrame(dragFrameRef.current);
        }
        carouselRef.current?.classList.remove('is-dragging');
    }, []);

    const scrollCarousel = (direction) => {
        const carousel = carouselRef.current;
        if (!carousel) return;

        if (momentumFrameRef.current) {
            window.cancelAnimationFrame(momentumFrameRef.current);
            momentumFrameRef.current = null;
        }
        if (dragFrameRef.current) {
            window.cancelAnimationFrame(dragFrameRef.current);
            dragFrameRef.current = null;
        }
        carousel.classList.remove('is-dragging');

        const firstCard = carousel.querySelector('[data-carousel-card]');
        const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
        const distance = firstCard ? firstCard.offsetWidth + gap : Math.min(carousel.clientWidth * 0.82, 430);
        carousel.scrollBy({ left: direction * distance, behavior: 'smooth' });
    };

    const startDrag = (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || !carouselRef.current) return;

        if (momentumFrameRef.current) {
            window.cancelAnimationFrame(momentumFrameRef.current);
            momentumFrameRef.current = null;
        }

        const carousel = carouselRef.current;
        carousel.classList.add('is-dragging');
        dragStateRef.current = {
            active: true,
            moved: false,
            pointerId: event.pointerId,
            startX: event.clientX,
            startScrollLeft: carousel.scrollLeft,
            lastX: event.clientX,
            lastTime: performance.now(),
            velocity: 0,
            pendingScrollLeft: carousel.scrollLeft,
        };
    };

    const moveDrag = (event) => {
        const carousel = carouselRef.current;
        const drag = dragStateRef.current;
        if (!carousel || !drag.active || event.pointerId !== drag.pointerId) return;

        const movement = event.clientX - drag.startX;
        if (Math.abs(movement) > 8) {
            if (!drag.moved) carousel.setPointerCapture(event.pointerId);
            drag.moved = true;
            event.preventDefault();
        }

        drag.pendingScrollLeft = drag.startScrollLeft - movement;
        if (!dragFrameRef.current) {
            dragFrameRef.current = window.requestAnimationFrame(() => {
                carousel.scrollLeft = drag.pendingScrollLeft;
                dragFrameRef.current = null;
            });
        }

        const now = performance.now();
        const elapsed = Math.max(now - drag.lastTime, 1);
        const frameVelocity = ((drag.lastX - event.clientX) / elapsed) * 16.67;
        drag.velocity = drag.velocity * 0.72 + frameVelocity * 0.28;
        drag.lastX = event.clientX;
        drag.lastTime = now;
    };

    const finishDrag = (event, withMomentum = true) => {
        const carousel = carouselRef.current;
        const drag = dragStateRef.current;
        if (!carousel || !drag.active || event.pointerId !== drag.pointerId) return;

        drag.active = false;
        if (dragFrameRef.current) {
            window.cancelAnimationFrame(dragFrameRef.current);
            dragFrameRef.current = null;
            carousel.scrollLeft = drag.pendingScrollLeft;
        }
        if (carousel.hasPointerCapture(event.pointerId)) {
            carousel.releasePointerCapture(event.pointerId);
        }

        if (drag.moved) {
            suppressClickRef.current = true;
            window.setTimeout(() => {
                suppressClickRef.current = false;
            }, 80);
        }

        let velocity = withMomentum && drag.moved ? Math.max(-18, Math.min(18, drag.velocity)) : 0;
        const glide = () => {
            if (Math.abs(velocity) < 0.35) {
                carousel.classList.remove('is-dragging');
                momentumFrameRef.current = null;
                return;
            }

            const previousScrollLeft = carousel.scrollLeft;
            carousel.scrollLeft += velocity;
            if (carousel.scrollLeft === previousScrollLeft) {
                velocity = 0;
            } else {
                velocity *= 0.86;
            }
            momentumFrameRef.current = window.requestAnimationFrame(glide);
        };

        if (Math.abs(velocity) >= 0.35) {
            momentumFrameRef.current = window.requestAnimationFrame(glide);
        } else {
            carousel.classList.remove('is-dragging');
        }
    };

    const preventClickAfterDrag = (event) => {
        if (!suppressClickRef.current) return;

        event.preventDefault();
        event.stopPropagation();
    };

    return {
        carouselRef,
        scrollCarousel,
        preventClickAfterDrag,
        carouselPointerProps: {
            onPointerDown: startDrag,
            onPointerMove: moveDrag,
            onPointerUp: (event) => finishDrag(event),
            onPointerCancel: (event) => finishDrag(event, false),
            onDragStart: (event) => event.preventDefault(),
        },
    };
}

function Journey() {
    const {
        carouselRef,
        scrollCarousel,
        preventClickAfterDrag,
        carouselPointerProps,
    } = useMuseumCarousel();

    return (
        <section id="journey" className="section-space relative overflow-hidden bg-charcoal">
            <div className="page-shell relative">
                <Reveal className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                    <SectionHeading
                        chapter="01"
                        eyebrow={portfolio.sectionHeadings.journey.eyebrow}
                        title={portfolio.sectionHeadings.journey.title}
                        description={portfolio.sectionHeadings.journey.description}
                    />
                    <div className="flex shrink-0 items-center gap-3 sm:pb-2">
                        <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Geser perjalanan ke kiri" className="icon-button size-12 rounded-full"><ChevronLeft size={18} /></button>
                        <button type="button" onClick={() => scrollCarousel(1)} aria-label="Geser perjalanan ke kanan" className="icon-button size-12 rounded-full"><ChevronRight size={18} /></button>
                    </div>
                </Reveal>

                <div className="mt-14">
                    <div
                        ref={carouselRef}
                        className="museum-carousel flex gap-5 overflow-x-auto pb-5 sm:gap-6"
                        {...carouselPointerProps}
                        role="region"
                        aria-label="Carousel perjalanan karier"
                    >
                        {portfolio.journey.map((item, index) => (
                            <a
                                key={`${item.year}-${item.type}`}
                                href={`/journey/${slugify(item.title)}`}
                                data-carousel-card
                                draggable="false"
                                onClick={preventClickAfterDrag}
                                className="journey-card group flex min-h-[35rem] w-[82vw] max-w-[23.5rem] shrink-0 snap-start flex-col overflow-hidden border border-white/10 bg-ink text-left transition-colors duration-200 hover:border-gold/45 sm:w-[22rem] lg:w-[23.5rem]"
                            >
                                <div className="relative aspect-[1.16/1] w-full overflow-hidden bg-stone">
                                    <img src={getOptimizedImageUrl(item.image)} alt={`Dokumentasi ${item.title}`} loading="lazy" decoding="async" draggable="false" className="size-full object-cover opacity-90 transition-opacity duration-200 group-hover:opacity-100" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-black/20" />
                                    <span className="absolute left-4 top-4 border border-white/15 bg-ink/90 px-3 py-2 text-[0.55rem] uppercase tracking-[0.22em] text-gold">Archive · {String(index + 1).padStart(2, '0')}</span>
                                    <span className="absolute bottom-4 right-4 font-display text-3xl text-white">{item.year}</span>
                                </div>
                                <div className="flex flex-1 flex-col p-6 sm:p-7">
                                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.23em] text-gold">{item.type}</p>
                                    <h3 className="mt-4 font-display text-3xl leading-[1.05] text-ivory sm:text-4xl">{item.title}</h3>
                                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{item.institution}</p>
                                    <p className="mt-5 line-clamp-3 text-sm leading-7 text-muted"><RichText value={item.description} /></p>
                                    <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                                        <span className="text-[0.57rem] font-semibold uppercase tracking-[0.18em] text-white/40 transition group-hover:text-gold">Explore chapter</span>
                                        <span className="grid size-9 place-items-center rounded-full border border-white/15 text-gold transition group-hover:border-gold group-hover:bg-gold group-hover:text-ink"><ArrowRight size={15} /></span>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-6">
                        <p className="text-[0.55rem] uppercase tracking-[0.2em] text-white/25">Swipe or use arrows to explore</p>
                        <div className="h-px flex-1 bg-white/[0.07]" />
                        <p className="text-[0.55rem] tracking-[0.22em] text-white/25">01 — {String(portfolio.journey.length).padStart(2, '0')}</p>
                    </div>
                </div>
            </div>

        </section>
    );
}

function Projects() {
    const {
        carouselRef,
        scrollCarousel,
        preventClickAfterDrag,
        carouselPointerProps,
    } = useMuseumCarousel();

    return (
        <section id="projects" className="section-space relative overflow-hidden">
            <div className="page-shell">
                <Reveal className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                    <SectionHeading
                        chapter="02"
                        eyebrow={portfolio.sectionHeadings.projects.eyebrow}
                        title={portfolio.sectionHeadings.projects.title}
                        description={portfolio.sectionHeadings.projects.description}
                    />
                    <div className="flex shrink-0 items-center gap-3 sm:pb-2">
                        <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Geser project ke kiri" className="icon-button size-12 rounded-full"><ChevronLeft size={18} /></button>
                        <button type="button" onClick={() => scrollCarousel(1)} aria-label="Geser project ke kanan" className="icon-button size-12 rounded-full"><ChevronRight size={18} /></button>
                    </div>
                </Reveal>

                <div className="mt-14">
                    <div
                        ref={carouselRef}
                        className="museum-carousel flex gap-5 overflow-x-auto pb-5 sm:gap-6"
                        {...carouselPointerProps}
                        role="region"
                        aria-label="Carousel project"
                    >
                        {portfolio.projects.map((project, index) => (
                            <a
                                key={project.title}
                                href={`/projects/${slugify(project.title)}`}
                                data-carousel-card
                                draggable="false"
                                onClick={preventClickAfterDrag}
                                className="project-card group flex h-[42rem] w-[82vw] max-w-[23.5rem] shrink-0 snap-start flex-col text-left sm:w-[22rem] lg:w-[23.5rem]"
                            >
                                <div className="relative aspect-[1.16/1] w-full overflow-hidden bg-stone">
                                    <img src={getOptimizedImageUrl(project.image)} alt={`Preview ${project.title}`} loading="lazy" decoding="async" draggable="false" className="size-full object-cover opacity-90 transition-opacity duration-200 group-hover:opacity-100" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-black/20" />
                                    <span className="absolute left-4 top-4 bg-ink/80 px-3 py-2 text-[0.55rem] uppercase tracking-[0.2em] text-gold backdrop-blur">{project.status}</span>
                                </div>
                                <div className="flex flex-1 flex-col p-6 sm:p-7">
                                    <p className="truncate text-[0.6rem] uppercase tracking-[0.24em] text-gold">{project.category} · 0{index + 1}</p>
                                    <h3 className="mt-3 line-clamp-2 h-16 font-display text-3xl leading-[1.05] text-ivory">{project.title}</h3>
                                    <p className="mt-3 line-clamp-2 h-14 text-sm leading-7 text-muted"><RichText value={project.description} /></p>
                                    <div className="mt-4 flex h-[4.25rem] flex-wrap content-start gap-2 overflow-hidden">
                                        {project.tech.map((technology) => <span key={technology} className="museum-tag">{technology}</span>)}
                                    </div>
                                    <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                                        <span className="text-[0.57rem] font-semibold uppercase tracking-[0.18em] text-white/40 transition group-hover:text-gold">Explore project</span>
                                        <span className="grid size-9 place-items-center rounded-full border border-white/15 text-gold transition group-hover:border-gold group-hover:bg-gold group-hover:text-ink"><ArrowRight size={15} /></span>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-6">
                        <p className="text-[0.55rem] uppercase tracking-[0.2em] text-white/25">Swipe or use arrows to explore</p>
                        <div className="h-px flex-1 bg-white/[0.07]" />
                        <p className="text-[0.55rem] tracking-[0.22em] text-white/25">02 — {String(portfolio.projects.length).padStart(2, '0')}</p>
                    </div>
                </div>
            </div>

        </section>
    );
}

function FuturePlans() {
    return (
        <section id="future" className="section-space relative overflow-hidden bg-[#c8bea9] text-ink">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-charcoal via-[#6f6a61]/70 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-b from-transparent via-charcoal/55 to-charcoal" />
            <div className="future-orbit absolute -right-52 -top-52 size-[38rem] rounded-full border border-ink/10" />
            <div className="page-shell relative">
                <Reveal>
                    <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
                        <div>
                            <div className="flex items-center gap-4">
                                <span className="font-display text-5xl text-ink/15">03</span>
                                <div className="flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-gold-deep"><span className="h-px w-8 bg-gold-deep" /> {portfolio.sectionHeadings.futurePlans.eyebrow}</div>
                            </div>
                            <h2 className="mt-5 font-display text-5xl leading-[0.95] sm:text-6xl lg:text-7xl">{portfolio.sectionHeadings.futurePlans.title}</h2>
                        </div>
                        <p className="max-w-xl whitespace-pre-line text-sm leading-7 text-ink/60 sm:text-base">{portfolio.sectionHeadings.futurePlans.description}</p>
                    </div>
                </Reveal>

                <div className="relative mt-20 grid gap-6 lg:grid-cols-3">
                    <div className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-ink/15 lg:block" />
                    {portfolio.futurePlans.map((plan, index) => (
                        <Reveal key={plan.horizon} delay={index * 0.12} className="relative">
                            <article className="group h-full border border-ink/15 bg-[#d6ccb9] p-7 transition duration-300 hover:-translate-y-2 hover:bg-[#e0d7c7] hover:shadow-[0_25px_70px_rgba(20,18,14,0.12)] sm:p-8">
                                <div className="relative z-10 grid size-14 place-items-center rounded-full border border-ink/15 bg-[#c8bea9] font-display text-xl transition group-hover:border-gold-deep group-hover:bg-gold group-hover:text-ink">0{index + 1}</div>
                                <div className="mt-10 flex items-center justify-between gap-4">
                                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-gold-deep">{plan.horizon}</p>
                                    <span className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.15em] text-ink/40"><Clock3 size={13} />{plan.timeframe}</span>
                                </div>
                                <h3 className="mt-4 font-display text-3xl leading-tight">{plan.title}</h3>
                                <p className="mt-4 min-h-20 text-sm leading-6 text-ink/55">{plan.description}</p>
                                <div className="mt-8">
                                    <div className="flex justify-between text-[0.6rem] uppercase tracking-[0.17em] text-ink/40"><span>Journey progress</span><span>{plan.progress}%</span></div>
                                    <div className="mt-3 h-1 bg-ink/10"><motion.div className="h-full bg-gold-deep" initial={{ width: 0 }} whileInView={{ width: `${plan.progress}%` }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.2 + index * 0.1 }} /></div>
                                </div>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function GalleryTile({ photo, index, onSelect }) {
    const [layout, setLayout] = useState('normal');

    const detectLayout = (event) => {
        const { naturalWidth, naturalHeight } = event.currentTarget;
        if (!naturalWidth || !naturalHeight) return;

        const aspectRatio = naturalWidth / naturalHeight;
        if (aspectRatio < 0.82) setLayout('tall');
        else if (aspectRatio > 1.45) setLayout('wide');
        else setLayout('normal');
    };

    return (
        <motion.button
            layout
            type="button"
            onClick={() => onSelect(photo)}
            className={`gallery-tile group relative overflow-hidden text-left ${layout === 'tall' ? 'row-span-2' : ''} ${layout === 'wide' ? 'sm:col-span-2' : ''}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, delay: index * 0.04 }}
        >
            <img src={getOptimizedImageUrl(photo.image)} alt={photo.title} loading="lazy" decoding="async" onLoad={detectLayout} className="absolute inset-0 size-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 translate-y-3 p-5 transition duration-300 group-hover:translate-y-0">
                <p className="text-[0.55rem] uppercase tracking-[0.23em] text-gold">{photo.category} · {photo.date}</p>
                <div className="mt-2 flex items-end justify-between gap-4"><h3 className="font-display text-2xl text-white">{photo.title}</h3><span className="text-xs text-white/60">View</span></div>
            </div>
        </motion.button>
    );
}

function Gallery() {
    const [activeCategory, setActiveCategory] = useState('All');
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const swipeStartRef = useRef(null);
    const filteredPhotos = useMemo(
        () => activeCategory === 'All' ? portfolio.gallery : portfolio.gallery.filter((photo) => photo.category === activeCategory),
        [activeCategory],
    );
    const selectRelativePhoto = (offset) => {
        setSelectedPhoto((currentPhoto) => {
            if (!currentPhoto || filteredPhotos.length === 0) return currentPhoto;

            const currentIndex = filteredPhotos.indexOf(currentPhoto);
            const nextIndex = (currentIndex + offset + filteredPhotos.length) % filteredPhotos.length;

            return filteredPhotos[nextIndex];
        });
    };
    const startPhotoSwipe = (event) => {
        const touch = event.touches[0];
        swipeStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const finishPhotoSwipe = (event) => {
        const start = swipeStartRef.current;
        const touch = event.changedTouches[0];
        swipeStartRef.current = null;
        if (!start || !touch || filteredPhotos.length < 2) return;

        const horizontalDistance = touch.clientX - start.x;
        const verticalDistance = touch.clientY - start.y;
        if (Math.abs(horizontalDistance) < 50 || Math.abs(horizontalDistance) <= Math.abs(verticalDistance)) return;

        selectRelativePhoto(horizontalDistance > 0 ? -1 : 1);
    };

    useEffect(() => {
        if (!selectedPhoto) return undefined;

        const handleGalleryKeydown = (event) => {
            if (event.key === 'ArrowLeft') selectRelativePhoto(-1);
            if (event.key === 'ArrowRight') selectRelativePhoto(1);
        };

        window.addEventListener('keydown', handleGalleryKeydown);
        return () => window.removeEventListener('keydown', handleGalleryKeydown);
    }, [selectedPhoto, filteredPhotos]);

    return (
        <section id="gallery" className="section-space bg-charcoal">
            <div className="page-shell">
                <Reveal className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
                    <SectionHeading chapter="04" eyebrow={portfolio.sectionHeadings.gallery.eyebrow} title={portfolio.sectionHeadings.gallery.title} description={portfolio.sectionHeadings.gallery.description} />
                    <div className="flex max-w-2xl flex-wrap gap-2">
                        {galleryCategories.map((category) => (
                            <button type="button" key={category} onClick={() => setActiveCategory(category)} className={`filter-button ${activeCategory === category ? 'filter-button-active' : ''}`}>{category}</button>
                        ))}
                    </div>
                </Reveal>

                <motion.div layout className="mt-14 grid auto-rows-[13rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                        {filteredPhotos.map((photo, index) => (
                            <GalleryTile key={photo.title} photo={photo} index={index} onSelect={setSelectedPhoto} />
                        ))}
                    </AnimatePresence>
                </motion.div>
            </div>

            <AnimatePresence>
                {selectedPhoto && (
                    <Modal onClose={() => setSelectedPhoto(null)} label={`Foto ${selectedPhoto.title}`}>
                        <div className="relative flex min-h-64 max-h-[70dvh] touch-pan-y items-center justify-center overflow-hidden bg-black" onTouchStart={startPhotoSwipe} onTouchEnd={finishPhotoSwipe}>
                            <img src={selectedPhoto.image} alt={selectedPhoto.title} className="block max-h-[70vh] w-auto max-w-full object-contain" />
                            {filteredPhotos.length > 1 && (
                                <>
                                    <button type="button" onClick={() => selectRelativePhoto(-1)} className="absolute left-3 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-gold hover:bg-gold hover:text-ink sm:left-5 sm:size-12" aria-label="Lihat foto sebelumnya"><ChevronLeft size={22} /></button>
                                    <button type="button" onClick={() => selectRelativePhoto(1)} className="absolute right-3 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-gold hover:bg-gold hover:text-ink sm:right-5 sm:size-12" aria-label="Lihat foto berikutnya"><ChevronRight size={22} /></button>
                                </>
                            )}
                        </div>
                        <div className="border-t border-white/10 bg-charcoal p-7 sm:px-10 sm:py-8">
                            <p className="text-[0.62rem] uppercase tracking-[0.25em] text-gold">{selectedPhoto.category} · {selectedPhoto.date}</p>
                            <h3 className="mt-3 font-display text-4xl text-white sm:text-5xl">{selectedPhoto.title}</h3>
                            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70">{selectedPhoto.description}</p>
                        </div>
                    </Modal>
                )}
            </AnimatePresence>
        </section>
    );
}

function getCompanyLogoUrls(website) {
    if (!website || website === '#') return [];

    try {
        const normalizedWebsite = /^https?:\/\//i.test(website) ? website : `https://${website}`;
        const websiteUrl = new URL(normalizedWebsite);
        const hostname = websiteUrl.hostname.replace(/^www\./i, '');

        return [
            `https://geticon.dev/?url=${encodeURIComponent(hostname)}`,
            `https://unavatar.io/domain/${encodeURIComponent(hostname)}?fallback=false&ttl=24h`,
            new URL('/favicon.ico', websiteUrl.origin).toString(),
        ];
    } catch {
        return [];
    }
}

function CompanyMark({ company }) {
    const logoSources = useMemo(() => [
        company.logo,
        ...getCompanyLogoUrls(company.website),
    ].filter(Boolean), [company.logo, company.website]);
    const logoSourcesKey = logoSources.join('|');
    const [logoSourceIndex, setLogoSourceIndex] = useState(0);
    const logoUrl = logoSources[logoSourceIndex] || null;

    useEffect(() => setLogoSourceIndex(0), [logoSourcesKey]);

    const handleLogoError = () => setLogoSourceIndex((current) => current + 1);

    if (logoUrl) {
        return (
            <div className="grid size-16 shrink-0 place-items-center border border-white/15 bg-white/[0.03] p-3 transition duration-300 group-hover:border-gold group-hover:bg-gold/10 sm:size-20 sm:p-4">
                <img src={logoUrl} alt={`Logo ${company.name}`} className="size-full object-contain" onError={handleLogoError} />
            </div>
        );
    }

    return <div className="grid size-16 shrink-0 place-items-center border border-white/15 font-display text-2xl text-gold transition duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-ink sm:size-20">{company.initials}</div>;
}

function Companies() {
    return (
        <section id="companies" className="section-space relative overflow-hidden">
            <div className="absolute inset-y-0 right-0 w-1/3 bg-gold/[0.025]" />
            <div className="page-shell relative">
                <Reveal>
                    <SectionHeading chapter="05" eyebrow={portfolio.sectionHeadings.companies.eyebrow} title={portfolio.sectionHeadings.companies.title} description={portfolio.sectionHeadings.companies.description} />
                </Reveal>

                <div className="mt-16 border-t border-white/10">
                    {portfolio.companies.map((company, index) => (
                        <Reveal key={company.name} delay={index * 0.08}>
                            <article className="company-row group">
                                <CompanyMark company={company} />
                                <div>
                                    <p className="text-[0.6rem] uppercase tracking-[0.22em] text-gold">{company.entryType || 'Company'} · {company.period}</p>
                                    <h3 className="mt-2 font-display text-3xl text-ivory sm:text-4xl">{company.name}</h3>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">{company.role}</p>
                                    <p className="mt-3 max-w-lg text-sm leading-6 text-muted">{company.description}</p>
                                </div>
                                <a href={company.website} target="_blank" rel="noopener noreferrer" onClick={(event) => company.website === '#' && event.preventDefault()} className="icon-button ml-auto" aria-label={`Kunjungi website ${company.name} di tab baru`}><ExternalLink size={17} /></a>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Contact() {
    const contactItems = [
        [Mail, 'Email', portfolio.contact.email, 'email'],
        [MessageCircle, 'WhatsApp', portfolio.contact.whatsapp, 'whatsapp'],
        [Share2, 'LinkedIn', portfolio.contact.linkedin, 'linkedin'],
        [AtSign, 'Instagram', portfolio.contact.instagram, 'instagram'],
    ];

    const getContactHref = (type, value) => {
        const contactValue = String(value || '').trim();

        if (!contactValue || contactValue.startsWith('[')) {
            return null;
        }

        if (type === 'email') {
            return `mailto:${contactValue}`;
        }

        if (type === 'whatsapp') {
            if (/^https?:\/\//i.test(contactValue)) {
                return contactValue;
            }

            const phoneNumber = contactValue.replace(/\D/g, '');

            return phoneNumber ? `https://wa.me/${phoneNumber}` : null;
        }

        if (/^https?:\/\//i.test(contactValue)) {
            return contactValue;
        }

        if (type === 'linkedin') {
            const profile = contactValue.replace(/^www\./i, '').replace(/^linkedin\.com\//i, '');

            return `https://www.linkedin.com/${profile.startsWith('in/') || profile.startsWith('company/') ? profile : `in/${profile}`}`;
        }

        const username = contactValue.replace(/^@/, '').replace(/^www\./i, '').replace(/^instagram\.com\//i, '');

        return `https://www.instagram.com/${username}`;
    };

    return (
        <section id="contact" className="relative overflow-hidden border-t border-white/10 bg-[#090909] pb-8 pt-28 sm:pt-36">
            <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
            <div className="page-shell">
                <Reveal>
                    <div className="max-w-5xl">
                        <MuseumLabel>{portfolio.contact.eyebrow}</MuseumLabel>
                        <h2 className="mt-7 text-balance font-display text-5xl leading-[0.95] text-ivory sm:text-7xl">{portfolio.contact.title}</h2>
                        <p className="mt-7 max-w-lg whitespace-pre-line text-sm leading-7 text-muted">{portfolio.contact.description}</p>
                        <div className="mt-12 grid gap-x-12 gap-y-7 sm:grid-cols-2">
                            {contactItems.map(([Icon, label, value, type]) => {
                                const href = getContactHref(type, value);
                                const isExternalLink = href?.startsWith('https://');
                                const ContactText = href ? 'a' : 'div';

                                return (
                                <div key={label} className="flex items-center gap-4 border-t border-white/10 pt-5">
                                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10 text-gold"><Icon size={16} /></span>
                                    <ContactText href={href || undefined} target={isExternalLink ? '_blank' : undefined} rel={isExternalLink ? 'noopener noreferrer' : undefined} aria-label={href ? `${label}: ${value}` : undefined} className="group min-w-0">
                                        <p className="text-[0.55rem] uppercase tracking-[0.2em] text-white/35">{label}</p>
                                        <p className="mt-1 truncate text-sm text-white/75 transition-colors group-hover:text-gold">{value}</p>
                                    </ContactText>
                                </div>
                                );
                            })}
                        </div>
                    </div>
                </Reveal>

                <footer className="mt-24 flex flex-col gap-5 border-t border-white/10 py-7 text-[0.58rem] uppercase tracking-[0.2em] text-white/30 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} {portfolio.owner.name}. All stories reserved.</p>
                    <p className="flex items-center gap-2">Curated with intention <span className="size-1 rounded-full bg-gold" /> Built for the future</p>
                </footer>
            </div>
        </section>
    );
}

function DetailPage({ detail }) {
    const isJourney = detail.collection === 'journey';
    const item = detail.item;
    const backHref = isJourney ? '/#journey' : '/#projects';
    const highlights = normalizeListItems(isJourney ? item.keyAchievement : item.tech);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        document.title = `${item.title} — ${siteName}`;
    }, [item.title]);

    return (
        <div className="min-h-screen bg-ink text-white">
            <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-ink/85 backdrop-blur-xl">
                <div className="page-shell flex h-[5.5rem] items-center justify-between">
                    <a href="/" className="group flex items-center gap-4" aria-label={`Kembali ke ${siteName}`}>
                        <span className="grid size-16 place-items-center overflow-hidden border border-gold/50 font-display text-2xl text-gold transition group-hover:border-gold">{portfolio.owner.navbarImage ? <img src={portfolio.owner.navbarImage} alt={`Foto ${portfolio.owner.name}`} className="size-full object-cover" /> : siteName.charAt(0).toUpperCase()}</span>
                        <span className="hidden max-w-56 text-[0.9rem] font-semibold uppercase leading-5 tracking-[0.18em] text-white/90 sm:block">{siteName}</span>
                    </a>
                    <a href={backHref} className="shrink-0 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-gold transition hover:text-white">← <span className="sm:hidden">Kembali</span><span className="hidden sm:inline">Kembali ke koleksi</span></a>
                </div>
            </header>

            <main>
                <article>
                    <div className="page-shell pt-16 sm:pt-20 lg:pt-24">
                        <div className="mx-auto max-w-4xl">
                            <MuseumLabel>{isJourney ? item.type : item.category}</MuseumLabel>
                            <h1 className="mt-7 text-balance font-display text-4xl leading-[1.02] text-ivory sm:text-6xl lg:text-7xl">{item.title}</h1>
                            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{isJourney ? `${item.institution} · ${item.year}` : `${item.status} · ${item.category}`}</p>
                            <p className="mt-8 max-w-3xl text-base leading-8 text-white/65 sm:text-lg sm:leading-9"><RichText value={item.description} /></p>
                        </div>
                    </div>

                    <div className="page-shell mt-12 sm:mt-16">
                        <div className="mx-auto flex min-h-64 max-w-6xl items-center justify-center overflow-hidden border border-white/10 bg-black/30">
                            <div className="relative w-fit max-w-full">
                                <img src={getOptimizedImageUrl(item.image, 1800)} alt={isJourney ? `Dokumentasi ${item.title}` : `Preview ${item.title}`} className="block max-h-[80vh] w-auto max-w-full object-contain" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-black/10" />
                                {isJourney && <span className="absolute bottom-6 left-6 font-display text-4xl text-white sm:bottom-10 sm:left-10 sm:text-6xl">{item.year}</span>}
                            </div>
                        </div>
                    </div>

                    <div className="page-shell py-16 sm:py-20 lg:py-24">
                        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[minmax(0,1fr)_15rem] lg:gap-20">
                            <div className="max-w-3xl">
                                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-gold">{isJourney ? 'The experience' : 'Behind the project'}</p>
                                <div className="mt-5 space-y-6 text-sm leading-8 text-white/70 sm:text-base sm:leading-9">
                                    <p><RichText value={isJourney ? item.achievement : (item.longDescription || item.description)} /></p>
                                </div>
                                {highlights.length > 0 && (
                                    <div className="mt-12 border-l border-gold/60 bg-white/[0.025] px-6 py-5">
                                        <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-gold">{isJourney ? 'Achievement' : 'Project highlights'}</p>
                                        <ul className="mt-4 grid gap-3 text-sm leading-7 text-white/75">
                                            {highlights.map((highlight, index) => <li key={`${highlight}-${index}`} className="flex items-start gap-3"><span className="mt-[0.7rem] size-1.5 shrink-0 rounded-full bg-gold" /><span><RichText value={highlight} /></span></li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                            <aside className="h-fit border-t border-white/10 pt-6 md:border-l md:border-t-0 md:pl-7 md:pt-0">
                                <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-white/35">{isJourney ? 'Chapter details' : 'Project details'}</p>
                                {isJourney ? (
                                    <dl className="mt-5 grid gap-5 text-sm">
                                        <div><dt className="text-xs text-white/35">Period</dt><dd className="mt-1 text-white/75">{item.year}</dd></div>
                                        <div><dt className="text-xs text-white/35">Institution</dt><dd className="mt-1 text-white/75">{item.institution}</dd></div>
                                        <div><dt className="text-xs text-white/35">Chapter</dt><dd className="mt-1 text-white/75">{item.type}</dd></div>
                                    </dl>
                                ) : (
                                    <>
                                        <dl className="mt-5 grid gap-5 text-sm">
                                            <div><dt className="text-xs text-white/35">Status</dt><dd className="mt-1 text-white/75">{item.status}</dd></div>
                                            <div><dt className="text-xs text-white/35">Category</dt><dd className="mt-1 text-white/75">{item.category}</dd></div>
                                        </dl>
                                    </>
                                )}
                            </aside>
                        </div>
                    </div>
                </article>
            </main>
            <footer className="border-t border-white/10 py-8">
                <div className="page-shell flex items-center justify-between gap-4 text-[0.58rem] uppercase tracking-[0.18em] text-white/35">
                    <span>{siteName}</span>
                    <a href={backHref} className="text-gold hover:text-white">Back to {isJourney ? 'Journey' : 'Projects'}</a>
                </div>
            </footer>
        </div>
    );
}

function App() {
    const [activeSection, setActiveSection] = useState('home');
    const [showBackToTop, setShowBackToTop] = useState(false);
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
    const detail = getDetailRoute();

    useLayoutEffect(() => {
        const previousScrollRestoration = window.history.scrollRestoration;
        window.history.scrollRestoration = 'manual';

        const scrollFrame = window.requestAnimationFrame(() => {
            const targetId = decodeURIComponent(window.location.hash.slice(1));
            const target = !detail && navItems.some(([id]) => id === targetId)
                ? document.getElementById(targetId)
                : null;

            if (target) {
                target.scrollIntoView({ block: 'start', behavior: 'auto' });
                return;
            }

            window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        });

        return () => {
            window.cancelAnimationFrame(scrollFrame);
            window.history.scrollRestoration = previousScrollRestoration;
        };
    }, [detail?.collection, detail?.item.title]);

    useEffect(() => {
        document.title = `${siteName} — A Journey Through Time`;

        const sections = navItems.map(([id]) => document.getElementById(id)).filter(Boolean);
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((entry) => entry.isIntersecting && setActiveSection(entry.target.id)),
            { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
        );
        sections.forEach((section) => observer.observe(section));

        const handleScroll = () => setShowBackToTop(window.scrollY > 700);
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        detail ? <DetailPage detail={detail} /> :
        <div className="min-h-screen overflow-clip bg-ink text-white selection:bg-gold selection:text-ink">
            <motion.div className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gold" style={{ scaleX }} />
            <Navbar activeSection={activeSection} />
            <main>
                <Hero />
                <Journey />
                <Projects />
                <FuturePlans />
                <Gallery />
                <Companies />
                <Contact />
            </main>
            <AnimatePresence>
                {showBackToTop && (
                    <motion.button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        aria-label="Kembali ke atas"
                        className="fixed bottom-5 right-5 z-40 grid size-11 place-items-center rounded-full border border-gold/50 bg-ink/85 text-gold shadow-xl backdrop-blur transition hover:bg-gold hover:text-ink sm:bottom-8 sm:right-8"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                    >
                        <ArrowUp size={17} />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
}

createRoot(document.getElementById('app')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
