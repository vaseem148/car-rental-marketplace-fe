import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type {
  Availability,
  CarDetail,
  Meta,
  Quote,
  RentalRequest,
  Review,
  SearchResult,
} from '../api/types';

type SearchQuery = Record<string, string | number | null | undefined>;

export function useMeta() {
  return useQuery({
    queryKey: ['meta'],
    queryFn: ({ signal }) => api<Meta>('/meta', { signal }),
    staleTime: 10 * 60_000,
  });
}

export function useCarSearch(query: SearchQuery) {
  return useQuery({
    queryKey: ['cars', query],
    queryFn: ({ signal }) => api<SearchResult>('/cars', { query, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useCar(id: number) {
  return useQuery({
    queryKey: ['car', id],
    queryFn: ({ signal }) => api<CarDetail>(`/cars/${id}`, { signal }),
  });
}

export function useAvailability(id: number, start: string, end: string) {
  return useQuery({
    queryKey: ['availability', id, start, end],
    queryFn: ({ signal }) =>
      api<Availability>(`/cars/${id}/availability`, { query: { start, end }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useReviews(id: number) {
  return useQuery({
    queryKey: ['reviews', id],
    queryFn: ({ signal }) => api<Review[]>(`/cars/${id}/reviews`, { query: { limit: 6 }, signal }),
  });
}

/** Quotes are POSTs without side effects, so they are cached like queries. */
export function useQuote(id: number, request: RentalRequest | null) {
  return useQuery({
    queryKey: ['quote', id, request],
    queryFn: ({ signal }) =>
      api<Quote>(`/cars/${id}/quote`, { method: 'POST', body: request, signal }),
    enabled: request !== null,
    placeholderData: keepPreviousData,
    retry: false,
  });
}
