/* =================================
   SMARTPLACE
   FRONTEND JAVASCRIPT
================================= */


/* ================================
   PORTAL BUTTON
================================ */

function openPortal(portalName) {

    window.location.href =
        "login.html?portal=" +
        encodeURIComponent(portalName);

}


/* ================================
   GET STARTED
================================ */

function showLoginMessage() {

    showToast(
        "Welcome to SmartPlace",
        "Choose Student, Administrative or Recruiter Portal to continue."
    );

}


/* ================================
   TOAST NOTIFICATION
================================ */

function showToast(title, message) {

    const toast = document.getElementById("toast");
    const toastTitle = document.getElementById("toast-title");
    const toastMessage = document.getElementById("toast-message");

    toastTitle.textContent = title;
    toastMessage.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 4000);
}


function closeToast() {

    document.getElementById("toast").classList.remove("show");

}


/* ================================
   NAVIGATION ACTIVE STATE
================================ */

const navigationLinks = document.querySelectorAll(".navigation a");

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


/* ================================
   PORTAL CARD MOUSE EFFECT
================================ */

const portalCards = document.querySelectorAll(".portal-card");

portalCards.forEach(card => {

    card.addEventListener("mousemove", function(event) {

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 35;
        const rotateY = (centerX - x) / 35;

        card.style.transform =
            `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;

    });


    card.addEventListener("mouseleave", function() {

        card.style.transform = "";

    });

});


/* ================================
   SCROLL REVEAL
================================ */

const revealElements = document.querySelectorAll(
    ".portal-card, .feature-card, .about"
);

const observer = new IntersectionObserver(
    entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";

            }

        });

    },
    {
        threshold: 0.12
    }
);


revealElements.forEach(element => {

    element.style.opacity = "0";
    element.style.transform = "translateY(25px)";
    element.style.transition = "opacity 0.7s ease, transform 0.7s ease";

    observer.observe(element);

});


/* ================================
   CONSOLE MESSAGE
================================ */

console.log(
    "%c SmartPlace ",
    "background:#7045ff;color:white;padding:8px;border-radius:6px;font-weight:bold;"
);

console.log(
    "Smart Placement Assistance & Management System loaded successfully."
);