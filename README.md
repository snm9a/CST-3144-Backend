# CST3144 After-School Lessons – Express.js App

REST API for the After-School Lessons Vue.js app. Runs on Node.js with Express.js and stores data in MongoDB Atlas using the native MongoDB driver.

## Links
- **[Express.js App] GitHub repository:** _add link_
- **[Express.js App] Render route returning all lessons:** _add link, e.g. https://M00xxxxxx-after-school.onrender.com/lessons_
- **[Vue.js App] GitHub repository:** https://github.com/snm9a/CST-3144-CW
- **[Vue.js App] GitHub Pages:** _add link_

## Routes
| Method | Route | Purpose |
|---|---|---|
| GET | `/lessons` | Returns all lessons as JSON |
| POST | `/orders` | Saves a new order |
| PUT | `/lessons/:id` | Updates any attribute of a lesson (e.g. `space`) |
| GET | `/images/:file` | Returns a lesson image, or a 404 error message |

## Run locally
```
npm install
npm run dev
```
`npm run dev` reads `MONGODB_URI` from a local `.env` file (not committed). On Render, `MONGODB_URI` is set as an environment variable and the app starts with `npm start`.
