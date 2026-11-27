SAIGON MVP — DISTRICT, TYPOGRAPHY & STREET-SIGN UPDATE

Files:
- index.html
- pedal-panic.css
- pedal-panic.js
- citybg.js

Changes in this update:
1. District selection now updates the destination HUD with the selected Vietnamese district name.
2. Removed the duplicate floating street/district plaque from the outer city background.
3. Enlarged and centered the live street banner inside the game stage, below the rider HUD.
4. Replaced floating storefront street-name text with blue, double-bordered, pole-mounted 3D-style Vietnamese street signs.
5. Street sign text follows the selected district's real street sequence and ride progress.
6. Updated interface, Memory Wall and postcard typography to Arial / Segoe UI / Tahoma fallbacks for Vietnamese diacritics.
7. Set the document language to Vietnamese.

Run:
Extract this folder and open index.html in a modern desktop browser.
No build step or internet connection is required.

Note:
The city and street-sign scenery is rendered procedurally by canvas. Street names are selected from the district route data included in pedal-panic.js.

UPDATE 3 — TRAFFIC CHALLENGE + RAIN MOOD
- Oncoming motorbikes, cars and buses must be steered around (they cannot be jumped). Warning marks, horns, close-call bonus (+15). Five crashes end the ride (see UPDATE 9).
- "Mưa Sài Gòn" mood is now a full rain mood: rain over the game and the page background, ripples, wet-road gloss, lightning, rain sound, slower steering.

FIX (traffic + banners)
- Traffic code now runs inside the game's own code block (before, it sat outside and silently failed, so no vehicles appeared).
- Street banners on both sides of the road are removed; only the large banner at top centre remains.
- Losing after three crashes now shows "Three crashes! Ride over." instead of the arrival screen.

UPDATE 4 — MORE VEHICLES + RUSH HOUR
- New vehicles: taxi, truck (wide, blocks part of the next lane), speeder motorbike, weaving motorbike (blinks its turn signal before swerving), motorbike convoy (3 in a row) and motorbike pack (2 side by side).
- Rush hour at the halfway point of the route: announcement + horns, faster ride, more frequent traffic, new vehicle types unlocked, more obstacles. Traffic gets denser again after 80% of the route.
- A free lane is always left open.

UPDATE 5 — TEN DISTRICTS
- New districts: Quận 2 (Thảo Điền – Thủ Thiêm), Quận 4 (Khánh Hội – Vĩnh Khánh), Quận 6, Quận 7 (Phú Mỹ Hưng), Quận 10, Quận 11 (Đầm Sen – Phú Thọ), Quận 12 — each with its own street sequence, places, scenery colours and skyline.
- Quận 5 (Chợ Lớn) and Quận 6 now show red Chinese lanterns hanging on both sides, occasionally; Quận 10 shows flower pots (Hồ Thị Kỷ flower market).
- "Generic" stops marked "typical of this area" are not named shops. ALL place details should be verified with the client group before launch.
- Fix: changing the district in the menu no longer throws an error.

UPDATE 6 — VIETNAMESE / ENGLISH INTERFACE (new file: i18n.js)
- Language switch in the header (Tiếng Việt | English) and a 🌐 button beside the game controls. The choice is remembered; first visit follows the browser language.
- Everything translates: menus, HUD, tabs, scoring, controls, bike details, toasts, end screens, canvas banners, district names, place stories and memory prompts (about 60 places).
- Proper names (streets, markets, temples) stay in Vietnamese in both languages.
- To fix or add a translation, edit the dictionaries at the top of i18n.js (VI = English to Vietnamese, EN = Vietnamese to English).

UPDATE 7 — VIETNAMESE PROOFREAD
- Title now reads "Đạp xe qua Sài Gòn trong kí ức của bạn" (also in the browser tab).
- Fixed leftover English in Vietnamese mode: jump pop-ups (NHẢY! +25), rank line (Hạng 1 / 5), pause screen, "+25 trở lên", sample memory labels (mẫu), English shop-sign words (BISTRO, BRUNCH, MALL, BBQ, BOUTIQUE), and English names inside place titles.

