# Graph Report - poliland-web  (2026-11-27)

## Corpus Check
- 133 files · ~36,504 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 1, .ico 1)

## Summary
- 393 nodes · 797 edges · 70 communities (18 shown, 52 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3ef6693d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- landing/ContactSection.jsx
- shadcn Config
- Siteplan Map
- dependencies
- package.json
- Dev Dependencies
- GalleryFilter.jsx
- index.js
- Button.jsx
- add-svg-ids.js
- Home.jsx
- vite.config.js
- useGallery.js
- SVG Polygon Helpers
- React + Vite
- Lint Config
- NPM Scripts
- JS Path Config
- App Constants
- designSystem.js
- lots.js
- vercel.json
- CLAUDE.md
- .claude/CLAUDE.md
- react-icons@^5.0.0
- @supabase/supabase-js

## God Nodes (most connected - your core abstractions)
1. `react` - 57 edges
2. `supabase` - 22 edges
3. `lucide-react` - 22 edges
4. `ScrollReveal()` - 21 edges
5. `react-router-dom` - 21 edges
6. `SectionHeader()` - 18 edges
7. `About()` - 14 edges
8. `AppRoutes()` - 14 edges
9. `useHomeContent()` - 14 edges
10. `FeatureSection()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `CTASection()` --calls--> `waLink()`  [EXTRACTED]
  src/components/landing/CTASection.jsx → src/hooks/useWhatsapp.js
- `ContactSection()` --calls--> `ScrollReveal()`  [EXTRACTED]
  src/components/landing/ContactSection.jsx → src/components/poliland/index.jsx
- `ContactSection()` --calls--> `SectionHeader()`  [EXTRACTED]
  src/components/landing/ContactSection.jsx → src/components/poliland/index.jsx
- `Home()` --calls--> `ContactSection()`  [EXTRACTED]
  src/pages/public/Home.jsx → src/components/landing/ContactSection.jsx
- `GallerySection()` --calls--> `useGallery()`  [EXTRACTED]
  src/components/landing/GallerySection.jsx → src/hooks/useGallery.js

## Import Cycles
- None detected.

## Communities (70 total, 52 thin omitted)

### Community 0 - "react"
Cohesion: 0.08
Nodes (22): react, react-router-dom, App(), formatDate(), STATUS_LABEL, StateScreen(), PanoramaPreview(), ScrollToTop() (+14 more)

### Community 1 - "landing/ContactSection.jsx"
Cohesion: 0.17
Nodes (14): ContactSection(), FloatingWhatsapp(), Footer(), DARK_HERO_ROUTES, NAV_ITEMS, Navbar(), TABS, useContact() (+6 more)

### Community 2 - "shadcn Config"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 3 - "Siteplan Map"
Cohesion: 0.16
Nodes (15): react-zoom-pan-pinch@^4.2.0, react-zoom-pan-pinch, SiteplanSection(), DetailPanel(), MiniMap(), PolygonLayer(), SearchBox(), Siteplan() (+7 more)

### Community 4 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, @fontsource/inter@^5.3.0, @fontsource-variable/fraunces@^5.3.0, @fontsource-variable/geist@^5.3.0, framer-motion@^11.0.0, lucide-react@^1.37.0, @photo-sphere-viewer/core@^5.15.1, react@^18.3.1 (+12 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (14): @fontsource/plus-jakarta-sans@^5.3.0, gsap@^3.15.0, @photo-sphere-viewer/gyroscope-plugin@^5.15.1, @photo-sphere-viewer/markers-plugin@^5.15.1, three@^0.186.0, name, private, type (+6 more)

### Community 6 - "Dev Dependencies"
Cohesion: 0.15
Nodes (13): devDependencies, autoprefixer@^10.4.18, oxlint@^0.1.0, postcss@^8.4.35, tailwindcss@^3.4.1, @types/react@^18.3.0, @types/react-dom@^18.3.0, autoprefixer (+5 more)

### Community 9 - "Button.jsx"
Cohesion: 0.22
Nodes (8): @base-ui/react@^1.8.0, class-variance-authority@^0.7.1, cn@^0.3.0, @base-ui/react, class-variance-authority, cn, Button(), buttonVariants

### Community 10 - "add-svg-ids.js"
Cohesion: 0.25
Nodes (5): __dirname, __filename, INPUT, OUTPUT, svg

### Community 11 - "Home.jsx"
Cohesion: 0.10
Nodes (43): lucide-react, AboutSection(), CTASection(), FAQSection(), FeatureSection(), GallerySection(), HeroSection(), ProgressSection() (+35 more)

### Community 12 - "vite.config.js"
Cohesion: 0.25
Nodes (6): vite@^5.1.0, vite-plugin-svgr@^5.2.0, @vitejs/plugin-react@^4.2.1, vite, vite-plugin-svgr, @vitejs/plugin-react

### Community 13 - "useGallery.js"
Cohesion: 0.53
Nodes (3): useGallery(), GalleryAdmin(), galleryService

### Community 14 - "SVG Polygon Helpers"
Cohesion: 0.46
Nodes (7): animatePolygon(), getPolygon(), highlightPolygon(), paintPolygon(), resetPolygon(), setOpacity(), strokePolygon()

### Community 15 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the Oxlint configuration, React Compiler, React + Vite

### Community 16 - "Lint Config"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "NPM Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 20 - "JS Path Config"
Cohesion: 0.50
Nodes (3): compilerOptions, paths, include

### Community 21 - "App Constants"
Cohesion: 0.50
Nodes (3): APP_NAME, COMPANY_NAME, PHONE

## Knowledge Gaps
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `landing/ContactSection.jsx`, `Siteplan Map`, `dependencies`, `package.json`, `GalleryFilter.jsx`, `Home.jsx`, `useGallery.js`?**
  _High betweenness centrality (0.231) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.08145363408521303 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Home.jsx` to `react`, `landing/ContactSection.jsx`, `Siteplan Map`, `dependencies`, `package.json`, `useGallery.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `shadcn Config` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `Siteplan Map`, `package.json`, `index.js`, `Button.jsx`, `react-icons@^5.0.0`, `@supabase/supabase-js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._