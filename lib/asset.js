// The single-file preview build sets window.__ASSETS__ to inline the images.
export const asset = (name) => (typeof window !== 'undefined' && window.__ASSETS__?.[name]) || `/brand/${name}`;
