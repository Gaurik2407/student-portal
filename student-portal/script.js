// Initial State
const defaultState = {
    name: "Guest Student",
    dob: "",
    classYear: "FY",
    semester: "Sem 1",
    bloodGroup: "Unknown",
    course: "Not Set",
    residency: "Day Scholar",
    attendance: 0,
    result: 0
};

// Load state from local storage or use default
let studentState = JSON.parse(localStorage.getItem('studentData')) || defaultState;

document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadAttendance();
    loadResult();
    updateMiniProfile();

    // Form Submit Handler
    document.getElementById('studentForm').addEventListener('submit', (e) => {
        e.preventDefault();

        studentState.name = document.getElementById('name').value;
        studentState.dob = document.getElementById('dob').value;
        studentState.classYear = document.getElementById('classYear').value;
        studentState.semester = document.getElementById('semester').value;
        studentState.bloodGroup = document.getElementById('bloodGroup').value;
        studentState.course = document.getElementById('course').value;

        const residencyInput = document.querySelector('input[name="residency"]:checked');
        if (residencyInput) studentState.residency = residencyInput.value;

        saveData();
        loadProfile();
        updateMiniProfile();

        alert("Profile Saved Successfully!");
    });
});

// --- Navigation Logic ---
function switchTab(tabId) {
    // Hide all contents
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    // Deactivate all nav links
    document.querySelectorAll('.nav-links li').forEach(el => el.classList.remove('active'));

    // Show selected
    document.getElementById(tabId).classList.add('active');

    // Activate nav link (finding by onclick attribute for simplicity)
    const navItems = document.querySelectorAll('.nav-links li');
    if (tabId === 'profile') navItems[0].classList.add('active');
    if (tabId === 'attendance') navItems[1].classList.add('active');
    if (tabId === 'results') navItems[2].classList.add('active');

    // Close sidebar on mobile
    if (window.innerWidth < 768) {
        document.querySelector('.sidebar').classList.remove('open');
    }
}

function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}

// --- Data Management ---
function saveData() {
    localStorage.setItem('studentData', JSON.stringify(studentState));
}

function loadProfile() {
    // Fill Form Inputs
    document.getElementById('name').value = studentState.name !== "Guest Student" ? studentState.name : "";
    document.getElementById('dob').value = studentState.dob;
    document.getElementById('classYear').value = studentState.classYear;
    document.getElementById('semester').value = studentState.semester;
    document.getElementById('bloodGroup').value = studentState.bloodGroup;
    document.getElementById('course').value = studentState.course === "Not Set" ? "Science" : studentState.course;

    // Radio selection
    const radios = document.getElementsByName('residency');
    for (let r of radios) {
        if (r.value === studentState.residency) r.checked = true;
    }

    // Update Display Card
    document.getElementById('displayName').textContent = studentState.name;
    document.getElementById('displayClass').textContent = `${studentState.classYear} (${studentState.semester})`;
    document.getElementById('displayCourse').textContent = studentState.course;
    document.getElementById('displayBlood').textContent = studentState.bloodGroup;
    document.getElementById('displayResidency').textContent = studentState.residency;

    const dobFormatted = studentState.dob ? new Date(studentState.dob).toLocaleDateString() : "--";
    document.getElementById('displayDob').textContent = dobFormatted;
}

function updateMiniProfile() {
    document.getElementById('miniName').textContent = studentState.name;
}

// --- Attendance Logic ---
function saveAttendance() {
    const val = parseInt(document.getElementById('attendanceInput').value);
    if (isNaN(val) || val < 0 || val > 100) {
        alert("Please enter a valid percentage (0-100)");
        return;
    }
    studentState.attendance = val;
    saveData();
    loadAttendance();
}

function loadAttendance() {
    const val = studentState.attendance;
    const circle = document.getElementById('attendanceCircle');
    const msg = document.getElementById('attendanceMsg');

    document.getElementById('attendanceVal').textContent = val + "%";

    // Update chart (conic gradient)
    // Note: Conic gradient syntax: from 0deg, color percentage, gray percentage
    let color = getComputedStyle(document.documentElement).getPropertyValue('--highlight-mint');

    // Check 75% Rule
    if (val < 75) {
        color = getComputedStyle(document.documentElement).getPropertyValue('--alert-peach');
        msg.textContent = "🚨 Low Attendance! You need 75% to appear for exams.";
        circle.style.background = `conic-gradient(${color} ${val}%, #f0f0f0 0%)`;
        circle.classList.add('danger-zone');
    } else {
        msg.textContent = "✅ You are eligible for exams.";
        circle.style.background = `conic-gradient(${color} ${val}%, #f0f0f0 0%)`;
        circle.classList.remove('danger-zone');
    }
}

// --- Results Logic ---
function saveResult() {
    const val = parseFloat(document.getElementById('resultInput').value);
    if (isNaN(val)) return;

    studentState.result = val;
    saveData();
    loadResult();
}

function loadResult() {
    const val = studentState.result;
    document.getElementById('resultVal').textContent = `Stored Marks/CGPA: ${val}`;

    let grade = "-";
    if (val >= 9 || val >= 90) grade = "O";
    else if (val >= 8 || val >= 80) grade = "A+";
    else if (val >= 7 || val >= 70) grade = "A";
    else if (val >= 6 || val >= 60) grade = "B";
    else if (val > 0) grade = "P";
    else grade = "-";

    document.getElementById('gradeBadge').textContent = grade;
}