UPDATE 8 — RIDE-ALONG EXPERIENCE (lecturer feedback)
- NEW journey.js: "📖 JOURNAL" button (game tools). Opens a bilingual ride-along journal for the selected district: what you see / hear / feel, street character chips, team photos, and a field-note checklist for streets not yet surveyed. Opening it pauses a ride.
- In-game first-person captions appear as the rider enters a street that has evidence (e.g. Bùi Viện), with a photo thumbnail.
- Every statement has an evidence badge: 📷 seen in a team photo, 📚 documented (verify), 💭 inferred from a photo (not recorded), 📝 field note needed. Nothing is presented as observed without support.
- Ambient street sound is SIMULATED (traffic bed, crowd murmur, leaves, passing scooters, rare horn) from each street's described character; toggle in the Audio tab. It is labelled as simulated. Real field recordings can replace it later.
- Game visuals now follow the photos: green city bus (route 149 / Bến Thành display), scooter riders with face masks and sun-protective clothing, street vendors with conical hats and shoulder-pole baskets, lantern strings across Chợ Lớn / Quận 6 streets.
- citybg.js rewritten as a moving 3D street fly-through (perspective camera, buildings, trees, lanterns, vendors, buses, scooters, neon at night, rain mood) that follows the selected district.
- img/: six team photos (reduced). CONFIRM PHOTO RIGHTS AND LOCATIONS BEFORE PUBLISHING. The Chinatown lantern photo was used only as a style reference (it appears to show a Chinatown outside Vietnam).


UPDATE 9 - FIRST-PERSON RIDER EXPERIENCE (free steering, realistic street, lower difficulty)
- The side-view / lane-runner is replaced by a first-person camera at rider eye height (about 1.5 m). The rider's own hands, flat handlebar,
  brake levers, bell and front wheel are drawn in the foreground; the bars turn and the camera leans slightly as you steer, and the view bobs with pedalling.
- Free steering: hold the arrow keys (or A / D, the on-screen buttons, or drag on touch screens) to move smoothly anywhere across the street. No more fixed lanes.
  Hold the down arrow (or S) to brake. SPACE hops over potholes. CTRL boosts (uses stamina).
- Street built at real scale (about 7 m of carriageway, 2 m pavements, narrow 4 m tube-house frontages) and rebuilt from the chosen district's data:
  shopfronts with roller shutters, awnings and sign boards using that district's own sign words; upper floors with windows, caged windows, balconies
  and laundry; projecting blade signs; alleys between houses; utility poles with tangled wires; street lamps; tree-lined pavements (densest in Quan 3 and Quan 7);
  parked motorbikes (without riders), plastic stools, pavement vendors and walkers with shoulder-pole baskets.
- Chinese lanterns hang from shopfronts and across the street in the Cho Lon districts (Quan 5, 6, 11) only.
- Real names: a small blue enamel street-name plate stands at each junction (zebra crossing before it); named places are announced by a roadside brown wayfinding board.
  "Typical of this area" places are not given a made-up landmark. The big centre-top street banner and the shop / memory cards are unchanged.
- Traffic is now sized and behaves like real traffic: same-direction motorbikes, cars, taxis, the green 149 bus and trucks move slowly (about 7 to 18 km/h) and you overtake them;
  oncoming motorbikes and cars come down the left half; some motorbikes weave (they blink first); pedestrians cross; potholes and traffic cones appear.
  Vehicles are seen from behind or from the front with their real lights (red tail lights, white headlights; lights glow at night and in the rain).
- Removed things that do not exist in real life: floating coins/gems, hovering markers, banana peels / rocks / boxes on the road, and the lane jumping.
  Specialities (banh mi, banh tet, ca phe sua da, non la) are now bought from small pavement stalls: ride close to the stall to collect it.
- Lower difficulty so many riders can win: ride speed is a real city pace (about 19 km/h, boost 28), five crashes (not three) end the ride, a crash only slows you and gives
  1.6 s of protection, every clean stretch (about 70 distance units) clears one crash, stamina drains more slowly, and traffic density rises only gently over the route.
- Weather and time of day are now seen through the street itself: sunny, sunset, rain (grey light, wet road, ripples), early morning haze and night (lit windows, lamps, headlights).
- Notes on honesty: this is an illustrated, procedurally generated street. It does not claim to show the real buildings on a given road. Evidence badges and the journal still
  mark which details come from the team's photos and sources.

