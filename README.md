# AdayInCuracao - Restaurant Discovery Prototype

A proof-of-concept front-end prototype for **adayincuracao.com**, a digital hospitality platform for the island of Curacao.

## Architecture

### Tech Stack
- **Plain HTML + CSS + Vanilla JavaScript** - zero frameworks, zero build tools
- **SPA architecture** with hash-based routing for smooth, app-like transitions
- **Google Fonts** (Playfair Display + Inter) - only external dependency
- Runs directly on any web server (XAMPP, nginx, etc.)

### File Structure

```
restro/
├── index.html              Single HTML entry point
├── css/
│   ├── variables.css       Design tokens (colors, typography, spacing)
│   ├── reset.css           CSS reset/normalize
│   ├── layout.css          Header, footer, grid system, containers
│   ├── components.css      Cards, buttons, badges, forms, modals
│   ├── pages.css           Page-specific styles
│   ├── animations.css      Keyframes and transition utilities
│   └── responsive.css      Mobile-first breakpoint overrides
├── js/
│   ├── data.js             Mock data: 8 restaurants, ~110 menu items
│   ├── utils.js            Helpers: currency, dates, stars, toasts
│   ├── router.js           Hash-based SPA router
│   ├── components.js       Reusable render functions
│   ├── discovery.js        Discovery page: search, filter, grid
│   ├── detail.js           Restaurant detail page
│   ├── reservation.js      3-step reservation flow
│   ├── order.js            4-step ordering flow (takeout + delivery)
│   └── app.js              App initialization and global listeners
└── README.md               This file
```

### Design Decisions

1. **No build tools**: Keeps deployment simple. Any changes are immediately visible on refresh.
2. **CSS Custom Properties**: All design tokens in `variables.css` for easy theming.
3. **Hash routing**: `#/` prefix avoids server configuration. Works on any static host.
4. **Component functions**: `Components.js` provides reusable render functions that return DOM elements or HTML strings.
5. **Gradient placeholders**: CSS gradients with emoji accents replace images for the prototype.
6. **ANG currency**: Netherlands Antillean Guilder used throughout (Curacao's currency).

### Routes

| Route | View | Description |
|-------|------|-------------|
| `#/` | Discovery | Hero + search + category filter + restaurant grid |
| `#/restaurant/:id` | Detail | Restaurant info + action cards + menu preview |
| `#/reserve/:id` | Reservation | 3-step booking flow |
| `#/order/:id/takeout` | Order | 4-step take-out ordering |
| `#/order/:id/delivery` | Order | 4-step delivery ordering (+ address) |

### Color Palette: "Curacao Tropical"

| Role | Color | Hex |
|------|-------|-----|
| Primary | Ocean Turquoise | `#0891B2` |
| Primary Dark | Deep Ocean | `#065F73` |
| Secondary | Coral Orange | `#F97316` |
| Accent | Sunset Pink | `#E11D48` |
| Sand | Beach Sand | `#FEF3C7` |
| Text | Dark Slate | `#1E293B` |

### Mock Data

8 restaurants from the actual project brief:
- **Bodega Siete Gotas** - Caribbean/International ($$$)
- **Java Cafe** - Breakfast/Brunch/Coffee ($$)
- **Pizzalina** - Pizza/Italian ($$)
- **Frate Italian Grill** - Italian/Fine Dining ($$$ - Coming Soon)
- **Twelve Curacao** - Fine Dining ($$$$ - Coming Soon)
- **Plasa Bieu** - Local Caribbean ($)
- **Gouverneur de Rouville** - Dutch/Fine Dining ($$$$)
- **Jaanchie's** - Caribbean/Local ($$)

### Running Locally

1. Place the `restro/` folder in your web server's document root
2. Navigate to `http://localhost/restro/`
3. No build step needed

### Next Steps (Production)

- Replace gradient placeholders with actual restaurant photography
- Integrate real backend API for reservations and orders
- Add authentication and user accounts
- Implement payment gateway (Stripe, etc.)
- Add multi-language support (English, Dutch, Papiamentu)
- PWA capabilities for offline/mobile use
