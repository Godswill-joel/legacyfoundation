"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import {
    CalendarDays,
    MapPin,
    Clock,
    ArrowLeft,
    Images,
    X,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";

type EventItem = {
    id: string;
    date: string;
    month: string;
    title: string;
    description: string;
    venue: string;
    time: string;
    images: string[];
};

export default function EventDetails() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");

    const [event, setEvent] = useState<EventItem | null>(null);
    const [loadedId, setLoadedId] = useState<string | null>(null);
    const loading = Boolean(id) && loadedId !== id;
    const [error, setError] = useState("");
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    useEffect(() => {
        if (!id) return;

        const eventRef = doc(db, "events", id);

        const unsubscribe = onSnapshot(
            eventRef,
            (snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();

                    // Supports the new images array and old single image field
                    const fromArray: string[] = Array.isArray(data.images)
                        ? data.images.filter(
                            (url: unknown): url is string =>
                                typeof url === "string" && url.length > 0
                        )
                        : [];

                    const images =
                        fromArray.length > 0
                            ? fromArray
                            : data.image
                                ? [data.image as string]
                                : [];

                    setEvent({
                        id: snapshot.id,
                        date: data.date ?? "",
                        month: data.month ?? "",
                        title: data.title ?? "",
                        description: data.description ?? "",
                        venue: data.venue ?? "",
                        time: data.time ?? "",
                        images,
                    });
                } else {
                    setEvent(null);
                }

                setError("");
                setLoadedId(id);
            },
            (err) => {
                console.error("Error fetching event:", err);
                setError("Failed to load event.");
                setLoadedId(id);
            }
        );

        return () => unsubscribe();
    }, [id]);

    const images = useMemo(() => event?.images ?? [], [event]);
    const total = images.length;

    const closeLightbox = useCallback(() => setLightboxIndex(null), []);

    const showPrev = useCallback(() => {
        setLightboxIndex((current) =>
            current === null ? null : (current - 1 + total) % total
        );
    }, [total]);

    const showNext = useCallback(() => {
        setLightboxIndex((current) =>
            current === null ? null : (current + 1) % total
        );
    }, [total]);

    // Keyboard controls + lock page scroll while the lightbox is open
    useEffect(() => {
        if (lightboxIndex === null) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowLeft") showPrev();
            if (e.key === "ArrowRight") showNext();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [lightboxIndex, closeLightbox, showPrev, showNext]);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-gray-500">Loading event details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-5 text-center">
                <h2 className="text-2xl font-bold text-gray-800">
                    Something went wrong
                </h2>

                <p className="text-gray-500">{error}</p>

                <Link
                    href="/events"
                    className="rounded-full bg-[#008000] px-6 py-3 text-white"
                >
                    Back to Events
                </Link>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-5">
                <h2 className="text-2xl font-bold text-gray-800">
                    Event not found
                </h2>

                <Link
                    href="/events"
                    className="rounded-full bg-[#008000] px-6 py-3 text-white"
                >
                    Back to Events
                </Link>
            </div>
        );
    }

    const coverImage = images[0];
    // The cover is shown in the hero, so the gallery shows the rest
    const galleryImages = images.slice(1);

    return (
        <section className="min-h-screen bg-white px-5 py-12 sm:px-8 md:px-12">
            <div className="mx-auto max-w-6xl">
                <Link
                    href="/"
                    className="mb-8 inline-flex items-center gap-2 text-[#008000] transition hover:gap-3"
                >
                    <ArrowLeft className="h-5 w-5" />
                    Back to Events
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#008000]">
                        Event Details
                    </p>

                    <h1 className="text-3xl font-bold leading-tight text-gray-900 sm:text-4xl md:text-5xl">
                        {event.title}
                    </h1>
                </motion.div>

                {/* Hero / cover image */}
                {coverImage && (
                    <motion.button
                        type="button"
                        onClick={() => setLightboxIndex(0)}
                        aria-label="Open event photos"
                        className="group relative mb-10 block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl bg-gray-100 sm:aspect-[16/9] lg:aspect-[2/1]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <Image
                            src={coverImage}
                            alt={event.title}
                            fill
                            priority
                            sizes="(max-width: 1152px) 100vw, 1152px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {total > 1 && (
                            <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-gray-900/75 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
                                <Images className="h-4 w-4" />
                                {total} photos
                            </span>
                        )}
                    </motion.button>
                )}

                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
                    <div className="min-w-0">
                        <h2 className="mb-5 text-2xl font-bold text-gray-900">
                            About This Event
                        </h2>

                        <p className="whitespace-pre-line text-base leading-8 text-gray-600">
                            {event.description || "No event description available."}
                        </p>

                        {galleryImages.length > 0 && (
                            <div className="mt-12">
                                <div className="mb-6 flex items-center gap-3">
                                    <Images className="h-6 w-6 text-[#008000]" />

                                    <h2 className="text-2xl font-bold text-gray-900">
                                        Event Gallery
                                    </h2>

                                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-[#008000]">
                                        {total}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                                    {galleryImages.map((image, i) => {
                                        // +1 because the cover is index 0 in the full list
                                        const fullIndex = i + 1;

                                        return (
                                            <motion.button
                                                type="button"
                                                key={`${image}-${fullIndex}`}
                                                onClick={() => setLightboxIndex(fullIndex)}
                                                aria-label={`Open photo ${fullIndex + 1} of ${total}`}
                                                initial={{ opacity: 0, y: 20 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true }}
                                                transition={{
                                                    duration: 0.4,
                                                    delay: Math.min(i % 3, 2) * 0.05,
                                                }}
                                                className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-xl bg-gray-100"
                                            >
                                                <Image
                                                    src={image}
                                                    alt={`${event.title} gallery image ${fullIndex + 1}`}
                                                    fill
                                                    loading="lazy"
                                                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
                                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                                />

                                                <span className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <aside className="lg:sticky lg:top-24 lg:self-start">
                        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 shadow-sm">
                            <h3 className="mb-6 text-xl font-bold text-gray-900">
                                Event Information
                            </h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="rounded-lg bg-green-100 p-3">
                                        <CalendarDays className="h-5 w-5 text-[#008000]" />
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Event Date</p>
                                        <p className="font-semibold text-gray-800">
                                            {event.date} {event.month}
                                        </p>
                                    </div>
                                </div>

                                {event.time && (
                                    <div className="flex items-start gap-4">
                                        <div className="rounded-lg bg-green-100 p-3">
                                            <Clock className="h-5 w-5 text-[#008000]" />
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Event Time</p>
                                            <p className="font-semibold text-gray-800">
                                                {event.time}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-start gap-4">
                                    <div className="rounded-lg bg-green-100 p-3">
                                        <MapPin className="h-5 w-5 text-[#008000]" />
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Venue</p>
                                        <p className="font-semibold text-gray-800">
                                            {event.venue}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            {/* Lightbox */}
            <AnimatePresence>
                {lightboxIndex !== null && images[lightboxIndex] && (
                    <motion.div
                        key="lightbox"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeLightbox}
                        className="fixed inset-0 z-50 flex flex-col bg-black/90"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Event photos"
                    >
                        {/* Top bar */}
                        <div
                            className="flex items-center justify-between px-4 py-3 text-white sm:px-6"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <span className="text-sm font-medium">
                                {lightboxIndex + 1} / {total}
                            </span>

                            <button
                                type="button"
                                onClick={closeLightbox}
                                aria-label="Close"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Main image */}
                        <div className="relative flex-1 px-4 sm:px-16">
                            <motion.div
                                key={lightboxIndex}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2 }}
                                className="relative h-full w-full"
                                onClick={(e) => e.stopPropagation()}
                                drag={total > 1 ? "x" : false}
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.4}
                                onDragEnd={(_, info) => {
                                    if (info.offset.x < -80) showNext();
                                    else if (info.offset.x > 80) showPrev();
                                }}
                            >
                                <Image
                                    src={images[lightboxIndex]}
                                    alt={`${event.title} photo ${lightboxIndex + 1}`}
                                    fill
                                    sizes="100vw"
                                    className="pointer-events-none select-none object-contain"
                                />
                            </motion.div>

                            {total > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            showPrev();
                                        }}
                                        aria-label="Previous photo"
                                        className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:left-4"
                                    >
                                        <ChevronLeft className="h-6 w-6" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            showNext();
                                        }}
                                        aria-label="Next photo"
                                        className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:right-4"
                                    >
                                        <ChevronRight className="h-6 w-6" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {total > 1 && (
                            <div
                                className="flex gap-2 overflow-x-auto px-4 py-4 sm:justify-center sm:px-6"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {images.map((image, i) => (
                                    <button
                                        type="button"
                                        key={`${image}-thumb-${i}`}
                                        onClick={() => setLightboxIndex(i)}
                                        aria-label={`Go to photo ${i + 1}`}
                                        className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 transition sm:h-16 sm:w-16 ${i === lightboxIndex
                                            ? "border-[#008000] opacity-100"
                                            : "border-transparent opacity-50 hover:opacity-90"
                                            }`}
                                    >
                                        <Image
                                            src={image}
                                            alt=""
                                            fill
                                            sizes="64px"
                                            className="object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}