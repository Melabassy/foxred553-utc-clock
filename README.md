# Server 553 · Community Tools

Independent, multilingual tools made by Fox Red and the Server 553 community for Age of Apes players.

**Live:** https://melabassy.github.io/foxred553-utc-clock/

- UTC Event Clock and personal event planner: convert dates and times, save events locally and export calendar files.
- Day & Night: 16-minute day / 8-minute night cycle, with UTC and local schedules.
- Shield Calculator: 24-hour, 48-hour and custom protection windows.
- Speedup Calculator: inventory, task planning and training calculations.
- Gene Farming: compare AP efficiency, gene bonuses and available reward evidence.

English, Russian and Arabic supported. Pages are static and can be served using GitHub Pages without a build step.

## Data and privacy

The tools use the device clock, browser time-zone data and player-reported game data. They do not connect to the game server or track players' activity. Personal events and settings are stored in the browser; clearing site data removes them. Calendar exports are standard .ics files that users can import into their own calendar. Notifications are managed by the calendar app, not this site.

## Development

Run `python3 -m http.server 8000` from the repository root and open http://localhost:8000/. Preserve the existing page URLs, shared language and time-zone preferences, and farming source data when updating the UI.

Farming report evidence and caveats are maintained in `farming-data.json` and its inline mirror in `farming.html`. Do not infer unknown rewards or change AP costs without evidence.
