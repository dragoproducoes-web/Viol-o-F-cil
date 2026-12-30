# Violão Fácil infantil — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Violão Fácil into a child-friendly acoustic-guitar melody-learning app with iPhone audio and synchronized visual notes.

**Architecture:** Static GitHub Pages app using HTML, CSS and native ES modules. A pure music module owns traditional melody data and fretboard mapping; an audio module owns one long-lived Web Audio graph plus the iOS HTMLAudioElement/MediaStream route; the app module synchronizes interface and playback.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript ES modules, Node.js built-in test runner, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-30-violao-infantil-melodias-design.md`

## Global Constraints

- App for children aged 7–12; teaches single-note melodies, not chords or strumming.
- Illustration shows headstock, tuning pegs, neck, six strings, acoustic body, soundhole/rosette and bridge.
- Playable board has exactly 19 frets plus fret 0 (open string); no fret-count or alternate-tuning selector.
- Standard tuning only: E2, A2, D3, G3, B3, E4.
- Practice modes enable only the first 1, 2 or 3 strings (first/high E string first).
- Song playback highlights the same string/fret that produces each note.
- Remove rhythm/strumming UI and behavior.
- On iOS/iPadOS, route Web Audio through MediaStreamAudioDestinationNode to a real inline HTMLAudioElement; resume AudioContext and play the element only from a user gesture.
- No external runtime dependency, third-party recordings, full copyrighted lyrics, ads, accounts or analytics.

## Review Focus

- iOS Safari rejects HTMLAudioElement.play() or leaves AudioContext suspended/interrupted; show a clear retry state and retry on a later user gesture.
- Song, string-count mode or stop action changes during playback; no old timer may play a note or keep a stale highlight.
- Melody range is too wide for selected strings; transpose the entire melody without breaking intervals and remain in frets 0–19.
- Very fast consecutive touches must not create multiple AudioContexts or stuck notes.
- Small touch screens and reduced-motion settings must preserve readable labels and usable fretboard targets.

---

### Task 1: Establish failing regression tests

**Files:**
- Create: `package.json`
- Create: `tests/music.test.mjs`
- Create: `tests/audio.test.mjs`
- Create: `tests/interface.test.mjs`

**Interfaces:**
- Produces executable `npm test` and tests that define expected public interfaces for `src/music.js`, `src/audio-engine.js`, and `index.html`.

- [ ] **Step 1:** Write music tests for standard tuning values in visual order, exactly 19 playable frets plus open string, mapping to 1/2/3 enabled strings, global transposition preserving intervals, and required starter melodies.
- [ ] **Step 2:** Write audio tests with fake AudioContext, MediaStreamAudioDestinationNode and HTMLAudioElement; assert one persistent context, iOS stream routing, desktop destination routing, and resume/play on unlock.
- [ ] **Step 3:** Write interface tests for the whole-guitar SVG and named parts, exactly 19 frets, 1/2/3-string controls, melody player, and absence of rhythm/alternate-fret options.
- [ ] **Step 4:** Run `npm test` before implementation. Expected: FAIL because modules and redesigned page are absent.
- [ ] **Step 5:** Commit tests as `test: define child melody learning behavior`.

### Task 2: Implement music model and melody mapping

**Files:**
- Create: `src/music.js`
- Test: `tests/music.test.mjs`

**Interfaces:**
- Exports `STRING_OPEN_MIDI` in visual order, first/high E4 through sixth/low E2: `[64,59,55,50,45,40]`; exports `SONGS` and `mapMelodyToPositions(notes, stringCount, maxFret = 19)`.
- `mapMelodyToPositions` returns `{ transposeSemitones, positions }`. Each position is `{ midi, stringIndex, fret, noteName }`; stringIndex 0 is the first/high E string. It throws for invalid string counts or unplayable ranges.

- [ ] **Step 1:** Run the music test file and capture its current failure.
- [ ] **Step 2:** Implement the eight requested traditional/public-domain melodies as note/duration arrays, without lyric text.
- [ ] **Step 3:** Implement a single global transposition and position selection within frets 0–19, using only string indexes 0 through stringCount-1.
- [ ] **Step 4:** Run `node --test tests/music.test.mjs`. Expected: all music tests pass.
- [ ] **Step 5:** Commit as `feat: add traditional melody library and guitar mapping`.

### Task 3: Implement iOS-safe audio engine

**Files:**
- Create: `src/audio-engine.js`
- Test: `tests/audio.test.mjs`

**Interfaces:**
- Export `GuitarAudio` with `unlock()`, `playNote(midi, durationSeconds, velocity = 0.7)`, `stopAll()`, `getState()`, and `destroy()`.
- Constructor accepts optional injected `AudioContextClass`, `audioElement`, and `isIOS` for deterministic tests.

- [ ] **Step 1:** Run audio tests and capture their current failure.
- [ ] **Step 2:** Implement one long-lived AudioContext, master gain and plucked-note synthesis.
- [ ] **Step 3:** On iOS, connect master gain to MediaStreamAudioDestinationNode and assign its stream to the supplied HTMLAudioElement; start `audioElement.play()` and `context.resume()` synchronously during unlock.
- [ ] **Step 4:** On desktop, connect master gain to `context.destination`; handle suspended/interrupted state and expose play rejection.
- [ ] **Step 5:** Run `node --test tests/audio.test.mjs`. Expected: all audio tests pass.
- [ ] **Step 6:** Commit as `fix: route iOS guitar audio through inline media element`.

### Task 4: Build the visual teaching interface

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `src/app.js`
- Test: `tests/interface.test.mjs`

**Interfaces:**
- `index.html` provides `#song-list`, `#guitar-map`, `#fretboard`, `#string-modes`, `#play-song`, `#stop-song`, `#sound-status`, and an inline `<audio id="ios-audio" playsinline>`.
- `src/app.js` imports `SONGS`, `mapMelodyToPositions`, and `GuitarAudio`; renders the 0–19 board; plays a song and synchronizes current position; stops prior playback on every song/mode/stop change.

