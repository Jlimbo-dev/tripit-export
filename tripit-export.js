(async () => {
  // TripStow's free TripIt export. Runs in your browser only: nothing is sent to TripStow.
  if (!/(^|\.)tripit\.com$/.test(location.hostname)) {
    alert("Open tripit.com and sign in first, then paste this again.");
    return;
  }
  const log = (text) => console.log("[TripIt export] " + text);
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const token = (document.cookie.match(/(?:^|; )it_(?:wa_)?csrf=([^;]+)/) || [])[1] || "";
  const headers = { Accept: "application/json", "X-Requested-With": "XMLHttpRequest" };
  if (token) headers["x-csrf-token-wa"] = token;

  const get = async (path) => {
    for (let tries = 0; ; tries++) {
      const res = await fetch(path, { credentials: "same-origin", headers }).catch(() => null);
      if (res && res.ok) return res.json();
      const busy = !res || res.status === 429 || res.status >= 500;
      if (!busy || tries >= 3) throw Object.assign(new Error("TripIt answered " + (res ? res.status : "nothing")), { status: res ? res.status : 0 });
      await wait(2000 * (tries + 1));
    }
  };

  // Only what a travel history needs. Names, notes, prices and links stay behind.
  const KEEP = new Set(("Trip,AirObject,LodgingObject,CarObject,RailObject,TransportObject,CruiseObject,ActivityObject,RestaurantObject,ParkingObject,Segment," +
    "StartDateTime,EndDateTime,Address,StartLocationAddress,EndLocationAddress,StartStationAddress,EndStationAddress,LocationAddress," +
    "id,uuid,display_name,start_date,end_date,date,time,timezone,address,addr1,addr2,city,state,zip,country," +
    "supplier_name,supplier_conf_num,booking_site_conf_num,confirmation_num,start_airport_code,start_airport_name,start_city_name,start_terminal,start_gate," +
    "end_airport_code,end_airport_name,end_city_name,marketing_airline,marketing_airline_code,marketing_flight_number,operating_airline,operating_airline_code,operating_flight_number," +
    "aircraft,aircraft_display_name,seats,service_class,start_location_name,end_location_name,location_name,start_station_name,end_station_name," +
    "carrier_name,train_number,coach_number,detail_type_code,vehicle_description,ship_name").split(","));
  const tidy = (v) => Array.isArray(v) ? v.map(tidy) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k]) => KEEP.has(k)).map(([k, x]) => [k, tidy(x)])) : v;

  log("Finding your trips. This can take a minute.");
  const found = new Map();
  try {
    for (const past of ["false", "true"]) {
      for (let page = 1; page <= 200; page++) {
        let data;
        try {
          data = await get("/api/v2/list/trip?exclude_types=weather&traveler=true&past=" + past + "&page_size=100&page_num=" + page);
        } catch (e) {
          if (page > 1 && (e.status === 400 || e.status === 404)) break;
          throw e;
        }
        const before = found.size;
        for (const t of list(data.Trip || data.trips)) {
          const key = String(t.uuid || t.id || "");
          if (key) found.set(key, t);
        }
        if (found.size === before || (data.max_page && page >= Number(data.max_page))) break;
      }
    }
  } catch (e) {
    const signedOut = e.status === 401 || e.status === 403;
    alert(signedOut ? "TripIt says you are signed out. Sign in to tripit.com, then paste this again." : "TripIt did not send your trips (" + e.message + "). Nothing was saved. Try again in a few minutes.");
    return;
  }
  if (!found.size) {
    alert("TripIt returned no trips. Check you are signed in to the right TripIt account, then paste this again.");
    return;
  }

  // Four at a time, as TripIt takes a few seconds to open each trip. No pause between them: browsers slow
  // pauses to one a minute in a tab left in the background.
  const queue = [...found.values()];
  const saved = [];
  const missed = [];
  const title = document.title;
  let next = 0;
  let done = 0;
  const work = async () => {
    while (next < queue.length) {
      const i = next++;
      const t = queue[i];
      try {
        const path = t.uuid ? "uuid/" + encodeURIComponent(t.uuid) : "id/" + encodeURIComponent(t.id);
        const full = await get("/api/v2/get/trip/" + path + "/include_objects/true?exclude_types=weather");
        saved[i] = tidy({ ...full, Trip: list(full.Trip)[0] || t });
      } catch {
        missed.push(t.display_name || t.start_date || "A trip");
      }
      done++;
      log("Trip " + done + " of " + queue.length);
      document.title = done + " of " + queue.length + " trips";
    }
  };
  log("Found " + queue.length + " trips. Keep this tab open while they are saved.");
  await Promise.all([work(), work(), work(), work()]);
  document.title = title;
  const trips = saved.filter(Boolean);
  if (!trips.length) {
    alert("TripIt listed your trips but would not open them. Nothing was saved. Try again in a few minutes.");
    return;
  }

  const file = new Blob([JSON.stringify({ tripstow_tripit_export: 1, exported_at: new Date().toISOString(), trips, missed })], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "tripit-export.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Kept for ten minutes: Chrome asks before a second download from the same page.
  setTimeout(() => URL.revokeObjectURL(link.href), 600000);
  if (missed.length) log("Not saved: " + missed.join(", "));
  alert("Saved " + trips.length + " trips as tripit-export.json." + (missed.length ? " TripIt would not open " + missed.length + ": " + missed.slice(0, 5).join(", ") + (missed.length > 5 ? " and more" : "") + ". Paste this again to retry." : "") + " If your browser asks to allow downloads, choose Allow. Then import the file at tripstow.com, under Settings, Import history.");
})();
