# Violão Fácil — implementação de músicas, modo livre e acordes

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development. Steps use checkbox syntax.

**Goal:** Expand the children's guitar app with 24+ songs, free play on six strings, and a 24-chord dictionary.
**Architecture:** Preserve static HTML/CSS/ES modules. music.js owns melodies and mapping, chords.js owns triad shapes, audio-engine.js retains persistent Web Audio/iOS routing, and app.js handles view state.
**Tech Stack:** HTML, CSS, JavaScript modules, Node built-in test runner, GitHub Actions and GitHub Pages.
**Spec:** docs/superpowers/specs/2026-12-30-violao-livre-acordes-design.md

## Global Constraints
- Six strings in standard tuning E2–A2–D3–G3–B3–E4, displayed high-to-low.
- Exactly fret 0 plus frets 1–19.
- Song mode uses 1, 2 or 3 high strings; free mode uses all six.
- No rhythm/strumming section, no external runtime dependencies.
- iOS audio retains explicit gesture unlock and inline media stream route.

## Review Focus
- Song mapping preserves intervals and rests in all three modes.
- Free mode does not inherit the song mode's string restriction.
- Each chord contains its root, major/minor third and perfect fifth.
- Chord diagrams match the six-string finger positions.
- Playback changes and page teardown stop old sources and timers.

## Tasks
### Task 1 — Model and tests
- [x] Expand the song library to 24+ traditional melodies.
- [x] Add 12 roots × major/minor chord definitions and finger/barre metadata.
- [x] Add tests for mapping, triad pitch classes and navigation.

### Task 2 — Interface
- [x] Add Músicas, Violão Livre and Acordes views.
- [x] Enable all six strings in free mode, frets 0–19.
- [x] Replace the malformed guitar illustration with a proportioned acoustic-guitar SVG.
- [x] Add chord diagrams, fretboard highlighting, finger guidance and chord playback.

### Task 3 — Verification
- [ ] Confirm the newest GitHub Actions run passes npm test and npm run check.
- [ ] Review the full diff and validate chord fingering pedagogy.
- [ ] Create a pull request after checks pass.
- [ ] Merge and verify GitHub Pages; iPhone physical test remains manual.

## Known limitation
Chord shapes are generated from movable E/A major and minor forms. The pitch-class tests validate triads, but a guitarist should review practical fingerings before treating the dictionary as a definitive teaching reference.