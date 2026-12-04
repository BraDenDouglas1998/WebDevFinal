document.addEventListener("DOMContentLoaded", function() {

    const API_URL = "http://localhost:3000/api/courses";

    

    const currentPage = window.location.pathname.split("/").pop();

    const navLinks = document.querySelectorAll(".nav-links a");

    navLinks.forEach(function(link) {
        const linkPage = link.getAttribute("href");

        if (linkPage === currentPage ||
            (currentPage === "" && linkPage === "index.html")) {
            link.classList.add("active");
        }
    });

    

    const loginForm = document.querySelector("#login-form");

    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();

            alert("Login functionality will be added later.");
        });
    }

    

    const registerForm = document.querySelector("#register-form");

    if (registerForm) {
        registerForm.addEventListener("submit", function(event) {
            event.preventDefault();

            alert("Registration functionality will be added later.");
        });
    }

    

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
                    message.textContent = "No courses are currently available.";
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
                    subject.textContent = "Subject Area: " + course.subjectArea;

                    const credits = document.createElement("p");
                    credits.textContent = "Credits: " + course.credits;

                    const editButton = document.createElement("button");
                    editButton.textContent = "Edit";
                    editButton.className = "edit-button";

                    editButton.addEventListener("click", function() {
                        editCourse(course);
                    });

                    const deleteButton = document.createElement("button");
                    deleteButton.textContent = "Delete";
                    deleteButton.className = "delete-button";

                    deleteButton.addEventListener("click", function() {
                        deleteCourse(course.id);
                    });

                    card.appendChild(title);
                    card.appendChild(description);
                    card.appendChild(subject);
                    card.appendChild(credits);
                    card.appendChild(editButton);
                    card.appendChild(deleteButton);

                    courseList.appendChild(card);

                });

            } catch (error) {
                courseList.textContent = "Unable to connect to the course server. Make sure the backend is running.";
                console.error(error);
            }
        }

        

        courseForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            const courseData = {
                name: document.querySelector("#course-name").value.trim(),
                description: document.querySelector("#course-description").value.trim(),
                subjectArea: document.querySelector("#course-subject").value.trim(),
                credits: document.querySelector("#course-credits").value
            };

            if (
                !courseData.name ||
                !courseData.description ||
                !courseData.subjectArea ||
                !Number.isInteger(Number(courseData.credits)) ||
                Number(courseData.credits) <= 0
            ) {
                courseMessage.textContent = "Please complete all fields with valid information.";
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
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(courseData)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Unable to save course.");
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

        

        function editCourse(course) {

            courseId.value = course.id;

            document.querySelector("#course-name").value = course.name;
            document.querySelector("#course-description").value = course.description;
            document.querySelector("#course-subject").value = course.subjectArea;
            document.querySelector("#course-credits").value = course.credits;

            formHeading.textContent = "Edit Course";
            saveButton.textContent = "Update Course";
            cancelButton.hidden = false;

            courseMessage.textContent = "";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        }

        

        async function deleteCourse(id) {

            const confirmed = confirm("Are you sure you want to delete this course?");

            if (!confirmed) {
                return;
            }

            try {

                const response = await fetch(API_URL + "/" + id, {
                    method: "DELETE"
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Unable to delete course.");
                }

                courseMessage.textContent = "Course deleted successfully!";

                await loadCourses();

            } catch (error) {
                courseMessage.textContent = error.message;
                console.error(error);
            }

        }

        

        function resetForm() {

            courseForm.reset();

            courseId.value = "";

            formHeading.textContent = "Add a New Course";
            saveButton.textContent = "Add Course";
            cancelButton.hidden = true;

        }

        cancelButton.addEventListener("click", function() {
            resetForm();
            courseMessage.textContent = "";
        });

        

        loadCourses();

    }

});
