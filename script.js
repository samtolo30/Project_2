// Global Variables
let courses = [];
let filteredCourses = [];

// Course Class Definition
class Course {
    constructor(data) {
        this.id = data.id;
        this.title = data.title;
        this.department = data.department;
        this.level = data.level;
        this.credits = data.credits;
        this.instructor = data.instructor ?? "Unknown";
        this.description = data.description ?? "No description available.";
        this.semester = data.semester;
    }

    formatDetails() {
        return `
            <h3>${this.id}</h3>
            <p><b>Title:</b> ${this.title}</p>
            <p><b>Department:</b> ${this.department}</p>
            <p><b>Level:</b> ${this.level}</p>
            <p><b>Credits:</b> ${this.credits}</p>
            <p><b>Instructor:</b> ${this.instructor}</p>
            <p><b>Semester:</b> ${this.semester}</p>
            <p>${this.description}</p>
        `;
    }
}

// JSON File Upload Handling
document.getElementById("fileInput").addEventListener("change", function (event) {
    const file = event.target.files[0];
    const errorEl = document.getElementById("error");
    errorEl.textContent = "";

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);

            if (!Array.isArray(data)) {
                throw new Error("Invalid JSON structure.");
            }

            courses = data.map(item => new Course(item));
            filteredCourses = [...courses];

            generateFilters();
            renderCourseList();

        } catch (err) {
            errorEl.textContent = "Invalid JSON file format.";
        }
    };

    reader.readAsText(file);
});

// FILTERING LOGIC
function generateFilters() {
    fillDropdown("filter-dept", ["All", ...new Set(courses.map(c => c.department))]);
    fillDropdown("filter-level", ["All", ...new Set(courses.map(c => c.level))]);
    fillDropdown("filter-credits", ["All", ...new Set(courses.map(c => c.credits))]);
    fillDropdown("filter-instructor", ["All", ...new Set(courses.map(c => c.instructor))]);
}

function fillDropdown(id, values) {
    const select = document.getElementById(id);
    select.innerHTML = "";
    values.forEach(v => {
        const opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        select.appendChild(opt);
    });

    select.addEventListener("change", applyFilters);
}

function applyFilters() {
    const dept = document.getElementById("filter-dept").value;
    const level = document.getElementById("filter-level").value;
    const credits = document.getElementById("filter-credits").value;
    const instructor = document.getElementById("filter-instructor").value;

    filteredCourses = courses.filter(c => {
        return (dept === "All" || c.department === dept) &&
               (level === "All" || c.level == level) &&
               (credits === "All" || c.credits == credits) &&
               (instructor === "All" || c.instructor === instructor);
    });

    applySorting();
}

// SORTING LOGIC
document.getElementById("sort-by").addEventListener("change", applySorting);

function semesterToValue(sem) {
    const [season, year] = sem.split(" ");
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
    return parseInt(year) * 10 + order[season];
}

function applySorting() {
    const sortBy = document.getElementById("sort-by").value;

    filteredCourses.sort((a, b) => {
        switch (sortBy) {
            case "id-asc": return a.id.localeCompare(b.id);
            case "id-desc": return b.id.localeCompare(a.id);
            case "title-asc": return a.title.localeCompare(b.title);
            case "title-desc": return b.title.localeCompare(a.title);
            case "semester-asc": return semesterToValue(a.semester) - semesterToValue(b.semester);
            case "semester-desc": return semesterToValue(b.semester) - semesterToValue(a.semester);
            default: return 0;
        }
    });

    renderCourseList();
}

// RENDERING LOGIC
function renderCourseList() {
    const list = document.getElementById("course-list");
    list.innerHTML = "";

    filteredCourses.forEach(course => {
        const div = document.createElement("div");
        div.className = "course-item";
        div.textContent = course.id;

        div.addEventListener("click", () => {
            document.getElementById("details-content").innerHTML = course.formatDetails();
        });

        list.appendChild(div);
    });
}
