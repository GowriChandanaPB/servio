
import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [draft, setDraft] = useState({
    service: null,
    bookingDate: '',
    timeSlot: '',
    address: '',
    description: '',
    booking: null,
  });

  const updateDraft = (updates) => {
    setDraft(previous => ({ ...previous, ...updates }));
  };

  const resetDraft = () => {
    setDraft({
      service: null,
      bookingDate: '',
      timeSlot: '',
      address: '',
      description: '',
      booking: null,
    });
  };

  return (
    <BookingContext.Provider value={{ draft, updateDraft, resetDraft }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error('useBooking must be used inside BookingProvider');
  }

  return context;
}
