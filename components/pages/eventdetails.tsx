"use client"

import { useEffect, useState } from "react";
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
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";

type EventItem = {
    id: string;
    date: string;
    month: string;
    title: string;
    description: string;
    venue: string;
    time: string;
    image: string;
    images: string[];
};

export default function EventDetails() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");

    const [event, setEvent] = useState<EventItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) {
            return;
        }

        const eventRef = doc(db, "events", id);

        const unsubscribe = onSnapshot(
            eventRef,
            (snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();

                    setEvent({
                        id: snapshot.id,
                        date: data.date ?? "",
                        month: data.month ?? "",
                        title: data.title ?? "",
                        description: data.description ?? "",
                        venue: data.venue ?? "",
                        time: data.time ?? "",
                        image: data.image ?? "",
                        images: Array.isArray(data.images)
                            ? data.images.filter(
                                (url: unknown): url is string => typeof url === "string"
                            )
                            : [],
                    });
                } else {
                    setEvent(null);
                }

                setLoading(false);
            },
            (error) => {
                console.error("Error fetching event:", error);
                setError("Failed to load event.");
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [id]);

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

    const galleryImages = event.images;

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

                {event.image && (
                    <motion.div
                        className="relative w-full overflow-hidden rounded-xl"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <Image
                            src={event.image}
                            alt={event.title}
                            width={1200}
                            height={600}
                            priority
                            className="block h-[300px] w-full rounded-xl object-cover sm:h-[450px]"
                        />
                    </motion.div>
                )}

                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
                    <div>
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
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    {galleryImages.map((image, index) => (
                                        <motion.div
                                            key={`${image}-${index}`}
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.5 }}
                                            className="overflow-hidden rounded-xl"
                                        >
                                            <Image
                                                src={image}
                                                alt={`${event.title} gallery image ${index + 1}`}
                                                loading="lazy"
                                                className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105"
                                            />
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <aside>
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
        </section>
    );
}
