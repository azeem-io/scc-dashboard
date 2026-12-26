import { signOut } from '$lib/supabase/auth';
import { redirect, type RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals, request }) => {
	await signOut(locals.supabase);
	redirect(302, '/');
	return new Response(String('Logged out'), { status: 200 });
};
