
const APPLICATIONS_KEY = "smartplaceApplications";

// Load all student applications for Admin
function loadAdminApplications() {

    const applications =
        JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];

    displayAdminApplications(applications);

}


// Display Admin Applications
function displayAdminApplications(applications) {

    const container = document.getElementById(
        "adminApplicationsContainer"
    );

    // Check whether applications exist
    if (applications.length === 0) {

        container.innerHTML = `
            <p>No matching student applications found.</p>
        `;

        return;
    }

    // Display student applications
    container.innerHTML = applications.map(application => {

        const statusClass = application.status
            .toLowerCase()
            .replace(/\s+/g, "-");

        return `
            <div class="admin-application-card">

                <h3>${application.studentName}</h3>

                <p>💼 Position: ${application.jobTitle}</p>

                <p>🏢 Company: ${application.company}</p>

                <p>📍 Location: ${application.location}</p>

                <p>📧 Email: ${application.studentEmail}</p>

                <p>Application ID: ${application.applicationId}</p>

                <p>
                    📅 Applied:
                    ${new Date(application.appliedAt).toLocaleDateString("en-IN")}
                </p>

                <span class="admin-application-status ${statusClass}">
                    ${application.status}
                </span>

                <br><br>

                <button onclick="viewApplication('${application.applicationId}')">
    View Application
</button>
<br><br>

<button onclick="deleteApplication('${application.applicationId}')">
    Delete Application
</button>
            </div>

            <br>
        `;

    }).join("");

}
// Search and Filter Admin Applications
function filterAdminApplications() {

    const searchInput = document.getElementById(
        "adminApplicationSearch"
    ).value.toLowerCase().trim();

    const statusFilter = document.getElementById(
        "adminApplicationStatusFilter"
    ).value;

    const applications =
        JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];

    const filteredApplications = applications.filter(application => {

        const matchesSearch =
            application.studentName.toLowerCase().includes(searchInput) ||
            application.studentEmail.toLowerCase().includes(searchInput) ||
            application.company.toLowerCase().includes(searchInput) ||
            application.jobTitle.toLowerCase().includes(searchInput);

        const matchesStatus =
            statusFilter === "all" ||
            application.status === statusFilter;

        return matchesSearch && matchesStatus;

    });

    displayAdminApplications(filteredApplications);

}
// Delete Application Record
function deleteApplication(applicationId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this application record? This action cannot be undone."
    );

    if (!confirmDelete) {
        return;
    }

    // Get all applications
    const applications =
        JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];

    // Remove the selected application
    const updatedApplications = applications.filter(app =>
        app.applicationId !== applicationId
    );

    // Save updated application records
    localStorage.setItem(
        APPLICATIONS_KEY,
        JSON.stringify(updatedApplications)
    );

    // Refresh the Admin application list
    filterAdminApplications();

    alert("Application record deleted successfully!");

}
// View complete application details
function viewApplication(applicationId) {

    const applications =
        JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];

    const application = applications.find(app =>
        app.applicationId === applicationId
    );

    if (!application) {

        alert("Application not found.");

        return;
    }

    const content = document.getElementById(
        "applicationDetailsContent"
    );

    content.innerHTML = `

        <h3>Student Information</h3>

        <p><strong>Name:</strong> ${application.studentName}</p>

        <p><strong>Email:</strong> ${application.studentEmail}</p>


        <h3>Job Information</h3>

        <p><strong>Position:</strong> ${application.jobTitle}</p>

        <p><strong>Company:</strong> ${application.company}</p>

        <p><strong>Location:</strong> ${application.location}</p>

        <p><strong>Salary:</strong> ${application.salary || "Not available"}</p>


        <h3>Application Information</h3>

        <p><strong>Application ID:</strong> ${application.applicationId}</p>

        <p><strong>Applied Date:</strong>
            ${new Date(application.appliedAt).toLocaleDateString("en-IN")}
        </p>

        <p><strong>Status:</strong> ${application.status}</p>

    `;

    document.getElementById(
        "applicationDetailsModal"
    ).style.display = "flex";

}


// Close application details popup
function closeApplicationDetails() {

    document.getElementById(
        "applicationDetailsModal"
    ).style.display = "none";

}


// Load applications when page opens
document.addEventListener(
    "DOMContentLoaded",
    loadAdminApplications
);
