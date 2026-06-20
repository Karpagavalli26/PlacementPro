// PlacementPro Company Preparation Controller
document.addEventListener('DOMContentLoaded', () => {
  initCompanyPage();
});

function initCompanyPage() {
  bindCompanySelector();
  // Load TCS as default selection
  selectCompany('tcs');
}

function bindCompanySelector() {
  const cards = document.querySelectorAll('.company-card-btn');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      // Remove active states
      cards.forEach(c => c.classList.remove('border-info', 'pulse-glow'));
      // Add active state
      card.classList.add('border-info', 'pulse-glow');
      
      const companyKey = card.getAttribute('data-company');
      selectCompany(companyKey);
    });
  });
}

function selectCompany(key) {
  const data = window.placementData?.companies[key];
  if (!data) return;

  // Set titles and description
  const titleEl = document.getElementById('company-detail-name');
  const overviewEl = document.getElementById('company-detail-overview');
  const aptPatternEl = document.getElementById('company-detail-pattern');
  const interviewQuestionsList = document.getElementById('company-detail-questions');

  if (titleEl) titleEl.textContent = data.name;
  if (overviewEl) overviewEl.textContent = data.overview;
  if (aptPatternEl) aptPatternEl.textContent = data.aptitudePattern;

  // Render interview questions list
  if (interviewQuestionsList) {
    interviewQuestionsList.innerHTML = data.questions.map(q => `
      <li class="list-group-item bg-transparent text-secondary border-0 ps-0 py-2 d-flex align-items-start gap-2">
        <i class="bi bi-chat-left-quote text-cyan mt-1"></i>
        <span>${escapeHtml(q)}</span>
      </li>
    `).join('');
  }

  // Render recruitment roadmap timeline
  renderRecruitmentRoadmap(data.rounds);
}

function renderRecruitmentRoadmap(roundsStr) {
  const container = document.getElementById('recruitment-roadmap-timeline');
  if (!container) return;

  // Split rounds text by new lines
  const rounds = roundsStr.split('\n').filter(r => r.trim());

  container.innerHTML = `
    <div class="roadmap-container">
      <div class="roadmap-line"></div>
      ${rounds.map((round, index) => {
        const isLeft = index % 2 === 0;
        const stepNum = index + 1;
        const sideClass = isLeft ? 'roadmap-step-left' : 'roadmap-step-right';
        
        return `
          <div class="roadmap-step ${sideClass} fade-in" style="animation-delay: ${index * 0.1}s;">
            <div class="roadmap-badge bg-gradient" style="background: linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-secondary) 100%);">
              <span class="text-white small fw-bold">${stepNum}</span>
            </div>
            <div class="roadmap-card card glass-panel p-3">
              <h6 class="text-cyan fw-bold mb-1">Stage ${stepNum}</h6>
              <p class="mb-0 text-white-50 small">${escapeHtml(round.replace(/^\d+\.\s*/, ''))}</p>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function escapeHtml(text) {
  return text ? text.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;") : '';
}
