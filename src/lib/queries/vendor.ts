import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type {
  Analytics,
  BookingDetail,
  BookingListItem,
  DamageReport,
  Earnings,
  Forecast,
  Suggestion,
  Timeline,
  VendorCar,
  VendorDashboard,
} from '../api/types';

export function useDashboard() {
  return useQuery({
    queryKey: ['vendor', 'dashboard'],
    queryFn: ({ signal }) => api<VendorDashboard>('/vendor/dashboard', { signal }),
  });
}

export function useAnalytics(days = 90) {
  return useQuery({
    queryKey: ['vendor', 'analytics', days],
    queryFn: ({ signal }) => api<Analytics>('/vendor/analytics', { query: { days }, signal }),
  });
}

export function useEarnings() {
  return useQuery({
    queryKey: ['vendor', 'earnings'],
    queryFn: ({ signal }) => api<Earnings>('/vendor/earnings', { signal }),
  });
}

export function useTimeline(start: string, days: number) {
  return useQuery({
    queryKey: ['vendor', 'timeline', start, days],
    queryFn: ({ signal }) => api<Timeline>('/vendor/timeline', { query: { start, days }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useVendorCars() {
  return useQuery({
    queryKey: ['vendor', 'cars'],
    queryFn: ({ signal }) => api<VendorCar[]>('/vendor/cars', { signal }),
  });
}

export function useVendorBookings(query: { status?: string; q?: string }) {
  return useQuery({
    queryKey: ['vendor', 'bookings', query],
    queryFn: ({ signal }) =>
      api<BookingListItem[]>('/vendor/bookings', { query: { ...query, limit: 100 }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useVendorBooking(id: string) {
  return useQuery({
    queryKey: ['vendor', 'booking', id],
    queryFn: ({ signal }) => api<BookingDetail>(`/vendor/bookings/${id}`, { signal }),
  });
}

export function useDamageReports(bookingId: string) {
  return useQuery({
    queryKey: ['vendor', 'damage', bookingId],
    queryFn: ({ signal }) =>
      api<DamageReport[]>(`/vendor/bookings/${bookingId}/damage-checks`, { signal }),
  });
}

export function useSuggestions() {
  return useQuery({
    queryKey: ['vendor', 'suggestions'],
    queryFn: ({ signal }) =>
      api<Suggestion[]>('/vendor/pricing/suggestions', {
        query: { status: 'pending', limit: 60 },
        signal,
      }),
  });
}

export function useForecast(category: string, days = 60) {
  return useQuery({
    queryKey: ['vendor', 'forecast', category, days],
    queryFn: ({ signal }) =>
      api<Forecast>('/vendor/pricing/forecast', { query: { category, days }, signal }),
    placeholderData: keepPreviousData,
  });
}
