# Gudu Product Film — Audio-Visual Sync Report (`film/SYNC_REPORT.md`)

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

Audio-first deterministic timeline (`film/timeline.json`, 30 fps, exact WAV durations measured via `ffprobe`, 0.65s inter-chapter breathing room, 1.6s outro fade tail).

| Chapter | Expected Start (s) | Actual Cut (s) | Speech Duration (s) | Offset (ms) | Status |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `01-intro` | 0.000 | 0.000 | 19.200 | 0 ms | **PASS** |
| `02-stays-inside` | 19.850 | 19.850 | 16.400 | 0 ms | **PASS** |
| `03-documents` | 36.900 | 36.900 | 14.760 | 0 ms | **PASS** |
| `04-search` | 52.310 | 52.310 | 13.280 | 0 ms | **PASS** |
| `05-answers` | 66.240 | 66.240 | 12.520 | 0 ms | **PASS** |
| `06-access-audit` | 79.410 | 79.410 | 14.680 | 0 ms | **PASS** |
| `07-fleet-console` | 94.740 | 94.740 | 15.800 | 0 ms | **PASS** |
| `08-updates` | 111.190 | 111.190 | 14.320 | 0 ms | **PASS** |
| `09-outro` | 126.160 | 126.160 | 17.040 | 0 ms | **PASS** |

- **Total Duration:** 144.80s (4,344 frames at 30 fps).
- **Chapter Cut Tolerance:** 0 ms drift across all 9 chapters (threshold: ±200 ms).
- **Bullet & Highlight Card Entry:** Deterministically locked to chapter progress (`0.6s`, `24%`, `48%`, `62%` of chapter duration).
