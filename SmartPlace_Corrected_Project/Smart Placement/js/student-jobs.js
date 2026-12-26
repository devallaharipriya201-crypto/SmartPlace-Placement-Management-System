"use strict";

// Sample opportunities for the frontend demonstration.
// These are sample records, not live company vacancies.
const sampleJobs = [
    {
        title: "Graduate Software Engineer",
        company: "TechNova Solutions",
        location: "Bengaluru",
        type: "Full-time",
        salary: "₹6 LPA",
        minCGPA: 7.5,
        maxBacklogs: 0,
        skills: ["Java", "SQL", "Data Structures"],
        description: "Entry-level opportunity for graduates interested in building and maintaining software applications."
    },
    {
        title: "Frontend Developer Intern",
        company: "PixelCraft Technologies",
        location: "Remote",
        type: "Internship",
        salary: "₹20,000/month",
        minCGPA: 6.5,
        maxBacklogs: 1,
        skills: ["HTML", "CSS", "JavaScript"],
        description: "Work on responsive web pages and learn practical frontend development in a guided team."
    },
    {
        title: "Junior Software Engineer",
        company: "CloudCore Systems",
        location: "Hyderabad",
        type: "Full-time",
        salary: "₹5 LPA",
        minCGPA: 7.0,
        maxBacklogs: 0,
        skills: ["C", "Python", "DBMS"],
        description: "Begin your software engineering career while working with application and database teams."
    },
    {
        title: "Java Developer Trainee",
        company: "BrightPath Digital",
        location: "Chennai",
        type: "Trainee",
        salary: "₹3.5 LPA",
        minCGPA: 6.0,
        maxBacklogs: 2,
        skills: ["Java", "OOP", "MySQL"],
        description: "A trainee role focused on Java programming, object-oriented concepts and relational databases."
    },
    {
        title: "Associate QA Engineer",
        company: "QualityNest",
        location: "Pune",
        type: "Full-time",
        salary: "₹4 LPA",
        minCGPA: 6.5,
        maxBacklogs: 0,
        skills: ["Testing", "SQL", "Problem Solving"],
        description: "Support software quality activities and learn manual testing and defect reporting."
    }
];

const STUDENT_PROFILE_KEY = "smartplaceStudentProfile";
const APPLICATIONS_KEY = "smartplaceApplications";
function normalizeSkill(skill) {
    return String(skill || "")
        .trim()
        .toLowerCase()
        // Ignore common proficiency words so "Python basics" can match "Python".
        .replace(/\b(basics?|beginner|intermediate|advanced|proficient|learning)\b/g, "")
        .replace(/[^a-z0-9]+/g, "");
}

function getStudentProfile() {
    try {
        const savedProfile = localStorage.getItem(STUDENT_PROFILE_KEY);
        if (!savedProfile) return null;

        const profile = JSON.parse(savedProfile);
        if (!profile || typeof profile !== "object") return null;

        const cgpaText = String(profile["CGPA"] ?? "").trim();
        const backlogText = String(profile["Active Backlogs"] ?? "").trim();
        const skillsValue = profile["Technical Skills"];

        if (
            !cgpaText || cgpaText.toLowerCase() === "not added" ||
            !backlogText || backlogText.toLowerCase() === "not added"
        ) {
            return null;
        }

        const cgpa = Number(cgpaText);
        const backlogs = Number(backlogText);

        if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) return null;
        if (!Number.isInteger(backlogs) || backlogs < 0) return null;

        const rawSkills = Array.isArray(skillsValue)
            ? skillsValue
            : String(skillsValue || "").split(/[,;\n|]+/);

        const skills = rawSkills
            .map(skill => normalizeSkill(skill))
            .filter(Boolean);

        if (skills.length === 0) return null;

        return { cgpa, backlogs, skills };
    } catch (error) {
        console.error("Unable to read saved student profile:", error);
        return null;
    }
}

function checkJobEligibility(job, studentProfile) {
    if (!studentProfile) {
        return {
            eligible: false,
            profileMissing: true,
            reasons: ["Add your CGPA, active backlogs and technical skills to your Student Profile."]
        };
    }

    const reasons = [];

    if (studentProfile.cgpa < Number(job.minCGPA)) {
        reasons.push(`Your CGPA (${studentProfile.cgpa}) is below the required ${job.minCGPA}.`);
    }

    if (studentProfile.backlogs > Number(job.maxBacklogs)) {
        reasons.push(`You have ${studentProfile.backlogs} active backlog(s); this job allows ${job.maxBacklogs}.`);
    }

    const studentSkills = new Set(studentProfile.skills);
    const missingSkills = job.skills.filter(requiredSkill =>
        !studentSkills.has(normalizeSkill(requiredSkill))
    );

    if (missingSkills.length > 0) {
        reasons.push(`Missing required skill(s): ${missingSkills.join(", ")}.`);
    }

    return {
        eligible: reasons.length === 0,
        profileMissing: false,
        reasons: reasons.length ? reasons : ["You meet the CGPA, backlog and all required-skill criteria."]
    };
}

