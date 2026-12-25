"use strict";
const subject = document.getElementById("subject");
const tbody = document.querySelector("#attendanceTable tbody");
const page = document.body.dataset.attendance;
const scope = "attendance:semester6:" + page;
let attendanceData = {};
let printDate = "";
function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
function write(key, value) { try { localStorage.setItem(key, value); } catch { /* Attendance remains available in this page. */ } }
function remove(key) { try { localStorage.removeItem(key); } catch {} }
function key() { return scope + ":" + subject.value; }
// Include the original row index since some enrollment numbers are duplicated in the source.
function rowKey(student, index) { return student.id + ":" + index; }
function updateCounts() {
  const present = students.filter((s,i) => attendanceData[rowKey(s,i)] === true).length;
  document.getElementById("totalCount").textContent = students.length;
  document.getElementById("presentCount").textContent = present;
  document.getElementById("absentCount").textContent = students.length - present;
}
function updateDateTimeDisplay() {
  document.getElementById("dateTimeDisplay").textContent = printDate;
  document.getElementById("printSubject").textContent = "Subject: " + subject.options[subject.selectedIndex].text;
}
function populateTable() {
  try {
    const data = JSON.parse(read(key()) || "{}");
    attendanceData = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch { attendanceData = {}; }
  printDate = read(key() + ":printDate") || "";
  tbody.replaceChildren();
  const fragment = document.createDocumentFragment();
  students.forEach((student, index) => {
    const row = document.createElement("tr");
    [index + 1, student.id, student.name].forEach(value => {
      const td = document.createElement("td"); td.textContent = value; row.appendChild(td);
    });
    const cell = document.createElement("td");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("aria-label", "Present: " + student.name);
    const id = rowKey(student, index);
    checkbox.checked = attendanceData[id] === true;
    row.classList.toggle("present", checkbox.checked);
    checkbox.addEventListener("change", () => {
      row.classList.toggle("present", checkbox.checked);
      attendanceData[id] = checkbox.checked;
      write(key(), JSON.stringify(attendanceData));
      updateCounts();
    });
    row.addEventListener("click", event => { if (event.target !== checkbox) checkbox.click(); });
    cell.appendChild(checkbox);
    row.appendChild(cell);
    fragment.appendChild(row);
  });
  tbody.appendChild(fragment);
  updateCounts();
  updateDateTimeDisplay();
}
function resetAttendance() {
  remove(key());
  remove(key() + ":printDate");
  populateTable();
}
function printAttendance() {
  const now = new Date();
  printDate = "Dated: " + now.toLocaleDateString("en-IN") + " at " + now.toLocaleTimeString("en-IN");
  write(key() + ":printDate", printDate);
  updateDateTimeDisplay();
  window.print();
}
const previousSubject = read(scope + ":selectedSubject");
if (Array.from(subject.options).some(option => option.value === previousSubject)) subject.value = previousSubject;
subject.addEventListener("change", () => {
  write(scope + ":selectedSubject", subject.value);
  populateTable();
});
document.getElementById("resetAttendance").addEventListener("click", resetAttendance);
document.getElementById("printAttendance").addEventListener("click", printAttendance);
populateTable();
