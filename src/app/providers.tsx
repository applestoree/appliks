import type { PropsWithChildren } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary';

export function AppProviders({ children }: PropsWithChildren) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}
