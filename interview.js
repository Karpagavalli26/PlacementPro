// PlacementPro Interview Prep Controller
document.addEventListener('DOMContentLoaded', () => {
  initInterviewPage();
});

function initInterviewPage() {
  renderInterviewQuestions();
  renderGDTips();
  
  // Bind real-time search
  const searchInput = document.getElementById('search-interview');
  if (searchInput) {
    searchInput.addEventListener('input', renderInterviewQuestions);
  }
}

function renderInterviewQuestions() {
  const container = document.getElementById('interview-questions-accordion');
  if (!container) return;

  const searchQuery = document.getElementById('search-interview')?.value.toLowerCase() || '';
  const data = window.placementData?.interviews || { hr: [], technical: [], behavioral: [] };

  // Combine lists with category tags
  const combined = [
    ...data.hr.map(item => ({ ...item, category: 'HR' })),
    ...data.technical.map(item => ({ ...item, category: 'Technical' })),
    ...data.behavioral.map(item => ({ ...item, category: 'Behavioral' }))
  ];

  const filtered = combined.filter(item => {
    return item.question.toLowerCase().includes(searchQuery) || 
           item.answer.toLowerCase().includes(searchQuery) ||
           item.category.toLowerCase().includes(searchQuery);
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5 text-secondary">
        <i class="bi bi-chat-left-dots-fill fs-2 mb-2"></i>
        <p class="mb-0">No matching interview questions found.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((item, index) => {
    const isHr = item.category === 'HR';
    const isTech = item.category === 'Technical';
    const badgeColor = isHr ? 'info' : (isTech ? 'cyan' : 'purple');

    return `
      <div class="accordion-item glass-panel mb-3 border-0">
        <h2 class="accordion-header" id="heading-${item.id}">
          <button class="accordion-button collapsed bg-transparent text-white border-0 py-3" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${item.id}" aria-expanded="false" aria-controls="collapse-${item.id}">
            <div class="d-flex align-items-center justify-content-between w-100 pe-3 flex-wrap gap-2">
              <span class="fw-semibold text-start">${index + 1}. ${item.question}</span>
              <span class="badge bg-${badgeColor}-glass text-${badgeColor} text-uppercase fs-8">${item.category}</span>
            </div>
          </button>
        </h2>
        <div id="collapse-${item.id}" class="accordion-collapse collapse" aria-labelledby="heading-${item.id}" data-bs-parent="#interview-questions-accordion">
          <div class="accordion-body border-top border-secondary border-opacity-10 text-secondary">
            <h6 class="text-white fw-bold mb-2">Sample Answer Strategy:</h6>
            <p class="small text-secondary mb-3" style="line-height: 1.6; white-space: pre-wrap;">${item.answer}</p>
            
            <div class="p-3 bg-dark bg-opacity-30 rounded border border-secondary border-opacity-15">
              <strong class="text-warning small d-block mb-1"><i class="bi bi-lightbulb-fill me-1"></i>Pro Interviewer Tip:</strong>
              <p class="small mb-0 text-white-50">${item.tips}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderGDTips() {
  const container = document.getElementById('gd-tips-container');
  if (!container) return;

  const tips = window.placementData?.interviews?.gd_tips || [];
  container.innerHTML = tips.map(tip => `
    <div class="col-md-6 mb-3">
      <div class="glass-panel p-3 h-100 border-start border-cyan border-3">
        <h6 class="text-white fw-bold mb-2">${tip.title}</h6>
        <p class="mb-0 text-secondary small" style="line-height: 1.5;">${tip.text}</p>
      </div>
    </div>
  `).join('');
}
