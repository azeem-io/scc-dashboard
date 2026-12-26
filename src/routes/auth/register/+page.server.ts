import { AuthApiError } from '@supabase/supabase-js';
import { fail, type Actions, redirect } from '@sveltejs/kit';
import { message, superValidate, removeFiles } from 'sveltekit-superforms';
import type { PageServerLoad } from './$types';
import { signUpSchema } from './schema/validation';
import { zod } from 'sveltekit-superforms/adapters';
import { getRedirectFromUrl } from '$lib/utils/redirect';
import { signUpWithEmail } from '$lib/supabase/auth';

export const load: PageServerLoad = async ({ url }) => {
	// const session = await getSession();

	// if (session) {
	//   throw redirect(303, '/');
	// }

	return { url: url.origin, form: await superValidate(zod(signUpSchema)) };
};

export const actions: Actions = {
	default: async ({ request, url, locals: { supabase } }) => {
		const form = await superValidate(request, zod(signUpSchema));
		if (!form.valid) {
			return fail(400, removeFiles({ success: false, form: form }));
		}
		const { error, data } = await signUpWithEmail(
			supabase,
			form.data.email,
			form.data.password,
			`${url.origin}/auth/callback?redirectTo=${getRedirectFromUrl(url)}`
		);
		if (error) {
			if (error instanceof AuthApiError && error.status === 400) {
				return message(form, 'User already registered', {
					status: 400
				});
			}
			return message(form, 'Server error, please try again later', {
				status: 500
			});
		} else {
			return message(form, 'Sucess');
		}
	}
};
