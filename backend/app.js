const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
const router = express.Router();

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "development-secret-change-this";

app.use(cors());
app.use(express.json());

// Temporary user storage
let users = [];
let nextUserId = 1;

// Course storage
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

let nextCourseId = 4;

// ======================================
// AUTHENTICATION MIDDLEWARE
// ======================================

// Check whether a user is logged in
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "You must log in to access this resource."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = users.find(
            user => user.id === decoded.id
        );

        if (!user) {
            return res.status(401).json({
                message: "User account not found."
            });
        }

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired login session."
        });
    }
}

// Check whether the logged-in user is a teacher
function requireTeacher(req, res, next) {
    if (req.user.role !== "teacher") {
        return res.status(403).json({
            message: "Access denied. Teachers only."
        });
    }

    next();
}

// ======================================
// USER REGISTRATION
// ======================================

router.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide your name, email, and password."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = users.find(
            user => user.email === normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        // Public registration always creates a student.
        // Users cannot choose their own teacher role.
        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = {
            id: nextUserId++,
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "student"
        };

        users.push(newUser);

        res.status(201).json({
            message: "Student account created successfully."
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Unable to register account."
        });
    }
});

// ======================================
// USER LOGIN
// ======================================

router.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = users.find(
            user => user.email === normalizedEmail
        );

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Create a signed login token
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        res.json({
            message: "Login successful.",
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Unable to log in."
        });
    }
});

// ======================================
// GET CURRENT LOGGED-IN USER
// ======================================

router.get("/auth/me", authenticateToken, (req, res) => {
    res.json({
        user: req.user
    });
});

// ======================================
// COURSE ROUTES
// ======================================

// READ: Anyone can view all courses
router.get("/courses", (req, res) => {
    res.json(courses);
});

// READ: Anyone can view one course
router.get("/courses/:id", (req, res) => {
    const course = courses.find(
        course => course.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).json({
            message: "Course not found."
        });
    }

    res.json(course);
});

// CREATE: Teachers only
router.post(
    "/courses",
    authenticateToken,
    requireTeacher,
    (req, res) => {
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
            id: nextCourseId++,
            name,
            description,
            subjectArea,
            credits: Number(credits)
        };

        courses.push(newCourse);

        res.status(201).json(newCourse);
    }
);

// UPDATE: Teachers only
router.put(
    "/courses/:id",
    authenticateToken,
    requireTeacher,
    (req, res) => {
        const course = courses.find(
            course => course.id === Number(req.params.id)
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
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
    }
);

// DELETE: Teachers only
router.delete(
    "/courses/:id",
    authenticateToken,
    requireTeacher,
    (req, res) => {
        const courseIndex = courses.findIndex(
            course => course.id === Number(req.params.id)
        );

        if (courseIndex === -1) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        courses.splice(courseIndex, 1);

        res.json({
            message: "Course deleted successfully."
        });
    }
);

// Connect API routes
app.use("/api", router);

// Serve the frontend website
app.use(express.static(path.join(__dirname, "..")));

// Create the initial teacher account from environment variables
async function startServer() {
    const teacherEmail = process.env.TEACHER_EMAIL;
    const teacherPassword = process.env.TEACHER_PASSWORD;

    if (teacherEmail && teacherPassword) {
        const hashedPassword = await bcrypt.hash(teacherPassword, 12);

        users.push({
            id: nextUserId++,
            name: "Portal Teacher",
            email: teacherEmail.trim().toLowerCase(),
            password: hashedPassword,
            role: "teacher"
        });

        console.log("Teacher account initialized.");
    } else {
        console.log("No teacher account configured.");
    }

    app.listen(PORT, () => {
        console.log(`Server is listening on port ${PORT}`);
    });
}

startServer();
