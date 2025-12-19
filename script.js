
const state = {
    scale: 4, // 4, 5, or 7
    isCgpaMode: false,
    courses: []
};

// Grading Scales Configuration
const scales = {
    4: [
        { label: 'A (4.0)', value: 4 },
        { label: 'A- (3.7)', value: 3.7 },
        { label: 'B+ (3.3)', value: 3.3 },
        { label: 'B (3.0)', value: 3 },
        { label: 'B- (2.7)', value: 2.7 },
        { label: 'C+ (2.3)', value: 2.3 },
        { label: 'C (2.0)', value: 2 },
        { label: 'C- (1.7)', value: 1.7 },
        { label: 'D+ (1.3)', value: 1.3 },
        { label: 'D (1.0)', value: 1 },
        { label: 'F (0.0)', value: 0 }
    ],
    5: [
        { label: 'A (5.0)', value: 5 },
        { label: 'B (4.0)', value: 4 },
        { label: 'C (3.0)', value: 3 },
        { label: 'D (2.0)', value: 2 },
        { label: 'E (1.0)', value: 1 },
        { label: 'F (0.0)', value: 0 }
    ],
    7: [
        { label: '7 (High Dist.)', value: 7 },
        { label: '6 (Dist.)', value: 6 },
        { label: '5 (Credit)', value: 5 },
        { label: '4 (Pass)', value: 4 },
        { label: '3 (Fail)', value: 3 },
        { label: '2 (Fail)', value: 2 },
        { label: '1 (Fail)', value: 1 }
    ]
};

// DOM Elements
const courseList = document.getElementById('course-list');
const addCourseBtn = document.getElementById('add-course-btn');
const resetBtn = document.getElementById('reset-btn');
const scaleTabs = document.querySelectorAll('.tab');
const cgpaToggle = document.getElementById('cgpa-mode');
const cgpaSection = document.getElementById('cgpa-inputs');
const prevUnitsInput = document.getElementById('prev-units');
const prevPointsInput = document.getElementById('prev-points');

const displayTotalUnits = document.getElementById('total-units');
const displayTotalPoints = document.getElementById('total-points');
const displayGpa = document.getElementById('gpa-result');
const printBtn = document.getElementById('print-btn');

// Initialization
function init() {
    addCourseRow();
    addCourseRow();
    addCourseRow();
    setupEventListeners();
    calculate();
}

function setupEventListeners() {
    addCourseBtn.addEventListener('click', () => addCourseRow());
    printBtn.addEventListener('click', () => window.print());

    resetBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all data?')) {
            courseList.innerHTML = '';
            addCourseRow();
            addCourseRow();
            addCourseRow();
            prevUnitsInput.value = '';
            prevPointsInput.value = '';
            calculate();
        }
    });

    scaleTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            // Update active tab UI
            scaleTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');

            // Update state
            state.scale = parseInt(e.target.dataset.scale);

            // Refresh all dropdowns
            updateAllGradeDropdowns();
            calculate();
        });
    });

    cgpaToggle.addEventListener('change', (e) => {
        state.isCgpaMode = e.target.checked;
        if (state.isCgpaMode) {
            cgpaSection.classList.remove('hidden');
        } else {
            cgpaSection.classList.add('hidden');
        }
        calculate();
    });

    // Inputs for calculation triggers
    prevUnitsInput.addEventListener('input', calculate);
    prevPointsInput.addEventListener('input', calculate);
}

function getGradeOptionsHtml(scale) {
    const options = scales[scale];
    return options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
}

function addCourseRow() {
    const row = document.createElement('div');
    row.className = 'course-row';

    row.innerHTML = `
        <input type="text" placeholder="Course Code" class="course-name">
        <input type="number" placeholder="Units" class="course-unit" min="0" step="1">
        <select class="course-grade">
            <option value="" disabled selected>Grade</option>
            ${getGradeOptionsHtml(state.scale)}
        </select>
        <button class="btn-remove" title="Remove Course">&times;</button>
    `;

    // Add event listeners for this specific row
    const unitInput = row.querySelector('.course-unit');
    const gradeSelect = row.querySelector('.course-grade');
    const removeBtn = row.querySelector('.btn-remove');

    unitInput.addEventListener('input', calculate);
    gradeSelect.addEventListener('change', calculate);

    removeBtn.addEventListener('click', () => {
        if (courseList.children.length > 1) {
            row.remove();
            calculate();
        }
    });

    courseList.appendChild(row);
}

function updateAllGradeDropdowns() {
    const rows = document.querySelectorAll('.course-row');
    rows.forEach(row => {
        const select = row.querySelector('.course-grade');
        // Save current index if possible, or reset
        const currentVal = select.value;

        select.innerHTML = `<option value="" disabled selected>Grade</option>` + getGradeOptionsHtml(state.scale);

        // Attempt to preserve value if it makes sense, otherwise reset
        // For switching scales, it's safer to reset grade to user selection to avoid confusion
        select.value = "";
    });
}

function calculate() {
    let currentUnits = 0;
    let currentPoints = 0;

    const rows = document.querySelectorAll('.course-row');

    rows.forEach(row => {
        const unit = parseFloat(row.querySelector('.course-unit').value);
        const grade = parseFloat(row.querySelector('.course-grade').value);

        if (!isNaN(unit) && !isNaN(grade)) {
            currentUnits += unit;
            currentPoints += (unit * grade);
        }
    });

    let finalUnits = currentUnits;
    let finalPoints = currentPoints;

    if (state.isCgpaMode) {
        const prevUnits = parseFloat(prevUnitsInput.value) || 0;
        const prevPoints = parseFloat(prevPointsInput.value) || 0;
        finalUnits += prevUnits;
        finalPoints += prevPoints;
    }

    displayTotalUnits.textContent = finalUnits;
    displayTotalPoints.textContent = finalPoints.toFixed(2);

    const gpa = finalUnits > 0 ? (finalPoints / finalUnits) : 0;
    displayGpa.textContent = gpa.toFixed(2);
}

// Start the app
init();
