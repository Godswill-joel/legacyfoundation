import { Suspense } from "react";
import EventDetails from "@/components/pages/eventdetails";

export default function Page() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-[60vh] items-center justify-center">
                    <p className="text-gray-500">
                        Loading event details...
                    </p>
                </div>
            }
        >
            <EventDetails />
        </Suspense>
    );
}