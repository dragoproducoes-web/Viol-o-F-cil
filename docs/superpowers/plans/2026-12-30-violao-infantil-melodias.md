# Violão Fácil infantil — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Violão Fácil into a child-friendly acoustic-guitar melody-learning app with iPhone audio and synchronized visual notes.

**Architecture:** Static GitHub Pages app using HTML, CSS and native ES modules. A pure music module owns the public-domain/traditional melody data and position mapping; an audio module owns one long-lived Web Audio graph plus the iOS HTMLAudioElement/MediaStream route; the app module synchronizes the interface and playback.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript ES modules, Node.js built-in test runner, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-30-violao-infantil-melodias-design.md`

## Global Constraints

- The app is for children aged 7–12 and teaches single-note melodies, not chords or strumming.
- The instrument illustration must show headstock, tuning pegs, neck, six strings, acoustic body, soundhole/rosette and bridge.
- The playable board contains exactly 19 frets plus fret 0 (open string); no fret-count or alternate-tuning selectors.
- Standard tuning only: E2, A2, D3, G3, B3, E4.
- Practice modes enable the first 1, 2 or 3 strings only.
- The song player highlights the same string/fret that produces each note.
- Remove all rhythm/strumming UI and behavior.
- On iOS/iPadOS, route Web Audio through MediaStreamAudioDestinationNode to a real inline HTMLAudioElement; resume AudioContext and play the element only from a user gesture.
- No external runtime dependency, third-party audio recording, full copyrighted lyrics, ads, accounts or analytics.

## Review Focus

- iOS Safari rejects HTMLAudioElement.play() or leaves AudioContext suspended/interrupted; the app must show a clear retry state and retry on a later user gesture.
- A song, string-count mode or stop action changes during playback; no old timer may play a note or keep a stale highlight.
- A melody's range is too wide for the selected number of strings; mapping must transpose the entire melody without breaking intervals and remain in frets 0–19.
- Very fast consecutive touches must not create multiple AudioContexts or overlapping stuck notes.
- Small touch screens and reduced-motion settings must preserve readable labels and usable fretboard targets.

---

### Task 1: Establish failing regression tests

**Files:**
- Create: `package.json`
- Create: `tests/music.test.mjs`
- Create: `tests/audio.test.mjs`
- Create: `tests/interface.test.mjs`

**Interfaces:**
- Produces: executable `npm test` and tests that define the expected public interfaces for `src/music.js`, `src/audio-engine.js`, and `index.html`.

- [ ] **Step 1: Write music tests** for standard tuning values, exactly 19 playable frets plus open string, mapping notes to 1/2/3 enabled strings, octave-preserving transposition, and presence of the requested starter melodies.
- [ ] **Step 2: Write audio tests** using fake AudioContext, MediaStreamAudioDestinationNode and HTMLAudioElement objects; assert one persistent context, iOS stream routing, direct desktop output, and resume/play initiated on unlock.
- [ ] **Step 3: Write interface tests** asserting the whole-guitar SVG and its named parts, exactly 19 frets, 1/2/3 string controls, melody player and absence of rhythm section/alternate fret options.
- [ ] **Step 4: Run `npm test`** before implementation. Expected: FAIL because the modules and redesigned page are not present.
- [ ] **Step 5: Commit tests** with message `test: define child melody learning behavior`.

### Task 2: Implement music model and melody mapping

**Files:**
- Create: `src/music.js`
- Test: `tests/music.test.mjs`

**Interfaces:**
- Exports `STRING_OPEN_MIDI` (six MIDI values in low-to-high guitar order), `SONGS`, and `mapMelodyToPositions(notes, stringCount, maxFret = 19)`.
- `mapMelodyToPositions` returns an object with a single global transposition and one entry per input note: `{ midi, stringIndex, fret, noteName }`; stringIndex 0 is the first/high E string. It throws for invalid string counts or unplayable ranges.

- [ ] **Step 1: Run the music test file** to capture its current failure.
- [ ] **Step 2: Implement** the eight requested traditional/public-domain melodies as note/duration arrays, without lyric text.
- [ ] **Step 3: Implement** whole-melody transposition and position selection within frets 0–19 using only string indexes 0 through stringCount-1.
- [ ] **Step 4: Run `node --test tests/music.test.mjs`**. Expected: all music tests pass.
- [ ] **Step 5: Commit** `feat: add traditional melody library and guitar mapping`.

### Task 3: Implement iOS-safe audio engine

**Files:**
- Create: `src/audio-engine.js`
- Test: `tests/audio.test.mjs`

**Interfaces:**
- Export class `GuitarAudio` with `unlock()`, `playNote(midi, durationSeconds, velocity = 0.7)`, `stopAll()`, `getState()`, and `destroy()`.
- Constructor accepts optional injected `AudioContextClass`, `audioElement`, and `isIOS` values for deterministic tests.

- [ ] **Step 1: Run the audio tests** to capture their current failure.
- [ ] **Step 2: Implement** one long-lived AudioContext, master gain and plucked-note synthesis.
- [ ] **Step 3: On iOS**, connect master gain to MediaStreamAudioDestinationNode and assign its stream to the supplied HTMLAudioElement; start `audioElement.play()` and `context.resume()` synchronously during the unlock gesture.
- [ ] **Step 4: On desktop**, connect master gain to `context.destination`; handle suspended/interrupted state and play rejection without hiding the error.
- [ ] **Step 5: Run `node --test tests/audio.test.mjs`**. Expected: all audio tests pass.
- [ ] **Step 6: Commit** `fix: route iOS guitar audio through inline media element`.

### Task 4: Build the visual teaching interface

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `src/app.js`
- Test: `tests/interface.test.mjs`

**Interfaces:**
- `index.html` provides `#song-list`, `#guitar-map`, `#fretboard`, `#string-modes`, `#play-song`, `#stop-song`, `#sound-status`, and an inline `<audio id="ios-audio" playsinline>`.
- `src/app.js` imports `SONGS`, `mapMelodyToPositions`, and `GuitarAudio`; renders the 0–19 board; plays a song and synchronizes current position; stops the previous playback on every song/mode/stop change.

