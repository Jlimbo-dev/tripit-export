(async () => {
  // TripStow's free TripIt export. Runs in your browser only: nothing is sent to TripStow.
  if (!/(^|\.)tripit\.com$/.test(location.hostname)) {
    alert("Open tripit.com and sign in first, then paste this again.");
    return;
  }
  // A small box in the corner of the page shows progress, then the result.
  const make = (tag, css, text) => {
    const el = document.createElement(tag);
    el.style.cssText = "all:initial;box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,sans-serif;" + css;
    if (text) el.textContent = text;
    return el;
  };
  const old = document.getElementById("tripstow-export");
  if (old) old.remove();
  const box = make("div", "position:fixed;right:20px;bottom:20px;z-index:2147483647;display:block;width:374px;max-width:calc(100vw - 40px);padding:18px 20px 20px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 12px 40px rgba(15,23,42,.25)");
  box.id = "tripstow-export";
  box.setAttribute("role", "status");
  const heading = make("div", "display:block;font-size:17px;line-height:1.35;font-weight:700;color:#0f172a", "Finding your trips");
  const track = make("div", "display:block;height:8px;margin:14px 0 0;background:#e0f2fe;border-radius:8px;overflow:hidden");
  const bar = make("div", "display:block;width:0;height:8px;background:#0369a1;border-radius:8px;transition:width .3s");
  const detail = make("div", "display:block;margin-top:10px;font-size:14px;line-height:1.45;color:#475569", "This can take a minute. Keep this tab open.");
  track.append(bar);
  box.append(make("div", "display:block;margin-bottom:6px;font-size:13px;font-weight:700;color:#0369a1", "TripStow"), heading, track, detail);
  document.body.append(box);
  const say = (title, text) => {
    heading.textContent = title;
    detail.textContent = text;
  };
  const button = (tag, text, strong) => make(tag, "display:inline-block;margin:14px 8px 0 0;padding:9px 14px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;border:1px solid #0369a1;" + (strong ? "background:#0369a1;color:#fff" : "background:#fff;color:#0369a1"), text);
  const stop = (title, text) => {
    say(title, text);
    track.remove();
    const close = button("button", "Close");
    close.onclick = () => box.remove();
    box.append(close);
  };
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
    if (signedOut) stop("TripIt says you are signed out", "Sign in to tripit.com, then paste the script again.");
    else stop("TripIt did not send your trips", "Nothing was saved (" + e.message + "). Paste the script again in a few minutes.");
    return;
  }
  if (!found.size) {
    stop("No trips found", "Check you are signed in to the right TripIt account, then paste the script again.");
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
  const started = Date.now();
  const progress = () => {
    const minutes = Math.ceil(((Date.now() - started) / done) * (queue.length - done) / 60000);
    say("Saving trip " + Math.min(done + 1, queue.length) + " of " + queue.length, (done < 8 ? "" : minutes < 2 ? "Less than a minute left. " : "About " + minutes + " minutes left. ") + "Keep this tab open.");
    bar.style.width = (done / queue.length) * 100 + "%";
  };
  progress();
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
      progress();
      log("Trip " + done + " of " + queue.length);
      document.title = done + " of " + queue.length + " trips";
    }
  };
  log("Found " + queue.length + " trips. Keep this tab open while they are saved.");
  await Promise.all([work(), work(), work(), work()]);
  document.title = title;
  const trips = saved.filter(Boolean);
  if (!trips.length) {
    stop("TripIt would not open your trips", "Nothing was saved. Paste the script again in a few minutes.");
    return;
  }

  const file = new Blob([JSON.stringify({ tripstow_tripit_export: 1, exported_at: new Date().toISOString(), trips, missed })], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "tripit-export.json";
  const download = () => {
    document.body.append(link);
    link.click();
    link.remove();
  };
  download();

  bar.style.width = "100%";
  if (missed.length) log("Not saved: " + missed.join(", "));
  say("Saved " + trips.length + (trips.length === 1 ? " trip" : " trips"), "Look for tripit-export.json in your downloads. Not there? Choose Download again." + (missed.length ? " TripIt would not open " + missed.length + ": " + missed.slice(0, 5).join(", ") + (missed.length > 5 ? " and more" : "") + ". Paste the script again to retry." : ""));
  const open = button("a", "Import into TripStow", true);
  open.href = "https://tripstow.com/app/settings/import";
  open.target = "_blank";
  open.rel = "noopener noreferrer";
  const again = button("button", "Download again");
  again.onclick = download;
  box.append(open, again);
})();
