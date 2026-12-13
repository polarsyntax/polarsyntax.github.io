# PolarSyntax website development

- Keep the site static with Astro and TypeScript. Keep dependencies small and avoid unnecessary client-side JavaScript.
- Preserve the PolarSyntax midnight navy, ice white, cyan, and aurora-violet visual identity. Reuse shared components and CSS tokens.
- Keep pages responsive, semantic, keyboard accessible, and mindful of reduced motion. Do not claim formal compliance without verification.
- Use English for source, comments, documentation, and default website content.
- Optimize production assets and remove unused assets. Keep `_design_input/` local and ignored; never make the site depend on it. Do not delete supplied design inputs unless the current task explicitly authorizes cleanup.
- Do not add analytics, tracking, cookies, paid services, backend infrastructure, or unapproved third-party runtime requests.
- Do not invent app listings, legal documents, privacy claims, company history, contact details, or customer results.
- Preserve the custom domain and static root deployment. Never change DNS, GitHub Pages settings, or other production configuration without explicit approval.
- Run `npm run format:check`, `npm run check`, and `npm run build` before completing implementation work. Keep this file and `README.md` aligned with the actual project.
- Avoid unrelated changes. Do not commit or push unless explicitly requested. Reference provided GitHub Issue numbers in commits; never invent one.