UPDATE 10 - FIXES AFTER PLAYTEST
- Sign text on the right-hand buildings is no longer mirrored: wall text now always reads left to right.
- Black halos on text (score pop-ups, rush-hour banner, arrival title) removed: the outline was drawn from the English string while the Vietnamese text was filled on top; both are now translated together and the outline is thinner. The rush-hour banner also moved below the street banner.
- Cars, taxis, the 149 bus and trucks are redrawn with rounded bodies, sloped rear/front glass, side windows, wheels and arches, shadows, bumpers, plates, tail lights / headlights (front and rear views).
- Crashes are unmistakable: red edge flash, large "CRASH!" / "POTHOLE!" label, screen shake, thud sound, and the crash counter in the HUD flashes.
- Road surface: the large dark patches are gone. Real details only: occasional cracks, a few manhole covers, storm-drain grates at the kerb, faint wheel tracks. Potholes are the only hazard marked on the road (broken rim) and always react when hit.

UPDATE 11 - Handlebars, vehicles, traffic staff, UI cleanup
- Helmet picker removed (first person). New picker: 5 real handlebar types (Flat, Riser, Drop, Swept-back, Butterfly), drawn in the rider's view.
- Scoring panel now lists only what the game really scores: Distance, Close call, Pothole hop, Arrival bonus. Old food-item points removed.
- Controls panel regrouped with short tips; picker tiles and descriptions styled for clarity.
- Vehicles redrawn from the supplied photos: Honda-style scooters (sun-jacket riders, masks), sedan/SUV with rear lights and plate, green city bus (front/rear).
- Junctions: traffic signal, traffic officer with arm signal, police motorbike (cream/yellow), and a marshal beside cones.
- Verified: renders in browser, no JS errors in short runs. Not verified: full ride to the arrival screen, mobile layout.

UPDATE 12 - Turns, roundabouts, signs, night look, slightly harder
- Junctions: steer hard left/right inside a junction to turn. The view pans around the corner into a newly generated street. Roundabouts (every third junction): keep right around the island; hold right to take the right exit, or go round the far side and hold left for the left exit.
- Traffic lights: pole signal plus overhead mast arm with countdown. On red, cross traffic (scooters, cars) drives through the junction. Wait for green or risk a crash.
- Signs: speed limit, no entry, no parking/stopping, one-way, pedestrian crossing, pedestrian warning, no left turn, roundabout, blue overhead direction panel with the next street name, painted lane arrows and stop lines.
- Night mode redone from the supplied Saigon night photos: warm light-polluted sky, lit shopfronts, neon signs and blade signs, LED towers and billboards, lamp light pools, tail-light and headlight glow with road streaks.
- Difficulty up a little: denser traffic, slightly higher cruise speed, more weaving bikes and potholes, crashes heal slower (1 per 80 distance units). Still 5 crashes to end the ride.
- Not verified: a full ride to the arrival screen, phone layout. Turns are a camera pan, not a continuous curved path.

UPDATE 13 - Text, fonts and site-wide fixes
- Shop signs: text is now drawn perspective-correct and fitted inside its board (it can no longer run past the shop edges or stretch into a giant streak). Each shop uses one of five sign fonts (condensed, Impact-style, rounded sans, serif italic, standard sans).
- Street plates, direction panels, landmark boards, bus boards and stall signs shrink their text to fit. Landmark boards no longer show the bracketed Vietnamese name in English mode.
- Start card: the START button was cut off at some window sizes. Card is now compact and the button stays visible.
- Title line "Ride the Saigon you remember." no longer runs words together in either language.
- Scoring panel: shorter labels, no awkward wrapping.
- Phone layout: smaller street banner, road stays visible, shorter info pills, handlebar picker in a tidy 3+2 grid, new BRAKE touch button.
- Checked: menu, in-game, pause, finish and journal screens in EN and VI, desktop and phone; no script errors across all 10 districts and day, rain and night.

