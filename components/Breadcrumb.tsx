'use client';

import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';

export function Breadcrumb() {
  const pathname = usePathname();
  const paths = pathname.split('/').filter(p => p);

  const breadcrumbs = paths.map((path, index) => {
    const href = `/${paths.slice(0, index + 1).join('/')}`;
    const isLast = index === paths.length - 1;
    const title = path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ');

    return (
      <div key={path} className="flex items-center gap-2">
        <ChevronRight className="w-4 h-4 text-outline" />
        {isLast ? (
          <span className="text-on-surface font-medium">{title}</span>
        ) : (
          <Link href={href} className="text-on-surface-variant hover:text-on-surface transition-colors">
            {title}
          </Link>
        )}
      </div>
    );
  });

  return (
    <nav className="flex items-center gap-2 text-xs font-mono mb-6">
      <Link href="/" className="text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-1">
        <Home className="w-4 h-4" />
        <span>Workspace</span>
      </Link>
      {breadcrumbs}
    </nav>
  );
}
