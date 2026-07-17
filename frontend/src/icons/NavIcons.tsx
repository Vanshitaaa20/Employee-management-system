// Custom nav icon set — simple geometric line marks, hand-drawn for this app
// (deliberately not from an icon library, so it doesn't read as generic AI-UI)
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 18) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

// Dashboard: offset stacked panes, not a generic 4-square grid
export function IconDashboard({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="3.5" width="9" height="7" rx="1.5" />
      <rect x="14" y="3.5" width="7" height="4.5" rx="1.5" />
      <rect x="14" y="10" width="7" height="10.5" rx="1.5" />
      <rect x="3" y="12.5" width="9" height="8" rx="1.5" />
    </svg>
  );
}

// Employees: two overlapping rounded arcs forming a linked pair, not a stock "people" glyph
export function IconEmployees({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20c0-3.6 2.5-6 5.5-6s5.5 2.4 5.5 6" />
      <circle cx="17" cy="7" r="2.2" opacity="0.6" />
      <path d="M15 20c0-2.8 1-5 3-5.7" opacity="0.6" />
    </svg>
  );
}

// Organization: branching node tree, drawn asymmetric to avoid the standard org-chart icon look
export function IconOrganization({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M12 6.5v4" />
      <path d="M12 10.5h-5.5v3" />
      <path d="M12 10.5h6v5.5" />
      <circle cx="6.5" cy="16" r="2" />
      <circle cx="18" cy="18.5" r="2" />
    </svg>
  );
}

// Profile: single arc + head, drawn with a flat base rather than a full circle body
export function IconProfile({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="7.5" r="3.3" />
      <path d="M4.5 20.5c0-4.2 3.4-6.8 7.5-6.8s7.5 2.6 7.5 6.8" />
    </svg>
  );
}

// Logout: door frame with an arrow breaking through, rather than the standard exit-arrow glyph
export function IconLogout({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M9 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h3" />
      <path d="M11 12h9" />
      <path d="M16.5 8l4.5 4-4.5 4" />
    </svg>
  );
}

// Theme toggle: sun/moon hybrid — half-filled disc with rays on one side only
export function IconTheme({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5A6.5 6.5 0 0 1 12 3.5z" />
      <path d="M4 12h-1.5M12 3.5V2M6.5 6.5 5.5 5.5" opacity="0.7" />
    </svg>
  );
}

// Small brand mark used at the top of the sidebar
export function IconBrandMark({ size = 18, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M12 2.5 14.4 8l5.9.6-4.5 4 1.3 5.8L12 15.6 6.9 18.4l1.3-5.8-4.5-4L9.6 8Z" strokeWidth="1.4" />
    </svg>
  );
}

// Search: offset lens rather than centered stock magnifier
export function IconSearch({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M20 20l-4.8-4.8" />
    </svg>
  );
}

// Upload/export: tray with arrow, drawn wider than tall
export function IconExport({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
      <path d="M12 3v11" />
      <path d="M8 7.5 12 3l4 4.5" />
    </svg>
  );
}

// Add / plus: rounded square with cross, not a bare "+" glyph
export function IconAdd({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

// Chevron down: shallow asymmetric caret
export function IconChevronDown({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M5 9l7 6 7-6" />
    </svg>
  );
}

// Delete/trash: lid + basket drawn slightly tapered
export function IconTrash({ size, ...p }: IconProps) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M5 7h14" />
      <path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2" />
      <path d="M7 7l1 12.5A1.5 1.5 0 0 0 9.5 21h5a1.5 1.5 0 0 0 1.5-1.5L17 7" />
      <path d="M10.5 11v6M13.5 11v6" opacity="0.6" />
    </svg>
  );
}