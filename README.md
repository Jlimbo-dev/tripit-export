# Export TripIt: the quick, easy way to save every trip as JSON or CSV

**What is the easiest way to export from TripIt?** TripIt has no button to export all your trips, only one trip at a time to a calendar file. This free script saves them all in one go: copy it, paste it into your browser on tripit.com, and every trip downloads as one file.

- **Quick:** one paste, instead of exporting trip by trip.
- **Easy:** nothing to install, and no code to write.
- **No password and no TripIt API key.** It runs in your own browser, where you are already signed in.
- **Everything in one file:** flights, hotels, trains, ferries, cruises and car hire.
- **Private:** your trips go to a file on your computer and nowhere else.

**[Copy the script and follow the steps](https://tripstow.com/blog/how-to-export-tripit-data?utm_source=github&utm_campaign=tripit-export)** on TripStow, or use the steps below.

## How to export all your TripIt trips

1. On a computer, open [`tripit-export.js`](tripit-export.js) and copy the whole script.
2. Open [tripit.com](https://www.tripit.com/) and sign in.
3. Open the browser console. In Chrome or Edge, press Ctrl + Shift + J on Windows, or Cmd + Option + J on a Mac.
4. Paste the script and press Enter. If Chrome stops you pasting, type `allow pasting`, press Enter, and paste again.
5. A small box in the corner shows progress. Keep the tab open: a long history takes a few minutes, then downloads as `tripit-export.json`.

## How to export TripIt to CSV or Excel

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

## Common questions

### Can I export all my trips from TripIt at once?

Yes, with this script. TripIt's own export does [one trip at a time](https://help.tripit.com/en/support/solutions/articles/103000063293-export-an-individual-trip-to-your-calendar), as a calendar file.

### Is there a TripIt API alternative?

TripIt's [public API](https://help.tripit.com/en/support/solutions/articles/103000391296-tripit-public-api) no longer takes new integrations. This script gives you your own trips as JSON, with TripIt's field names, and needs no API key.

### Can I move my TripIt trips to another app?

Yes. [TripStow](https://tripstow.com/blog/import-tripit-history?utm_source=github&utm_campaign=tripit-export) imports the file, free. See also [moving from TripIt](https://tripstow.com/blog/moving-from-tripit?utm_source=github&utm_campaign=tripit-export).

### Does it work on a phone?

No, it needs a computer. On a phone, you can [rebuild your trips from your booking emails](https://tripstow.com/blog/import-tripit-history?utm_source=github&utm_campaign=tripit-export#phone).

### Does it change or delete anything in TripIt?

No. It only reads your trips.

## Something not working?

This is a new script, and TripIt can change its website at any time. [Open an issue](https://github.com/Jlimbo-dev/tripit-export/issues) with the message you saw. Please do not paste your trips.

## Licence

[MIT](LICENSE). Made by [TripStow](https://tripstow.com?utm_source=github&utm_campaign=tripit-export), a free travel app that turns your trips into a world map and lifetime travel stats. TripIt is a trademark of its owner. TripStow is not affiliated with it.
