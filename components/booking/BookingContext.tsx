"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { calculatePricingSummary, type PricingSummary } from "@/lib/pricing";
import { getServiceById, type ServiceItem } from "@/data/services";

interface BookingContextValue {
  selectedServiceIds: string[];
  selectedStylistId: string | null;
  lookReference: { id: string; name: string; url?: string } | null;
  savedLookIds: string[];
  bookingOpen: boolean;
  bookingStep: number;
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

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedStylistId, setSelectedStylistIdState] = useState<string | null>(null);
  const [lookReference, setLookReference] = useState<{
    id: string;
    name: string;
    url?: string;
  } | null>(null);
  const [savedLookIds, setSavedLookIds] = useState<string[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(0);
  const [activeServiceDrawer, setActiveServiceDrawer] = useState<ServiceItem | null>(null);

  // Hydrate only non-sensitive preferences from localStorage (never phone/notes)
  useEffect(() => {
    try {
      const rawLooks = localStorage.getItem(STORAGE_SAVED_LOOKS);
      if (rawLooks) {
        const parsed = JSON.parse(rawLooks);
        if (Array.isArray(parsed)) setSavedLookIds(parsed);
      }
      const rawStylist = localStorage.getItem(STORAGE_PREFERRED_STYLIST);
      if (rawStylist) {
        setSelectedStylistIdState(rawStylist);
      }
    } catch {
      // Ignore storage errors
    }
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
      setBookingOpen(true);
    },
    [setSelectedStylistId]
  );

  const closeBooking = useCallback(() => {
    setBookingOpen(false);
  }, []);

  const openServiceDrawer = useCallback((service: ServiceItem) => {
    setActiveServiceDrawer(service);
  }, []);

  const closeServiceDrawer = useCallback(() => {
    setActiveServiceDrawer(null);
  }, []);

  const summary = useMemo(
    () => calculatePricingSummary(selectedServiceIds),
    [selectedServiceIds]
  );

  // Lock body scroll when modal or drawer is open
  useEffect(() => {
    if (bookingOpen || activeServiceDrawer) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [bookingOpen, activeServiceDrawer]);

  return (
    <BookingContext.Provider
      value={{
        selectedServiceIds,
        selectedStylistId,
        lookReference,
        savedLookIds,
        bookingOpen,
        bookingStep,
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
