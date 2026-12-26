import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
	const { user, profile, session } = locals;

	if (!user) {
		throw redirect(303, '/login');
	}

	return {
		session,
		user,
		profile: profile || null
	};
};
