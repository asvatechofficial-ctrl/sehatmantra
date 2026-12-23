// Node.js hosting (Hostinger, Vercel). Set STATIC_EXPORT=1 to build plain files for basic hosting.
export default process.env.STATIC_EXPORT ? { output: 'export', trailingSlash: true } : {};
