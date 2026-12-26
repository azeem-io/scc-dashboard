// src/routes/dashboard/+page.server.ts

import { addTask, deleteTaskById, getTaskByUser, updateTaskById } from '$lib/supabase/task';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
	const { supabase, user } = locals;

	if (!user) {
		throw redirect(303, '/login');
	}

	return {
		streamed: {
			tasks: getTaskByUser(supabase, user.id)
		}
	};
};

export const actions: Actions = {
	addTask: async ({ request, locals }) => {
		console.log('Task Called');

		const { supabase, user } = locals;

		if (!user) {
			throw redirect(303, '/login');
		}

		try {
			const formData = await request.formData();

			// Retrieve form data
			const title = formData.get('title') as string;
			const description = formData.get('description') as string;
			const dateString = formData.get('date') as string;
			const priorityString = formData.get('priority') as string;
			const subject = formData.get('subject') as string;

			// Convert date and priority to appropriate types
			const date = dateString ? new Date(dateString) : null;
			const priority = priorityString ? parseInt(priorityString) : null;

			// Basic validation (if desired)
			if (!title) {
				return fail(400, { error: 'Title is required' });
			}

			// Call the addTask function
			await addTask(supabase, user.id, title, description, date!, priority!, subject);

			console.log('Task added successfully');

			// Redirect or return a success message
			return { success: true, message: 'Task successfully added' };
		} catch (e) {
			console.error('Error adding task:', e);
			return fail(500, { error: 'Server error, please try again later' });
		}
	},
	editTask: async ({ request, locals }) => {
		const { supabase, user } = locals;

		if (!user) {
			throw redirect(303, '/login');
		}

		try {
			const formData = await request.formData();

			// Retrieve form data
			const taskId = formData.get('taskId') as string;
			const title = formData.get('title') as string;
			const description = formData.get('description') as string;
			const dateString = formData.get('date') as string;
			const priorityString = formData.get('priority') as string;
			const subject = formData.get('subject') as string;

			// Convert date and priority to appropriate types
			const date = dateString ? new Date(dateString) : null;
			const priority = priorityString ? parseInt(priorityString) : null;

			// Basic validation (if desired)
			if (!taskId || !title) {
				return fail(400, { error: 'Task ID and Title are required' });
			}

			// Call the updateTaskById function
			const { error } = await updateTaskById(supabase, taskId, user.id, {
				title,
				desc: description,
				deadline: date ? date.toISOString() : null,
				priority,
				subject
			});

			if (error) {
				console.error('Error updating task:', error);
				return fail(500, { error: 'Failed to update task' });
			}

			// Fetch the updated task
			const { data: updatedTask } = await supabase
				.from('tasks')
				.select('*')
				.eq('id', taskId)
				.single();

			// Return success response
			return {
				success: true,
				message: 'Task successfully updated',
				updatedTask
			};
		} catch (e) {
			console.error('Error in editTask action:', e);
			return fail(500, { error: 'Server error, please try again later' });
		}
	},
	deleteTask: async ({ request, locals }) => {
		const { supabase, user } = locals;

		try {
			const formData = await request.formData();
			const taskId = formData.get('taskId') as string;

			if (!taskId) {
				return fail(400, { error: 'Task ID is required' });
			}

			// Call the deleteTaskById function
			const { error } = await deleteTaskById(supabase, taskId, user.id);

			if (error) {
				console.error('Error deleting task:', error);
				return fail(500, { error: 'Failed to delete task' });
			}

			// Optionally, redirect or return a success message
			return { success: true, message: 'Task successfully deleted' };
		} catch (e) {
			console.error('Error in deleteTask action:', e);
			return fail(500, { error: 'Server error, please try again later' });
		}
	}
};
