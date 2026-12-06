---
name: Aurora Survival
description: Kinetic offline field software grounded in physical proof and editorial restraint.
colors:
  spruce: "#143f35"
  flare: "#ff7a4d"
  lamp: "#ffd9a3"
  white: "#f5fbf7"
  mist: "#c3d4cc"
  faint: "#8aa298"
  night: "#061311"
  night-2: "#0b1f1b"
  deep: "#030a09"
  aurora-cyan: "#15d9c5"
  aurora-cyan-hover: "#7ff0e2"
  aurora-blue: "#3478f6"
  aurora-violet: "#7546ff"
  line: "rgba(166, 215, 198, 0.15)"
  line-strong: "rgba(166, 215, 198, 0.3)"
  sky-night: "#14222b"
  sky-star: "#ccebf0"
  sky-dust: "#5e98ab"
  sky-glow: "#f3c465"
  sky-village: "#f8840c"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(52px, min(6.6vw, 12.6vh), 104px)"
    fontWeight: 800
    lineHeight: 0.93
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 78"
  headline:
    fontFamily: "Archivo, Arial Narrow, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(44px, 6.6vw, 104px)"
    fontWeight: 800
    lineHeight: 0.93
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 78"
  statement:
    fontFamily: "Archivo, Arial Narrow, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(34px, min(5vw, 7.6vh), 88px)"
    fontWeight: 750
    lineHeight: 1.02
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 80"
  title:
    fontFamily: "Archivo, Arial Narrow, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 80"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  square: "0"
  icon: "9px"
  device: "42px"
spacing:
  xs: "6px"
  sm: "14px"
  md: "28px"
  lg: "56px"
  section: "clamp(96px, 14vh, 160px)"
  gutter: "max(clamp(20px, 5vw, 72px), calc((100% - 1240px) / 2))"
  nav: "68px"
components:
  button-primary:
    backgroundColor: "{colors.aurora-cyan}"
    textColor: "{colors.night}"
    rounded: "{rounded.square}"
    padding: "13px 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.aurora-cyan-hover}"
    textColor: "{colors.night}"
  ask-card:
    backgroundColor: "rgba(6, 19, 17, 0.88)"
    textColor: "{colors.white}"
    rounded: "{rounded.square}"
    padding: "18px 20px"
  ask-question:
    backgroundColor: "rgba(245, 251, 247, 0.04)"
    textColor: "{colors.mist}"
    rounded: "{rounded.square}"
    padding: "8px 11px"
    height: "46px"
  ask-question-selected:
    backgroundColor: "rgba(21, 217, 197, 0.1)"
    textColor: "{colors.white}"
  chip:
    backgroundColor: "rgba(166, 215, 198, 0.08)"
    textColor: "{colors.white}"
    rounded: "{rounded.square}"
    padding: "6px 10px"
  tool-card:
    backgroundColor: "{colors.night-2}"
    textColor: "{colors.white}"
    rounded: "{rounded.square}"
    padding: "clamp(28px, 3.4vw, 48px)"
---

# Design System: Aurora Survival

## Overview

**Creative North Star: "Kinetic Field Signal"**

Aurora feels like dependable field equipment switched on in the hours after the signal drops. The field-manual foundation stays direct, legible, and evidence-led; square lamps of light supply motion, depth, and a memorable sense of readiness.

The page proves the product instead of describing it. The hero stands a working sample of the reviewed manual inside a real place where phones fail: a mountain lake under the Milky Way. The stage shows the real iPhone build, and every claim traces to repository evidence. There are no generic AI particles, fake dashboards, decorative chat bubbles, or invented claims.

Aurora Survival remains the flagship within the Aurora product family. A quiet header label ("An Aurora Forge Lab product") establishes the relationship, and the footer lists the studio's other products and links to Aurora Forge Lab without competing with Survival's primary story. The hero shares Aurora Forge's square-lamp grammar, so the products read as one family.

**Key Characteristics:**

