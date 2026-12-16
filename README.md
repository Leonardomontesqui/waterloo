# Virtual Waterloo

A 1:1 recreation of waterloo on your computer. Play at [waterloo.hanzpo.com](https://waterloo.hanzpo.com)

- Multiplayer
- Models most of the main campus within ring road including interiors, based on floor plans from the plant ops website
- Also includes parts of uptown and laurier
- Drive a car or lime, or take the ion/bus
- Talk to your friends, punch them, fly on a jetpack

![Dana Porter Library](.github/screenshots/dp.jpg)

<img src=".github/screenshots/plaza.jpg" alt="University Shops Plaza" width="49%"> <img src=".github/screenshots/slc.jpg" alt="Student Life Centre" width="49%">
<img src=".github/screenshots/sch.jpg" alt="South Campus Hall" width="49%"> <img src=".github/screenshots/ev3-wall.jpg" alt="Environment 3 wall" width="49%">

## Running locally

```sh
npm ci
npm run dev
```

Then open http://localhost:5173. `npm test` runs the offline checks

## Contributing

PRs welcome. One building or one bug per PR, with a before and after screenshot if it's visual. [AGENTS.md](AGENTS.md) explains the code layout

## Credits and license

- Code: MIT
- Map data: © OpenStreetMap contributors, ODbL
- Elevation and lidar: Open Government Licence – Canada
- Textures and base meshes: CC0 (Poly Haven, MakeHuman)
- three.js: MIT
- Fonts: SIL OFL

full list in [credits](public/credits.md) and [notices](public/notices.txt)
