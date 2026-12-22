"use client";
import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { BookableService } from "@/types";

const BookingForm = dynamic(() => import("@/components/forms/BookingForm").then((m) => m.BookingForm), {
  loading: () => <div className="h-96 animate-pulse rounded-xl bg-mist" aria-label="Loading form" />,
});

type Ctx = { open: (serviceSlug?: string) => void };
const BookingContext = createContext<Ctx>({ open: () => {} });
export const useBooking = () => useContext(BookingContext);

export function BookingProvider({ children, services, bookingEnabled, bookingNotice }: { children: ReactNode; services: BookableService[]; bookingEnabled: boolean; bookingNotice: string }) {
  const [state, setState] = useState<{ open: boolean; service?: string }>({ open: false });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = useCallback((service?: string) => setState({ open: true, service }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (state.open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!state.open && d.open) d.close();
    if (!state.open) document.documentElement.style.overflow = "";
  }, [state.open]);

  return (
    <BookingContext.Provider value={{ open }}>
      {children}
      <dialog
        ref={dialogRef}
        onClose={close}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        aria-labelledby="booking-title"
        className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-charcoal/70 backdrop:backdrop-blur-[2px] open:animate-scale-in"
      >
        {state.open && (
          <div className="relative p-6 sm:p-8">
            <button type="button" onClick={close} className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-charcoal transition hover:bg-mist" aria-label="Close booking form">
              <X className="size-5" />
            </button>
            <p className="eyebrow">Online booking</p>
            <h2 id="booking-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">Request a Booking</h2>
            <p className="mt-2 text-[15px]">Choose a service and your preferred date and time. Every booking starts as a request; our team will contact you to confirm.</p>
            <div className="mt-6">
              <BookingForm services={services} defaultService={state.service} bookingEnabled={bookingEnabled} bookingNotice={bookingNotice} onDone={close} />
            </div>
          </div>
        )}
      </dialog>
    </BookingContext.Provider>
  );
}

export function BookButton({ children, className = "btn-primary", service }: { children: ReactNode; className?: string; service?: string }) {
  const { open } = useBooking();
  return (
    <button type="button" className={className} onClick={() => open(service)} aria-haspopup="dialog">
      {children}
    </button>
  );
}
