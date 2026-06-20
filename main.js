// Common scripts for PlacementPro
document.addEventListener('DOMContentLoaded', () => {
  // Preloader hide
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.style.opacity = '0';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 500);
    }, 600);
  }

  // Theme Management
  initTheme();

  // Load Navbar & Footer dynamically if placeholder exists
  injectCommonElements();

  // Scroll to Top
  initScrollToTop();
});

// Theme Management Logic
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Update toggle button icon if it exists
  updateThemeToggleIcon(savedTheme);

  window.toggleTheme = function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggleIcon(newTheme);
    
    // Fire a custom event for charts to update colors
    window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme: newTheme } }));
  };
}

function updateThemeToggleIcon(theme) {
  const icon = document.querySelector('#themeToggleBtn i');
  if (icon) {
    if (theme === 'dark') {
      icon.className = 'bi bi-sun-fill';
    } else {
      icon.className = 'bi bi-moon-fill';
    }
  }
}

// Scroll to Top Logic
function initScrollToTop() {
  const backToTop = document.getElementById('backToTop');
  if (!backToTop) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Dynamic Navigation and Footer Injection
function injectCommonElements() {
  const navPlaceholder = document.getElementById('navbar-placeholder');
  const footerPlaceholder = document.getElementById('footer-placeholder');

  const currentPath = window.location.pathname;
  const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';

  if (navPlaceholder) {
    navPlaceholder.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-dark glass-nav fixed-top py-3">
        <div class="container">
          <a class="navbar-brand d-flex align-items-center" href="index.html">
            <span class="fs-3 fw-bold bg-gradient text-transparent bg-clip-text" style="background: linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-secondary) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-family: var(--font-heading);">
              <i class="bi bi-rocket-takeoff-fill me-2 text-cyan"></i>PlacementPro
            </span>
          </a>
          <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          
          <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav mx-auto">
              <li class="nav-item">
                <a class="nav-link ${pageName === 'index.html' ? 'active' : ''}" href="index.html">Home</a>
              </li>
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${['aptitude.html', 'technical.html', 'company.html', 'interview.html', 'mocktest.html'].includes(pageName) ? 'active' : ''}" href="#" id="prepDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Prep Zones
                </a>
                <ul class="dropdown-menu dropdown-menu-dark glass-panel p-2 mt-2" aria-labelledby="prepDropdown">
                  <li><a class="dropdown-item rounded" href="aptitude.html"><i class="bi bi-calculator me-2"></i>Aptitude Preparation</a></li>
                  <li><a class="dropdown-item rounded" href="technical.html"><i class="bi bi-code-slash me-2"></i>Technical MCQs</a></li>
                  <li><a class="dropdown-item rounded" href="company.html"><i class="bi bi-building me-2"></i>Company Preparation</a></li>
                  <li><a class="dropdown-item rounded" href="interview.html"><i class="bi bi-people me-2"></i>Interview Preparation</a></li>
                  <li><a class="dropdown-item rounded" href="mocktest.html"><i class="bi bi-journal-check me-2"></i>Mock Test Center</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a class="nav-link ${pageName === 'resume.html' ? 'active' : ''}" href="resume.html">Resume Builder</a>
              </li>
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${['materials.html', 'blog.html'].includes(pageName) ? 'active' : ''}" href="#" id="resourcesDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Resources
                </a>
                <ul class="dropdown-menu dropdown-menu-dark glass-panel p-2 mt-2" aria-labelledby="resourcesDropdown">
                  <li><a class="dropdown-item rounded" href="materials.html"><i class="bi bi-file-earmark-pdf me-2"></i>Study Materials</a></li>
                  <li><a class="dropdown-item rounded" href="blog.html"><i class="bi bi-newspaper me-2"></i>Career Blog</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a class="nav-link ${pageName === 'dashboard.html' ? 'active' : ''}" href="dashboard.html">Dashboard</a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${pageName === 'about.html' ? 'active' : ''}" href="about.html">About</a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${pageName === 'contact.html' ? 'active' : ''}" href="contact.html">Contact</a>
              </li>
            </ul>
            
            <div class="d-flex align-items-center gap-3 mt-3 mt-lg-0">
              <!-- Theme Toggle -->
              <button class="btn btn-secondary-glass p-2 d-flex align-items-center justify-content-center" id="themeToggleBtn" onclick="toggleTheme()" style="width: 40px; height: 40px; border-radius: 50%;">
                <i class="bi bi-moon-fill"></i>
              </button>

              <!-- Notifications -->
              <div class="dropdown">
                <button class="btn btn-secondary-glass p-2 d-flex align-items-center justify-content-center notification-bell" id="notificationDropdown" data-bs-toggle="dropdown" aria-expanded="false" style="width: 40px; height: 40px; border-radius: 50%;">
                  <i class="bi bi-bell-fill"></i>
                  <span class="notification-badge"></span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark glass-panel p-2 mt-2 notification-menu" aria-labelledby="notificationDropdown">
                  <li class="dropdown-header text-white border-bottom border-secondary pb-2 mb-2">Notifications</li>
                  <li>
                    <a class="dropdown-item rounded py-2 border-bottom border-secondary border-opacity-25" href="dashboard.html">
                      <div class="d-flex justify-content-between mb-1">
                        <span class="fw-semibold text-cyan">Daily Challenge Active</span>
                        <small class="text-muted">Just now</small>
                      </div>
                      <p class="mb-0 text-wrap fs-7 small text-white-50">Solve today's coding puzzle on DSA and maintain your streak!</p>
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item rounded py-2 border-bottom border-secondary border-opacity-25" href="mocktest.html">
                      <div class="d-flex justify-content-between mb-1">
                        <span class="fw-semibold text-warning">New Amazon Mock Test</span>
                        <small class="text-muted">2 hours ago</small>
                      </div>
                      <p class="mb-0 text-wrap fs-7 small text-white-50">Practice the latest patterns shared by recently placed candidates.</p>
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item rounded py-2" href="dashboard.html">
                      <div class="d-flex justify-content-between mb-1">
                        <span class="fw-semibold text-success">Badge Unlocked!</span>
                        <small class="text-muted">Yesterday</small>
                      </div>
                      <p class="mb-0 text-wrap fs-7 small text-white-50">Congratulations! You earned the "Quantitative Master" badge.</p>
                    </a>
                  </li>
                </ul>
              </div>

              <!-- Auth Trigger -->
              <div id="nav-auth-area">
                <a href="login.html" class="btn btn-primary-glass px-4 py-2">Login</a>
              </div>
            </div>
          </div>
        </div>
      </nav>
    `;

    // Ensure we update theme toggler state again after element injection
    const savedTheme = localStorage.getItem('theme') || 'dark';
    updateThemeToggleIcon(savedTheme);
    checkNavAuth();
  }

  if (footerPlaceholder) {
    footerPlaceholder.innerHTML = `
      <footer class="glass-panel border-0 border-top mt-5 py-5" style="border-radius: 0;">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-4 col-md-6">
              <h5 class="mb-3 fw-bold bg-gradient text-transparent bg-clip-text" style="background: linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-secondary) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-family: var(--font-heading);">
                PlacementPro
              </h5>
              <p class="text-secondary small">Your comprehensive, modern placement and internship preparation partner. Master aptitude, practice code reviews, simulate company interviews, and track your achievements all in one platform.</p>
              <div class="d-flex gap-3 mt-3">
                <a href="#" class="btn btn-secondary-glass p-2 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; border-radius: 50%;"><i class="bi bi-facebook"></i></a>
                <a href="#" class="btn btn-secondary-glass p-2 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; border-radius: 50%;"><i class="bi bi-twitter-x"></i></a>
                <a href="#" class="btn btn-secondary-glass p-2 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; border-radius: 50%;"><i class="bi bi-linkedin"></i></a>
                <a href="#" class="btn btn-secondary-glass p-2 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; border-radius: 50%;"><i class="bi bi-github"></i></a>
              </div>
            </div>
            <div class="col-lg-2 col-md-6">
              <h6 class="text-white fw-bold mb-3">Preparation Zones</h6>
              <ul class="list-unstyled d-flex flex-column gap-2 small">
                <li><a href="aptitude.html" class="text-secondary">Quantitative Aptitude</a></li>
                <li><a href="technical.html" class="text-secondary">Technical MCQs</a></li>
                <li><a href="company.html" class="text-secondary">Company Specifics</a></li>
                <li><a href="interview.html" class="text-secondary">Interview Catalog</a></li>
                <li><a href="mocktest.html" class="text-secondary">Mock Tests</a></li>
              </ul>
            </div>
            <div class="col-lg-2 col-md-6">
              <h6 class="text-white fw-bold mb-3">Utility Links</h6>
              <ul class="list-unstyled d-flex flex-column gap-2 small">
                <li><a href="resume.html" class="text-secondary">Resume Builder</a></li>
                <li><a href="dashboard.html" class="text-secondary">Dashboard Console</a></li>
                <li><a href="materials.html" class="text-secondary">Study Notes</a></li>
                <li><a href="blog.html" class="text-secondary">Success Blog</a></li>
              </ul>
            </div>
            <div class="col-lg-4 col-md-6">
              <h6 class="text-white fw-bold mb-3">Newsletter</h6>
              <p class="text-secondary small">Subscribe to get notified about immediate hiring opportunities, roadmaps, and latest prep questions.</p>
              <div class="input-group">
                <input type="email" class="form-control glass-input" placeholder="Your Email" aria-label="Your Email" id="newsletter-email">
                <button class="btn btn-primary-glass" type="button" onclick="subscribeNewsletter()">Subscribe</button>
              </div>
            </div>
          </div>
          <hr class="my-4 border-secondary border-opacity-25">
          <div class="row align-items-center">
            <div class="col-md-6 text-center text-md-start">
              <p class="mb-0 text-secondary small">&copy; 2026 PlacementPro. All rights reserved.</p>
            </div>
            <div class="col-md-6 text-center text-md-end mt-2 mt-md-0">
              <a href="about.html" class="text-secondary small me-3">About Us</a>
              <a href="contact.html" class="text-secondary small me-3">Contact Support</a>
              <a href="#" class="text-secondary small">Privacy Policy</a>
            </div>
          </div>
        </div>
      </footer>
    `;
  }
}

// Subscribe Newsletter Alert Simulation
window.subscribeNewsletter = function() {
  const email = document.getElementById('newsletter-email')?.value;
  if (!email || !email.includes('@')) {
    showNotification('Error', 'Please enter a valid email address.', 'danger');
    return;
  }
  showNotification('Success!', 'Thank you for subscribing to PlacementPro newsletter.', 'success');
  if (document.getElementById('newsletter-email')) {
    document.getElementById('newsletter-email').value = '';
  }
}

// Notification System
window.showNotification = function(title, message, type = 'primary') {
  let container = document.getElementById('notification-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'notification-toast-container';
    container.style.position = 'fixed';
    container.style.bottom = '20px';
    container.style.right = '20px';
    container.style.zIndex = '99999';
    container.className = 'd-flex flex-column gap-2';
    document.body.appendChild(container);
  }

  const toastId = 'toast-' + Date.now();
  const toast = document.createElement('div');
  toast.id = toastId;
  toast.className = `toast glass-panel p-3 border-start border-${type} border-4 show fade-in`;
  toast.style.width = '300px';
  toast.style.opacity = '1';
  toast.innerHTML = `
    <div class="d-flex justify-content-between align-items-center">
      <strong class="text-${type}">${title}</strong>
      <button type="button" class="btn-close btn-close-white small" onclick="this.parentElement.parentElement.remove()"></button>
    </div>
    <div class="mt-2 text-white small">${message}</div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    const el = document.getElementById(toastId);
    if (el) {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.5s ease';
      setTimeout(() => el.remove(), 500);
    }
  }, 4000);
}

