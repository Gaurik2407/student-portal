// Initial State
const defaultState = {
    name: "Gauri Sharma",
    dob: "2002-05-15",
    classYear: "TY",
    semester: "Sem 5",
    bloodGroup: "B+",
    course: "Computer Science",
    residency: "Hostel",
    subjectAttendance: [
        { subject: "Web Dev", total: 40, present: 38 },
        { subject: "Database", total: 38, present: 36 },
        { subject: "Maths", total: 30, present: 29 },
        { subject: "English", total: 25, present: 25 }
    ],
    result: 9.8,
    feePaid: true
};

// Load state from local storage or use default
let studentState = JSON.parse(localStorage.getItem('studentData')) || defaultState;

document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadAttendance();
    loadResult();
    updateFeeStatus();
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
    // Map simplified index to IDs (assuming order in HTML)
    // 0: Profile, 1: Attendance, 2: Results, 3: Timetable, 4: Fees
    if (tabId === 'profile') navItems[0].classList.add('active');
    if (tabId === 'attendance') navItems[1].classList.add('active');
    if (tabId === 'results') navItems[2].classList.add('active');
    if (tabId === 'timetable') navItems[3].classList.add('active');
    if (tabId === 'fees') navItems[4].classList.add('active');

    // Close sidebar on mobile
    if (window.innerWidth < 768) {
        document.querySelector('.sidebar').classList.remove('open');
    }
}

function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}

// --- Fees Logic ---
function payFees() {
    if (studentState.feePaid) return;

    const confirmPay = confirm("Proceed to pay ₹ 45,000?");
    if (confirmPay) {
        studentState.feePaid = true;
        saveData();
        updateFeeStatus();
        alert("Payment Successful! Recepit generated.");
    }
}

function updateFeeStatus() {
    const box = document.getElementById('feeStatusBox');
    const text = document.getElementById('feeStatusText');
    const paidAmt = document.getElementById('feePaid');
    const balAmt = document.getElementById('feeBalance');
    const icon = box.querySelector('i');

    if (studentState.feePaid) {
        box.classList.remove('box-pending');
        box.classList.add('box-paid');
        text.textContent = "Fees Paid";
        icon.className = "fa-solid fa-circle-check";

        paidAmt.textContent = "₹ 45,000";
        balAmt.textContent = "₹ 0";
    } else {
        box.classList.remove('box-paid');
        box.classList.add('box-pending');
        text.textContent = "Pending";
        icon.className = "fa-solid fa-clock";

        paidAmt.textContent = "₹ 0";
        balAmt.textContent = "₹ 45,000";
    }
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
function loadAttendance() {
    const subjects = studentState.subjectAttendance || [];
    const tableBody = document.getElementById('attendanceTableBody');
    tableBody.innerHTML = "";

    let totalLectures = 0;
    let totalPresent = 0;

    subjects.forEach(sub => {
        const percent = Math.round((sub.present / sub.total) * 100);
        totalLectures += sub.total;
        totalPresent += sub.present;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${sub.subject}</td>
            <td>${sub.total}</td>
            <td>${sub.present}</td>
            <td><strong>${percent}%</strong></td>
        `;
        tableBody.appendChild(row);
    });

    // Overall Calculation
    const overallPercent = totalLectures === 0 ? 0 : Math.round((totalPresent / totalLectures) * 100);

    // Update Chart
    document.getElementById('attendanceVal').textContent = overallPercent + "%";
    const circle = document.getElementById('attendanceCircle');
    const msg = document.getElementById('attendanceMsg');

    let color = getComputedStyle(document.documentElement).getPropertyValue('--highlight-mint');

    if (overallPercent < 75) {
        color = getComputedStyle(document.documentElement).getPropertyValue('--alert-peach');
        msg.textContent = "🚨 Low Attendance! (< 75%)";
        circle.style.background = `conic-gradient(${color} ${overallPercent}%, #f0f0f0 0%)`;
        circle.classList.add('danger-zone');
    } else {
        msg.textContent = "✅ You found the safe zone.";
        circle.style.background = `conic-gradient(${color} ${overallPercent}%, #f0f0f0 0%)`;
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
