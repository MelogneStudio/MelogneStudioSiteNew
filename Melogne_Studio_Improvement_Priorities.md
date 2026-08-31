# Melogne Studio — Improvement Priorities

> Compiled from the full site audit, ordered from **highest priority → lowest priority**.
>
> Overall audit score: **8.4/10**

---

## Priority 1 — Very High

### 1. Add reduced-motion support
**Impact: Very High**

The site contains several continuously animated canvas systems. Users who prefer reduced motion should have a substantially simplified or static experience.

**Do:**
- Add `@media (prefers-reduced-motion: reduce)`.
- Disable or greatly simplify procedural animations when enabled.
- Also check `window.matchMedia('(prefers-reduced-motion: reduce)')` in JavaScript.

---

### 2. Optimize the fog effect
**Impact: Very High**

The fog is one of the site's best visual features, but it is also the biggest performance concern.

Current configuration uses roughly:
- 4600 particles
- 220 dust particles
- 120 wisps
- up to 8 waves
- continuous `requestAnimationFrame`

This can become expensive on laptops, integrated GPUs, high-resolution displays, and mobile devices.

**Do:**
- Use adaptive particle counts based on device capability.
- Use fewer particles on mobile.
- Consider lowering quality based on `devicePixelRatio`.
- Pause or reduce animation when the canvas is off-screen.
- Keep a beautiful static fallback.

**Suggested rough tiers:**
- High-end desktop: ~4000–4600 particles
- Normal desktop: ~2000–3000
- Mobile: ~1000–1500
- Reduced motion: static/minimal

---

### 3. Improve responsive behavior
**Impact: Very High**

The desktop design is strong, but several layouts rely on viewport-relative positioning and may become fragile at intermediate widths.

Pay particular attention to:
- 320px
- 375px
- 430px
- 768px
- 1024px
- 1280px
- 1440px
- ultrawide displays

The biggest concern is the 768–1100px range, where desktop layouts often become awkward before mobile breakpoints activate.

**Do:**
- Test every major breakpoint.
- Replace fragile absolute/viewport positioning with Grid/Flexbox where practical.
- Make sure content never overlaps or gets clipped.

---

### 4. Fix the mobile navigation
**Impact: High**

The mobile navigation becoming a vertical block works functionally, but it is not as polished as the desktop navigation.

**Do:**
- Use a compact mobile header.
- Consider `[logo] [menu]`.
- Reveal navigation links in a small dropdown/popover.
- Keep the current active-section behavior.

---

### 5. Add keyboard focus states
**Impact: High**

Keyboard users need a visible focus indicator.

**Do:**

```css
a:focus-visible,
button:focus-visible {
    outline: 2px solid #99ffb8;
    outline-offset: 4px;
}
```

This is a very small change with a large accessibility benefit.

---

### 6. Optimize image assets
**Impact: High**

The project screenshots contain a meaningful amount of unnecessary file weight.

For example, the larger screenshots are hundreds of KB each, and together the project imagery exceeds 1 MB.

**Do:**
- Convert suitable images to WebP or AVIF.
- Compress PNGs where they are actually needed.
- Use appropriately sized images rather than oversized originals.
- Consider lazy-loading images below the fold.

---

## Priority 2 — High

### 7. Fix the GitHub stats architecture
**Impact: High**

The current GitHub implementation can create an N+1 request pattern:

1. Fetch repositories.
2. Fetch commits separately for each repository.

With many repositories, this means many network requests.

Also, fetching `per_page=100` does not mean all commits; the displayed count can therefore be inaccurate.

**Better options:**
- Build-time generation.
- Server-side cached statistics.
- GitHub GraphQL API.
- Simpler stats requiring fewer requests.

For a mostly static studio site, build-time generation is probably the cleanest approach.

---

### 8. Preserve the About card on mobile
**Impact: Medium–High**

The owner card currently disappears on mobile.

That solves layout pressure, but it also removes content.

**Do:**
- Move the card above or below the About text on small screens.
- Use CSS Grid/Flexbox instead of simply hiding it.

---

### 9. Replace fragile About positioning with Grid
**Impact: Medium–High**

The About section currently relies on values such as:

```css
left: clamp(140px, 19vw, 280px);
margin-left: clamp(0px, 28vw, 400px);
```

This works for the intended composition but is more fragile than a proper layout system.

**Do:**
Use a layout conceptually similar to:

```css
.about-layout {
    display: grid;
    grid-template-columns: 220px minmax(0, 640px);
    gap: clamp(2rem, 6vw, 6rem);
}
```

Then adapt the columns on smaller screens.

---

### 10. Stop buttons from changing layout size on hover
**Impact: Medium**

The buttons currently increase padding/gap on hover, which can cause small layout shifts.

**Do:**
Keep dimensions stable and animate transform instead:

```css
.btn:hover {
    gap: 14px;
    transform: translateY(-2px);
}
```

---

### 11. Add proper reduced-performance behavior
**Impact: Medium–High**

Beyond reduced motion, animations should also respond to actual runtime conditions.

**Consider:**
- Pause animations when tabs are hidden.
- Pause off-screen canvases with `IntersectionObserver`.
- Reduce quality on low-power devices.
- Avoid unnecessarily high canvas resolution.

---

### 12. Give the flagship project more prominence
**Impact: Medium–High**

The projects currently have relatively equal visual weight.

If one project represents the studio especially well, make that obvious.

**Possible layout:**

