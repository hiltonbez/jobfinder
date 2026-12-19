import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'JobFinder by AiFundi', short_name: 'JobFinder', description: 'Free AI job search, ATS-ready CV and LinkedIn help.', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#053B50', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] };
}
