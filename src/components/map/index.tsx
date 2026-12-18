'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

// Leaflet touches `window` on import, so the map only loads in the browser.
export const HubsMap = dynamic(() => import('./hubs-map'), {
  ssr: false,
  loading: () => <Skeleton className="size-full rounded-none" />,
});
