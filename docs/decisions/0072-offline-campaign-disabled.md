# 0072. Offline campaign temporarily disabled

Date: 2026-11-28. Answered by: developer. Temporarily suspends offline campaign from decision 0069.

1. Hide the offline campaign panel and the maintenance action to play offline. Disable direct access to offline campaign and automatic fallback from online campaign.
2. Suspend automatic pack downloads and attempt synchronization. Retain the implementation and stored packs, keys, and attempts.
3. Keep existing connectivity handling for the rest of the application. Playing by code and editor tryout remain available as before.

The client controls these entry points with `IS_OFFLINE_CAMPAIGN_ENABLED`.
