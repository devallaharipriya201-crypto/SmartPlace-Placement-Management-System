/* =========================================
   SMARTPLACE LOGIN
   PHASE 2 - STEP 2.1
========================================= */


/* =========================================
   GET PORTAL FROM URL
========================================= */

const params = new URLSearchParams(window.location.search);

const portal =
    params.get("portal") || "Student";


/* =========================================
   PORTAL INFORMATION
========================================= */

const portalData = {

    Student: {
        title: "Student Login",
        description:
            "Sign in to discover opportunities, track applications and build your placement profile."
    },

    Administrative: {
        title: "Administrative Login",
        description:
            "Sign in to manage students, companies, placement drives and campus activities."
    },

    Recruiter: {
        title: "Recruiter Login",
        description:
            "Sign in to discover talent, create opportunities and manage recruitment activities."
    }

};


/* =========================================
   SET PORTAL INFORMATION
========================================= */

const currentPortal =
    portalData[portal] || portalData.Student;


document.getElementById("portalTitle").textContent =
    currentPortal.title;


document.getElementById("portalDescription").textContent =
    currentPortal.description;


/* =========================================
   ELEMENTS
========================================= */

const loginForm =
    document.getElementById("loginForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const confirmPasswordInput =
    document.getElementById("confirmPassword");

const passwordToggle =
    document.getElementById("passwordToggle");

const confirmPasswordToggle =
    document.getElementById("confirmPasswordToggle");


/* =========================================
   PASSWORD SHOW / HIDE
========================================= */

function setupPasswordToggle(button, input) {

    button.addEventListener("click", function () {

        const isPassword =
            input.type === "password";

        input.type =
            isPassword ? "text" : "password";


        const icon =
            button.querySelector("i");


        if (isPassword) {

            icon.classList.remove("fa-eye");

            icon.classList.add("fa-eye-slash");

            button.setAttribute(
                "aria-label",
                "Hide password"
            );

        } else {

            icon.classList.remove("fa-eye-slash");

            icon.classList.add("fa-eye");

            button.setAttribute(
                "aria-label",
                "Show password"
            );

        }

    });

}


setupPasswordToggle(
    passwordToggle,
    passwordInput
);


setupPasswordToggle(
    confirmPasswordToggle,
    confirmPasswordInput
);


/* =========================================
   PASSWORD RULES
========================================= */

function checkPasswordRules(password) {

    return {

        length:
            password.length >= 6,

        uppercase:
            /[A-Z]/.test(password),

        lowercase:
            /[a-z]/.test(password),

        number:
            /[0-9]/.test(password),

        special:
            /[^A-Za-z0-9]/.test(password)

    };

}


/* =========================================
   UPDATE PASSWORD UI
========================================= */

function updateRequirement(
    elementId,
    valid
) {

    const element =
        document.getElementById(elementId);

    const icon =
        element.querySelector("i");


    if (valid) {

        element.classList.add("valid");

        icon.className =
            "fa-solid fa-circle-check";

    } else {

        element.classList.remove("valid");

        icon.className =
            "fa-solid fa-circle-xmark";

    }

}


/* =========================================
   PASSWORD INPUT EVENT
========================================= */

passwordInput.addEventListener(
    "input",
    function () {

        const password =
            passwordInput.value;

        const rules =
            checkPasswordRules(password);


        updateRequirement(
            "lengthRule",
            rules.length
        );


        updateRequirement(
            "uppercaseRule",
            rules.uppercase
        );


        updateRequirement(
            "lowercaseRule",
            rules.lowercase
        );


        updateRequirement(
            "numberRule",
            rules.number
        );


        updateRequirement(
            "specialRule",
            rules.special
        );

    }
);


/* =========================================
   EMAIL VALIDATION
========================================= */

function isValidEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(email);

}


/* =========================================
   SHOW ERROR
========================================= */

function showError(
    elementId,
    message
) {

    document.getElementById(elementId)
        .textContent = message;

}


/* =========================================
   CLEAR ERROR
========================================= */

function clearErrors() {

    showError(
        "emailError",
        ""
    );

    showError(
        "passwordError",
        ""
    );

    showError(
        "confirmPasswordError",
        ""
    );

}


/* =========================================
   VALIDATE LOGIN
========================================= */

function validateForm() {

    clearErrors();

    let valid = true;


    /* Email */

    const email =
        emailInput.value.trim();


    if (email === "") {

        showError(
            "emailError",
            "Please enter your email address."
        );

        valid = false;

    } else if (!isValidEmail(email)) {

        showError(
            "emailError",
            "Please enter a valid email address."
        );

        valid = false;

    }


    /* Password */

    const password =
        passwordInput.value;


    const rules =
        checkPasswordRules(password);


    const passwordValid =
        rules.length &&
        rules.uppercase &&
        rules.lowercase &&
        rules.number &&
        rules.special;


    if (!passwordValid) {

        showError(
            "passwordError",
            "Password does not meet all requirements."
        );

        valid = false;

    }


    /* Confirm Password */

    const confirmPassword =
        confirmPasswordInput.value;


    if (confirmPassword === "") {

        showError(
            "confirmPasswordError",
            "Please confirm your password."
        );

        valid = false;

    } else if (
        password !== confirmPassword
    ) {

        showError(
            "confirmPasswordError",
            "Passwords do not match."
        );

        valid = false;

    }


    return valid;

}


/* =========================================
   LOGIN SUBMIT
========================================= */

loginForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        if (!validateForm()) {

            return;

        }


        /*
            FRONTEND DEMO ONLY

            Real authentication will be
            connected with Java + MySQL
            in later phases.
        */


        const dashboardPages = {

    Student:
        "dashboards/student-dashboard.html",

    Administrative:
        "dashboards/admin-dashboard.html",

    Recruiter:
        "dashboards/recruiter-dashboard.html"

};


const dashboard =
    dashboardPages[portal];


if (dashboard) {

    window.location.href = dashboard;

}


        /*
            We intentionally do NOT redirect
            to dashboard yet.

            Dashboard is Phase 2 - next step.
        */

    }
);


/* =========================================
   TOAST
========================================= */

function showLoginToast(
    title,
    message
) {

    const toast =
        document.getElementById(
            "loginToast"
        );

    document.getElementById(
        "loginToastTitle"
    ).textContent = title;


    document.getElementById(
        "loginToastMessage"
    ).textContent = message;


    toast.classList.add("show");


    setTimeout(
        function () {

            toast.classList.remove("show");

        },
        4000
    );

}


/* =========================================
   CLOSE TOAST
========================================= */

document.getElementById(
    "closeLoginToast"
).addEventListener(
    "click",
    function () {

        document.getElementById(
            "loginToast"
        ).classList.remove("show");

    }
);


/* =========================================
   FORGOT PASSWORD
========================================= */

document.getElementById(
    "forgotPassword"
).addEventListener(
    "click",
    function () {

        showLoginToast(
            "Forgot Password",
            "Password recovery will be connected with OTP in a later step."
        );

    }
);


/* =========================================
   CONSOLE
========================================= */

console.log(
    `SmartPlace ${portal} Login loaded successfully.`
);