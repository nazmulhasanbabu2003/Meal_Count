'use client';

import { useEffect, useState } from 'react';

function getCSSVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function useChartColors() {
  const [colors, setColors] = useState({
    bill: '#ef4444',
    paid: '#22c55e',
    positive: '#22c55e',
    negative: '#ef4444',
    members: [
      '#6366f1', '#3b82f6', '#14b8a6', '#f59e0b',
      '#ec4899', '#8b5cf6', '#06b6d4', '#f97316',
    ],
    pie: ['#6366f1', '#22c55e', '#f59e0b', '#ec4899'],
  });

  useEffect(() => {
    function resolve() {
      setColors({
        bill: getCSSVar('--chart-bill'),
        paid: getCSSVar('--chart-paid'),
        positive: getCSSVar('--chart-positive'),
        negative: getCSSVar('--chart-negative'),
        members: Array.from({ length: 8 }, (_, i) =>
          getCSSVar(`--chart-member-${i + 1}`)
        ),
        pie: Array.from({ length: 4 }, (_, i) =>
          getCSSVar(`--chart-pie-${i + 1}`)
        ),
      });
    }

    resolve();

    // Re-resolve when theme changes (class on <html> toggles)
    const observer = new MutationObserver(resolve);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  return colors;
}
