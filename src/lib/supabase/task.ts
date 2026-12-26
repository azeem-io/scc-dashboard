import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../database';

export const getTaskByUser = async (
	supabase: SupabaseClient<Database>,
	id: string
): Promise<any> => {
	const { data, error } = await supabase.from('tasks').select('*').eq('user_id', id);
	if (error) {
		console.log(error);
		return undefined;
	}
	return data;
};

export const addTask = async (
	supabase: SupabaseClient<Database>,
	userId: string,
	title: string,
	description: string,
	deadline: Date,
	priority: number,
	subject: string
) => {
	console.log('adding Task');
	const { data, error } = await supabase.from('tasks').insert([
		{
			user_id: userId,
			title,
			desc: description,
			subject,
			priority,
			deadline
		}
	]);
	if (error) {
		console.log(error);
		return undefined;
	}
	return data;
};

export async function updateTaskById(
	supabase: SupabaseClient,
	taskId: string,
	userId: string,
	updatedFields: {
		title?: string;
		desc?: string;
		deadline?: string | null;
		priority?: number | null;
		subject?: string;
	}
) {
	const { data, error } = await supabase
		.from('tasks')
		.update(updatedFields)
		.eq('id', taskId)
		.eq('user_id', userId);

	return { data, error };
}

export async function deleteTaskById(supabase: SupabaseClient, taskId: string, userId: string) {
	const { data, error } = await supabase
		.from('tasks')
		.delete()
		.eq('id', taskId)
		.eq('user_id', userId);

	return { data, error };
}