// Dynamic Login Check
function checkNavAuth() {
  const authArea = document.getElementById('nav-auth-area');
  if (!authArea) return;

  const currentUser = localStorage.getItem('currentUser');
  if (currentUser) {
    const user = JSON.parse(currentUser);
    authArea.innerHTML = `
      <div class="dropdown">
        <button class="btn btn-primary-glass dropdown-toggle d-flex align-items-center gap-2" id="userMenuDropdown" data-bs-toggle="dropdown" aria-expanded="false">
          <i class="bi bi-person-circle"></i>${user.name.split(' ')[0]}
        </button>
        <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark glass-panel p-2 mt-2" aria-labelledby="userMenuDropdown">
          <li><a class="dropdown-item rounded" href="dashboard.html"><i class="bi bi-speedometer2 me-2"></i>My Dashboard</a></li>
          <li><a class="dropdown-item rounded" href="resume.html"><i class="bi bi-file-earmark-person me-2"></i>My Resume</a></li>
          <li><hr class="dropdown-divider border-secondary border-opacity-25"></li>
          <li><a class="dropdown-item rounded text-danger" href="#" onclick="logoutUser(event)"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
        </ul>
      </div>
    `;
  }
}

window.logoutUser = function(e) {
  if (e) e.preventDefault();
  localStorage.removeItem('currentUser');
  showNotification('Success', 'Logged out successfully!', 'success');
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}
