import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'JobFinder by AiFundi', short_name: 'JobFinder', description: 'Free AI job search, ATS-ready CV and LinkedIn help.', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#053B50', icons: [{ src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' }] };
}
