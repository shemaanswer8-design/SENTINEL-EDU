# UI/UX changes (review round 1)

Each change maps to a finding from the UI/UX review. Verification notes say how it was checked.

## 1. Light theme (new) with a Light / System / Dark switch

- `src/styles.css`: `:root` now holds the light tokens and `.dark` the original dark tokens. Components were already token-driven, so they adapt automatically.
- `src/lib/app-context.tsx`: `theme` (`light | dark | system`), `resolvedTheme`, `setTheme`. Choice is saved in `localStorage` (`umwarimu.theme`). First-visit default is `DEFAULT_THEME = "system"` (one constant to change).
- `src/routes/__root.tsx`: tiny inline script applies the theme before first paint (no flash); `theme-color` meta follows the theme.
- `src/components/ThemeToggle.tsx`: compact icon button in every header; full three-way control under Settings → Appearance.
- Dialog/sheet/drawer overlays use a new `--scrim` token instead of hard-coded `bg-black/80`.
- Verified: browser screenshots in both themes, OS-preference detection, saved choice overriding the OS.

## 2. Contrast (WCAG 2.2 AA)

- `--input` (control borders) and `--ring` (focus indicator) raised to meet 3:1 (WCAG 1.4.11); `--border` (decorative) slightly stronger.
- Light palette chosen so text pairs are >= 4.5:1.
- Verified by calculation (oklch -> sRGB -> WCAG ratio). Key results: body text 17-18:1, muted text 7.1:1 (light) / 8.0:1 (dark), primary button label 5.5:1 (light), input border 3.5:1 (light) / 4.6:1 (dark), focus ring 4.4:1 (light) / 9.4:1 (dark).
- Not yet audited: every individual screen with a real tool (axe, Lighthouse). Please run one before submission.

## 3. 3D scene: stricter gating

- It was already lazy-loaded and desktop-only. `Scene.tsx` now also falls back to the lightweight SVG scene for: reduced-motion, Data Saver, 2G connections, <= 4 GB memory, <= 4 CPU cores.
- The scene remounts when the theme changes so it re-reads the colour tokens.
- Reduced motion now defaults to the operating-system setting when the user has not chosen one.

## 4. Loading states

- `src/components/PageSkeleton.tsx` (announced with `role="status"`), attached as `pendingComponent` (after 150 ms) to all 12 routes that use loaders.

## 5. Bug fixes found during testing

- Hero "live insight" pill: `truncate` was on an inline element, so the text never truncated and made phones render the page about 23 px too wide. Fixed; the mobile layout width now equals the screen width.
- `html { overflow-x: clip }` added as a safety net against sideways scrolling from decorative blurred shapes.
- Login/signup background photo is dimmer in light theme so it does not look muddy.
- Viewport meta now includes `viewport-fit=cover`.

## Known limits

- The login/signup photo URL points to Lovable-hosted storage (`/__l5e/assets-v1/...`). Outside Lovable it will not load. Replace it with a local file (e.g. `src/assets/login-bg.jpg`) if you host elsewhere.
- Teacher usability testing (item 4 of the review) cannot be done by code. See `docs/USABILITY_TEST_PLAN.md`.
