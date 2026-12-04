# Newsletter signup on Pixel Soccer Manager page — design

Date: 2026-12-04 · Size: small change

## Intent

Pixel Soccer Manager is in soft launch on Android (selected countries). Visitors
need a way to leave their email so they hear about the global launch and game
news. Signups go to the existing Brevo list.

## Goals

- Brevo signup form on the Pixel Soccer Manager page only, inside "Join the
  Community", below the Discord/YouTube buttons.
- Looks like part of the site (brand fonts/colours), not a Brevo widget.
- Google Play badge shows the real listing on the live site.
- Cookie banner no longer links to the Privacy Policy.

## Non-goals

- No form on other pages, no sitewide footer band.
- No changes to the privacy policy or terms (they cover the games, not the website).
- No App Store badge until a real link exists.
- The parked legal update on `ironsource-legal` is not touched or pushed.

## Approaches

1. Brevo iframe: zero effort, but off-brand and fixed height. Rejected.
2. **Brevo HTML embed, restyled (chosen).** Keep Brevo's form markup, action
   URL, field names, reCAPTCHA and `main.js` (validation, inline
   success/error); drop Brevo's inline styles and Roboto font, style with
   `brand.css` tokens.
3. Custom form posting to Brevo: no Brevo JS, but submit leaves the page and
   form changes in Brevo must be copied by hand. Rejected.

## Design

- **`src/components/NewsletterSignup.astro`**: the Brevo embed, cleaned up.
  Keeps: form `action` URL, `EMAIL` input, `email_address_check` honeypot,
  `locale` hidden field, reCAPTCHA div + callback, success/error panels with
  their ids, the `window.*` message globals, `sibforms.com/.../main.js` and
  the reCAPTCHA script. Removes: Roboto `@font-face`, inline `style=""`
  attributes, Brevo's helper text ("For e.g abc@xyz.com"). Brevo's
  `sib-styles.css` is kept only if needed for the loader/message-panel
  behaviour; overrides are scoped to the component.
  Copy:
  - Heading: "Get notified at global launch"
  - Text: "Pixel Soccer Manager is in soft launch on Android. Leave your email
    and we'll tell you when it launches worldwide."
  - Input placeholder: "you@email.com"; button: "Notify me"
  - Note: "We'll only use your email for game news. Unsubscribe anytime."
  - Success: "You're on the list. We'll be in touch."
- **Gating**: new optional `newsletter: z.boolean()` in the games schema;
  `pixel-soccer-manager.md` sets `newsletter: true`; `[slug].astro` renders
  `<NewsletterSignup />` under `<SocialButtons />` only when it's true.
  Brevo/reCAPTCHA scripts therefore load only on that page.
- **Store links**: `playStore` = the real Play URL; remove the placeholder
  `appStore` and `storeLinksPreview: true`. Only the Google Play badge shows;
  the press kit picks up the Play link automatically. Status stays
  "Coming soon" (global launch hasn't happened).
- **Cookie banner**: text becomes "We use cookies to improve your experience,
  analyse site usage, and serve personalised content. You can change your
  choices any time under Manage Preferences." Footer Privacy link unchanged.

## Left to the builder

- Exact spacing/layout of the form within the Community section (input +
  button inline on desktop, stacked on mobile).
- Whether `sib-styles.css` is needed at all once restyled.

## Known caveat

During soft launch, visitors outside the launch countries who tap the Play
badge will see Google Play's "not available in your country" message.

## Verification

`npm run build` passes; `npm run preview` shows the form only on
`/games/pixel-soccer-manager/`, Play badge present, no App Store badge, cookie
banner without the privacy link. A real test signup lands in the Brevo list
(done by the user, since it needs the reCAPTCHA).
