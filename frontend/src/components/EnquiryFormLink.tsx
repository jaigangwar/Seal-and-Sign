'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

interface EnquiryFormLinkProps {
  href: string;
  className: string;
  children: ReactNode;
  onClick?: () => void;
}

export function EnquiryFormLink({ href, className, children, onClick }: EnquiryFormLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        onClick?.();
        document.getElementById('enquiry-form')?.focus();
      }}
    >
      {children}
    </Link>
  );
}
