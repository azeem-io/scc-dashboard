import { z } from 'zod';

export const signUpSchema = z
	.object({
		email: z
			.string({ required_error: 'Email is required' })
			.min(1, {
				message: 'Email is required'
			})
			.email({ message: 'Invalid email' })
			.trim(),
		password: z
			.string({ required_error: 'Password is required' })
			.min(8, { message: 'Password must be at least 8 characters' })
			.max(32, { message: 'Password must be less than 32 characters' })
			.trim(),
		confirmPassword: z
			.string({ required_error: 'Password is required' })
			.min(6, { message: 'Password must be at least 6 characters' })
			.max(32, { message: 'Password must be less than 32 characters' })
			.trim()
	})
	.superRefine(({ confirmPassword, password }, ctx) => {
		if (confirmPassword !== password) {
			ctx.addIssue({
				code: 'custom',
				path: ['confirmPassword'],
				message: 'The passwords did not match'
			});
		}
	});
