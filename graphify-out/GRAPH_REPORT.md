# Graph Report - poliland-web  (2026-11-27)

## Corpus Check
- 172 files · ~64,655 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 7, (none) 1, .ico 1)

## Summary
- 844 nodes · 1612 edges · 105 communities (50 shown, 55 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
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
- Lot360Viewer.jsx
- package.json
- GalleryFilter.jsx
- index.js
- Button.jsx
- add-svg-ids.js
- index.jsx
- PolygonLayer.vue
- useGallery.js
- SVG Polygon Helpers
- React + Vite
- Lint Config
- NPM Scripts
- JS Path Config
- App Constants
- SiteplanMap.vue
- SearchBox.vue
- designSystem.js
- lots.js
- vercel.json
- CLAUDE.md
- .claude/CLAUDE.md
- DetailPanel.vue
- siteplanScenery.ts
- PaymentSimulation.vue
- siteplanCamera.ts
- siteplanRoads.ts
- About.jsx
- DenahApp.vue
- shareLot.ts
- lucide-react
- syncViewedBlock
- handleWheel
- main.jsx
- vue
- filteredLots
- SiteplanTraffic.vue
- motionTokens.ts
- siteplanBlocks.ts
- useSiteplanNavigation
- ProgressSection.jsx
- NearbyFacilities.vue
- ionic.js
- onPointerUp
- handleKeyDown
- runSearch
- SiteplanScenery.vue
- inPolygon
- lotLabel
- useBackStack.ts
- shareData
- flyTo
- SearchBox.jsx
- siteplanScatter.ts
- emit

## God Nodes (most connected - your core abstractions)
1. `react` - 58 edges
2. `supabase` - 24 edges
3. `react-router-dom` - 22 edges
4. `lucide-react` - 21 edges
5. `vue` - 20 edges
6. `ScrollReveal()` - 20 edges
7. `SectionHeader()` - 18 edges
8. `getLotId()` - 14 edges
9. `useHomeContent()` - 14 edges
10. `AppRoutes()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `selectedLotIds` --calls--> `getLotId()`  [EXTRACTED]
  src/denah/components/siteplan/SiteplanMap.vue → src/denah/utils/siteplan.ts
- `App()` --calls--> `AppRoutes()`  [EXTRACTED]
  src/App.jsx → src/routes/AppRoutes.jsx
- `AboutSection()` --calls--> `useHomeContent()`  [EXTRACTED]
  src/components/landing/AboutSection.jsx → src/hooks/useHomeContent.js
- `CTASection()` --calls--> `ScrollReveal()`  [EXTRACTED]
  src/components/landing/CTASection.jsx → src/components/poliland/index.jsx
- `CTASection()` --calls--> `waLink()`  [EXTRACTED]
  src/components/landing/CTASection.jsx → src/hooks/useWhatsapp.js

## Import Cycles
- None detected.

## Communities (105 total, 55 thin omitted)

### Community 0 - "react"
Cohesion: 0.11
Nodes (13): react, react-router-dom, StateScreen(), supabase, ForgotPassword(), Login(), Register(), ResetPassword() (+5 more)

### Community 1 - "landing/ContactSection.jsx"
Cohesion: 0.14
Nodes (16): FloatingWhatsapp(), Footer(), DARK_HERO_ROUTES, NAV_ITEMS, Navbar(), TABS, DenahPeta(), useContact() (+8 more)

### Community 2 - "shadcn Config"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 3 - "Siteplan Map"
Cohesion: 0.18
Nodes (8): react-zoom-pan-pinch@^4.2.0, react-zoom-pan-pinch, PolygonLayer(), Siteplan(), useSiteplan(), loadLots(), lotService, getLots()

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, @fontsource/inter@^5.3.0, @fontsource-variable/geist@^5.3.0, framer-motion@^11.0.0, gsap@^3.15.0, ionicons@^8.1.1, lucide-react@^1.37.0, react@^18.3.1 (+15 more)

### Community 5 - "Lot360Viewer.jsx"
Cohesion: 0.24
Nodes (8): @photo-sphere-viewer/core@^5.15.1, @photo-sphere-viewer/gyroscope-plugin@^5.15.1, @photo-sphere-viewer/markers-plugin@^5.15.1, @photo-sphere-viewer/core, @photo-sphere-viewer/gyroscope-plugin, @photo-sphere-viewer/markers-plugin, PanoramaPreview(), Lot360Viewer()

### Community 6 - "package.json"
Cohesion: 0.10
Nodes (27): devDependencies, autoprefixer@^10.4.18, oxlint@^0.1.0, postcss@^8.4.35, tailwindcss@^3.4.1, @types/react@^18.3.0, @types/react-dom@^18.3.0, typescript@^5.9.3 (+19 more)

### Community 9 - "Button.jsx"
Cohesion: 0.22
Nodes (8): @base-ui/react@^1.8.0, class-variance-authority@^0.7.1, cn@^0.3.0, @base-ui/react, class-variance-authority, cn, Button(), buttonVariants

### Community 10 - "add-svg-ids.js"
Cohesion: 0.25
Nodes (5): __dirname, __filename, INPUT, OUTPUT, svg

### Community 11 - "index.jsx"
Cohesion: 0.17
Nodes (18): AboutSection(), ContactSection(), FAQSection(), GallerySection(), ProgressSection(), DenahPeta, MapPreview(), SiteplanSection() (+10 more)

### Community 12 - "PolygonLayer.vue"
Cohesion: 0.12
Nodes (31): container, emit, handleClick(), props, updateColors(), viewportBoxStyle, worldStyle, applyFocus() (+23 more)

### Community 13 - "useGallery.js"
Cohesion: 0.42
Nodes (4): PhotoDialog(), useGallery(), GalleryAdmin(), galleryService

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

### Community 22 - "SiteplanMap.vue"
Cohesion: 0.07
Nodes (30): activePointers, camera, currentRotation, currentScale, dragState, fitToView(), homeCamera(), isDragging (+22 more)

### Community 23 - "SearchBox.vue"
Cohesion: 0.06
Nodes (24): areaValue, dimensionQuery, expanded, filterOpen, hasSearchCriteria, inputEl, inputWrapper, isOpen (+16 more)

### Community 70 - "DetailPanel.vue"
Cohesion: 0.08
Nodes (24): buyLabel, close(), deal, dealHasInstallment, dealMethodLabel, effectivePrice, emit, goHome() (+16 more)

### Community 71 - "siteplanScenery.ts"
Cohesion: 0.08
Nodes (24): AVOID, BUSH_TINTS, bushes, corridors, fence, FILLED, GROVE_TINTS, HOUSES (+16 more)

### Community 72 - "PaymentSimulation.vue"
Cohesion: 0.10
Nodes (20): costRows, costTotal, downPayment, downPaymentText, downPaymentTooHigh, estimate, inputId, loadPlans() (+12 more)

### Community 73 - "siteplanCamera.ts"
Cohesion: 0.14
Nodes (18): holes, props, shade, advanceClock(), Camera, cameraEase, clamp(), createFlight() (+10 more)

### Community 74 - "siteplanRoads.ts"
Cohesion: 0.10
Nodes (17): Cubic, Curve, extension(), HUB_TO_NORTH, HUB_TO_SOUTH, northTour, northVisit, sampleCurve() (+9 more)

### Community 75 - "About.jsx"
Cohesion: 0.25
Nodes (14): CTASection(), HeroSection(), HeroTitle(), SceneBackdrop(), EMPTY, fetchContent(), HOME_KEYS, parseList() (+6 more)

### Community 76 - "DenahApp.vue"
Cohesion: 0.14
Nodes (14): { blocks, activeBlock, openBlock, openLot, tapLot, showOverview, back }, currentRotation, failed, hoveredLot, load(), lots, progress, props (+6 more)

### Community 77 - "shareLot.ts"
Cohesion: 0.25
Nodes (13): { share, copy }, useShareLot(), copy(), share(), show(), toastMessage, useToast(), copyText() (+5 more)

### Community 78 - "lucide-react"
Cohesion: 0.30
Nodes (9): lucide-react, FeatureSection(), CmsIcon(), ICONS, featureService, getYouTubeEmbedUrl(), getYouTubeThumbnail(), getYouTubeVideoId() (+1 more)

### Community 79 - "syncViewedBlock"
Cohesion: 0.22
Nodes (15): blockAtCenter(), blockMarkers, boundsOf(), emit, focusCamera(), focusInsets(), frameBounds(), handleMiniMapClick() (+7 more)

### Community 80 - "handleWheel"
Cohesion: 0.23
Nodes (14): clamp(), commitCamera(), getCenter(), getDistance(), handleWheel(), isFromControls(), onPointerDown(), onPointerMove() (+6 more)

### Community 81 - "main.jsx"
Cohesion: 0.19
Nodes (8): @fontsource/plus-jakarta-sans@^5.3.0, @fontsource-variable/fraunces@^5.3.0, react-dom@^18.3.1, @fontsource/plus-jakarta-sans, @fontsource-variable/fraunces, react-dom, App(), ScrollToTop()

### Community 82 - "vue"
Cohesion: 0.18
Nodes (11): motion-v@^2.13.0, vue@^3.5.46, motion-v, vue, layers, parcelLines, props, reduced (+3 more)

### Community 83 - "filteredLots"
Cohesion: 0.22
Nodes (13): areaDistance(), canExecuteFilterSearch, dimensionDistance(), filteredLots, formatArea(), getAreaTarget(), getPrice(), getPriceTarget() (+5 more)

### Community 84 - "SiteplanTraffic.vue"
Cohesion: 0.18
Nodes (10): animations, carElements, fit, FLEET, keyframesFor(), props, CAR_CYCLE, CAR_ROUTES (+2 more)

### Community 85 - "motionTokens.ts"
Cohesion: 0.17
Nodes (10): MODAL_ENTER_MS, MODAL_LEAVE_MS, MODAL_TRAVEL_PX, MOTION_EASE_DRAWER, MOTION_EASE_DRAWER_CSS, MOTION_EASE_MODAL_IN, MOTION_EASE_MODAL_IN_CSS, MOTION_EASE_MODAL_OUT (+2 more)

### Community 86 - "siteplanBlocks.ts"
Cohesion: 0.31
Nodes (5): SiteplanLevel, SiteplanLot, buildSiteplanBlocks(), PHYSICAL_BLOCKS, SiteplanBlock

### Community 87 - "useSiteplanNavigation"
Cohesion: 0.31
Nodes (8): runBackHandlers(), useSiteplanNavigation(), onKeydown(), openBlock(), openLot(), tapLot(), handleLotSelection(), findBlockOfLot()

### Community 88 - "ProgressSection.jsx"
Cohesion: 0.39
Nodes (5): formatDate(), STATUS_LABEL, useProgress(), ProgressAdmin(), progressService

### Community 89 - "NearbyFacilities.vue"
Cohesion: 0.33
Nodes (6): items, props, formatDistance(), isHighlightsUnavailable(), LotHighlight, lotHighlightService

### Community 90 - "ionic.js"
Cohesion: 0.43
Nodes (4): ionicons, FACTS, IonIcon, IonModal

### Community 91 - "onPointerUp"
Cohesion: 0.50
Nodes (8): continueWithMultiPointerGesture(), continueWithRemainingPointer(), isLotTarget(), onLostPointerCapture(), onPointerCancel(), onPointerUp(), releasePointer(), resetGestureState()

### Community 92 - "handleKeyDown"
Cohesion: 0.29
Nodes (7): closeBar(), closeFilter(), handleKeyDown(), handleOutsideClick(), hasActiveFilter(), hasActiveQuery(), toggleFilter()

### Community 93 - "runSearch"
Cohesion: 0.29
Nodes (7): executeFilterSearch(), formatPrice(), getFilterKeyword(), handleInput(), handleViewportChange(), runSearch(), updateResultsPosition()

### Community 94 - "SiteplanScenery.vue"
Cohesion: 0.33
Nodes (6): source, buildSceneryMarkup(), fronds(), house(), SCENERY_BOX, use()

### Community 95 - "inPolygon"
Cohesion: 0.29
Nodes (7): toLeftLane(), inPolygon(), distanceToSite(), fenceAlong(), rand, scatter(), touchesSite()

### Community 96 - "lotLabel"
Cohesion: 0.47
Nodes (6): askMoreAboutLot(), continuePurchase(), getBlockCode(), goToSurveyRequest(), lotLabel(), openWhatsApp()

### Community 97 - "useBackStack.ts"
Cohesion: 0.40
Nodes (4): BackHandler, handlers, registerBackHandler(), useBackToClose()

### Community 98 - "shareData"
Cohesion: 0.40
Nodes (5): getLotName(), shareData, lotShareContent(), lotShareUrl(), formatCurrency()

### Community 99 - "flyTo"
Cohesion: 0.60
Nodes (5): flyTo(), renderCamera(), renderLineScale(), renderTransform(), toTransform()

## Knowledge Gaps
- **55 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vue` connect `vue` to `useBackStack.ts`, `landing/ContactSection.jsx`, `package.json`, `DetailPanel.vue`, `PaymentSimulation.vue`, `siteplanCamera.ts`, `PolygonLayer.vue`, `shareLot.ts`, `DenahApp.vue`, `SiteplanTraffic.vue`, `SiteplanMap.vue`, `SearchBox.vue`, `siteplanBlocks.ts`, `NearbyFacilities.vue`, `ionic.js`, `SiteplanScenery.vue`?**
  _High betweenness centrality (0.290) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.10853658536585366 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `landing/ContactSection.jsx`, `Siteplan Map`, `dependencies`, `Lot360Viewer.jsx`, `package.json`, `GalleryFilter.jsx`, `SearchBox.jsx`, `index.jsx`, `About.jsx`, `useGallery.js`, `lucide-react`, `main.jsx`, `ProgressSection.jsx`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Should `landing/ContactSection.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `ionicons` connect `ionic.js` to `dependencies`, `package.json`, `DetailPanel.vue`, `shareLot.ts`, `SearchBox.vue`, `NearbyFacilities.vue`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `shadcn Config` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._