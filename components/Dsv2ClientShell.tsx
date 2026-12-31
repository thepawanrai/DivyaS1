'use client';

import dynamic from 'next/dynamic';

const Dsv2App = dynamic(() => import('@/dsv2/App'), {
  ssr: false,
  loading: () => <div style={{ minHeight: '100vh' }} />,
});

export default function Dsv2ClientShell() {
  return <Dsv2App />;
}
