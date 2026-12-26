import { redirect, type Actions, fail } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { AuthApiError } from '@supabase/supabase-js';
import { getRedirectFromUrl } from '$lib/utils/redirect';
import { superValidate, removeFiles, message } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import { signInSchema } from './schema/validation';

export const load: PageServerLoad = async ({ url }) => {
	return {
		url: url.origin,
		form: await superValidate(zod(signInSchema))
	};
};

export const actions: Actions = {
	login: async ({ request, url, locals: { supabase } }) => {
		const form = await superValidate(request, zod(signInSchema));
		if (!form.valid) {
			return fail(400, removeFiles({ success: false, form: form }));
		}
		const { error } = await supabase.auth.signInWithPassword({
			email: form.data.email,
			password: form.data.password
		});
		if (error) {
			if (error instanceof AuthApiError && error.status === 400) {
				return message(form, 'Invalid credentials', {
					status: 400
				});
			}
			return message(form, 'Server error, please try again later', {
				status: 500
			});
		} else {
			redirect(302, '/dashboard');
		}
	}
};
