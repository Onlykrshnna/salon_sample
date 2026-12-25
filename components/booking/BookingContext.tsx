"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { calculatePricingSummary, type PricingSummary } from "@/lib/pricing";
import { getServiceById, type ServiceItem } from "@/data/services";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface BookingContextValue {
  selectedServiceIds: string[];
  selectedStylistId: string | null;
  lookReference: { id: string; name: string; url?: string } | null;
  savedLookIds: string[];
  /** Stores ONLY appointment UUIDs — never name, phone, or notes. */
  savedBookingIds: string[];
  bookingOpen: boolean;
  bookingStep: number;
  myBookingsOpen: boolean;
  activeServiceDrawer: ServiceItem | null;
  summary: PricingSummary;

  toggleService: (serviceId: string) => void;
  addService: (serviceId: string) => void;
  removeService: (serviceId: string) => void;
  replaceServicesWithPackage: (pkgId: string, overlappingIds: string[]) => void;
  clearServices: () => void;
  setSelectedStylistId: (id: string | null) => void;
  setLookReference: (ref: { id: string; name: string; url?: string } | null) => void;
  toggleSavedLook: (id: string) => void;
  isLookSaved: (id: string) => boolean;

  addSavedBookingId: (id: string) => void;
  removeSavedBookingId: (id: string) => void;
  openMyBookings: () => void;
  closeMyBookings: () => void;

  openBooking: (options?: {
    step?: number;
    serviceIds?: string[];
    stylistId?: string | null;
    lookRef?: { id: string; name: string; url?: string } | null;
  }) => void;
  closeBooking: () => void;
  setBookingStep: (step: number) => void;
  openServiceDrawer: (service: ServiceItem) => void;
  closeServiceDrawer: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

const STORAGE_SAVED_LOOKS = "nawab_saved_looks_v1";
const STORAGE_PREFERRED_STYLIST = "nawab_preferred_stylist_v1";
const STORAGE_BOOKING_IDS = "nawab_booking_ids_v1";

function readBookingIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOOKING_IDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (item): item is string => typeof item === "string" && UUID_REGEX.test(item)
        )
      )
    );
  } catch {
    return [];
  }
}