- [ ] **Step 1:** Run interface tests and capture their current failure.
- [ ] **Step 2:** Implement the complete acoustic-guitar SVG and responsive "Oficina do Som" layout.
- [ ] **Step 3:** Implement song selection, listen/stop playback, current-note labels, synchronized string/fret glow and manual touch playback.
- [ ] **Step 4:** Implement 1/2/3-string practice controls; attenuate and disable other strings and remap the entire selected melody.
- [ ] **Step 5:** Remove old rhythms, strumming patterns, Drop D and fret-count selection.
- [ ] **Step 6:** Run `npm test` and `npm run check`. Expected: all tests pass and all modules parse.
- [ ] **Step 7:** Commit as `feat: rebuild guitar learning interface for children`.

### Task 5: Review, verify and publish

**Files:**
- Review all new files and tests.
- Merge feature branch into `main`, then verify GitHub Pages deployment.

- [ ] **Step 1:** Inspect the full diff against original main; verify no rhythm UI remains and no unrequested dependency was introduced.
- [ ] **Step 2:** Re-run `npm test`, `npm run check`, and a static HTML smoke test.
- [ ] **Step 3:** Self-review keyboard/touch behavior, sound lifecycle, timer cleanup, responsive layout, semantic labels and reduced motion.
- [ ] **Step 4:** Create and merge a pull request only after checks pass.
- [ ] **Step 5:** Verify the GitHub Pages workflow concludes with `success`, then request the public URL and confirm the deployed page responds.
- [ ] **Step 6:** Report automated verification separately from the physical iPhone Safari test, which requires a real device.

## Final verification commands

- `npm test`
- `npm run check`
- `git diff --check` (when a local Git checkout is available)
- GitHub Actions run for the merge commit: conclusion `success`
