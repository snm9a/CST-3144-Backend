const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);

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

        await teachers.deleteMany({});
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
