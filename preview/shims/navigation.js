import { useSyncExternalStore } from 'react';
let path = '/';
const subs = new Set();
export function go(next) { path = next; window.scrollTo(0, 0); subs.forEach((f) => f()); }
export const usePathname = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => path);
export const useRouter = () => ({ push: go });
