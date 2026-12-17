// Display helpers for services: a URL-friendly id and an icon per service.
export const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const ICONS = {
  'full-service-move': 'M3 17h2a2 2 0 104 0h6a2 2 0 104 0h2v-5l-3-4h-4V5H3zM14 8v4h6',
  'local-move': 'M4 20V9l8-5 8 5v11h-5v-6H9v6z',
  'long-distance-move': 'M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  'packing-and-unpacking': 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  'specialty-item-moving': 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  'labor-only-moving-help': 'M7 11V7a2 2 0 114 0v4M11 10V5a2 2 0 114 0v6M15 9a2 2 0 114 0v5a7 7 0 01-7 7h-1a6 6 0 01-5-3l-2-4a2 2 0 013-2l2 2',
  'apartment-and-small-moves': 'M5 21V4h10v17M15 9h4v12M8 7h2M8 11h2M8 15h2M3 21h18',
}
export const serviceIcon = (name) => ICONS[slugify(name)] ?? ICONS['full-service-move']
