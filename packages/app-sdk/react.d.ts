import type { ReactNode } from 'react';
import type { CloudgatePlatform, IdpProfile } from './dist/platform.js';
export interface CloudgateAppContext { client: CloudgatePlatform; enabled: boolean; profile: IdpProfile | null; loading: boolean; error: Error | null; refresh(): Promise<void>; can(permission: string): boolean; signIn(): string; signOut(): Promise<void> }
export function CloudgateAppProvider(props: { client: CloudgatePlatform; enabled?: boolean; children?: ReactNode }): ReactNode;
export function useCloudgateApp(): CloudgateAppContext;
export function CloudgateTools(props: { developer?: boolean; agents?: boolean; className?: string; label?: string }): ReactNode;
export function CloudgateOwnerAccess(props: { returnPath?: string }): ReactNode;
export function CloudgateOwnerBar(): ReactNode;