- [ ] **Step 1: Run the interface tests** to capture their current failure.
- [ ] **Step 2: Implement** the complete acoustic-guitar SVG and the "Oficina do Som" responsive layout.
- [ ] **Step 3: Implement** song selection, listen/stop playback, current-note labels, synchronized string/fret glow and touch playback.
- [ ] **Step 4: Implement** the 1/2/3-string practice controls; attenuate and disable other strings and remap the entire selected melody.
- [ ] **Step 5: Remove** old rhythms, strumming patterns, Drop D and fret-count selection.
- [ ] **Step 6: Run `npm test` and `npm run check`**. Expected: all tests pass and all modules parse successfully.
- [ ] **Step 7: Commit** `feat: rebuild guitar learning interface for children`.

### Task 5: Review, verify and publish

**Files:**
- Review: all new files and tests.
- Publish: merge feature branch into `main`, then GitHub Pages workflow.

- [ ] **Step 1: Inspect the full diff** against the original main commit; verify no old rhythm UI remains and no unrequested dependencies were introduced.
- [ ] **Step 2: Re-run** `npm test`, `npm run check`, and a static HTML validation/smoke test.
- [ ] **Step 3: Self-review** the full code for keyboard/touch behavior, sound lifecycle, timer cleanup, responsive layout, semantic labels and reduced motion.
- [ ] **Step 4: Create and merge a pull request** only after checks pass.
- [ ] **Step 5: Verify** the GitHub Pages workflow's final conclusion is `success`, then request the public URL and confirm the deployed page responds.
- [ ] **Step 6: Report** what is live and explicitly separate automated verification from the physical iPhone Safari test, which requires a real device.

## Final verification commands

- `npm test`
- `npm run check`
- `git diff --check` (when a local Git checkout is available)
- GitHub Actions run for the merge commit: conclusion `success`
