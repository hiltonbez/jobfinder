import { ImageResponse } from 'next/og';
export const alt = 'JobFinder by AiFundi: free AI job search, ATS-ready CV and LinkedIn help';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Og() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: 'linear-gradient(160deg,#04222F 0%,#053B50 55%,#0A4D63 100%)', color: '#fff', fontFamily: 'sans-serif' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 700 }}><div style={{ width: 26, height: 26, borderRadius: 13, background: '#FF5F4A' }} />JobFinder <span style={{ color: '#9AD3E0', fontWeight: 400 }}>by AiFundi</span></div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}><div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Find work faster with a free AI job coach</div>
      <div style={{ fontSize: 32, color: '#CFE3EA' }}>ATS-ready CV · LinkedIn review · Jobs from across the web</div></div>
    <div style={{ display: 'flex', fontSize: 26, color: '#9AD3E0' }}>jobfinder.aifundi.io · Free and open source</div>
  </div>, size);
}
