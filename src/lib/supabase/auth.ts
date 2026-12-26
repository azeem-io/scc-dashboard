// import type { AuthProvider } from '$lib/types/authProvider';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../database';
import { printError } from '$lib/utils/error';

//Todo: Add type for SupabaseClient<database>

// export const signInWithProvider = async (
// 	supabase: SupabaseClient<any>,
// 	provider: AuthProvider,
// 	redirectTo: string
// ) => {
// 	const response = await supabase.auth.signInWithOAuth({
// 		provider: provider,
// 		options: {
// 			redirectTo,
// 			queryParams:
// 				provider == 'google'
// 					? {
// 							access_type: 'offline',
// 							prompt: 'consent'
// 						}
// 					: {}
// 		}
// 	});
// 	if (response.error) printError(response.error);

// 	return response;
// };

//Todo: Add type for SupabaseClient<database>

export const signInWithEmail = async (
	supabase: SupabaseClient<Database>,
	email: string,
	password: string
) => {
	const response = await supabase.auth.signInWithPassword({
		email: email,
		password: password
	});
	if (response.error) printError(response.error);
	return response;
};

export const signUpWithEmail = async (
	supabase: SupabaseClient<Database>,
	email: string,
	password: string,
	redirectTo: string
) => {
	const response = await supabase.auth.signUp({
		email: email,
		password: password

		// options: {
		// 	data: {
		// 		email: email
		// 	},
		// 	emailRedirectTo: redirectTo
		// }
	});
	if (response.error) printError(response.error);
	return response;
};

export const signOut = async (supabase: SupabaseClient<Database>) => {
	const response = await supabase.auth.signOut();
	if (response.error) printError(response.error);
	console.log(response);
	return response;
};
