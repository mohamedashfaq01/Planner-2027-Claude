---
# gstack: design-md-format=spec
name: My 2027 Life Planner
description: Frosted glass over a softly glowing sky that follows the five prayers, with illustrated scenes framed in pointed arches.
colors:
  background: "#3a1f45"
  background-fajr: "#1a1c52"
  background-dhuhr: "#07344f"
  background-asr: "#3a1f45"
  background-maghrib: "#2f1445"
  background-isha: "#0c1546"
  surface: "rgba(255,255,255,0.10)"
  surface-inner: "rgba(255,255,255,0.09)"
  border: "rgba(255,255,255,0.26)"
  text: "#ffffff"
  text-muted: "#d5dcf7"
  primary: "#ffffff"
  on-primary: "#0c1546"
  accent: "#ffd98c"
typography:
  display:
    fontFamily: Reem Kufi
    fontWeight: 700
    fontSize: 64px
  title:
    fontFamily: Reem Kufi
    fontWeight: 600
    fontSize: "clamp(30px, 3.6vw, 46px)"
    lineHeight: 1.12
  heading:
    fontFamily: Reem Kufi
    fontWeight: 600
    fontSize: 22px
  body:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    lineHeight: 1.5
  label:
    fontFamily: Hanken Grotesk
    fontSize: 14.5px
  quran:
    fontFamily: Amiri Quran
    fontSize: "clamp(30px, 3.1vw, 44px)"
    lineHeight: 2
  urdu:
    fontFamily: Noto Nastaliq Urdu
    fontSize: 22px
    lineHeight: 2.3
rounded:
  sm: 16px
  lg: 26px
  full: 99px
spacing:
  sm: 12px
  md: 20px
  lg: 26px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
  check-row:
    backgroundColor: "{colors.surface-inner}"
    rounded: "{rounded.sm}"
---

# Design System: My 2027 Life Planner

Status: APPROVED by the owner on 2026-12-25, from `docs/designs/prototype-glass-arches.html`.

## Overview

Opening the planner should feel calm, beautiful and motivating. Glass panels float over a glowing sky, the greeting is "Assalamu alaikum", and every habit and goal is a small illustrated scene that comes to life as progress is made. Few things per screen, each made with care.

The glass and side-menu idea was inspired by Vibha Ramprakash's 2027 planner, which is for noncommercial use only. All code and artwork here are original; never copy its code, text or pictures.

## Colors

- **The current prayer sets the mood.** Each prayer changes one background and three soft glows. Panels are see-through, so everything follows.
- **Lantern gold** marks what is done, lit or sacred: lanterns, finished stars, Arabic and Urdu text. It is the only accent, except on the Habits grid, where each habit has its own color.
- White is for the main action and the selected tab.
- Missed days are plain clay tiles or outlined stars. Never red, crosses or broken-streak messages.
- Text contrast is at least 4.5:1 against the brightest part of the sky behind it. Check all five prayer colors.

## Typography

Reem Kufi for headings and large glowing numbers, Hanken Grotesk for everything else. Amiri Quran is only for Qur'an and hadith in Arabic, and Noto Nastaliq Urdu only for shairi. All ship with the app for offline use. Normal capitalization everywhere.

## Layout

- **Laptop:** side menu on the left, content in a 12-column grid with varied panel widths.
- **Phone:** one column with bottom navigation. Every tab must fit at 320px wide with no sideways scrolling.
- One clear focus per screen. Leave something out before making it smaller.

## Components

- **Five arches** (Home): one per prayer, each with its own sky. Marking a prayer lights its lantern.
- **Scene:** one drawing function that takes progress from 0 to 1, framed in a pointed arch.
- **Check row:** an eight-point star that turns gold and rotates when done.
- **Examples:** up to three in an empty section, with dashed outlines or a plus sign so they never look like saved items.
- **Habits grid:** each habit is a string of beads, one per day, under a row of small arches. A done day is a solid glowing bead and an open day is a ring, so it never depends on color alone. Fridays are gold and today's arch is lit. On touch screens the days slide sideways inside the panel and open at today.
- **Year wall:** 365 tiles. A fuller day is more ornate, so strength never depends on color alone.
- **Tap areas** are at least 44px on touch screens. With a mouse, the habit beads may be 24px across.
- **Focus:** a 3px gold outline.

## Motion

- Sky color changes over about a second. Scenes ease toward their new progress.
- Scenes at rest redraw only a few times a second, to save battery.
- The greeting's smiling star pops in, hops once, then tilts and blinks for half a minute before resting. A tap makes it hop again. It is the only character in the app.
- With reduced motion turned on, changes are immediate and scenes stay still.

## Respect

- Qur'an and hadith always show their source and translator. Arabic is never decorative filler or invented.
- Prayers are never scored, ranked or counted as a percentage.
- No figures of people in the artwork.

## Do and Don't

- Do let one large scene lead each screen.
- Do keep words plain, warm and short.
- Don't add emoji (the smiling star is drawn in the app's own style), confetti, badges or streak warnings.
- Don't fill a screen with identical cards.
