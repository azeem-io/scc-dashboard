import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	const { user, supabase } = locals;

	if (!user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	try {
		const { title, description, category, latitude, longitude, imageUrl } = await request.json();

		const deptMap: Record<string, string> = {
			pothole: 'Transport',
			streetlight: 'Electricity',
			sanitation: 'Sanitation',
			traffic: 'Transport',
			other: 'General'
		};
		const department = deptMap[category] || 'General';

		const { data: issue, error } = await supabase
			.from('issues')
			.insert({
				title,
				description,
				category,
				latitude,
				longitude,
				reporter_id: user.id,
				department,
				status: 'pending'
			})
			.select()
			.single();

		if (error) throw error;

		if (imageUrl && issue) {
			await supabase.from('issue_attachments').insert({
				issue_id: issue.id,
				file_url: imageUrl
			});
		}

		return json({ success: true, issue });
	} catch (error: any) {
		console.error('Error submitting issue:', error);
		return json({ error: error.message }, { status: 500 });
	}
};