- One signature motif family, the Headlamp Pixel Field, reused at every scale: the Milky Way hero, the card numerals, the Maps topography, and the footer wordmark.
- A live, offline proof of the manual above the fold.
- Huge condensed Archivo display type against calm system body text.
- One continuous night palette from hero to footer.
- Square controls, thin inset rules, an Aurora Forge viewport frame, and generous space.
- Motion that is scrubbed by scroll or answers the pointer, and is fully static on request.

## The Headlamp Pixel Field

Light on this page is made of square lamps on night. Every field is decorative (`aria-hidden`) and pauses offscreen. The small fields below the hero answer the pointer as a headlamp: where it passes, light catches and then cools back, and a tap does the same on touch. The Milky Way hero answers a click on its sky with a shooting star, and nothing else. Nothing reacts under reduced motion.

### The Milky Way hero

The hero is the photograph behind the approved trendradar-daily Milky Way animation (an alpine lake under the Milky Way, village lights along the shore, `Website/assets/hero/milky-way.webp`, 640 by 360, 48KB), drawn with that animation's treatment: its halftone and colour matching are adapted from bas3line/ascii (MIT, credited in `Website/third-party-notices.txt`). It is rendered as square lamps:

- **Square lamps, as on Aurora Forge:** every cell is a square lamp whose side is 45%, 65% or 85% of the cell (brightness in three Bayer-dithered steps by the area each lamp actually lights once drawn), rendered at device resolution, so a seam of night always shows between lamps. Unlit cells are the page's own Night.
- **Pitch:** the hero width ÷ 480, rounded, at least 3px (3px at 1440, near the GIF's own 3px cells, so its detail survives).
- **Colour:** every lamp snaps to 64 colours fitted to the photograph. The frontmatter `sky-*` tokens name one representative of each group (night, starlight, dust, the horizon's glow, village light); the full set lives in the renderer in `Website/script.js`.
- **Treatment:** the sky's existing cloud and dust contrast is lifted at three scales (gain capped at exp(0.18) up and exp(-0.66) down), and sky ink is darker where the sky is dim. For a crisp night, levels are capped at 0.7 (the GIF's 0.92) and pushed through a 1.25 power so the darks fall away, and lamp colour is a little dimmer than the GIF's ink; the village lights alone keep the GIF's full strength, so they read as points of light.
- **Framing:** the whole photograph fills the first screen, as the GIF shows it, with no enlargement; it is cropped (centred) only as far as the screen differs from 16:9. The Ask panel is Aurora Forge's 360px; the copy and the panel are vertically centred.
- **Shooting stars:** every 4 to 9 seconds a star falls on its own in the upper sky, slanting down. Clicking or tapping the sky also sends one across it from a random direction, through the point clicked (up to six at once). Text, buttons and the panel keep their clicks; nothing happens under reduced motion.
- **The living lake:** ripples travel across the lake, swaying what it reflects, more toward the near shore, and its light rises and falls with them. Each lake pixel gathers the village lights on the shore above it, so their reflections fall as columns of warm light that break into flowing dashes on the ripples.
- **A stone in the lake:** clicking or tapping the lake drops a stone in it, as on Aurora Forge's bay: three small rings spread from the point (16 cells a second, 6 cells apart, squashed for perspective, fading over 2.4 seconds), pushing the reflections aside and catching pale light on their crests. Up to eight at once.
- **A lively sky:** stars twinkle hard, each at its own pace, and one in twelve cells of open sky scintillates softly, livelier in the Milky Way's bright dust, so the whole sky shimmers as the GIF's does.
- **Legibility:** no lamps step back behind the copy or the panel (a darker box there reads as a shadow); the headline, the white lede, the availability label and the panel carry layered dark text shadows over the scene.
- **Load moment:** the canvas fades in over 1.4s once the photograph has decoded; once drawn, the hero beneath it is Night.
- **Ambient motion:** stars twinkle and the dust scintillates; the lake flows and its reflections glint continuously; a star falls now and then; at 15 fps, only while the hero is on screen, and it keeps moving while the page scrolls. The hero draws into a software canvas (`willReadFrequently`): it is rewritten from memory every frame, and fed that way a GPU canvas flashed blank during scrolling. The first screen is measured from the hero's 100svh floor, so a phone's sliding toolbar never rebuilds the canvas, and a rebuild paints at once. Each frame repaints only the cells that move (the lake, the twinkling cells and any shooting star); everything else is painted once per size.
- **Fallbacks:** reduced motion renders one still frame. Without JavaScript, the photograph itself, dimmed, fills the hero.

### The pixel field family below the hero

A low-resolution buffer is upscaled with nearest-neighbour sampling and dark 1px seams. Cells the pointer passes warm to Lamp; hidden contour cells answer in Aurora Cyan. It appears as the 5x7 numerals on the field-kit cards, the topographic panel on the Maps card, and the AURORA wordmark under the footer. The crisp pixel wildlife silhouette on the Species card belongs to the same family. These fields redraw only while dirty or warm and cap device pixel ratio at 2. Without JavaScript, the numerals and wordmark fall back to Archivo text in Aurora Cyan.

**The Square Lamp Rule.** Generated light is square lamps on Night with a visible seam, the same grammar as Aurora Forge. No soft particles, blurred blobs, or smooth gradients stand in for it.

## Colors

One continuous night palette carries every chapter, from the hero through the field kit to the footer, so scrolling never flashes to a light surface. Green-gray text steps keep reading calm.

### Primary

- **Deep Spruce:** Dark product ground and the scrollbar thumb.

### Secondary

- **Aurora Cyan:** Primary actions, nav indices, selected answers, the lit statement phrase, Ask corner ticks, and text selection. Its lighter hover step brightens buttons.
- **Aurora Blue and Violet:** Supporting light inside the Ask flow steps and pixel fields only.

### Light and signal

- **Lamp:** Headlamp warmth in pixel fields, Ask step numbers, and the availability marker.
- **Flare:** Focus outlines and limitation markers on the tool cards.

### Sky

- **Sky Night, Star, Dust, Glow, and Village:** The Milky Way hero only. They never leave the canvas.

### Neutral

- **Night and Deep:** Cinematic surfaces, unlit lamps, and the footer beneath the page.
- **Night 2:** The raised surface of the field-kit cards.
- **White, Mist, and Faint:** Text steps on night.
- **Line and Line Strong:** Translucent rules, dividers, inset frames, and disclosure structure.

**The Aurora Field Rule.** Saturated teal, blue, and violet move only inside generated light on dark surfaces and in actions. Reading surfaces remain restrained, and saturated color never replaces product evidence.

**The Cyan Action Rule.** In the hero, the photograph supplies starlight, the horizon's glow and village light, and Aurora Cyan stays the one action colour.

## Typography

**Display Font:** Archivo, self-hosted variable woff2 (OFL) from `Website/assets/fonts` (with Arial Narrow)
**Body Font:** System sans (-apple-system, SF Pro Text, Helvetica Neue)
**Label/Mono Font:** System monospace (ui-monospace, SF Mono, Menlo)

**Character:** Heavy, condensed Archivo carries the arguments; native system text keeps reading quiet on Apple devices.

### Hierarchy

- **Display:** Hero headline only. Weight 800, 78% width, balanced, sized by both viewport width and height so the hero fits short screens.
- **Headline:** Section arguments that end with a period, weight 800 at 78% width.
- **Statement:** One paragraph at weight 750 and 80% width that lights word by word.
- **Title:** The Ask panel title, the brand name, and card titles in Archivo.
- **Body:** Relaxed 1.65 line height with every measure capped in `ch` (46–56ch).
- **Label:** Small monospace only where the content behaves like data: measured facts, device metadata, source paths, citations, chips, and status.

**The Aurora Forge Scale Rule.** Type sizes follow Aurora Forge, the family's standard: hero headline clamp(52px, 6.6vw, 104px), section headlines clamp(44px, 6.6vw, 104px), tool titles clamp(40px, 4.6vw, 72px), the statement clamp(34px, min(5vw, 7.6vh), 88px), the lede clamp(17px, 1.35vw, 20px), body 18px, the Ask panel title 30px and its text 14.5px.

**The Plain Language Rule.** Let scale and weight supply authority; copy stays concrete and never performs futurism. Keep words few, as on Aurora Forge: one or two short sentences per block, leading with the most important words.

## Layout

The site uses full-width chapters aligned to a 1240px measure through one gutter token, inside a fixed 6px viewport frame (Night 2 border with a hairline inside), as on Aurora Forge. Scrolling is smoothed by Lenis (self-hosted, MIT) with Aurora Forge's settings (lerp 0.09, wheel 0.95, 1.3s anchor glides); without it, or under reduced motion, scrolling is native. The scroll story is: Milky Way hero (100svh, copy and Ask panel) → pinned statement (220vh, words light with scroll) → real-device stage → night field kit (four sticky cards that stack and recede) → founder and FAQ → footer revealed from beneath the page. Sections never overlap with negative margins.

The hero centres the copy on the left and the Ask panel on the right. At 1100px the panel flows beneath the copy and the photograph takes the band above it. At 800px the navigation becomes a controlled menu and splits stack. At 760px the tool cards stop stacking and become a plain list. At 520px actions go full width and the header family label hides. Nothing scrolls horizontally at 390px.

Motion is progressive enhancement: the complete page, including every manual answer, remains readable without JavaScript, and becomes static under reduced-motion preferences. One load moment exists: the Milky Way fades in. The only ambient motion is the hero's twinkling stars, flowing lake and falling stars, which stop offscreen. Everything else is scrubbed by scroll from one request-animation-frame loop: hero parallax and fade on wide screens, statement lighting, device rise, card stacking, the species scan line, and the footer reveal. On fine pointers, the headlamp lights the small pixel fields below the hero and the physical device tilts below five degrees. No light follows the cursor over the hero, the Ask questions, or the tool cards. No motion may replace the system cursor, scroll-jack, flash, delay content access, or imitate a loading state.

## Elevation & Depth

Depth comes from tonal layering, the photograph's own haze, the stacked cards receding (scale to 0.95, brightness to 0.9), the page lifting off the footer, and soft dark drop shadows. There are no glows on buttons or cards, and no hard offset shadows.

### Shadow Vocabulary

- **Ask panel** (`background: rgba(6, 19, 17, 0.46)`, `box-shadow: inset 0 0 0 1px var(--line-d2)`): the see-through Ask panel standing in the night, as on Aurora Forge. A dark text shadow carries its words. No backdrop blur is recomputed over the moving scene.
- **Stacked card** (`box-shadow: inset 0 0 0 1px var(--line-d2), 0 -24px 60px -40px rgba(0, 0, 0, 0.8)`): Field-kit cards stacking over the one below.
- **Page lift** (`box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6)`): The page lifting off the footer.
- **Physical device** (`box-shadow: 0 0 0 1px rgba(245, 251, 247, 0.14), 0 40px 90px -30px rgba(0, 0, 0, 0.85)`): The real iPhone capture.

**The Physical Evidence Rule.** Depth supports real product evidence; it never turns ordinary content into floating UI chrome.

**The Clear Over Motion Rule.** A surface over moving light is a thin, see-through night (46%) with a hairline frame and text shadows, never frosted glass; the light behind it thins instead. Only the header, over static content after the first scroll, uses blur.

## Shapes

Content frames and controls remain square. Thin rules and inset 1px frames establish structure; callouts are framed on all four sides, never marked with a side stripe. A 6px frame borders the viewport, and the header sits inside it. Cyan corner ticks mark the Ask panel. Small 8px squares mark availability and limitations. The app icon (9px) and iPhone silhouette (42px) alone keep their factual rounded shapes.

## Components

### Buttons

- **Shape:** Square (0).
- **Primary:** Aurora Cyan on Night, 48px tall, 13px 20px padding, system sans at weight 650.
- **Hover / Focus:** Hover brightens to the light cyan step; press nudges down 1px. Focus is a 3px Flare outline offset 4px.
- **Disclosure:** The "Contact Aurora" summary uses the same primary treatment with a plus that turns to a minus.

### Navigation

The fixed header is a three-column grid, as on Aurora Forge: the production icon and Archivo name on the left (the "An Aurora Forge Lab product" label lives in the footer), and the numbered anchors with cyan mono indices centered. The right column stays empty; GitHub is the hero's primary action. It is transparent over the hero and turns to near-opaque night (92%) after the first scroll, with no backdrop blur, which flickered over the animated hero. On narrow screens a labelled Menu toggle opens full-width ruled rows and closes with Escape.

### Ask the field manual

"Ask the field agent" is a see-through square panel, vertically centred with the copy, with cyan corner ticks. It offers two questions (safest water, and shivering and confused) as a native radio group of square tiles; the selected tile takes a cyan tint and inset frame. Each answer is the exact steps (Lamp mono numerals) and primary-source organizations of a reviewed lesson, named in `data-lesson` and enforced by the site tests; the lesson path is not shown. The card carries no warning line, to stay short. CSS `:has()` shows the chosen answer and replays a short stagger; without `:has()` or JavaScript, every answer stays visible.

### Statement

One argument about why Aurora exists, lit word by word as the reader scrolls; the payoff phrase lights in Aurora Cyan. Under reduced motion it is unpinned and fully lit.

### Product Stage

A dark split surface on a faint 48px grid pairs a ruled list of physical-build facts with the native-resolution iPhone capture, which rises into place with scroll and tilts slightly under a fine pointer.

### Field Kit

Four sticky cards on Night 2 for Ask, Manual, Maps, and Species ID. Each stacks 18px below the last and recedes as the next covers it. Each has a pixel numeral, one declarative title, one paragraph, square mono fact chips, an honest limitation note with a Flare square, and a dark visual: the Ask flow, the manual chapter index, the topographic pixel field, and the pixel wildlife scanner.

### Founder Contact

One "Contact Aurora" disclosure. Email and GitHub stay hidden until requested, then appear as two ruled, keyboard-accessible rows without JavaScript.

### Product Family Footer

The footer sits beneath the page on Deep and is revealed as the page lifts away. It repeats the brand lockup, lists the lab's other products under "More from the lab", links Aurora Forge Lab, and ends with the AURORA pixel wordmark that warms under the pointer. It stacks without overflow on narrow screens.

## Do's and Don'ts

### Do:

- **Do** use real app captures and real manual passages whenever describing product behavior.
- **Do** keep claims traceable to product documentation or repository evidence.
- **Do** render generated light as square lamps on Night, reusing the Headlamp Pixel Field rather than adding new decorative motifs.
- **Do** thin the lamps behind any text that sits over a field.
- **Do** credit adapted third-party scenes in `Website/third-party-notices.txt`.
- **Do** preserve keyboard focus, mobile readability, no-JavaScript content, and reduced motion.

### Don't:

- **Don't** add particles, glowing orbs, fake dashboards, testimonials, customer logos, metrics strips, or decorative chat bubbles.
- **Don't** turn sections into interchangeable rounded cards or oversized pills.
- **Don't** put frosted glass over moving light.
- **Don't** mark callouts with a coloured side stripe.
- **Don't** load fonts, scripts, trackers, or any other asset from a third party at runtime.
- **Don't** add fade-in-on-scroll to every block, or idle looping animation outside the hero fog.
- **Don't** publish the founder's name in page copy; use contact and profile links.
- **Don't** imply the App Store release is currently available.
