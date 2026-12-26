const APPLICATIONS_KEY = "smartplaceApplications";

function escapeApplicationHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function loadApplications() {
    const applicationsContainer = document.getElementById("applicationsContainer");
    if (!applicationsContainer) return;

    let applications = [];
    try {
        const saved = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
        applications = Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Unable to read applications:", error);
    }

    if (applications.length === 0) {
        applicationsContainer.innerHTML = "<p>You haven't applied for any jobs yet.</p>";
        return;
    }

    const allowedStatuses = ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"];

    applicationsContainer.innerHTML = applications.map(application => {
        const status = allowedStatuses.includes(application.status) ? application.status : "Applied";
        const statusClass = status.toLowerCase().replace(/\s+/g, "-");
        const appliedDate = application.appliedAt
            ? new Date(application.appliedAt).toLocaleDateString("en-IN")
            : "Not available";

        return `
            <div class="application-card">
                <h3>${escapeApplicationHTML(application.jobTitle || "Job title not available")}</h3>
                <p>${escapeApplicationHTML(application.company || "Company not available")}</p>
                <p>📍 ${escapeApplicationHTML(application.location || "Location not available")}</p>
                <p>Application ID: ${escapeApplicationHTML(application.applicationId || "Not available")}</p>
                <p>Applied on: ${escapeApplicationHTML(appliedDate)}</p>
                <span class="application-status ${statusClass}">${escapeApplicationHTML(status)}</span>
            </div>
            <br>
        `;
    }).join("");
}

document.addEventListener("DOMContentLoaded", loadApplications);
window.addEventListener("focus", loadApplications);
window.addEventListener("storage", event => {
    if (event.key === APPLICATIONS_KEY) loadApplications();
});
