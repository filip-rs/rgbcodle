import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// New puzzles appear every day, so these can't be prerendered at build time.
export const prerender = false;

export const load: PageLoad = ({ params }) => {
	if (!/^[1-9]\d{0,5}$/.test(params.n)) error(404, 'Not found');
	return { n: Number(params.n) };
};
