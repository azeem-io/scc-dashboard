import { error } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase } = locals;

	try {
		// Load users with their department information
		const { data: users, error: usersError } = await supabase
			.from('profiles')
			.select(
				`
                *,
                departments(id, name)
            `
			)
			.order('created_at', { ascending: false });

		if (usersError) {
			console.error('Error fetching users:', usersError);
			throw error(500, 'Failed to load users');
		}

		// Load departments
		const { data: departments, error: departmentsError } = await supabase
			.from('departments')
			.select('*')
			.order('name');

		if (departmentsError) {
			console.error('Error fetching departments:', departmentsError);
			throw error(500, 'Failed to load departments');
		}

		return {
			users: users || [],
			departments: departments || []
		};
	} catch (err) {
		console.error('Server error:', err);
		throw error(500, 'Internal server error');
	}
};

export const actions: Actions = {
	updateUser: async ({ request, locals }) => {
		const { supabase, profile } = locals;

		// Check if user is admin
		if (profile?.role !== 'admin') {
			throw error(403, 'Unauthorized');
		}

		try {
			const formData = await request.formData();
			const userId = formData.get('userId') as string;
			const role = formData.get('role') as string;
			const department = formData.get('department') as string;

			if (!userId || !role) {
				throw error(400, 'Missing required fields');
			}

			const updateData: any = { role };

			// Only update department if a value is provided
			if (department && department !== '') {
				updateData.department = department;
			} else {
				updateData.department = null;
			}

			const { error: updateError } = await supabase
				.from('profiles')
				.update(updateData)
				.eq('id', userId);

			if (updateError) {
				console.error('Error updating user:', updateError);
				throw error(500, 'Failed to update user');
			}

			return {
				success: true,
				message: 'User updated successfully'
			};
		} catch (err) {
			console.error('Action error:', err);
			throw error(500, 'Failed to update user');
		}
	}
};
