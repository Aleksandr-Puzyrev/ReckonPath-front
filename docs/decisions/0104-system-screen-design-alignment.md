# 0104. System screen design alignment

Date: 2026-12-12. Answered by: developer.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Show the sonar sweep on full and arena ban screens, maintenance and forced update. Respect reduced motion. Show the version and recommendation on the soft update sheet. Its download size and feature list need release metadata. | Design 28.1–28.4, decisions 0014 #12, 0049 #2–3, 0058 #11, and 0072 |
| 2 | For a render error caught by the root route, show its public API error code, HTTP status, or the generic `APP_RUNTIME_ERROR` code. Restart the app with its current bundle and retry the root route if the reload fails. Display the code and restart action for all players. | Design 28.5, Part 4 §12.4, developer confirmation |
| 3 | Show the existing support form for signed-in players. Omit the report acknowledgement from the design. | Developer confirmation, decision 0064 #1 |
