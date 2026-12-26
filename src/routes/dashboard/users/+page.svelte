<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import {
		User,
		UserCog,
		Building2,
		Mail,
		Calendar,
		Search,
		Filter,
		Edit3,
		Save,
		X,
		Shield,
		Users as UsersIcon,
		AlertCircle
	} from 'lucide-svelte';
	import type { PageData, ActionData } from './$types';

	export let data: PageData;
	export let form: ActionData;

	interface UserProfile {
		id: string;
		full_name: string;
		email: string;
		role: string;
		department?: string;
		created_at: string;
		departments?: {
			id: string;
			name: string;
		};
	}

	let searchTerm = '';
	let roleFilter = '';
	let departmentFilter = '';
	let editingUser: string | null = null;
	let editForm = {
		role: '',
		department: ''
	};
	let updating = false;

	const ROLES = [
		{ value: 'admin', label: 'Administrator', color: 'bg-red-100 text-red-800 border-red-200' },
		{ value: 'official', label: 'Official', color: 'bg-blue-100 text-blue-800 border-blue-200' },
		{ value: 'citizen', label: 'Citizen', color: 'bg-green-100 text-green-800 border-green-200' }
	];

	$: users = data.users;
	$: departments = data.departments;

	// Filter users based on search and filters
	$: filteredUsers = users.filter((user: UserProfile) => {
		const matchesSearch =
			user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			user.email.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesRole = !roleFilter || user.role === roleFilter;
		const matchesDepartment = !departmentFilter || user.department === departmentFilter;

		return matchesSearch && matchesRole && matchesDepartment;
	});

	// Calculate stats
	$: stats = {
		total: users.length,
		admins: users.filter((u: UserProfile) => u.role === 'admin').length,
		officials: users.filter((u: UserProfile) => u.role === 'official').length,
		citizens: users.filter((u: UserProfile) => u.role === 'citizen').length
	};

	function handleEditUser(user: UserProfile) {
		editingUser = user.id;
		editForm = {
			role: user.role,
			department: user.department || ''
		};
	}

	function handleCancelEdit() {
		editingUser = null;
		editForm = { role: '', department: '' };
	}

	function getRoleStyle(role: string) {
		const roleConfig = ROLES.find((r) => r.value === role);
		return roleConfig?.color || 'bg-gray-100 text-gray-800 border-gray-200';
	}

	function getRoleLabel(role: string) {
		const roleConfig = ROLES.find((r) => r.value === role);
		return roleConfig?.label || role;
	}

	function formatDate(dateString: string) {
		return new Date(dateString).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>User Management - Smart City Dashboard</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 py-8">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="mb-2 text-3xl font-bold text-gray-900">User Management</h1>
			<p class="text-gray-600">Manage user roles and departments across the platform</p>
		</div>

		<!-- Show success/error messages -->
		{#if form?.success}
			<div class="mb-6 rounded-lg border border-green-200 bg-green-50 p-4">
				<p class="text-green-800">{form.message}</p>
			</div>
		{/if}

		<!-- Stats Overview -->
		<div class="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-gray-600">Total Users</p>
						<p class="text-3xl font-bold text-gray-900">{stats.total}</p>
					</div>
					<div class="rounded-lg bg-blue-100 p-3 text-blue-600">
						<UsersIcon size={24} />
					</div>
				</div>
			</div>

			<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-gray-600">Administrators</p>
						<p class="text-3xl font-bold text-red-600">{stats.admins}</p>
					</div>
					<div class="rounded-lg bg-red-100 p-3 text-red-600">
						<Shield size={24} />
					</div>
				</div>
			</div>

			<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-gray-600">Officials</p>
						<p class="text-3xl font-bold text-blue-600">{stats.officials}</p>
					</div>
					<div class="rounded-lg bg-blue-100 p-3 text-blue-600">
						<UserCog size={24} />
					</div>
				</div>
			</div>

			<div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-gray-600">Citizens</p>
						<p class="text-3xl font-bold text-green-600">{stats.citizens}</p>
					</div>
					<div class="rounded-lg bg-green-100 p-3 text-green-600">
						<User size={24} />
					</div>
				</div>
			</div>
		</div>

		<!-- Filters -->
		<div class="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
				<div class="relative">
					<Search class="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
					<input
						type="text"
						placeholder="Search users..."
						bind:value={searchTerm}
						class="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
					/>
				</div>

				<div class="relative">
					<Filter class="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
					<select
						bind:value={roleFilter}
						class="w-full appearance-none rounded-lg border border-gray-300 py-2 pl-10 pr-8 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
					>
						<option value="">All Roles</option>
						{#each ROLES as role}
							<option value={role.value}>{role.label}</option>
						{/each}
					</select>
				</div>

				<div class="relative">
					<Building2 class="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
					<select
						bind:value={departmentFilter}
						class="w-full appearance-none rounded-lg border border-gray-300 py-2 pl-10 pr-8 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
					>
						<option value="">All Departments</option>
						{#each departments as dept}
							<option value={dept.name}>{dept.name}</option>
						{/each}
					</select>
				</div>
			</div>
		</div>

		<!-- Users Table -->
		<div class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-gray-200">
					<thead class="bg-gray-50">
						<tr>
							<th
								class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
							>
								User
							</th>
							<th
								class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
							>
								Role
							</th>
							<th
								class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
							>
								Department
							</th>
							<th
								class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
							>
								Joined
							</th>
							<th
								class="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500"
							>
								Actions
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-200 bg-white">
						{#each filteredUsers as user (user.id)}
							<tr class="hover:bg-gray-50">
								<td class="whitespace-nowrap px-6 py-4">
									<div class="flex items-center">
										<div class="h-10 w-10 flex-shrink-0">
											<div
												class="flex h-10 w-10 items-center justify-center rounded-full bg-gray-300"
											>
												<User class="h-6 w-6 text-gray-600" />
											</div>
										</div>
										<div class="ml-4">
											<div class="text-sm font-medium text-gray-900">
												{user.full_name}
											</div>
											<div class="flex items-center text-sm text-gray-500">
												<Mail class="mr-1 h-4 w-4" />
												{user.email}
											</div>
										</div>
									</div>
								</td>
								<td class="whitespace-nowrap px-6 py-4">
									{#if editingUser === user.id}
										<form
											method="POST"
											action="?/updateUser"
											use:enhance={() => {
												updating = true;
												return async ({ result }) => {
													updating = false;
													if (result.type === 'success') {
														editingUser = null;
														await invalidateAll();
													}
												};
											}}
										>
											<input type="hidden" name="userId" value={user.id} />
											<select
												name="role"
												bind:value={editForm.role}
												class="rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
											>
												{#each ROLES as role}
													<option value={role.value}>{role.label}</option>
												{/each}
											</select>
											<select
												name="department"
												bind:value={editForm.department}
												class="ml-2 rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
											>
												<option value="">No Department</option>
												{#each departments as dept}
													<option value={dept.name}>{dept.name}</option>
												{/each}
											</select>
											<div class="mt-2 flex gap-2">
												<button
													type="submit"
													disabled={updating}
													class="rounded bg-green-600 px-3 py-1 text-xs text-white hover:bg-green-700 disabled:opacity-50"
												>
													{#if updating}
														Saving...
													{:else}
														Save
													{/if}
												</button>
												<button
													type="button"
													on:click={handleCancelEdit}
													disabled={updating}
													class="rounded bg-gray-600 px-3 py-1 text-xs text-white hover:bg-gray-700 disabled:opacity-50"
												>
													Cancel
												</button>
											</div>
										</form>
									{:else}
										<span
											class="inline-flex items-center rounded-full border px-2 py-1 text-xs font-medium {getRoleStyle(
												user.role
											)}"
										>
											{getRoleLabel(user.role)}
										</span>
									{/if}
								</td>
								<td class="whitespace-nowrap px-6 py-4">
									<div class="flex items-center text-sm text-gray-900">
										<Building2 class="mr-1 h-4 w-4 text-gray-400" />
										{user.department || 'No Department'}
									</div>
								</td>
								<td class="whitespace-nowrap px-6 py-4">
									<div class="flex items-center text-sm text-gray-900">
										<Calendar class="mr-1 h-4 w-4 text-gray-400" />
										{formatDate(user.created_at)}
									</div>
								</td>
								<td class="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
									{#if editingUser !== user.id}
										<button
											on:click={() => handleEditUser(user)}
											class="rounded p-1 text-blue-600 hover:text-blue-900"
										>
											<Edit3 class="h-4 w-4" />
										</button>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			{#if filteredUsers.length === 0}
				<div class="py-12 text-center">
					<UserCog class="mx-auto h-12 w-12 text-gray-400" />
					<h3 class="mt-2 text-sm font-medium text-gray-900">No users found</h3>
					<p class="mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p>
				</div>
			{/if}
		</div>
	</div>
</div>
