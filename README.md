# CST3144 After-School Lessons – Express.js App

REST API for the After-School Lessons Vue.js app. Runs on Node.js with Express.js and stores data in MongoDB Atlas using the native MongoDB driver.

## Links
- **[Vue.js App] GitHub repository:** https://github.com/snm9a/CST-3144-CW
- **[Vue.js App] GitHub Pages:** https://snm9a.github.io/CST-3144-CW/
- **[Express.js App] GitHub repository:** https://github.com/snm9a/CST-3144-Backend
- **[Express.js App] render.com route returning all lessons:** https://m00987025-after-school.onrender.com/lessons

## Routes
| Method | Route | Purpose |
|---|---|---|
| GET | `/lessons` | Returns all lessons as JSON |
| POST | `/orders` | Saves a new order |
| PUT | `/lessons/:id` | Updates any attribute of a lesson (e.g. `space`) |
| GET | `/images/:file` | Returns a lesson image, or a 404 error message |
| GET | `/search?q=text` | Back-end search: lessons whose topic, location, price or space contains the text |
| GET | `/teachers` | Returns all teachers |
| GET | `/teachers/:id/lessons` | Returns the lessons taught by one teacher |
| GET | `/enrolment/:lessonid` | Returns how many spaces have been bought for a lesson |

## Run locally
```
npm install
npm run dev
```
To fill the `teachers` collection once: `node --env-file=.env seed-teachers.js`

`npm run dev` reads `MONGODB_URI` from a local `.env` file (not committed). On Render, `MONGODB_URI` is set as an environment variable and the app starts with `npm start`.
