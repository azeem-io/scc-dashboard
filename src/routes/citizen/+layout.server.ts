import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { user, supabase } = locals;

	const { data: profile, error } = await supabase
		.from('profiles')
		.select('*')
		.eq('id', user.id)
		.single();

	if (error) {
		console.error('Error fetching profile:', error);
	}

	return {
		user: locals.user,
		profile: profile || null
	};
};
