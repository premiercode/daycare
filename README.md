# Firefly Hollow Early Learning: design preview

Design preview prepared by Premier Code Inc.

Preview URL: https://daycare.premiercodeinc.com/

Firefly Hollow Early Learning is a fictional business, invented for a generic child care demo. Every company detail on these pages is a sample: the name, phone (972) 555-0128, hello@example.com, hours, license number, safety features, schedules, menu, tuition and badges.

## The three options

| Option | Concept | URL |
|---|---|---|
| Option A | Sunny and joyful: warm photography, rounded panels, yellow, coral and teal | https://daycare.premiercodeinc.com/option-a/ |
| Option B | Calm and natural: oatmeal, sage and wood, refined serif type, arched photo frames | https://daycare.premiercodeinc.com/option-b/ |
| Option C | Storybook: each age group is a chapter, original illustration, hand-lettered headings | https://daycare.premiercodeinc.com/option-c/ |

Switch between them with the Option A / B / C control at the bottom-left of every page. Photo credits: https://daycare.premiercodeinc.com/credits.html

## Confirm with the client (`<!-- PLACEHOLDER -->` in the HTML)

Every option marks these. All of them are samples until the client confirms them.

- Business name and wordmark
- Phone number (sample 555-01xx) and email address
- Hours (sample: Monday to Friday, 6:30 AM to 6:30 PM)
- Service-area cities
- Texas HHSC license number (shown as #000000)
- Programs offered, room names and age ranges
- After-school pickup schools (no school or district is named)
- Daily schedules for the infant and preschool rooms
- Curriculum statement (play-based, planned around the Texas early learning guidelines)
- Center safety features (keypad entry, cameras, background checks, CPR and first aid, pickup list)
- Weekly menu
- Parent app screen (a generic sample, not a real app)
- Tuition: "Call for current rates" and the illustrative weekly range
- Quality ratings and accreditation (Texas Rising Star and NAEYC appear only as "Sample badge" text; none is earned)
- Tour days and times
- reCAPTCHA v3 on the tour form (placeholder only; the form sends nothing)

## Remove at launch

- The option switcher (the block between the `REMOVE AT LAUNCH` comments at the end of each option's `index.html`)
- The two options that were not chosen, and the root redirect to `option-a/`
- `<meta name="robots" content="noindex, nofollow">` on every page
- The `Disallow: /` block in `robots.txt`
- The "Design preview" bar, every "Sample" label and the fictional-business footer line, once real details replace them
- The preview-only form handling: wire the tour form to a real endpoint, add `name` attributes back to every field (including the honeypot, which keeps `tabindex="-1"`, `aria-hidden` and `autocomplete="off"`), and add real reCAPTCHA v3. The preview fields have no `name` on purpose, so nothing is ever sent

## Notes

- Static HTML, CSS and JavaScript. No build step.
- Photos are royalty-free stock from Unsplash, Pexels and Pixabay, credited in `credits.html`. They do not show any real center, child or staff member.
- The tour form is preview only. Submitting shows "Preview only. Nothing was sent."