UPDATE 14 - Roundabout traffic, real pedestrians, district arrival screen, red-light fines
- Roundabouts: through traffic now steers around the island (it can no longer drive through it). Extra vehicles circulate the ring in two lanes, counter-clockwise, at a steady speed with spacing checks; through traffic gives way to them. Many more vehicles than before.
- Car-following: vehicles in the same lane no longer drive through each other. They keep a gap, queue at red lights, stop for pedestrians on the zebra crossing, and cross traffic waits at its own stop line on green.
- Pedestrians: rebuilt as walking figures with arm and leg swing, seen from front, back and side. Outfits follow the supplied photos: shoulder-pole vendor (conical hat, red jacket, baskets), masked sun-protective riders and walkers with caps, hats and parasols, office workers, students with backpacks, áo dài, phone walkers, elders, a smoker, parents with children. Two lanes of walkers on both pavements (one per direction), density depends on the district and drops a little at night and in rain. At roundabouts walkers route around the outside. A new xôi bắp scooter-cart stall (parasol, masked vendor, red backpack) joins the street stalls.
- Zebra crossings: while the light is red, people cross at the crossing. Cars stop for them. Running into them is a crash.
- Arrival screen (every district): a finish arch built on that district's street with its name, a cheering crowd, confetti, fireworks, and bunting / lanterns / flowers / fairy lights chosen per district. The result card shows a district headline, the places you actually found (icons turn on), fines and crashes, a Pocket guide (route in riding order, taste of the district, visit tips, Copy as text) and an Add a memory shortcut.
- Red-light rule: at a red light you must brake and hold still for 3 seconds (real lights last far longer; 3 s is for play). A chip shows the countdown. Crossing the stop line on red without waiting gives a police fine (FINES n/3 in the HUD). Three fines are allowed; the fourth ends the ride. Cross traffic is cleared before the light turns green for you.
- Pause now freezes the street (before, it kept scrolling slowly).
- Checked: all 10 districts in day, rain and night with no script errors; roundabout island check (no vehicle inside the island); overlap sampling on several districts (a few brief overlaps remain between ring vehicles at the arc corners); red-light run, stop, and 4th-fine loss; arrival screen in EN and VI on desktop and phone.
- Not verified: a full-length natural ride to the finish (tested by jumping the distance to the end), real phones (emulated only), screen readers. Pocket-guide tips are general guidance, not field-checked; place descriptions still need verification.

UPDATE 15 - Cars redrawn
- Cars (sedan, SUV, taxi) are now built from real surfaces: tapered cabin, sloped rear/front glass, trunk/bonnet deck, shoulder line, side panel with wheel, mirrors, bumper, tail/head lights, plate.
- Cars seen from behind or in front now read as normal cars instead of a flat box.

UPDATE 16 - Vietnamese text, page background, route planner, teacher/client dashboard
- Vietnamese signs: the shop/wall text no longer uses fonts that lack Vietnamese (Impact, Arial Black, Arial Narrow). It uses Segoe UI / Tahoma / Arial with taller text strips so stacked marks (Ố, Ắ, Ệ) are not cut off. Buttons have extra line height.
- The shop card no longer sits under the score pill (it hid the first letters of "ĐỌC + THÊM KỶ NIỆM").
- Page background: removed the crosshatch grid and the yellow dashed lane line that were painted over the city background. Background cars are redrawn with a cabin, wheels and bumper.
- NEW ride log (plan.js): every finished ride (reached the finish, ended by crashes, ended by fines) and every ride left midway (5% or more) is saved in this browser ("saigonRides"). It records district, rider, progress, score, crash events, red-light fines, close calls, places found and time.
- NEW Route planner (header buttons, and on the menu card on phones): choose a start district and other districts, automatic shortest order or your own order, optional return, start time and time per stop. It shows distance and riding time per leg, arrival/leave times, warnings (leg over 15 km, arrival after 17:30, riding 11:00-15:00, day ending after 21:00), the real places in each district, a tick for districts you completed in the game, a "Ride it in the game" button, and copy / save / print.
  Distances are estimates: straight line between approximate district centres x 1.35, at 12 km/h. Centre points are approximate and must be verified. Opening hours are not included.
- NEW Teacher / client dashboard: districts completed (x/10), rides finished, traffic mistakes (crashes + red-light fines, per ride), places found (x/59), a table per district, mistakes chart, places found per district, recent rides, filter by rider, CSV/JSON export, JSON import (merges several students, duplicates ignored), print, clear.
  Crashes are counted per event (the in-ride limit is 5 at once but a clean stretch clears one). Close calls are shown separately, not counted as mistakes. Data is local to the browser, not a secured database.

