export const dynamic = 'force-static';
export default function manifest() {
  return {
    name: 'Sehat Mantra', short_name: 'Sehat Mantra', start_url: '/', display: 'standalone',
    background_color: '#ffffff', theme_color: '#0B5D3B',
    icons: [192, 512].map((s) => ({ src: `/brand/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
  };
}
