// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
import { SupabaseClient, Session, User } from '@supabase/supabase-js';
import type { Database } from './lib/database.types';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			supabase: SupabaseClient<Database>;
			safeGetSession: () => Promise<{ session: Session | null; user: User | null }>;
			session: Session | null;
			user: User | null;
			profile: {
				id: string;
				role: 'admin' | 'official' | 'citizen';
				full_name: string;
				email: string;
				department?: string;
				created_at: string;
			} | null;
		}
		interface PageData {
			session: Session | null;
			user: User | null;
			profile: {
				id: string;
				role: 'admin' | 'official' | 'citizen';
				full_name: string;
				email: string;
				department?: string;
				created_at: string;
			} | null;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