function writeBookingIds(ids: string[]) {
  try {
    if (ids.length === 0) localStorage.removeItem(STORAGE_BOOKING_IDS);
    else localStorage.setItem(STORAGE_BOOKING_IDS, JSON.stringify(ids));
  } catch {
    // Ignore storage errors (private mode / quota / disabled)
  }
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedStylistId, setSelectedStylistIdState] = useState<string | null>(null);
  const [lookReference, setLookReference] = useState<{
    id: string;
    name: string;
    url?: string;
  } | null>(null);
  const [savedLookIds, setSavedLookIds] = useState<string[]>([]);
  const [savedBookingIds, setSavedBookingIds] = useState<string[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(0);
  const [myBookingsOpen, setMyBookingsOpen] = useState(false);
  const [activeServiceDrawer, setActiveServiceDrawer] = useState<ServiceItem | null>(null);

  // Hydrate only non-sensitive preferences & appointment UUIDs from localStorage
  useEffect(() => {
    try {
      const rawLooks = localStorage.getItem(STORAGE_SAVED_LOOKS);
      if (rawLooks) {
        const parsed = JSON.parse(rawLooks);
        if (Array.isArray(parsed)) setSavedLookIds(parsed);
      }
    } catch {
      // Ignore storage errors
    }
    try {
      const rawStylist = localStorage.getItem(STORAGE_PREFERRED_STYLIST);
      if (rawStylist) {
        setSelectedStylistIdState(rawStylist);
      }
    } catch {
      // Ignore storage errors
    }
    setSavedBookingIds(readBookingIds());
  }, []);

  const addSavedBookingId = useCallback((id: string) => {
    if (typeof id !== "string" || !UUID_REGEX.test(id)) return;
    setSavedBookingIds((prev) => {
      const next = [id, ...prev.filter((existing) => existing !== id)];
      writeBookingIds(next);
      return next;
    });
  }, []);

  const removeSavedBookingId = useCallback((id: string) => {
    setSavedBookingIds((prev) => {
      const next = prev.filter((existing) => existing !== id);
      writeBookingIds(next);
      return next;
    });
  }, []);

  const openMyBookings = useCallback(() => {
    setBookingOpen(false);
    setActiveServiceDrawer(null);
    setMyBookingsOpen(true);
  }, []);

  const closeMyBookings = useCallback(() => {
    setMyBookingsOpen(false);
  }, []);

  const setSelectedStylistId = useCallback((id: string | null) => {
    setSelectedStylistIdState(id);
    try {
      if (id) localStorage.setItem(STORAGE_PREFERRED_STYLIST, id);
      else localStorage.removeItem(STORAGE_PREFERRED_STYLIST);
    } catch {
      // Ignore
    }
  }, []);

  const toggleSavedLook = useCallback((id: string) => {
    setSavedLookIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_SAVED_LOOKS, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const isLookSaved = useCallback((id: string) => savedLookIds.includes(id), [savedLookIds]);

  const toggleService = useCallback((serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  }, []);

  const addService = useCallback((serviceId: string) => {
    setSelectedServiceIds((prev) => (prev.includes(serviceId) ? prev : [...prev, serviceId]));
  }, []);

  const removeService = useCallback((serviceId: string) => {
    setSelectedServiceIds((prev) => prev.filter((id) => id !== serviceId));
  }, []);

  const replaceServicesWithPackage = useCallback((pkgId: string, overlappingIds: string[]) => {
    setSelectedServiceIds((prev) => {
      const filtered = prev.filter((id) => !overlappingIds.includes(id));
      return filtered.includes(pkgId) ? filtered : [...filtered, pkgId];
    });
  }, []);

  const clearServices = useCallback(() => {
    setSelectedServiceIds([]);
    setLookReference(null);
  }, []);

  const openBooking = useCallback(
    (options?: {
      step?: number;
      serviceIds?: string[];
      stylistId?: string | null;
      lookRef?: { id: string; name: string; url?: string } | null;
    }) => {
      if (options?.serviceIds && options.serviceIds.length > 0) {
        const valid = options.serviceIds.filter((id) => Boolean(getServiceById(id)));
        setSelectedServiceIds((prev) => Array.from(new Set([...prev, ...valid])));
      }
      if (options?.stylistId !== undefined) {
        setSelectedStylistId(options.stylistId);
      }
      if (options?.lookRef !== undefined) {
        setLookReference(options.lookRef);
      }
      setBookingStep(options?.step ?? 0);
      setActiveServiceDrawer(null);
      setMyBookingsOpen(false);
      setBookingOpen(true);
    },
    [setSelectedStylistId]
  );

  const closeBooking = useCallback(() => {
    setBookingOpen(false);
  }, []);

  const openServiceDrawer = useCallback((service: ServiceItem) => {
    setMyBookingsOpen(false);
    setActiveServiceDrawer(service);
  }, []);

  const closeServiceDrawer = useCallback(() => {
    setActiveServiceDrawer(null);
  }, []);

  const summary = useMemo(
    () => calculatePricingSummary(selectedServiceIds),
    [selectedServiceIds]
  );

  // Lock body scroll when any modal or drawer is open
  useEffect(() => {
    if (bookingOpen || activeServiceDrawer || myBookingsOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [bookingOpen, activeServiceDrawer, myBookingsOpen]);

  return (
    <BookingContext.Provider
      value={{
        selectedServiceIds,
        selectedStylistId,
        lookReference,
        savedLookIds,
        savedBookingIds,
        bookingOpen,
        bookingStep,
        myBookingsOpen,
        activeServiceDrawer,
        summary,
        toggleService,
        addService,
        removeService,
        replaceServicesWithPackage,
        clearServices,
        setSelectedStylistId,
        setLookReference,
        toggleSavedLook,
        isLookSaved,
        addSavedBookingId,
        removeSavedBookingId,
        openMyBookings,
        closeMyBookings,
        openBooking,
        closeBooking,
        setBookingStep,
        openServiceDrawer,
        closeServiceDrawer,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return ctx;
}
