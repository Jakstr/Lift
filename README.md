# Lift

A gym workout tracker for the phone. Log sets live or from a plan, see which muscles you hit, keep a streak, and earn a rank on every lift.

- Over 900 exercises, with an animated 2D figure for the common ones
- Records, 1RM, rank per exercise and overall, XP and badges
- Streak that allows days off and can be paused when you are sick or away, optional weekly goal
- A season every quarter, a boss every month, weekly quests with a chest, a streak bonus and effects to unlock
- Suggested workout from the muscles that have rested the longest, and a heads up when a lift stands still
- Every set measured against last time, a balance check between muscle groups, and a week in review
- Plate calculator, warm-up sets, rest timer, body weight and goals
- Import from Liftoff, Strong and Hevy
- Works without a connection once it has been opened

Everything is saved in the browser on your own device. Nothing is sent anywhere, so take a backup now and then: Settings, Your data, Back up.

## Put it on an iPhone

Open the page in Safari, tap Share, then Add to Home Screen. Keep Open as Web App on. Restore a backup from inside the new icon, because it has its own storage.

## Change something

It is a static page with no build step. After every change, run

    python3 tools/release.py

and push. The script stamps a new version in `sw.js`. Without it, phones that already have the app keep the old version. With it, an Update button shows up on the front page and all data is kept. The list under What is new is in `js/version.js`.

To run it locally: `python3 -m http.server`, then open http://localhost:8000

Never commit backup files. They hold your training history.

## Sources

- Exercise list, instructions and photos: [free-exercise-db](https://github.com/yuhonas/free-exercise-db), published there as public domain
- Muscle map: [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT, see `licenses/`)
- Figure proportions: MakeHuman (CC0)
- Font: Archivo (OFL, see `licenses/`)
