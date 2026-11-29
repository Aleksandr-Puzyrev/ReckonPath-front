# 0074. Launch achievements

Date: 2026-11-28. Answered by: developer.

The first release contains the 18 achievements defined in
[achievements.json](../backend-handoff/achievements.json), with 710 XP in total.
Players claim each reward once. The release uses the existing achievement API
under decision 0067. Profile badge selection stays deferred.

Create one draft per JSON object in the achievements admin form. Verify progress,
the XP grant, and a repeated claim on a test account before publishing.

1. Publish 13 achievements for campaign, arena, and daily play.
2. Publish «Звёздный максимум» after all 100 campaign levels are available and
   the server can count 300 campaign stars.
3. Publish each of the four event achievements when enough event maps are
   available for its threshold.
