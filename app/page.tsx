'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RootPage() {
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem('token');
    router.replace(token ? '/dashboard' : '/home');
  }, [router]);
  return (
    <div className="loading-screen">
      <div className="spinner" />
      Loading…
    </div>
  );
}
