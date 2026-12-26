import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const { user, profile, session } = locals;

	return {
		session,
		user,
		profile,
		issueId: params.id
	};
};
