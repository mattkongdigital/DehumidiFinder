'use client';
import { useEffect } from 'react';

// Replaces the /go/ page in history, so Back returns to the product page.
export function Redirect({ to }) {
  useEffect(() => { window.location.replace(to); }, [to]);
  return null;
}
