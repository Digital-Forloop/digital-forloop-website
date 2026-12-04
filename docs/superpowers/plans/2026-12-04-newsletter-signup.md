# Newsletter Signup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Brevo signup form on the Pixel Soccer Manager page, real Google Play badge, cookie banner without the privacy link.

**Architecture:** Static Astro site. The Brevo HTML embed becomes `NewsletterSignup.astro`, rendered by `games/[slug].astro` only when the game's frontmatter has `newsletter: true`. No test framework exists; each task is verified by `npm run build` and grepping the built HTML in `dist/`.

**Tech Stack:** Astro 6, Brevo hosted form (`sibforms.com` main.js), Google reCAPTCHA v2.

**Spec:** `docs/superpowers/specs/2026-12-04-newsletter-signup-design.md`

## Global Constraints

- Work on `main`; commit locally, do NOT push. Do not touch branch `ironsource-legal`.
- Do not edit `src/pages/privacy.astro` or `src/pages/terms.astro`.
- No placeholder links may reach a production build.
- Play URL (exact): `https://play.google.com/store/apps/details?id=com.DigitalForloop.PixelSoccerManager`
- Brevo form action (exact, from the user's embed): `https://cf1a6b2c.sibforms.com/serve/MUIFANpy7qgQcXF5apbTSyzm4j8DoLFRPB0bCxhmFNQSoJAASDwawyfJBy4Hdv0coosfpbXLU3wEEdaMy99Qjv_SBlnjtM95LU3YKC28AgSTaFRsMofjl94EL1HLC5MywtyalEaC-ODJLTvESK6JxChBSzgBFb81IPI7PZ4NlxRdHxZyJXht0XefmvcsoTpd-2dZIngul525PAu04Q==`
- reCAPTCHA sitekey (exact): `6LdzZj8uAAAAAG3SHw7tKXIMxT-cN44uo4AOwNpq`
- Style only with `src/styles/brand.css` tokens (`--df-*`); no Roboto, no Brevo inline `style=""`.

## Review Focus

1. **Astro script processing**: Brevo's globals (`window.*` messages, `var AUTOHIDE`, `function handleCaptchaResponse`) and both external scripts must use `<script is:inline>`; otherwise Astro bundles them as modules, the globals vanish, and submit/reCAPTCHA silently break. Test: built page contains literal `function handleCaptchaResponse` and `src="https://sibforms.com/forms/end-form/build/main.js"`.
2. **Scoped CSS vs Brevo-injected DOM**: main.js adds classes/text at runtime (error labels, `sib-form-message-panel--active`, loader). Styles for those must be `:global()` under a component wrapper class, or they won't apply.
3. **Hidden honeypot / message panels**: `email_address_check` (`.input--hidden`) must stay invisible and success/error panels hidden until main.js activates them. Keep Brevo's `sib-styles.css` for this behaviour and override visuals on top.
4. **Narrow screens**: input + button inline on desktop, stacked under ~480px; reCAPTCHA widget (304px) must not overflow.
5. **Scripts on other pages**: Brevo/reCAPTCHA must not load on `/`, `/about`, `/privacy`. Test: those built pages contain no `sibforms`.

---

### Task 1: Real Google Play link

**Files:**
- Modify: `src/content/games/pixel-soccer-manager.md` (store-link block)

- [ ] **Step 1:** In frontmatter, delete the two placeholder comment lines, `storeLinksPreview: true`, and the `appStore` line; set `playStore` to the exact Play URL.
- [ ] **Step 2: Verify**
  Run: `npm run build && grep -c 'com.DigitalForloop.PixelSoccerManager' dist/games/pixel-soccer-manager/index.html; grep -c 'Download on the App Store\|https://google.com' dist/games/pixel-soccer-manager/index.html`
  Expected: first count ≥ 1, second count 0. Also `unzip -p dist/games/pixel-soccer-manager/presskit.zip '*fact*' 2>/dev/null | grep -i play` (or list the zip and read the fact sheet) shows the Play URL.
- [ ] **Step 3: Commit** `git add src/content/games/pixel-soccer-manager.md && git commit -m "Add live Google Play link for Pixel Soccer Manager"`

### Task 2: Cookie banner text

**Files:**
- Modify: `src/components/CookieBanner.astro:7`

- [ ] **Step 1:** Replace the banner `<p>` text with exactly: `We use cookies to improve your experience, analyse site usage, and serve personalised content. You can change your choices any time under Manage Preferences.`
- [ ] **Step 2: Verify**
  Run: `npm run build && grep -c 'change your choices any time under Manage Preferences' dist/index.html; grep -o 'See our <a href="/privacy">' dist/index.html | wc -l`
  Expected: `1` then `0`. Footer `href="/privacy"` still present in `dist/index.html`.
- [ ] **Step 3: Commit** `git commit -am "Remove privacy link from cookie banner"`

### Task 3: Newsletter signup component on the game page

**Files:**
- Create: `src/components/NewsletterSignup.astro`
- Modify: `src/content.config.ts` (games schema), `src/content/games/pixel-soccer-manager.md`, `src/pages/games/[slug].astro` (community section)

**Interfaces:**
- Produces: `NewsletterSignup.astro`, no props. Schema field `newsletter: z.boolean().optional()`.

- [ ] **Step 1: Schema + flag.** Add `newsletter: z.boolean().optional()` to the games schema; add `newsletter: true` to `pixel-soccer-manager.md` frontmatter.
- [ ] **Step 2: Component.** Build from the user's embed (structure preserved: `#sib-form-container`, `#error-message`, `#success-message`, `#sib-container`, `form#sib-form[data-type="subscription"]` with the exact action, `input#EMAIL[name=EMAIL]` (use `type="email"`, `autocomplete="email"`), the `.entry__error` labels, submit button with loader svg, `.sib-captcha` block with `#sib-captcha.g-recaptcha` + sitekey + `data-callback="handleCaptchaResponse"`, honeypot `email_address_check`, hidden `locale=en`). Drop Roboto `@font-face`, every inline `style`, the "Newsletter"/"Subscribe to our newsletter" blocks, the "For e.g abc@xyz.com" and "Form secured by reCAPTCHA" labels. Include `<link rel="stylesheet" href="https://sibforms.com/forms/end-form/build/sib-styles.css">`, the `window.*` globals block, main.js (`defer`) and `https://www.google.com/recaptcha/api.js?hl=en`, all `is:inline`. Wrap in `<div class="newsletter">`; styles via `.newsletter :global(...)` using `--df-*` tokens.
  Exact copy:
  - Heading (`h3`): `Get notified at global launch`
  - Text: `Pixel Soccer Manager is in soft launch on Android. Leave your email and we'll tell you when it launches worldwide.`
  - Email label (visually hidden, kept for a11y): `Email address`; placeholder: `you@email.com`
  - Button: `Notify me`
  - Note: `We'll only use your email for game news. Unsubscribe anytime.`
  - Success panel text: `You're on the list. We'll be in touch.`
  - Error panel text: keep Brevo's `Your subscription could not be saved. Please try again.`
- [ ] **Step 3: Render.** In `[slug].astro`, import the component and render `{game.data.newsletter && <NewsletterSignup />}` directly after `<SocialButtons />`.
- [ ] **Step 4: Verify build output**
  Run: `npm run build && P=dist/games/pixel-soccer-manager/index.html; grep -c 'cf1a6b2c.sibforms.com/serve/' $P; grep -c 'function handleCaptchaResponse' $P; grep -c 'sibforms.com/forms/end-form/build/main.js' $P; grep -c 'Get notified at global launch' $P; grep -l sibforms dist/index.html dist/about/index.html dist/privacy/index.html`
  Expected: four counts ≥ 1; the final `grep -l` prints nothing.
- [ ] **Step 5: Verify in browser.** `npm run preview`, open `/games/pixel-soccer-manager/` at desktop and ~375px width: form sits under Discord/YouTube, on-brand, honeypot and message panels invisible, reCAPTCHA renders without overflow, submitting empty shows the inline required error. (Real signup is tested by the user.)
- [ ] **Step 6: Commit** `git add src/components/NewsletterSignup.astro src/content.config.ts src/content/games/pixel-soccer-manager.md "src/pages/games/[slug].astro" docs/superpowers && git commit -m "Add Brevo newsletter signup to Pixel Soccer Manager page"`
