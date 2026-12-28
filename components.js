// Shared menu and footer for every page except index.html, which has its own copy.
// They are kept here rather than fetched so that pages also work when opened from disk.
const NAVBAR_HTML = `<nav class="navbar">
    <div class="navbar-container">
        <button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Toggle menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
        </button>

        <a href="index.html" class="navbar-brand">QUICMap</a>
        <div class="nav-links desktop-only">
            <a href="index.html">Home</a>
            <a href="index.html#map">Map</a>
            <a href="methodology.html">ComEX'25</a>
            <a href="tnsm2026.html">TNSM'26</a>
            <a href="authors.html">About us</a>
        </div>
    </div>
    <div class="mobile-sidebar" id="mobileSidebar">
        <div class="sidebar-header">
            <span class="sidebar-title">Menu</span>
            <button class="close-sidebar-btn" id="closeSidebarBtn">&times;</button>
        </div>
        <div class="sidebar-content">
            <a href="index.html">Home</a>
            <a href="index.html#map">Map</a>
            <a href="methodology.html">ComEX'25</a>
            <a href="tnsm2026.html">TNSM'26</a>
            <a href="authors.html">About us</a>
            <div class="sidebar-divider"></div>
        </div>
    </div>
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
</nav>`;

const FOOTER_HTML = `<footer>
    <p>&copy; 2025&ndash;2026 QUICMap • Funded by JSPS, VINIF, NAFOSTED, Chiba University and HUST • Hosted on GitHub Pages • <a href="index.html#scanning-info">Scanning information and opt-out</a></p>
</footer>`;

document.addEventListener("DOMContentLoaded", function() {
    // index.html already contains its own menu and footer
    const navbar = document.getElementById("navbar-placeholder");
    if (navbar && !navbar.querySelector(".navbar")) {
        navbar.innerHTML = NAVBAR_HTML;
        setupMobileMenu();
    }
    highlightActiveLink();

    const footer = document.getElementById("footer-placeholder");
    if (footer && !footer.querySelector("footer")) {
        footer.innerHTML = FOOTER_HTML;
    }
});

function highlightActiveLink() {
    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    const navLinks = document.querySelectorAll(".nav-links a");
    
    navLinks.forEach(link => {
        // Get the href attribute
        const href = link.getAttribute("href");
        
        // Check if the href matches the current path
        // We handle "index.html" specifically and also exact matches
        if (href === currentPath || (currentPath === "index.html" && href === "./") || (href.includes(currentPath) && currentPath !== "")) {
             link.classList.add("active");
        } else {
             link.classList.remove("active");
        }
    });
}
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const mobileSidebar = document.getElementById('mobileSidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    function openSidebar() {
        mobileSidebar.classList.add('active');
        sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    function closeSidebar() {
        mobileSidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', openSidebar);
    }

    if (closeSidebarBtn) {
        closeSidebarBtn.addEventListener('click', closeSidebar);
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeSidebar);
    }
}
