import { z } from 'zod';

export const addTaskSchema = z.object({
	title: z.string(),
	description: z.string(),
	priority: z.number(),
	subject: z.string(),
	date: z.date()
});

// export const eddTaskSchema = z.object({
// 	id: z.string(),
// 	classId: z.number(),
// 	date: z.date(),
// 	hours: z.coerce.number().min(0.25).max(24).default(1),
// 	comment: z.string().default('')
// });
