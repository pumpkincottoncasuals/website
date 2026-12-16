'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavLinkProps {
  href: string;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  exact?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

function NavLinkInner({
  href,
  className,
  activeClassName,
  inactiveClassName,
  exact = true,
  onClick,
  children,
}: NavLinkProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [targetPath, targetQuery = ''] = href.split('?');
  const targetParams = new URLSearchParams(targetQuery);
  const hasQuery = Array.from(targetParams.keys()).length > 0;

  let isActive = false;

  if (hasQuery) {
    isActive =
      pathname === targetPath &&
      Array.from(targetParams.entries()).every(([k, v]) => searchParams.get(k) === v);
  } else if (targetPath === '/shop') {
    const hasFilterParam =
      searchParams.has('category') || searchParams.has('q') || searchParams.has('discount');
    isActive = pathname === '/shop' && !hasFilterParam;
  } else if (exact) {
    isActive = pathname === targetPath;
  } else {
    isActive = pathname === targetPath || pathname.startsWith(`${targetPath}/`);
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={cn(className, isActive ? activeClassName : inactiveClassName)}
    >
      {children}
    </Link>
  );
}

export function NavLink(props: NavLinkProps) {
  const { href, className, inactiveClassName, onClick, children } = props;

  return (
    <Suspense
      fallback={
        <Link href={href} onClick={onClick} className={cn(className, inactiveClassName)}>
          {children}
        </Link>
      }
    >
      <NavLinkInner {...props} />
    </Suspense>
  );
}

