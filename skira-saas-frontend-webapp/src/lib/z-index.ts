/**
 * Z-Index Scale for Better Layer Management
 * Prevents component overlap issues and ensures proper stacking
 */

export const Z_INDEX = {
  // Base content level
  base: 0,

  // Sticky elements
  sticky: 10,

  // Fixed headers/navigation
  header: 20,

  // Dropdown menus and select content
  dropdown: 30,

  // Popover content
  popover: 40,

  // Tooltip content
  tooltip: 50,

  // Modal backdrop
  modalBackdrop: 60,

  // Modal content
  modal: 70,

  // Mobile drawer/sheet backdrop
  drawerBackdrop: 80,

  // Mobile drawer/sheet content
  drawer: 90,

  // Toast notifications
  toast: 100,

  // Loading overlays
  loading: 110,

  // Critical system notifications
  critical: 120,
} as const;

// CSS custom properties for z-index values
export const Z_INDEX_CSS_VARS = `
  :root {
    --z-base: ${Z_INDEX.base};
    --z-sticky: ${Z_INDEX.sticky};
    --z-header: ${Z_INDEX.header};
    --z-dropdown: ${Z_INDEX.dropdown};
    --z-popover: ${Z_INDEX.popover};
    --z-tooltip: ${Z_INDEX.tooltip};
    --z-modal-backdrop: ${Z_INDEX.modalBackdrop};
    --z-modal: ${Z_INDEX.modal};
    --z-drawer-backdrop: ${Z_INDEX.drawerBackdrop};
    --z-drawer: ${Z_INDEX.drawer};
    --z-toast: ${Z_INDEX.toast};
    --z-loading: ${Z_INDEX.loading};
    --z-critical: ${Z_INDEX.critical};
  }
`;

// Utility function to get z-index value
export const getZIndex = (layer: keyof typeof Z_INDEX): number => {
  return Z_INDEX[layer];
};

// Tailwind CSS z-index utilities
export const TAILWIND_Z_CLASSES = {
  base: 'z-0',
  sticky: 'z-10',
  header: 'z-20',
  dropdown: 'z-30',
  popover: 'z-40',
  tooltip: 'z-50',
  modalBackdrop: 'z-[60]',
  modal: 'z-[70]',
  drawerBackdrop: 'z-[80]',
  drawer: 'z-[90]',
  toast: 'z-[100]',
  loading: 'z-[110]',
  critical: 'z-[120]',
} as const;