UPDATE 17 - Police officers, street congestion and traffic jams
- Traffic police officers are redrawn: khaki uniform with collar, pockets and buttons, white cross strap and belt, red epaulettes, peaked cap with red band and badge, face, white gloves, boots, red-and-white baton. Some wear a high-visibility vest or a face mask. They alternate between the "stop" pose (arms out) and a waving pose.
- Every street now has a traffic level (calm, normal, busy, jammed) chosen per district; the first street of a ride is never worse than normal and every district has at least one busy street. Busier streets spawn more vehicles (spawn rate about 0.7x of normal on calm streets, 1.4x on busy, 1.8x on jammed).
- Jam waves: on normal, busy and jammed streets a queue forms ahead (about 12 to 20 motorbikes and cars, brake lights on, some horns). The rider has to slow down or stop, otherwise the rider crashes into it. After the rider has waited 3 to 6 seconds close behind the queue (or 26 s at most), traffic releases front to back and the rider can go. A typical jam, from first seeing the queue to riding at speed again, takes about 8 to 15 seconds. Jams do not start near junctions, roundabouts or the finish.
- On-screen help: "Traffic jam ahead · slow down", "Waiting for traffic to move…" with a countdown, "Traffic is moving. Go!" (Vietnamese included). Hint chips moved higher so the shop card no longer covers them.
- Fixes found in the audit: smokers no longer stand in the walkers' lane; confetti no longer covers the finish banner text.


UPDATE 18 – bigger game, pavement rule, one clear crash system
1. BIGGER GAME. The play area now fills most of the screen. The side panels (rider, street style, keys, scoring, ranks, memories, audio) are one compact tabbed column instead of two crowded ones, and a strip under the game always shows the keys and the three key rules. On a phone held sideways the game takes the whole screen with the controls floating over it. On a phone held upright the tool buttons sit in a bar under the picture, so nothing sits on top of the road any more. The row of numbers (rider, speed, stamina, crashes, fines) is one tidy line and no longer hides behind the FULL SCREEN / SAVE PICTURE / MENU buttons.
2. PAVEMENT RULE. You can now steer up onto the pavement (before, you could only graze the kerb). It is against the rules: an amber "PAVEMENT" warning appears, you are slowed to a rough ride (about 6 km/h), and after about 1.6 seconds a police fine is added. It shares the same three allowed fines as running a red light (the fourth ends the ride), then waits 5 seconds before it can fine you again. Road junctions and roundabouts are treated as road, not pavement.
3. EVERY HIT IS A CRASH. A red banner now says CRASH n/5 and what you hit: car, taxi, bus, truck, motorbike, traffic cone, a pedestrian crossing, a pedestrian on the pavement, a street stall, a lamp post, a tree or the roundabout kerb. People and stalls on the pavement used to be ghosts; now they count. Lamp posts and trees use the same positions as the scenery, so what you see is what you hit. A crash slows you almost to a stop and gives about 2 seconds of protection. The fourth crash warns that one more ends the ride.
4. Dashboard and planner: "Red-light fines" is now "Police fines" (red light or pavement riding). Rides also store the number of pavement fines.
KNOWN LIMITS: parked motorbikes and stools on the pavement edge are scenery only (they are just out of reach of the rider); mouse steering is kept on the road; phone layouts were checked in emulation, not on real devices.

UPDATE 19: Fixed full screen. During a ride the score panel was stretched over the whole picture (a leftover full screen rule clashed with the new layout). It now sits top right under the buttons.

UPDATE 20: Sharper picture. The game now draws at the screen's real pixel size (up to 2.25x) instead of stretching a fixed 820x540 image, so full screen and big windows look crisp. Game logic unchanged.

UPDATE 21:
- Roundabouts: you can now ride straight on. The bike curves smoothly around the island (no sudden sideways snap, no kerb crash, no automatic turn). Steer right hard to exit into the side street. The island is still solid if you somehow end up on it.
- Hold UP (or W) to pedal faster, up to 25 km/h, using some stamina. Release and you ease back to cruising speed. Hold DOWN (or S) to brake. Before this, DOWN on the keyboard did not actually brake (only the on-screen button did). CTRL boost is unchanged.
- Mini map: NOT added. The side streets in each district are a stylised list in the game (for example the Opera House sits at 15 m but Le Loi crosses at 95 m), so a map drawn from them would not match real streets. A real-map version needs verified street data for all 10 districts.

UPDATE 22: The key and rules strip under the game (Steer, Faster, Brake, Boost, Hop, Pause, red light, pavement, crash) now uses dark text on a light pill in every theme, so it is readable in Night too (contrast 14:1 in all 5 themes).
