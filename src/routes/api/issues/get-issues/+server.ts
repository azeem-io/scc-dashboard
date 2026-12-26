// src/routes/api/issues/+server.ts
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals }) => {
	const { user, supabase } = locals;

	if (!user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const filterByUser = url.searchParams.get('user') || null;
	const filterByStatus = url.searchParams.get('status') || null;
	const filterByDepartment = url.searchParams.get('department') || null;
	const limit = parseInt(url.searchParams.get('limit') || '10');

	let query = supabase
		.from('issues')
		.select(
			`
      *,
      reporter:profiles!issues_reporter_id_fkey(full_name),
      assignee:profiles!issues_assigned_to_fkey(full_name)
    `
		)
		.order('created_at', { ascending: false })
		.limit(limit);

	if (filterByUser) {
		query = query.eq('reporter_id', filterByUser);
	}

	if (filterByStatus) {
		query = query.eq('status', filterByStatus);
	}

	if (filterByDepartment) {
		query = query.eq('department', filterByDepartment);
	}

	const { data: issues, error } = await query;

	if (error) {
		console.error('Error loading issues:', error);
		return json({ issues: [], error: error.message }, { status: 500 });
	}

	return json({ issues: issues || [] });
};
