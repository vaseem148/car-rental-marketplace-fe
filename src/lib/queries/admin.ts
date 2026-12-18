import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type {
  AdminCar,
  AdminStats,
  AdminVendor,
  BookingListItem,
  Job,
  MarketEvent,
  PlatformSettings,
  TrialBalance,
} from '../api/types';

const get =
  <T>(path: string, query?: Record<string, string | number>) =>
  ({ signal }: { signal: AbortSignal }) =>
    api<T>(path, { query, signal });

export const useAdminStats = () =>
  useQuery({ queryKey: ['admin', 'stats'], queryFn: get<AdminStats>('/admin/stats') });

export const usePendingVendors = () =>
  useQuery({
    queryKey: ['admin', 'vendors', 'pending'],
    queryFn: get<AdminVendor[]>('/admin/vendors', { status: 'pending' }),
  });

export const usePendingCars = () =>
  useQuery({
    queryKey: ['admin', 'cars', 'pending'],
    queryFn: get<AdminCar[]>('/admin/cars', { status: 'pending' }),
  });

export const useTrialBalance = () =>
  useQuery({ queryKey: ['admin', 'ledger'], queryFn: get<TrialBalance>('/admin/ledger') });

export const useJobs = () =>
  useQuery({ queryKey: ['admin', 'jobs'], queryFn: get<Job[]>('/admin/jobs', { limit: 8 }) });

export const useMarketEvents = () =>
  useQuery({ queryKey: ['admin', 'events'], queryFn: get<MarketEvent[]>('/admin/events') });

export const usePlatformSettings = () =>
  useQuery({ queryKey: ['admin', 'settings'], queryFn: get<PlatformSettings>('/admin/settings') });

export const useAdminBookings = () =>
  useQuery({
    queryKey: ['admin', 'bookings'],
    queryFn: get<BookingListItem[]>('/admin/bookings', { limit: 8 }),
  });
