# 0079. Screen spacing and achievements

Date: 2026-12-05. Asked by: client layout and achievements redesign. Answered by: developer.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | How much bottom spacing do screens need? | Allow at least 24 pt below the last element in addition to bottom safe area and the floating tab bar where present. Full-screen gameplay and matches need system clearance without the extra 24 pt. | Part 4 §1 |
| 2 | How should the first-map editor respect system UI? | Place the tutorial header below the top safe area. | Part 4 §1.4, 0037 |
| 3 | Where should the achievements list appear? | Show a compact preview and an All link in the profile. Open the full list on a separate screen with two columns, conditions, progress and reward claims. | Design 23.1, 23.5, 0067 #4 |
