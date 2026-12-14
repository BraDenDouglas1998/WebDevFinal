
document.addEventListener("DOMContentLoaded", function() {

    // API address
    const API_BASE_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
            ? "http://localhost:3000/api"
            : window.location.origin + "/api";

    const API_URL = API_BASE_URL + "/courses";

    // Authentication information
    let token = localStorage.getItem("token");
    let currentUser = null;

    // Navigation highlighting
    const currentPage = window.location.pathname.split("/").pop();

    const navLinks = document.querySelectorAll(".nav-links a");

    navLinks.forEach(function(link) {
        const linkPage = link.getAttribute("href");

        if (
            linkPage === currentPage ||
            (currentPage === "" && linkPage === "index.html")
        ) {
            link.classList.add("active");
        }
    });

    // ======================================
    // AUTHENTICATION FUNCTIONS
    // ======================================

    // Check whether the saved login token is valid
    async function checkLogin() {

        if (!token) {
            return;
        }

        try {
            const response = await fetch(API_BASE_URL + "/auth/me", {
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            if (!response.ok) {
                throw new Error("Login session expired.");
            }

            const result = await response.json();

            currentUser = result.user;

        } catch (error) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            token = null;
            currentUser = null;

            console.log("User is not logged in.");
        }
    }

    // Log out the current user
    function logout() {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        token = null;
        currentUser = null;

        alert("You have been logged out.");

        window.location.href = "index.html";
    }

    // Update the website based on the user's role
    function updateUserInterface() {

        const courseForm = document.querySelector("#course-form");

        if (courseForm) {

            if (currentUser && currentUser.role === "teacher") {
                courseForm.hidden = false;
            } else {
                courseForm.hidden = true;
            }
        }

        const loginLink = document.querySelector(
            '.nav-links a[href="login.html"]'
        );

        const registerLink = document.querySelector(
            '.nav-links a[href="register.html"]'
        );

        if (currentUser) {

            if (loginLink) {
                loginLink.textContent = "Logged in: " + currentUser.name;
                loginLink.href = "#";
                loginLink.addEventListener("click", function(event) {
                    event.preventDefault();
                    logout();
                });
            }

            if (registerLink) {
                registerLink.hidden = true;
            }

        } else {

            if (loginLink) {
                loginLink.textContent = "Login";
                loginLink.href = "login.html";
            }

            if (registerLink) {
                registerLink.hidden = false;
            }
        }
    }

    // ======================================
    // LOGIN FORM
    // ======================================

    const loginForm = document.querySelector("#login-form");

    if (loginForm) {

        loginForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            const email = loginForm.querySelector(
                'input[type="email"]'
            ).value.trim();

            const password = loginForm.querySelector(
                'input[type="password"]'
            ).value;

            try {

                const response = await fetch(
                    API_BASE_URL + "/auth/login",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: email,
                            password: password
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                // Save the login token and user information
                localStorage.setItem("token", result.token);
                localStorage.setItem(
                    "user",
                    JSON.stringify(result.user)
                );

                token = result.token;
                currentUser = result.user;

                alert("Welcome, " + currentUser.name + "!");

                window.location.href = "index.html";

            } catch (error) {

                alert(error.message || "Unable to log in.");

                console.error(error);
            }
        });
    }

    // ======================================
    // REGISTRATION FORM
    // ======================================

    const registerForm = document.querySelector("#register-form");

    if (registerForm) {

        registerForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            const name = registerForm.querySelector(
                'input[name="name"]'
            )?.value.trim();

            const email = registerForm.querySelector(
                'input[type="email"]'
            )?.value.trim();

            const password = registerForm.querySelector(
                'input[type="password"]'
            )?.value;

            if (!name || !email || !password) {
                alert("Please complete all registration fields.");
                return;
            }

            try {

                const response = await fetch(
                    API_BASE_URL + "/auth/register",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            name: name,
                            email: email,
                            password: password
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                alert("Registration successful! You can now log in.");

                window.location.href = "login.html";

            } catch (error) {

                alert(error.message || "Unable to register.");

                console.error(error);
            }
        });
    }

    // ======================================
    // LOGOUT BUTTON
    // ======================================

    const logoutButton = document.querySelector("#logout-btn");

    if (logoutButton) {
        logoutButton.addEventListener("click", logout);
    }

    // ======================================
    // COURSE MANAGEMENT
    // ======================================

    const courseForm = document.querySelector("#course-form");

    if (courseForm) {

        const courseList = document.querySelector("#course-list");
        const courseMessage = document.querySelector("#course-message");
        const courseId = document.querySelector("#course-id");
        const formHeading = document.querySelector("#form-heading");
        const saveButton = document.querySelector("#save-course");
        const cancelButton = document.querySelector("#cancel-edit");

        // READ: Display all courses
        async function loadCourses() {

            try {

                const response = await fetch(API_URL);

                if (!response.ok) {
                    throw new Error("Unable to load courses.");
                }

                const courses = await response.json();

                courseList.replaceChildren();

                if (courses.length === 0) {

                    const message = document.createElement("p");

                    message.textContent =
                        "No courses are currently available.";

                    courseList.appendChild(message);

                    return;
                }

                courses.forEach(function(course) {

                    const card = document.createElement("div");

                    card.className = "course-card";

                    const title = document.createElement("h3");

                    title.textContent = course.name;

                    const description = document.createElement("p");

                    description.textContent = course.description;

                    const subject = document.createElement("p");

                    subject.textContent =
                        "Subject Area: " + course.subjectArea;

                    const credits = document.createElement("p");

                    credits.textContent =
                        "Credits: " + course.credits;

                    card.appendChild(title);
                    card.appendChild(description);
                    card.appendChild(subject);
                    card.appendChild(credits);

                    // Only teachers see Edit and Delete buttons
                    if (
                        currentUser &&
                        currentUser.role === "teacher"
                    ) {

                        const editButton =
                            document.createElement("button");

                        editButton.textContent = "Edit";

                        editButton.className = "edit-button";

                        editButton.addEventListener("click", function() {
                            editCourse(course);
                        });

                        const deleteButton =
                            document.createElement("button");

                        deleteButton.textContent = "Delete";

                        deleteButton.className = "delete-button";

                        deleteButton.addEventListener("click", function() {
                            deleteCourse(course.id);
                        });

                        card.appendChild(editButton);
                        card.appendChild(deleteButton);
                    }

                    courseList.appendChild(card);

                });

            } catch (error) {

                courseList.textContent =
                    "Unable to connect to the course server.";

                console.error(error);
            }
        }

        // CREATE and UPDATE: Save a course
        courseForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            if (!currentUser || currentUser.role !== "teacher") {
                courseMessage.textContent =
                    "Only teachers can manage courses.";

                return;
            }

            const courseData = {

                name: document.querySelector("#course-name").value.trim(),

                description: document.querySelector(
                    "#course-description"
                ).value.trim(),

                subjectArea: document.querySelector(
                    "#course-subject"
                ).value.trim(),

                credits: document.querySelector(
                    "#course-credits"
                ).value
            };

            if (
                !courseData.name ||
                !courseData.description ||
                !courseData.subjectArea ||
                !Number.isInteger(Number(courseData.credits)) ||
                Number(courseData.credits) <= 0
            ) {

                courseMessage.textContent =
                    "Please complete all fields with valid information.";

                return;
            }

            const editing = courseId.value !== "";

            const url = editing
                ? API_URL + "/" + courseId.value
                : API_URL;

            const method = editing ? "PUT" : "POST";

            try {

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify(courseData)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Unable to save course."
                    );
                }

                courseMessage.textContent = editing
                    ? "Course updated successfully!"
                    : "Course added successfully!";

                resetForm();

                await loadCourses();

            } catch (error) {

                courseMessage.textContent = error.message;

                console.error(error);
            }

        });

        // EDIT: Load course information into the form
        function editCourse(course) {

            courseId.value = course.id;

            document.querySelector("#course-name").value =
                course.name;

            document.querySelector("#course-description").value =
                course.description;

            document.querySelector("#course-subject").value =
                course.subjectArea;

            document.querySelector("#course-credits").value =
                course.credits;

            formHeading.textContent = "Edit Course";

            saveButton.textContent = "Update Course";

            cancelButton.hidden = false;

            courseMessage.textContent = "";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }

        // DELETE: Remove a course
        async function deleteCourse(id) {

            if (!currentUser || currentUser.role !== "teacher") {
                courseMessage.textContent =
                    "Only teachers can delete courses.";

                return;
            }

            const confirmed = confirm(
                "Are you sure you want to delete this course?"
            );

            if (!confirmed) {
                return;
            }

            try {

                const response = await fetch(
                    API_URL + "/" + id,
                    {
                        method: "DELETE",

                        headers: {
                            "Authorization": "Bearer " + token
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Unable to delete course."
                    );
                }

                courseMessage.textContent =
                    "Course deleted successfully!";

                await loadCourses();

            } catch (error) {

                courseMessage.textContent = error.message;

                console.error(error);
            }
        }

        // RESET: Clear the course form
        function resetForm() {

            courseForm.reset();

            courseId.value = "";

            formHeading.textContent = "Add a New Course";

            saveButton.textContent = "Add Course";

            cancelButton.hidden = true;
        }

        // CANCEL: Stop editing a course
        cancelButton.addEventListener("click", function() {

            resetForm();

            courseMessage.textContent = "";

        });

        // Load courses after checking the user's login
        async function initializeCourses() {

            await checkLogin();

            updateUserInterface();

            await loadCourses();
        }

        initializeCourses();

    } else {

        // Check login status on pages without course management
        checkLogin().then(function() {
            updateUserInterface();
        });
    }

});
