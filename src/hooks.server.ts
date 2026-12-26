import { createServerClient } from '@supabase/ssr';
import { type Handle, redirect } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';

import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

// Helper function to get user profile
async function getUserProfile(supabase: any, userId: string) {
	try {
		const { data: profile, error } = await supabase
			.from('profiles')
			.select('*')
			.eq('id', userId)
			.single();

		if (error) {
			console.error('Error fetching user profile:', error);
			return null;
		}

		return profile;
	} catch (error) {
		console.error('Error in getUserProfile:', error);
		return null;
	}
}

const supabase: Handle = async ({ event, resolve }) => {
	/**
	 * Creates a Supabase client specific to this server request.
	 *
	 * The Supabase client gets the Auth token from the request cookies.
	 */
	event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		cookies: {
			get: (key) => event.cookies.get(key),
			/**
			 * SvelteKit's cookies API requires `path` to be explicitly set in
			 * the cookie options. Setting `path` to `/` replicates previous/
			 * standard behavior.
			 */
			set: (key, value, options) => {
				event.cookies.set(key, value, { ...options, path: '/' });
			},
			remove: (key, options) => {
				event.cookies.delete(key, { ...options, path: '/' });
			}
		}
	});

	/**
	 * Unlike `supabase.auth.getSession()`, which returns the session _without_
	 * validating the JWT, this function also calls `getUser()` to validate the
	 * JWT before returning the session.
	 */
	event.locals.safeGetSession = async () => {
		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();
		if (!session) {
			return { session: null, user: null };
		}

		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();
		if (error) {
			// JWT validation has failed
			return { session: null, user: null };
		}

		return { session, user };
	};

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			/**
			 * Supabase libraries use the `content-range` and `x-supabase-api-version`
			 * headers, so we need to tell SvelteKit to pass it through.
			 */
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};

const authGuard: Handle = async ({ event, resolve }) => {
	const { session, user } = await event.locals.safeGetSession();
	event.locals.session = session;
	event.locals.user = user;

	// Get user profile if user is authenticated
	if (user) {
		event.locals.profile = await getUserProfile(event.locals.supabase, user.id);
	} else {
		event.locals.profile = null;
	}

	// Redirect unauthenticated users trying to access protected routes
	if (!event.locals.session && event.url.pathname.startsWith('/dashboard')) {
		return redirect(303, `/auth/login?redirectTo=${event.url.pathname + event.url.search}`);
	}

	// Redirect authenticated users away from auth pages
	if (
		event.locals.session &&
		(event.url.pathname === '/auth/login' || event.url.pathname === '/auth/register')
	) {
		return redirect(303, '/dashboard');
	}

	// Role-based route protection
	if (event.locals.session && event.locals.profile) {
		const userRole = event.locals.profile.role;
		const pathname = event.url.pathname;

		// Admin-only routes
		if (pathname.startsWith('/dashboard') || pathname.startsWith('/dashboard')) {
			if (userRole !== 'admin' && userRole !== 'official') {
				return redirect(303, '/citizen');
			}
		}

		// Citizen-only routes
		if (pathname.startsWith('/citizen') && !pathname.startsWith('/citizen/report')) {
			if (userRole !== 'citizen') {
				return redirect(303, '/dashboard');
			}
		}

		// Official/Admin routes (dashboard management)
		// if (pathname.startsWith('/dashboard/issues') && !pathname.includes('/citizen/')) {
		// 	if (userRole !== 'admin' && userRole !== 'official') {
		// 		return redirect(303, '/citizen/my-issues');
		// 	}
		// }
	}

	return resolve(event);
};

export const handle: Handle = sequence(supabase, authGuard);
