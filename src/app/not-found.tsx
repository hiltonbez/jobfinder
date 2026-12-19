import Link from 'next/link';
import { Foot, Top } from '@/components/top';
export default function NotFound() { return <><Top /><main className="wrap narrow section stack"><h1>Page not found</h1><p className="dim">That page does not exist.</p><p><Link href="/" className="btn">Go to JobFinder</Link></p></main><Foot /></>; }
