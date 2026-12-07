SERVER 553 COMMUNITY TOOLS — v3

DEPLOYMENT
1. Extract this ZIP.
2. Upload the four HTML files and three supporting files (common.js, hub-links.js, tools.css) together into the root of the existing GitHub repository, Melabassy/foxred553-utc-clock, branch main. Replace index.html and day-night.html.
3. Keep the existing GitHub Pages configuration. Check the four links after the new deployment finishes.
4. Do not upload the ZIP itself as a replacement for the individual files.

PAGES
index.html      Existing global UTC event clock, now four tool cards.
day-night.html  Existing live 16-minute day / 8-minute night tracker.
shield.html     Expiry, countdown, coverage, activation windows, 24/48h/custom.
speedups.html   Editable inventory, task optimizer, training time-budget planner.

DESIGN AND ASSUMPTIONS
- English, Russian, Arabic (RTL); shared zone and language selection.
- Thursday preset starts at 00:00 UTC only as an editable example. Actual weekly battle hours and platform battle duration are not verified. Default safety buffer is 15 minutes on each side.
- 24/48h shield durations are user-provided; custom durations must be confirmed in-game. No assumption that shields stack or renew. The calculator cannot detect a shield broken by game mechanics.
- Speedup rows are editable examples, not a verified complete inventory catalog. Enter actual item durations and quantities. Local storage only; no player data is sent to a server by these tools.
- Task optimizer minimizes excess item minutes and then universal minutes for bounded calculations. Larger inputs use a clearly marked approximate method. The inventory is not deducted until manually confirmed.
- Training calculator assumes full equal batches, actual displayed training duration after buffs, no natural waiting, enough resources. It provides time-budget estimates, not a per-batch item allocation. Event points use a manually entered rate and are estimates.
- Time is based on the device clock; no game API connection.
- Source for example speedups: App Store Age of Apes version notes (5-minute universal speedup): https://apps.apple.com/ae/app/age-of-apes/id1475453887 ; historic 1/5 min examples: https://flaviogaming.com/age-of-apes-how-to-quickly-finish-your-daily-quests/ .

TESTS
- JavaScript syntax checked.
- 620 optimizer cases checked against brute force, plus large inventory approximation.
- Four pages rendered and tested in Chromium using in-memory HTML, simulated URL/localStorage (direct local navigation blocked by environment policy). Checked translations, RTL, navigation link parameters, shield coverage, optimizer, manual inventory deduction and night schedule.
- GitHub publication has not been performed. Verify actual deployed links after upload.
