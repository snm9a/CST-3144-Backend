// =====================================================
//  seed-teachers.js - run ONCE to fill the "teachers" collection.
//  Run it with:   node --env-file=.env seed-teachers.js
//
//  Each teacher has a firstName, a lastName and lessonIds:
//  the _ids of the lessons they teach (one teacher can teach many lessons).
//  The lessons are matched by their topic, so the real _ids from Atlas are used.
// =====================================================

const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);

// Which teacher teaches which subjects. Each word is matched against
// the lesson's topic, ignoring capitals (e.g. "math" matches "Maths").
const teacherList = [
    { firstName: "Omar",   lastName: "Haddad",  subjects: ["math", "science"] },
    { firstName: "Emily",  lastName: "Carter",  subjects: ["english"] },
    { firstName: "Ravi",   lastName: "Patel",   subjects: ["coding", "robotics"] },
    { firstName: "Sofia",  lastName: "Romano",  subjects: ["art", "music", "photography"] },
    { firstName: "James",  lastName: "Walker",  subjects: ["football", "basketball", "rugby"] },
    { firstName: "Layla",  lastName: "Nasser",  subjects: ["swimming", "diving"] }
];

async function seed() {
    try {
        await client.connect();
        const db = client.db("Lesson");
        const lessons = await db.collection("after_school").find({}).toArray();
        const teachers = db.collection("teachers");

        const docs = teacherList.map(function (t) {
            // keep the lessons whose topic contains one of this teacher's subjects
            const taught = lessons.filter(function (lesson) {
                return t.subjects.some(function (s) {
                    return lesson.topic.toLowerCase().includes(s);
                });
            });
            return {
                firstName: t.firstName,
                lastName: t.lastName,
                lessonIds: taught.map(function (lesson) { return lesson._id; })
            };
        });

        await teachers.deleteMany({});          // start clean, so running it twice is safe
        await teachers.insertMany(docs);

        docs.forEach(function (d) {
            console.log(d.firstName + " " + d.lastName + ": " + d.lessonIds.length + " lesson(s)");
        });
        console.log("Teachers saved.");
    } catch (error) {
        console.error("Seeding failed:", error.message);
    } finally {
        await client.close();
    }
}

seed();
