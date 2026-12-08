# Gudu — Product Film Pipeline (`film/`)

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

## Audio Settings
- **Voiceover:** Manus TTS (`generate_speech`), voice `en-in-advisor-8` (Indian English, warm and engaging), `language_code: en-IN`, delivery style `"warm, calm, confident"`.
- **Music Bed:** Manus Music (`generate_music`), 76 BPM D major minimalist corporate ambient (felt piano, soft synth pads, zero percussion), mixed continuously at −13 dB under speech.
- **Mastering:** Loudness normalized via FFmpeg `loudnorm=I=-16.5:TP=-1.5:LRA=11` with a 1.5s fade-out at the end.

## Visual Specification
- **Resolution & Rate:** 1920 × 1080 at 30 fps (`gudu-product-film-1080p.mp4` + `gudu-product-film-1080p.webm`), plus 1280 × 720 (`gudu-product-film-720p.mp4`).
- **Persistent Watermark:** `mydesignnexus` / `mydesignnexus.in` badge (`192 × 52`, `#18295C`, 24 px from bottom-right) rendered on every frame of the main film and all 7 guide clips.
- **Poster:** Captured from Intro at `t = 5.0s` (`poster.webp`) once the deep-indigo callout card is visible.

## Re-running
```bash
python3 film/render_film.py
```
