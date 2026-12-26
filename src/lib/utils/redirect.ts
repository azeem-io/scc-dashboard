import { defaultSignInRedirect } from '$lib/data/redirect';

export const getRedirectFromUrl = (url: URL) => {
	return getRedirectFromString(url.searchParams.get('redirectTo'));
};

export const getRedirectFromString = (redirectTo: string | undefined | null) => {
	redirectTo = redirectTo ?? defaultSignInRedirect;
	redirectTo = `/${redirectTo.slice(1)}`;
	return redirectTo;
};
