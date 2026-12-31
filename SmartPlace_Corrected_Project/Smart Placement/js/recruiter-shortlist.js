const APPLICATIONS_KEY = "smartplaceApplications";

function readApplications() {
    try {
        const saved = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Unable to read saved applications:", error);
        return [];
    }
}

function saveApplications(applications) {
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getStatusClass(status) {
    const allowedStatuses = ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"];
    const safeStatus = allowedStatuses.includes(status) ? status : "Applied";
    return safeStatus.toLowerCase().replace(/\s+/g, "-");
}
// Populate Company Filter
function populateRecruiterCompanyFilter(applications) {

    const companyFilter =
        document.getElementById("recruiterCompanyFilter");

    if (!companyFilter) return;

    const selectedCompany = companyFilter.value;

    const companies = [
        ...new Set(
            applications
                .map(application => application.company)
                .filter(company => company)
        )
    ];

    companyFilter.innerHTML =
        '<option value="all">All Companies</option>';

    companies.forEach(company => {

        const option = document.createElement("option");

        option.value = company;
        option.textContent = company;

        companyFilter.appendChild(option);

    });

    if (companies.includes(selectedCompany)) {
        companyFilter.value = selectedCompany;
    }
}


// Filter Recruiter Applications
function filterRecruiterApplications(applications) {

    const searchInput =
        document.getElementById("recruiterCandidateSearch");

    const companyFilter =
        document.getElementById("recruiterCompanyFilter");

    const statusFilter =
        document.getElementById("recruiterStatusFilter");

    const searchText =
        searchInput ? searchInput.value.trim().toLowerCase() : "";

    const selectedCompany =
        companyFilter ? companyFilter.value : "all";

    const selectedStatus =
        statusFilter ? statusFilter.value : "all";

    return applications.filter(application => {

        const matchesSearch =
            String(application.studentName || "").toLowerCase().includes(searchText) ||
            String(application.studentEmail || "").toLowerCase().includes(searchText) ||
            String(application.jobTitle || "").toLowerCase().includes(searchText);

        const matchesCompany =
            selectedCompany === "all" ||
            application.company === selectedCompany;

        const matchesStatus =
            selectedStatus === "all" ||
            application.status === selectedStatus;

        return matchesSearch && matchesCompany && matchesStatus;

    });
}

function ensureApplicationIds(applications) {
    let changed = false;
    const usedIds = new Set();

    applications.forEach((application, index) => {
        if (!application || typeof application !== "object") return;

        let id = String(application.applicationId || "").trim();
        if (!id || usedIds.has(id)) {
            id = `APP-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`;
            application.applicationId = id;
            changed = true;
        }

        usedIds.add(id);

        if (!application.status) {
            application.status = "Applied";
            changed = true;
        }
    });

    if (changed) saveApplications(applications);
    return applications;
}

function loadRecruiterApplications() {
    const container = document.getElementById("recruiterApplicationsContainer");
    if (!container) return;

    const applications = ensureApplicationIds(readApplications())
        .filter(application => application && typeof application === "object");
        const countElement = document.getElementById("recruiterCandidateCount");

if (countElement) {
    countElement.textContent =
        `Total Candidates: ${applications.length}`;
}
// Calculate candidate status counts
const statusCounts = {
    "Applied": 0,
    "Under Review": 0,
    "Shortlisted": 0,
    "Selected": 0,
    "Rejected": 0
};

applications.forEach(application => {
    const status = statusCounts.hasOwnProperty(application.status)
        ? application.status
        : "Applied";

    statusCounts[status]++;
});

// Display candidate status summary
const summaryContainer =
    document.getElementById("candidateStatusSummary");

if (summaryContainer) {
    summaryContainer.innerHTML = `
        <h3>Candidate Status Summary</h3>

        <p>Applied: ${statusCounts["Applied"]}</p>
        <p>Under Review: ${statusCounts["Under Review"]}</p>
        <p>Shortlisted: ${statusCounts["Shortlisted"]}</p>
        <p>Selected: ${statusCounts["Selected"]}</p>
        <p>Rejected: ${statusCounts["Rejected"]}</p>
    `;
}
// Populate company dropdown
populateRecruiterCompanyFilter(applications);

// Apply search and filters
const filteredApplications =
    filterRecruiterApplications(applications);
    if (applications.length === 0) {
        container.innerHTML = "<p>No student applications available yet. Ask students to apply for jobs first.</p>";
        return;
    }

    container.innerHTML = filteredApplications.map(application => {
        const status = ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"].includes(application.status)
            ? application.status
            : "Applied";
        const appliedDate = application.appliedAt
            ? new Date(application.appliedAt).toLocaleDateString("en-IN")
            : "Not available";
        const id = escapeHTML(application.applicationId);
        const statusClass = getStatusClass(status);

        return `
            <div class="recruiter-decision-card">
                <h3>${escapeHTML(application.studentName || "Student name not available")}</h3>
                <p>💼 Position: ${escapeHTML(application.jobTitle || "Not available")}</p>
                <p>🏢 Company: ${escapeHTML(application.company || "Not available")}</p>
                <p>📍 Location: ${escapeHTML(application.location || "Not available")}</p>
                <p>💰 Salary: ${escapeHTML(application.salary || "Not available")}</p>
                <p>📧 Email: ${escapeHTML(application.studentEmail || "Not available")}</p>
                <p>🆔 Application ID: ${id}</p>
                <p>📅 Applied on: ${escapeHTML(appliedDate)}</p>

                <span class="decision-status ${statusClass}">${escapeHTML(status)}</span>

<br><br>

<button
    type="button"
    data-action="view-profile"
    data-application-id="${id}">
    View Candidate Profile
</button>

<br><br>

<label for="status-${id}">Update Application Status:</label>
                <select
                    id="status-${id}"
                    data-action="update-status"
                    data-application-id="${id}"
                >
                    <option value="Applied" ${status === "Applied" ? "selected" : ""}>Applied</option>
                    <option value="Under Review" ${status === "Under Review" ? "selected" : ""}>Under Review</option>
                    <option value="Shortlisted" ${status === "Shortlisted" ? "selected" : ""}>Shortlisted</option>
                    <option value="Selected" ${status === "Selected" ? "selected" : ""}>Selected</option>
                    <option value="Rejected" ${status === "Rejected" ? "selected" : ""}>Rejected</option>
                </select>
            </div>
            <br>
        `;
    }).join("");
}

function updateApplicationStatus(applicationId, newStatus) {
    const allowedStatuses = ["Applied", "Under Review", "Shortlisted", "Selected", "Rejected"];

    if (!allowedStatuses.includes(newStatus)) {
        alert("Invalid application status.");
        loadRecruiterApplications();
        return;
    }

    const applications = ensureApplicationIds(readApplications());
    const application = applications.find(item =>
        item && String(item.applicationId) === String(applicationId)
    );

    if (!application) {
        alert("Application not found. Please refresh the recruiter page and try again.");
        loadRecruiterApplications();
        return;
    }

    application.status = newStatus;
    saveApplications(applications);
    loadRecruiterApplications();
    alert(`Application status updated to ${newStatus}.`);
}

document.addEventListener("change", event => {
    const statusSelect = event.target.closest(
        'select[data-action="update-status"][data-application-id]'
    );

    if (!statusSelect) return;

    const applicationId = statusSelect.dataset.applicationId;
    const newStatus = statusSelect.value;

    updateApplicationStatus(applicationId, newStatus);
});

document.addEventListener("DOMContentLoaded", loadRecruiterApplications);
window.addEventListener("storage", event => {
    if (event.key === APPLICATIONS_KEY) loadRecruiterApplications();
});
// Recruiter Search and Filter Events

document.addEventListener("input", event => {

    if (event.target.id === "recruiterCandidateSearch") {
        loadRecruiterApplications();
    }

});

document.addEventListener("change", event => {

    if (
        event.target.id === "recruiterCompanyFilter" ||
        event.target.id === "recruiterStatusFilter"
    ) {
        loadRecruiterApplications();
    }

});
// View Candidate Profile Button
document.addEventListener("click", event => {

    const button = event.target.closest(
        'button[data-action="view-profile"]'
    );

    if (!button) return;

    const applicationId = button.dataset.applicationId;

    openCandidateProfile(applicationId);

});
// View Resume and Certification Documents
document.addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-document-id]"
    );

    if (!button) return;

    const documentId = button.dataset.documentId;

    viewUploadedDocument(documentId);

});

