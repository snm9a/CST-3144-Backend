const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("node:path");

const app = express();

const client = new MongoClient(process.env.MONGODB_URI);

const db = client.db("Lesson");
const lessons = db.collection("after_school");
const orders = db.collection("orders");
const teachers = db.collection("teachers");

app.use(express.json());

app.use(function (req, res, next) {
    const time = new Date().toISOString();
    console.log(time + " " + req.method + " " + req.url);
    if (req.method === "POST" || req.method === "PUT") {
        console.log("  body:", JSON.stringify(req.body));
    }
    next();
});

app.use(function (req, res, next) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

app.use("/images", express.static(path.join(__dirname, "images")));

app.use("/images", function (req, res) {
    res.status(404).json({ error: "Image not found: " + req.url });
});

app.get("/lessons", async function (req, res, next) {
    try {
        const result = await lessons.find({}).toArray();
        res.json(result);
    } catch (error) {
        next(error);
    }
});

app.post("/orders", async function (req, res, next) {
    const order = req.body;

    if (!order.name || !order.phone || !Array.isArray(order.lessons) || order.lessons.length === 0) {
        return res.status(400).json({ error: "name, phone and lessons are required" });
    }

    try {
        const result = await orders.insertOne(order);
        res.status(201).json({ message: "Order saved", orderId: result.insertedId });
    } catch (error) {
        next(error);
    }
});

app.put("/lessons/:id", async function (req, res, next) {
    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: "Invalid lesson id" });
    }

    const changes = req.body;
    delete changes._id;

    if (Object.keys(changes).length === 0) {
        return res.status(400).json({ error: "Nothing to update" });
    }

    try {
        const result = await lessons.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: changes }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "Lesson not found" });
        }
        res.json({ message: "Lesson updated" });
    } catch (error) {
        next(error);
    }
});

app.get("/search", async function (req, res, next) {
    const q = (req.query.q || "").trim();

    if (q === "") {
        try {
            return res.json(await lessons.find({}).toArray());
        } catch (error) {
            return next(error);
        }
    }

    const safeText = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    function contains(field) {
        return {
            $regexMatch: {
                input: { $toString: "$" + field },
                regex: safeText,
                options: "i"
            }
        };
    }

    try {
        const result = await lessons.find({
            $expr: {
                $or: [contains("topic"), contains("location"), contains("price"), contains("space")]
            }
        }).toArray();
        res.json(result);
    } catch (error) {
        next(error);
    }
});

app.get("/teachers", async function (req, res, next) {
    try {
        res.json(await teachers.find({}).sort({ lastName: 1 }).toArray());
    } catch (error) {
        next(error);
    }
});

app.get("/teachers/:id/lessons", async function (req, res, next) {
    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: "Invalid teacher id" });
    }
    try {
        const teacher = await teachers.findOne({ _id: new ObjectId(req.params.id) });
        if (!teacher) {
            return res.status(404).json({ error: "Teacher not found" });
        }
        const result = await lessons.find({ _id: { $in: teacher.lessonIds } }).toArray();
        res.json(result);
    } catch (error) {
        next(error);
    }
});

app.get("/enrolment/:lessonid", async function (req, res, next) {
    const lessonId = req.params.lessonid;
    if (!ObjectId.isValid(lessonId)) {
        return res.status(400).json({ error: "Invalid lesson id" });
    }
    try {
        const result = await orders.aggregate([
            { $unwind: "$lessons" },
            { $match: { "lessons.lessonId": lessonId } },
            { $group: { _id: null, enrolment: { $sum: "$lessons.spaces" } } }
        ]).toArray();

        const enrolment = result.length > 0 ? result[0].enrolment : 0;
        res.json({ lessonId: lessonId, enrolment: enrolment });
    } catch (error) {
        next(error);
    }
});

app.use(function (err, req, res, next) {
    console.error("Server error:", err.message);
    res.status(500).json({ error: "Server error" });
});

async function startServer() {
    try {
        await client.connect();
        console.log("Connected to MongoDB Atlas");

        const port = process.env.PORT || 3000;
        app.listen(port, function () {
            console.log("Server running on port " + port);
        });
    } catch (error) {
        console.error("Could not connect to MongoDB:", error.message);
        process.exit(1);
    }
}

startServer();
