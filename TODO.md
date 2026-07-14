# Backlog

Intentional future work only — all assessment requirements are complete.

## Nice to Have

- [ ] Dark mode (semantic color tokens make this a token-layer change — see ADR-005)
- [ ] Screenshots/GIFs in the README (fly-to-cart deserves a GIF)
- [ ] Re-register fly-to-cart target on screen focus (currently the most recently mounted header button wins; back-navigation can briefly leave no target, which safely skips the flight)

## Future Enhancements

- [ ] Real payment provider behind the existing `submitPayment` interface (card data would move to a PSP token)
- [ ] Real analytics transport behind `analytics.setTransport` (Segment/Amplitude)
- [ ] Internationalization — copy extraction
- [ ] E2E tests with Maestro (add-to-cart → checkout happy path)
- [ ] CI pipeline (typecheck + lint + test on PR)
- [ ] Toast/snackbar system if cart feedback ever needs to work outside the header's visibility
