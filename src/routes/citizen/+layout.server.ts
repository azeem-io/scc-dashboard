import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { user, session, profile } = locals;

	return {
		session: session,
		user: user,
		profile: profile || null
	};
};
