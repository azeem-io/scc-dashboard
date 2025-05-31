import { getTaskByUser } from '$lib/supabase/task';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase, user } }) => {
	return {
		user: user
		// tasks: getTaskByUser(supabase, user.id)
	};
};
