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

app.use("/api", router);

app.listen(3000, () => {
    console.log("Server is listening on port 3000");
});
