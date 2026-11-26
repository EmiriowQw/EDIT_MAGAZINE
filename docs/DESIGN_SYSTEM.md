# Design system — ÉDIT (working title)

## Direction

Quiet editorial fashion, warm paper, expressive Cyrillic serif typography, precise sans-serif captions and generous negative space. An original split campaign composition establishes identity without copying the reference website's assets or branding. ÉDIT is a configurable demonstration title pending the boutique's approved identity.

## Tokens

| Role             | Value                             |
| ---------------- | --------------------------------- |
| Background       | #FAF9F6                           |
| Surface          | #FFFFFF                           |
| Primary text     | #24211F                           |
| Secondary text   | #77716C (secondary metadata only) |
| Accent           | #806B5A                           |
| Muted surface    | #F0ECE7                           |
| Border           | #E7E2DC                           |
| UI text on paper | #655E58                           |

Cormorant Garamond for editorial headings, Manrope for navigation and body. Both need Latin and Cyrillic subsets and local fallbacks. UI body is at least 16px, compact labels 14px, secondary metadata 12–13px. Fluid display type uses clamp without forcing viewport overflow.

## Layout

Mobile first. 20px gutters (16px at 320px), 40–64px desktop gutters, 1440px content cap. Product images use 3:4 frames. Mobile catalog is two columns. Hero becomes a carefully cropped portrait with a separate editorial caption. No decorative cards, gradients, pill buttons or gratuitous shadows.

## Interaction

Square, 44px minimum controls; thin separators; gently underlined links; solid umber primary button. Real button/link semantics and visible focus. Radix dialogs manage focus, Escape and body scrolling. Product galleries support swipe, thumbnail navigation and an accessible zoom dialog. Effects animate only opacity/transform over 150–350ms; reduced motion eliminates nonessential transitions.

## Content and integrity

Russian interface, KGS formatted with Russian grouping. Products, photography and editorial campaigns are demonstration content. Order buttons explain that purchasing is reserved for the next milestone. Legal pages are editable drafts, not invented approved policies. Contacts remain unconfigured until supplied.
