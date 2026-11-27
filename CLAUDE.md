# Project: Bambika Restaurant Landing Page (Angular 19)

## Angular 19 Architecture & UI Standards
- Framework: Angular 19 (Standalone Components, `ChangeDetectionStrategy.OnPush`, Signals `signal()` / `computed()`, and `@if` / `@for` control flow).
- Styling: Tailwind CSS + `lucide-angular` icons.
- Aesthetic: Warm Kenyan hospitality palette—deep charcoal (`#18181B`), warm terracotta (`#C2410C`), cream (`#FAF8F5`), and gold accents (`#D97706`).
- Structure: Modular standalone components inside `src/app/components/` (`navbar`, `hero`, `signature-menu`, `testimonials`, `reservation`, `footer`).
- Performance: Use explicit `width` and `height` attributes with `loading="lazy"` on below-the-fold images so there is zero Cumulative Layout Shift (CLS).

## Security & Hardening Rules
- Rely on Angular's built-in `DomSanitizer`; NEVER call `bypassSecurityTrustHtml`, `bypassSecurityTrustUrl`, or `bypassSecurityTrustScript`.
- Use `ReactiveFormsModule` with strict `Validators` and a custom sanitizer utility that strips `<`, `>`, `{`, `}`, and control characters from text inputs.
- Validate Kenyan phone numbers with regex: `^(?:\+254|0)[17]\d{8}$`.
- Add a hidden honeypot `FormControl` (`websiteUrl`) that silently rejects bot submissions if non-empty, plus a 30-second cooldown signal after submission.
- Add `rel="noopener noreferrer"` to every external link (`target="_blank"`).
- Store restaurant contact/address settings in `src/environments/environment.ts` and `src/environments/environment.prod.ts`.