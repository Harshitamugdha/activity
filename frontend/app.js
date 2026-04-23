const seedStudents = [
  { name: "Riya", age: 22, course: "Btech", attendance: 92 },
  { name: "Aarav", age: 20, course: "Data Science", attendance: 61 },
  { name: "Neha", age: 23, course: "MBA", attendance: 78 },
  { name: "Kabir", age: 21, course: "Design", attendance: 49 },
];

const storeKey = "campus-pulse-students";
const studentForm = document.getElementById("student-form");
const studentList = document.getElementById("student-list");
const searchInput = document.getElementById("search");
const attendanceInput = document.getElementById("attendance");
const attendanceValue = document.getElementById("attendance-value");
const actionBoard = document.getElementById("action-board");
const template = document.getElementById("student-card-template");

let students = JSON.parse(localStorage.getItem(storeKey) || "null") || seedStudents;

const isRisk = (attendance) => attendance < 65;

function refreshKpis() {
  const total = students.length;
  const riskCount = students.filter((s) => isRisk(s.attendance)).length;
  const activePercent = total ? Math.round(((total - riskCount) / total) * 100) : 0;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-risk").textContent = riskCount;
  document.getElementById("kpi-active").textContent = `${activePercent}%`;
}

function refreshActions() {
  actionBoard.innerHTML = "";
  const riskyStudents = students.filter((s) => isRisk(s.attendance));

  if (!riskyStudents.length) {
    actionBoard.innerHTML = "<li>All clear. No urgent interventions 🎉</li>";
    return;
  }

  riskyStudents.forEach((s) => {
    const item = document.createElement("li");
    item.textContent = `Contact ${s.name} (${s.course}) — attendance is ${s.attendance}%.`; 
    actionBoard.appendChild(item);
  });
}

function renderList() {
  const term = searchInput.value.trim().toLowerCase();
  studentList.innerHTML = "";

  students
    .filter((s) => `${s.name} ${s.course}`.toLowerCase().includes(term))
    .forEach((student, index) => {
      const node = template.content.cloneNode(true);
      node.querySelector(".student-name").textContent = student.name;
      node.querySelector(".student-meta").textContent = `${student.age} yrs • ${student.course}`;

      const attendanceBadge = node.querySelector(".attendance");
      attendanceBadge.textContent = `${student.attendance}% attendance`;
      attendanceBadge.classList.add(isRisk(student.attendance) ? "risk" : "safe");

      node.querySelector(".ghost-btn").addEventListener("click", () => {
        students[index].attendance = Math.max(students[index].attendance + 15, 75);
        persistAndRender();
      });

      studentList.appendChild(node);
    });
}

function persistAndRender() {
  localStorage.setItem(storeKey, JSON.stringify(students));
  refreshKpis();
  refreshActions();
  renderList();
}

attendanceInput.addEventListener("input", () => {
  attendanceValue.textContent = `${attendanceInput.value}%`;
});

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const student = {
    name: document.getElementById("name").value.trim(),
    age: Number(document.getElementById("age").value),
    course: document.getElementById("course").value,
    attendance: Number(attendanceInput.value),
  };

  if (!student.name) return;
  students.unshift(student);
  studentForm.reset();
  attendanceInput.value = 85;
  attendanceValue.textContent = "85%";
  persistAndRender();
});

searchInput.addEventListener("input", renderList);
persistAndRender();