function renderJobs(jobs) {
    const jobList = document.getElementById("jobList");
    const resultCount = document.getElementById("resultCount");
    if (!jobList || !resultCount) return;

    resultCount.textContent = jobs.length + (jobs.length === 1 ? " opportunity found" : " opportunities found");
    jobList.replaceChildren();

    if (jobs.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No opportunities match your search. Try another keyword or location.";
        jobList.appendChild(empty);
        return;
    }

    // Read the saved profile once, then compare it with each displayed job.
    const studentProfile = getStudentProfile();

    jobs.forEach(job => {
        const card = document.createElement("article");
        card.className = "job-card";

        const title = document.createElement("h3");
        title.textContent = job.title;

        const company = document.createElement("div");
        company.className = "company";
        company.textContent = job.company;

        const eligibility = checkJobEligibility(job, studentProfile);
        const eligibilityStatus = document.createElement("p");
        eligibilityStatus.className = eligibility.profileMissing
            ? "eligibility-status eligibility-incomplete"
            : eligibility.eligible
                ? "eligibility-status eligibility-eligible"
                : "eligibility-status eligibility-not-eligible";
        eligibilityStatus.textContent = eligibility.profileMissing
            ? "Complete Profile"
            : eligibility.eligible ? "Eligible" : "Not Eligible";

        const eligibilityDetails = document.createElement("p");
        eligibilityDetails.className = "eligibility-details";
        eligibilityDetails.textContent = eligibility.reasons.join(" ");

        const meta = document.createElement("div");
        meta.className = "job-meta";
        [job.location, job.type].forEach(value => {
            const tag = document.createElement("span");
            tag.textContent = value;
            meta.appendChild(tag);
        });

        const salary = document.createElement("p");
        salary.className = "job-salary";
        salary.textContent = "Package: " + job.salary;

        const skills = document.createElement("p");
        skills.textContent = "Required skills: " + job.skills.join(", ");

        const requirements = document.createElement("p");
        requirements.className = "job-requirements";
        requirements.textContent = `Eligibility criteria: CGPA ${job.minCGPA} or above · Maximum ${job.maxBacklogs} active backlog(s)`;

        const description = document.createElement("p");
        description.textContent = job.description;

        const applyButton = document.createElement("button");
        applyButton.type = "button";
        applyButton.textContent = "Apply";
        applyButton.addEventListener("click", () => {

    // Check whether the student is eligible.
    if (!eligibility.eligible) {
        alert("You are not eligible to apply for this job.");
        return;
    }

    try {
        // Get the student's saved profile.
        const profile = JSON.parse(
            localStorage.getItem(STUDENT_PROFILE_KEY)
        );

        if (!profile || !profile["Full Name"] || !profile["Email Address"]) {
            alert("Please complete your Student Profile before applying.");
            return;
        }

        // Get existing applications.
        const applications = JSON.parse(
            localStorage.getItem(APPLICATIONS_KEY) || "[]"
        );
// Check whether the student has already applied for this job.
const alreadyApplied = applications.some(application =>
    application.studentEmail?.toLowerCase().trim() ===
        profile["Email Address"].toLowerCase().trim() &&
    application.jobTitle?.toLowerCase().trim() ===
        job.title.toLowerCase().trim() &&
    application.company?.toLowerCase().trim() ===
        job.company.toLowerCase().trim()
);

// Stop duplicate applications.
if (alreadyApplied) {
    alert("You have already applied for this job.");
    return;
}
        // Create a new application.
        // Create a unique application record.
const application = {
    applicationId: "APP-" + Date.now(),

    jobTitle: job.title,
    company: job.company,
    location: job.location,
    salary: job.salary,

    studentName: profile["Full Name"],
    studentEmail: profile["Email Address"],

    appliedAt: new Date().toISOString(),

    status: "Applied"
};

// Save the application.
applications.push(application);

localStorage.setItem(
    APPLICATIONS_KEY,
    JSON.stringify(applications)
);

        alert(
    "APPLICATION SUBMITTED SUCCESSFULLY!\n\n" +
    "Application ID: " + application.applicationId + "\n" +
    "Job Role: " + application.jobTitle + "\n" +
    "Company: " + application.company + "\n" +
    "Status: " + application.status
);

    } catch (error) {
        console.error("Application error:", error);
        alert("Unable to submit your application. Please try again.");
    }
});

        // Create an expandable section for complete job information.
const jobDetails = document.createElement("details");
jobDetails.className = "job-details";

const detailsSummary = document.createElement("summary");
detailsSummary.textContent = "View Full Details";

jobDetails.append(
    detailsSummary,
    description,
    requirements,
    skills,
    eligibilityDetails
);

card.append(
    title,
    company,
    eligibilityStatus,
    meta,
    salary,
    jobDetails,
    applyButton
);
        jobList.appendChild(card);
    });
}

function filterJobs() {
    const searchTerm = (document.getElementById("jobSearch")?.value || "").trim().toLowerCase();
    const location = (document.getElementById("locationFilter")?.value || "").toLowerCase();
    const company = (document.getElementById("companyFilter")?.value || "").toLowerCase();
    const jobType = (document.getElementById("jobTypeFilter")?.value || "").toLowerCase();

    const filtered = sampleJobs.filter(job => {
        const searchable = [
            job.title, job.company, job.location, job.type,
            ...job.skills, job.description
        ].join(" ").toLowerCase();

        const matchesSearch = !searchTerm || searchable.includes(searchTerm);
        const matchesLocation = !location || job.location.toLowerCase() === location;
        const matchesCompany = !company || job.company.toLowerCase() === company;
        const matchesJobType = !jobType || job.type.toLowerCase() === jobType;

        return matchesSearch && matchesLocation && matchesCompany && matchesJobType;
    });

    renderJobs(filtered);
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("searchButton")?.addEventListener("click", filterJobs);
    document.getElementById("jobSearch")?.addEventListener("input", filterJobs);
    document.getElementById("locationFilter")?.addEventListener("change", filterJobs);
    document.getElementById("companyFilter")?.addEventListener("change", filterJobs);
    document.getElementById("jobTypeFilter")?.addEventListener("change", filterJobs);
    document.getElementById("jobSearch")?.addEventListener("keydown", event => {
        if (event.key === "Enter") filterJobs();
    });

    renderJobs(sampleJobs);
});
