# 0103. Settings design alignment

Date: 2026-12-12. Task: design alignment of Settings.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Show the current sound and music percentages in the row headers. Use a full-width gradient track and a white slider thumb. | Design 25.1–25.2, decision 0040 #1 |
| 2 | In builds with push delivery, check notification authorization on entry and after returning from system settings. When delivery is blocked, show the warning above the channel rows and disable changes to those channels. The push delivery switch remains the app entry point for requesting permission. | Design 25.3, Part 4 §12.1, decision 0080 #6 |
