# The Starfall Express

[Ride the train](https://baharfer.github.io/starfall-express/)

A scroll-driven Christmas story in 19 scenes. Use the Journey menu or the left and right arrow keys to visit a stop. The optional soundtrack starts at 3:14. Reduced motion switches between stationary scenes.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` to start the local development server. The GPU renderer requires WebGL 2. A static cover and the story remain available without it.

- `src/main.js` handles navigation and scroll input. `motion.js` smooths the playhead.
- `src/route.js` controls camera positions and scene timing. `story.js` holds the corresponding text and references.
- `src/world.js` sets up the Three.js scene. `film.js` handles postprocessing.
- `public/` contains the fallback cover and soundtrack. The recording is excluded from any permission to reuse the code.

## Checks

Run `npm run test:scene` for geometry, rail clearance, and gift handoffs. With Chrome installed and the development server running, `npm run test:browser` checks chapter layouts, keyboard navigation, and forward and reverse scrolling. Set `SITE_URL` to test another deployment.

Run `npm run build` and `npm run preview` to serve the production build. In another terminal, `npm run benchmark` samples frame intervals during scrolling at desktop, phone, and tablet viewport sizes. These browser measurements depend on the host hardware.

## Publishing

Source lives on `main`. After pushing changes, run `npm run deploy` to build and publish `dist/` to the root of `gh-pages`. The two branches are independent. Relative asset paths support hosting under the repository name.
