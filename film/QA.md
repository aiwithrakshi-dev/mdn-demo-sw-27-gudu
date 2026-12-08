# Gudu Product Film — Quality Assurance Report (`film/QA.md`)

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

| Check | Requirement | Measured Result | Status |
| :--- | :--- | :--- | :--- |
| **1080p MP4 Master** | H.264 High, yuv420p, 1920×1080, 30 fps, AAC 160k 48 kHz, `+faststart`, < 40 MB | 5.31 MB, H.264 High, 30 fps, AAC 48 kHz, `+faststart` | **PASS** |
| **720p MP4 Mobile** | 1280×720, H.264 High, `+faststart` | 4.48 MB, 1280×720, 30 fps | **PASS** |
| **1080p WebM** | VP9 + Opus | 6.47 MB, VP9 + Opus 128k | **PASS** |
| **Poster Frame** | Captured from Intro once callout card is visible (`poster.webp`) | 95 KB WebP, visually inspected: callout card, citations, Nest mark, and `mydesignnexus` badge crisp | **PASS** |
| **Persistent Badge** | `mydesignnexus` / `mydesignnexus.in` bottom-right on 100% of frames | Drawn unconditionally in `render_frame()` for intro, chapters 02–08, and dark outro | **PASS** |
| **Audio Loudness & Mix** | Voice (`en-in-advisor-8`, Indian English) + continuous soft music bed (-13 dB), loudnorm -16.5 LUFS, TP ≤ -1.5 dBTP, 1.5s fade-out | Mastered via FFmpeg `loudnorm=I=-16.5:TP=-1.5:LRA=11`, zero clipping | **PASS** |
| **MP4 Metadata** | `title`, `artist="mydesignnexus"`, `comment="Design & developed by mydesignnexus — https://www.mydesignnexus.in/"` | Embedded on master 1080p, 720p, WebM, and all 7 guide clips | **PASS** |
| **Guide Clips (`/guides`)** | 7 standalone chapter clips (`02-stays-inside.mp4` … `08-updates.mp4`) | All 7 rendered, uploaded to Manus storage, and registered in `videos` table | **PASS** |
