// PlacementPro Study Materials Controller
document.addEventListener('DOMContentLoaded', () => {
  initMaterialsPage();
});

function initMaterialsPage() {
  renderMaterials();

  // Bind events
  const searchInput = document.getElementById('search-materials');
  const catFilter = document.getElementById('filter-materials-type');

  if (searchInput) searchInput.addEventListener('input', renderMaterials);
  if (catFilter) catFilter.addEventListener('change', renderMaterials);
}

function renderMaterials() {
  const container = document.getElementById('materials-grid-list');
  if (!container) return;

  const search = document.getElementById('search-materials')?.value.toLowerCase() || '';
  const type = document.getElementById('filter-materials-type')?.value || '';
  const list = window.placementData?.studyMaterials || [];

  const filtered = list.filter(item => {
    const matchSearch = item.title.toLowerCase().includes(search) || item.desc.toLowerCase().includes(search);
    const matchType = !type || item.type === type;
    return matchSearch && matchType;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5 text-secondary">
        <i class="bi bi-file-earmark-lock-fill fs-2 mb-2"></i>
        <p>No matching study notes or cheat sheets found.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => {
    let iconClass = "bi-file-pdf";
    let borderAccent = "border-danger";
    let iconColor = "text-danger";

    if (item.type === 'Cheat Sheet') {
      iconClass = "bi-file-code";
      borderAccent = "border-cyan";
      iconColor = "text-cyan";
    } else if (item.type === 'Formula Sheet') {
      iconClass = "bi-calculator";
      borderAccent = "border-warning";
      iconColor = "text-warning";
    }

    return `
      <div class="col-md-6 col-lg-4 mb-4 fade-in">
        <div class="glass-panel p-4 h-100 d-flex flex-column justify-content-between border-start ${borderAccent} border-3">
          <div>
            <div class="d-flex justify-content-between align-items-center mb-3">
              <span class="badge bg-secondary text-secondary-50 small">${item.type}</span>
              <span class="${iconColor} fs-4"><i class="bi ${iconClass}"></i></span>
            </div>
            <h5 class="text-white fw-bold mb-2">${item.title}</h5>
            <p class="text-secondary small mb-4">${item.desc}</p>
          </div>
          <button class="btn btn-secondary-glass w-100 btn-sm mt-auto" onclick="simulateResourceDownload('${item.title}', '${item.file}')">
            <i class="bi bi-download me-2"></i>Download PDF File
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Download Simulator Toast
window.simulateResourceDownload = function(title, fileName) {
  showNotification('Downloading', `Requesting server files for: ${fileName}`, 'info');
  
  setTimeout(() => {
    showNotification('Download Complete', `${title} downloaded successfully!`, 'success');
  }, 1800);
};
