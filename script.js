let semesterCount = 0;

// Grade values
const gradePoints = {
  A: 5, B: 4, C: 3, D: 2, E: 1, F: 0
};

// ----------------------------------------------------
// SAVE DATA INTO LOCAL STORAGE
// ----------------------------------------------------
function saveData() {
  const semesters = document.querySelectorAll(".semester");

  let data = [];

  semesters.forEach(sem => {
    let semesterObj = {
      courses: []
    };

    const courses = sem.querySelectorAll(".course");

    courses.forEach(c => {
      semesterObj.courses.push({
        code: c.querySelector(".courseCode").value,
        units: c.querySelector(".courseUnits").value,
        grade: c.querySelector(".courseGrade").value
      });
    });

    data.push(semesterObj);
  });

  localStorage.setItem("cgpa_data", JSON.stringify(data));
}

// ----------------------------------------------------
// LOAD DATA ON REFRESH
// ----------------------------------------------------
function loadData() {
  const raw = localStorage.getItem("cgpa_data");
  if (!raw) {
    addSemester();
    return;
  }

  const data = JSON.parse(raw);

  data.forEach(sem => {
    addSemester(false); // no default course
    let semesters = document.querySelectorAll(".semester");
    let semesterElement = semesters[semesters.length - 1];

    sem.courses.forEach(course => {
      addCourse(semesterElement, false);

      let allCourses = semesterElement.querySelectorAll(".course");
      let lastCourse = allCourses[allCourses.length - 1];

      lastCourse.querySelector(".courseCode").value = course.code;
      lastCourse.querySelector(".courseUnits").value = course.units;
      lastCourse.querySelector(".courseGrade").value = course.grade;
    });

    // If semester is empty, add one course
    if (sem.courses.length === 0) addCourse(semesterElement, false);
  });

  updateSemesterNumbers();
}

// ----------------------------------------------------
// ADD SEMESTER
// ----------------------------------------------------
function addSemester(addDefault = true) {
  semesterCount++;

  let semesterElement = document.createElement("div");
  semesterElement.className = "semester";

  semesterElement.innerHTML = `
    <div class="semesterCount-btn">
        <span class="sem-title">Semester ${semesterCount}</span>
        <button class="removeSemBtn btn btn-danger btn-sm">X</button>
    </div>

    <button class="addCourseBtn btn btn-primary">Add Course</button>
    <div class="courseList"></div>

    <p class="gpaDisplay gpaDisplay-text">GPA : 0.00</p>
  `;

  document.getElementById("semesterContainer").appendChild(semesterElement);

  // delete semester
  semesterElement.querySelector(".removeSemBtn").addEventListener("click", () => {
    semesterElement.remove();
    updateSemesterNumbers();
    saveData();
  });

  // add course button
  semesterElement.querySelector(".addCourseBtn").addEventListener("click", () => {
    addCourse(semesterElement);
  });

  if (addDefault) addCourse(semesterElement);

  saveData();
}

// ----------------------------------------------------
// ADD COURSE
// ----------------------------------------------------
function addCourse(semesterElement, save = true) {
  let course = document.createElement("div");
  course.className = "course";

  course.innerHTML = `
    <div>
        <table class="table table-bordered">
            <tr>
                <th>Course</th>
                <th>Units</th>
                <th>Grade</th>
            </tr>
            <tr>
                <td>
                  <span class="print-courseCode print-only"></span>
                  <input type="text" class="courseCode screen-only course-input form-control">
                </td>

                <td>
                  <span class="print-courseUnits print-only"></span>
                  <input class="courseUnits screen-only units-input form-control">
                </td>

                <td>
                  <span class="print-courseGrade print-only"></span>
                  <select class="courseGrade screen-only grade-select form-select form-select-sm">
                    <option></option>
                    <option value="A" >A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="E">E</option>
                    <option value="F">F</option>
                  </select>
                </td>
                <td><button class="removeCourseBtn btn btn-danger btn-sm">X</button></td>
            </tr>
        </table>
    </div>
  `;

  semesterElement.querySelector(".courseList").appendChild(course);

  course.querySelector(".removeCourseBtn").addEventListener("click", () => {
    course.remove();
    saveData();
  });

  if (save) saveData();
}