```text
┌──────────────────────────────────────┐
│              AlgoMLN                 │
│         Large project preview        │
└──────────────────────────────────────┘

┌───────────────┐  ┌───────────────┐
│   TrackMLN    │  │   VaultMLN    │
└───────────────┘  └───────────────┘
```

This communicates hierarchy much faster.

---

## Priority 3 — Medium

### 13. Improve project descriptions
**Impact: Medium**

The project descriptions are informative but sometimes read more like developer notes than polished studio copy.

**Do:**
- Keep descriptions short.
- Focus on what the project does and why it matters.
- Remove unnecessary implementation detail from cards.
- Keep grammar and capitalization consistent.

For example, avoid wording that sounds too much like an internal development diary when the goal is presenting the studio professionally.

---

### 14. Expand the GitHub section slightly
**Impact: Medium**

The "Built in the open" concept is strong, but the section currently has relatively little information for its size.

Add only 1–2 useful pieces of information, such as:
- Most active project
- Languages used
- Latest release
- Contribution activity
- Open-source project count

Do not turn it into a GitHub analytics dashboard.

---

### 15. Remove the hidden scrollbar
**Impact: Medium**

The site currently uses:

```css
::-webkit-scrollbar {
    width: 0px;
}
```

A completely invisible scrollbar can make the page's scroll state less obvious and is unnecessary.

**Better:**
Keep the scrollbar or style it minimally.

---

### 16. Correct navigation accessibility semantics
**Impact: Low–Medium**

For same-page section navigation, consider whether:

```html
aria-current="page"
```

is the most accurate value.

For the currently viewed section, `aria-current="location"` is generally a better semantic fit.

---

### 17. Tighten the color hierarchy
**Impact: Medium**

The green/mint identity is excellent.

The additional cyan/blue accents are useful, but define a clearer hierarchy:

- **Primary:** green
- **Secondary:** cyan
- **Occasional:** blue

This prevents the brand from becoming visually scattered.

---

### 18. Reduce competing background effects
**Impact: Medium**

The site includes:
- fog
- particles
- cubes
- node networks
- circuit traces
- grids
- glows
- glass layers

These are individually strong, but together they can become visually busy.

**Do:**
Give each section one dominant visual idea and make secondary effects quieter.

---

### 19. Make glass surfaces slightly more opaque where needed
**Impact: Low–Medium**

Glassmorphism works well here, but animated backgrounds can make translucent cards muddy.

Where readability suffers:
- Increase background opacity slightly.
- Keep borders subtle.
- Preserve the blur rather than simply adding more glow.

---

## Priority 4 — Low

### 20. Centralize animation management
**Impact: Low–Medium**

The separate animation classes are already reasonably organized.

However, several systems run independent `requestAnimationFrame` loops.

Eventually, a central animation manager could:
- coordinate frame updates
- pause inactive systems
- manage quality
- reduce duplicated scheduling

This is an architectural improvement, not an urgent rewrite.

---

### 21. Audit unused font files
**Impact: Low**

The custom Kyiv fonts are a major strength and should stay.

However, verify that every included font file and weight is actually required.

Remove unused font files to reduce download size.

---

### 22. Improve studio philosophy/content
**Impact: Low–Medium**

The About section already communicates:

- safety
- privacy
- user experience

Make those ideas more concrete.

For example:

```text
01 — Privacy by default
02 — Software that stays lightweight
03 — Interfaces that feel intentional
```

This gives Melogne Studio a clearer philosophy without adding a large wall of text.

---

### 23. Consider a more studio-oriented contact identity
**Impact: Medium for privacy, Low for design**

The contact section looks good, but directly exposing personal contact routes may not be ideal for a public studio website.

Consider:
- A dedicated studio email.
- A studio Discord identity.
- A contact form if appropriate.

This is primarily a public-facing identity/privacy consideration rather than a design flaw.

---

# Things NOT to Change

These are already major strengths of the site.

**Keep:**
- Kyiv typography
- Large editorial headings
- Green/mint visual identity
- Fog effect
- Procedural animations
- Owner/About card concept
- Dark aesthetic
- Large whitespace
- Project screenshots
- Minimal copy
- Distinctive section-specific visuals

Do not "improve" the site by stripping away its personality until it becomes a generic developer portfolio.

---

# Recommended Order of Work

If you want the most improvement for the least effort, do it in this order:

1. **Reduced-motion support**
2. **Fog performance optimization**
3. **Responsive layout testing/fixes**
4. **Mobile navigation**
5. **Keyboard focus states**
6. **Image optimization**
7. **GitHub API optimization**
8. **About layout → CSS Grid**
9. **Keep About card on mobile**
10. **Button hover layout fix**
11. **Project hierarchy**
12. **Project copy polish**
13. **GitHub section enhancement**
14. **Scrollbar**
15. **Navigation ARIA semantics**
16. **Color hierarchy**
17. **Background-effect restraint**
18. **Glass opacity tuning**
19. **Animation manager**
20. **Font/file cleanup**
21. **Studio philosophy refinement**
22. **Studio contact identity**

---

# What the Site Actually Needs

The key takeaway from the audit:

> **Do not add more visual effects.**

The site already has enough personality.

The next stage is **engineering polish**:

**Performance → Accessibility → Responsiveness → Information hierarchy → Micro-polish**

That's what would turn the current **8.4/10** into something closer to a genuinely production-grade **9+/10** site.
