# TripIt export: save every TripIt trip as JSON or CSV

A free script that exports **all your TripIt trips at once**. Run it in your browser on tripit.com and your flights, hotels, trains, ferries, cruises and car hire download as one JSON file, which you can turn into a CSV for Excel or Google Sheets.

- **No password:** it runs in your own browser, where you are already signed in to TripIt.
- **No API key:** TripIt's public API is closed to new integrations. You do not need it.
- **Private:** your trips go to a file on your computer and nowhere else.
- **Nothing to install.**

Made by [TripStow](https://tripstow.com?utm_source=github&utm_campaign=tripit-export), a free travel app that turns your trips into a world map and lifetime travel stats.

## How to export your TripIt trips

1. On a computer, open [`tripit-export.js`](tripit-export.js) and copy the whole script.
2. Open [tripit.com](https://www.tripit.com/) and sign in.
3. Open the browser console. In Chrome or Edge, press Ctrl + Shift + J on Windows, or Cmd + Option + J on a Mac.
4. Paste the script and press Enter. If Chrome stops you pasting, type `allow pasting`, press Enter, and paste again.
5. Your trips download as `tripit-export.json`.

The same steps, with a copy button: [Export your TripIt trips](https://tripstow.com/blog/how-to-export-tripit-data?utm_source=github&utm_campaign=tripit-export).

## Turn it into a CSV

Choose the file on [the export page](https://tripstow.com/blog/how-to-export-tripit-data?utm_source=github&utm_campaign=tripit-export#csv). The conversion runs in your browser and the file is not uploaded. You get one row per booking.

## What is in the file

| Saved | Left out |
|---|---|
| Flights, hotels, trains, ferries, coaches, cruises and car hire | Traveller names |
| Restaurants, activities and parking (JSON only) | Notes |
| Dates, times, places and booking references | Prices |
| Terminals, gates, seats and aircraft, where TripIt has them | Links |

Fields keep TripIt's own names. See a made-up example as [JSON](examples/tripit-export.json) and [CSV](examples/tripit-export.csv).

## Use your trips

- **See them on a map:** import the file into [TripStow](https://tripstow.com/blog/import-tripit-history?utm_source=github&utm_campaign=tripit-export), free.
- **Ask ChatGPT or Claude about them:** import them, then connect the [TripStow MCP server](https://github.com/Jlimbo-dev/tripstow-mcp).
- **Build your own thing:** it is plain JSON.

## Something not working?

This is a new script, and TripIt can change its website at any time. [Open an issue](https://github.com/Jlimbo-dev/tripit-export/issues) with the message you saw. Please do not paste your trips.

## Licence

[MIT](LICENSE). TripIt is a trademark of its owner. TripStow is not affiliated with it.
