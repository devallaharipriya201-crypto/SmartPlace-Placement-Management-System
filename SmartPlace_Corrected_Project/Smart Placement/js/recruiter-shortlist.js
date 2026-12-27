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

    if (applications.length === 0) {
        container.innerHTML = "<p>No student applications available yet. Ask students to apply for jobs first.</p>";
        return;
    }

    container.innerHTML = applications.map(application => {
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
