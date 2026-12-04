const express = require("express");
const cors = require("cors");

const app = express();
const router = express.Router();

app.use(cors());
app.use(express.json());

let courses = [
    {
        id: 1,
        name: "Introduction to Programming",
        description: "Learn the fundamentals of programming and problem solving.",
        subjectArea: "Computer Science",
        credits: 3
    },
    {
        id: 2,
        name: "College Mathematics",
        description: "Study algebra, equations, and mathematical problem solving.",
        subjectArea: "Mathematics",
        credits: 4
    },
    {
        id: 3,
        name: "English Composition",
        description: "Develop academic writing and communication skills.",
        subjectArea: "English",
        credits: 3
    }
];

let nextId = 4;

// READ: Get all courses
router.get("/courses", (req, res) => {
    res.json(courses);
});

// READ: Get one course
router.get("/courses/:id", (req, res) => {
    const course = courses.find(
        course => course.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).json({ message: "Course not found." });
    }

    res.json(course);
});

// CREATE: Add a course
router.post("/courses", (req, res) => {
    const { name, description, subjectArea, credits } = req.body;

    if (
        !name ||
        !description ||
        !subjectArea ||
        credits === undefined ||
        credits === null ||
        credits === "" ||
        !Number.isInteger(Number(credits)) ||
        Number(credits) <= 0
    ) {
        return res.status(400).json({
            message: "Please provide valid course information."
        });
    }

    const newCourse = {
        id: nextId++,
        name,
        description,
        subjectArea,
        credits: Number(credits)
    };

    courses.push(newCourse);
    res.status(201).json(newCourse);
});

// UPDATE: Edit a course
router.put("/courses/:id", (req, res) => {
    const course = courses.find(
        course => course.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).json({ message: "Course not found." });
    }

    const { name, description, subjectArea, credits } = req.body;

    if (
        !name ||
        !description ||
        !subjectArea ||
        credits === undefined ||
        credits === null ||
        credits === "" ||
        !Number.isInteger(Number(credits)) ||
        Number(credits) <= 0
    ) {
        return res.status(400).json({
            message: "Please provide valid course information."
        });
    }

    course.name = name;
    course.description = description;
    course.subjectArea = subjectArea;
    course.credits = Number(credits);

    res.json(course);
});

// DELETE: Remove a course
router.delete("/courses/:id", (req, res) => {
    const courseIndex = courses.findIndex(
        course => course.id === Number(req.params.id)
    );

    if (courseIndex === -1) {
        return res.status(404).json({ message: "Course not found." });
    }

    courses.splice(courseIndex, 1);

    res.json({ message: "Course deleted successfully." });
});

// Connect routes to the API
app.use(express.static("../"));
app.use("/api", router);

// Start the server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