// Open Candidate Profile
function openCandidateProfile(applicationId) {

    const applications = readApplications();

    const application = applications.find(item =>
        String(item.applicationId) === String(applicationId)
    );

    if (!application) {
        alert("Application not found.");
        return;
    }

    const modal = document.getElementById("candidateProfileModal");
    const content = document.getElementById("candidateProfileContent");

    let profile;

    try {
        profile = JSON.parse(
            localStorage.getItem("smartplaceStudentProfile") || "null"
        );
    } catch (error) {
        profile = null;
    }

    if (
        !profile ||
        String(profile["Email Address"] || "").trim().toLowerCase() !==
        String(application.studentEmail || "").trim().toLowerCase()
    ) {

        content.innerHTML = `
            <h3>Profile Not Available</h3>
            <p>Candidate: ${escapeHTML(application.studentName)}</p>
            <p>Email: ${escapeHTML(application.studentEmail)}</p>
            <p>No matching saved student profile was found.</p>
        `;

        modal.style.display = "flex";
        return;
    }

    content.innerHTML = `
        <h3>Personal Information</h3>
        <p>Name: ${escapeHTML(profile["Full Name"])}</p>
        <p>Email: ${escapeHTML(profile["Email Address"])}</p>
        <p>Phone: ${escapeHTML(profile["Phone Number"])}</p>
        <p>Location: ${escapeHTML(profile["Location"])}</p>

        <h3>Academic Information</h3>
        <p>College: ${escapeHTML(profile["College Name"])}</p>
        <p>Degree: ${escapeHTML(profile["Degree"])}</p>
        <p>Department: ${escapeHTML(profile["Department"])}</p>
        <p>Current Year: ${escapeHTML(profile["Current Year"])}</p>
        <p>CGPA: ${escapeHTML(profile["CGPA"])}</p>
        <p>Active Backlogs: ${escapeHTML(profile["Active Backlogs"])}</p>

        <h3>Technical Skills</h3>
        <p>${escapeHTML(profile["Technical Skills"] || "Not added")}</p>

        <h3>Projects</h3>
        <p>${escapeHTML(profile["Projects"] || "Not added")}</p>

        <h3>Internships</h3>
        <p>${escapeHTML(profile["Internships"] || "Not added")}</p>

        <h3>Certifications</h3>

<p>${escapeHTML(profile["Certifications"] || "Not added")}</p>

<p>
    Certificate PDFs:
    ${escapeHTML(profile["Certification PDFs"] || "Not uploaded")}
</p>

<div>
    ${
        Array.isArray(profile["Certification Document IDs"]) &&
        profile["Certification Document IDs"].length > 0

        ? profile["Certification Document IDs"].map((documentId, index) => `
            <button
                type="button"
                data-document-id="${escapeHTML(documentId)}">
                View Certification ${index + 1}
            </button>
            <br><br>
        `).join("")

        : (profile["Certification PDFs"]
            ? "<p>Certificate filenames are saved, but the actual PDFs are not stored yet. Please re-upload the certification PDFs from Student Profile and save the profile.</p>"
            : "<p>No certification documents available.</p>")
    }
</div>

<h3>Resume</h3>

<p>${escapeHTML(profile["Resume PDF"] || "Not uploaded")}</p>

${
    profile["Resume Document ID"]
        ? `
            <button
                type="button"
                data-document-id="${escapeHTML(profile["Resume Document ID"])}">
                View Resume
            </button>
        `
        : (profile["Resume PDF"]
            ? "<p>The filename is saved, but the actual PDF is not stored yet. Please re-upload the resume from Student Profile and save the profile.</p>"
            : "<p>No resume uploaded.</p>")
}
    `;

    modal.style.display = "flex";
}
// Close Candidate Profile
function closeCandidateProfile() {

    document.getElementById("candidateProfileModal")
        .style.display = "none";

}
