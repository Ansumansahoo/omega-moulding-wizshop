# Omega order app (custom app)

The "Customize product" screen for Omega Moulding. Built here until the WizCommerce custom apps repository is available.
It is separate from the website prototype in the root of this repository.

| Phase | Status |
|---|---|
| 1. Read, capture and plan | Needs repository access and a captured WizShop message |
| 2 to 8. Rules, screen, send, edit, notice | Done with sample products |
| 9. Real host data | Not started: needs the captured message |
| 10. Mobile and polish | Done in a test browser, not on real phones |
| 11. Hand over | Not started |

**Do not connect it to a website yet.** Until `ATTRIBUTE_IDS` in `constants.ts` is filled, real products show "Price not available".

## Run it

1. `npm install`
2. `npm run dev-files -- "/path/to/Omega_Custom_App_Connect_Kit"` copies the test page and sample products. They are not committed.
3. `npm run dev`, then open `/host-harness.html`

`npm run check` runs lint, type check and tests. `npm run build` makes the production build.

## Moving it to the custom apps repository

- Copy `src/screens/OmegaModifiers` and add the `/omega-modifiers` route.
- `src/utils/host_data.ts` changes how every client's app receives data. Review it for Jensen and JLN first.
- Add the two `@fontsource` packages.
