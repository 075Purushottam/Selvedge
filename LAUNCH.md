# Launch checklist

No deployment authorised or performed.

- [ ] Finish the market and practitioner checks in VALIDATION.md.
- [ ] Have an experienced curtain maker review CALCULATIONS.md and physical cloth fixtures, including three widths per panel, pairs, differing drops, seam-compatible widths and finished-top phases.
- [ ] Record reviewer identity, permission to identify them, date, exact fixtures and corrections. Only then revise half-drop review status and warnings in a deliberate code change. A config toggle alone is not review.
- [ ] Confirm whether retaining full widths and extra fullness is acceptable to target users.
- [ ] Supply real owner identity and contact email; verify the rendered mailto link.
- [ ] Configure the actual production HTTPS origin and preferred host redirect.
- [ ] Identify the production host in privacy text and check its current logging policy.
- [ ] Manually test real Chrome, Firefox and Safari, keyboard and screen-reader flows, and print previews on A4 and Letter. Inspect labels, repeated table headers and the 50-piece boundary.
- [ ] Review all guides, limitations and live metadata for accuracy.
- [ ] Leave analytics, affiliates and ads disabled unless separately configured with current consent, disclosure and programme requirements.
- [ ] Set PUBLIC_LAUNCH_READY=true only for approved production builds. Keep previews false. Rebuild and inspect canonicals, robots and sitemap.
- [ ] Run npm ci and npm run check; review any new audit results.
- [ ] Deploy only after a separate deployment instruction.
- [ ] After deployment, verify HTTPS/404/host redirects, source HTML, assets, tool calculations, printing, privacy and no unexpected requests.
- [ ] Add actual Search Console verification and inspect indexing over time. Do not equate indexing with traffic or revenue.
