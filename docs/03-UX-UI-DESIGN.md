# 03 UX/UI Design

**Last updated:** 2026-12-16 · **Quality gate 03:** visual direction implemented, pending Keinner's review and real photos.

## Direction
A moving company's own materials: spruce-green truck livery, kraft cardboard, packing tape. The quote form on the home page is drawn as a taped crate because it is the thing customers came to do. The stencil typeface (Big Shoulders Stencil Display) is used only for the brand, page titles, reference codes and big numbers, like paint on a truck or a box label. Everything else is Public Sans, a plain, highly legible US-government typeface that suits a nationwide service.

| Token | Value | Use |
|---|---|---|
| Ink | #1E2B33 | Body text |
| Spruce | #1F5E4A / dark #164536 | Brand, primary buttons, open states |
| Kraft | #C8A26A / light #EAD9B8 | Quote crate, highlights, focus ring |
| Mist | #F0F3F1 | Section backgrounds |
| Error | #B3261E | Errors and destructive actions only |

Signature element: the tile-grid US map (one square per state) shows coverage on the home page, the public "Where we move" page and the admin service-area screen.

## Accessibility and responsiveness
Labeled inputs with linked error text, visible 3 px kraft focus ring, skip link, keyboard-reachable map tiles, status messages in live regions, reduced-motion respected. Layouts collapse to one column under 860 px. Admin tables scroll horizontally on small screens. Customer flow checked on an iPhone 13 viewport.

## Photos (to be supplied by Keinner)
Drop files into `client/public/photos/` with these exact names. Until a file exists, the page shows a striped placeholder that names the photo it needs.

| File | Where it appears | Orientation and size | What to shoot |
|---|---|---|---|
| `hero.jpg` | Full-width band under the home hero | Landscape, 2400 × 1000 px (12:5). Keep the subject in the middle 60%, because the band is cropped shorter on phones | Crew loading a truck or carrying furniture up a ramp. Daylight, real people mid-action, the truck side visible. No faces looking at the camera |
| `packing.jpg` | Home page, beside "Packed like it is ours" | Portrait, 1200 × 1500 px (4:5) | Close-up of hands wrapping a frame or taping a box. Shallow depth of field, warm natural light |
| `service.jpg` | Services and pricing page | Landscape, 1600 × 1000 px (16:10) | Two movers carrying a sofa or dresser through a doorway into a home |

Export as JPEG at about 80% quality. Aim for under 400 KB each, or under 600 KB for the hero. Use photos you own or that come from a free-license site (Unsplash, Pexels), and note the photographer in the README.