// ----------------------------------------------------
// GPA CALCULATION
// ----------------------------------------------------
function calculateGPA(semesterElement) {
  const courses = semesterElement.querySelectorAll(".course");

  let totalUnits = 0;
  let totalPoints = 0;

  courses.forEach(course => {
    let grade = course.querySelector(".courseGrade").value;
    let units = Number(course.querySelector(".courseUnits").value);

    if (units > 0) {
      totalUnits += units;
      totalPoints += gradePoints[grade] * units;
    }
  });

  let gpa = totalUnits > 0 ? (totalPoints / totalUnits).toFixed(2) : "0.00";
  semesterElement.querySelector(".gpaDisplay").textContent = `GPA: ${gpa}`;

  return { totalUnits, totalPoints };
}

// ----------------------------------------------------
// CGPA CALCULATION
// ----------------------------------------------------
function calculateCGPA() {
  const semesters = document.querySelectorAll(".semester");

  let allUnits = 0;
  let allPoints = 0;

  semesters.forEach(sem => {
    let result = calculateGPA(sem);
    allUnits += result.totalUnits;
    allPoints += result.totalPoints;
  });

  let cgpa = allUnits > 0 ? (allPoints / allUnits).toFixed(2) : "0.00";
  document.getElementById("cgpaDisplay").textContent = "CGPA: " + cgpa;

  showDegreeClass(parseFloat(cgpa));

  saveData();
}

document.getElementById("calculateBtn").addEventListener("click", calculateCGPA);

// ----------------------------------------------------
// CLASS OF DEGREE BASED ON CGPA
// ----------------------------------------------------
function showDegreeClass(cgpa) {
  let classText = "";

  if (cgpa >= 4.5) classText = "First Class";
  else if (cgpa >= 3.5) classText = "Second Class Upper";
  else if (cgpa >= 2.4) classText = "Second Class Lower";
  else if (cgpa >= 1.5) classText = "Third Class";
  else if (cgpa >= 1.0) classText = "Pass";
  else classText = "Fail";

  document.getElementById("classDisplay").textContent = "Class: " + classText;
}

// ----------------------------------------------------
// RESET BUTTON
// ----------------------------------------------------
document.getElementById("resetBtn").addEventListener("click", function () {
  localStorage.removeItem("cgpa_data");
  location.reload(); // refresh page
});


// ----------------------------------------------------
// DOWNLOAD PDF
// ----------------------------------------------------
document.getElementById("downloadBtn").addEventListener("click", () => {
  calculateCGPA();
  fillPrintValues();

  setTimeout(() => window.print(), 300);
});

// ----------------------------------------------------
// UPDATE SEMESTER NUMBERS
// ----------------------------------------------------
function updateSemesterNumbers() {
  const semesters = document.querySelectorAll(".semester");

  semesters.forEach((sem, index) => {
    sem.querySelector(".sem-title").textContent = `Semester ${index + 1}`;
  });

  semesterCount = semesters.length;

  saveData();
}

function fillPrintValues() {
  const courses = document.querySelectorAll(".course");

  courses.forEach(course => {
    course.querySelector(".print-courseCode").textContent =
      course.querySelector(".courseCode").value || "-";

    course.querySelector(".print-courseUnits").textContent =
      course.querySelector(".courseUnits").value || "-";

    course.querySelector(".print-courseGrade").textContent =
      course.querySelector(".courseGrade").value || "-";
  });
}

// ----------------------------------------------------
// ON PAGE LOAD
// ----------------------------------------------------
window.onload = () => {
  loadData();
};