import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './style.css';

export const metadata: Metadata = {
  title: 'Corner Salon',
  description: 'A tiny appointment booking app that demonstrates SoftwareDLC.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">Corner Salon</Link>
          <nav>
            <Link href="/">Book</Link>
            <Link href="/schedule">Schedule</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Online booking by Slotfern. Demo app with made-up data. Please don&apos;t enter real personal details.</footer>
      </body>
    </html>
  );
}
