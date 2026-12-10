import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            /** Kosong kalau Supabase belum diatur, misalnya saat test. Realtime lalu tidak aktif. */
            supabase: { url: string; publishableKey: string } | null;
            sidebarOpen: boolean;
            /** Paling banyak tempat yang bisa dibandingkan sekaligus. */
            compareLimit: number;
            [key: string]: unknown;
        };
    }
}
