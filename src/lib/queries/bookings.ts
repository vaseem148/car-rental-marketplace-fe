import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type {
  AIStatus,
  BookingDetail,
  BookingListItem,
  CountryRule,
  LicenceSummary,
} from '../api/types';

export function useMyBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: ({ signal }) => api<BookingListItem[]>('/bookings', { query: { limit: 100 }, signal }),
  });
}

export function useBooking(id: string, { poll = false } = {}) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: ({ signal }) => api<BookingDetail>(`/bookings/${id}`, { signal }),
    refetchInterval: poll ? 15_000 : false,
  });
}

export function useLicence() {
  return useQuery({
    queryKey: ['licence'],
    queryFn: ({ signal }) => api<LicenceSummary>('/licence', { signal }),
  });
}

export function useAIStatus() {
  return useQuery({
    queryKey: ['ai-status'],
    queryFn: ({ signal }) => api<AIStatus>('/ai/status', { signal }),
    staleTime: 60_000,
  });
}

export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: ({ signal }) => api<CountryRule[]>('/licence/countries', { signal }),
    staleTime: 60 * 60_000,
  });
}
