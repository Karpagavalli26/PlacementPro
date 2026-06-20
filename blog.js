// PlacementPro Blog Page Controller
document.addEventListener('DOMContentLoaded', () => {
  initBlogPage();
});

function initBlogPage() {
  renderBlogCards();
  renderTags();

  // Bind Events
  const searchInput = document.getElementById('search-blogs');
  if (searchInput) searchInput.addEventListener('input', renderBlogCards);
}

let activeBlogTag = '';

function renderBlogCards() {
  const container = document.getElementById('blog-cards-container');
  if (!container) return;

  const search = document.getElementById('search-blogs')?.value.toLowerCase() || '';
  const list = window.placementData?.blogs || [];

  const filtered = list.filter(post => {
    const matchSearch = post.title.toLowerCase().includes(search) || post.summary.toLowerCase().includes(search) || post.author.toLowerCase().includes(search);
    const matchTag = !activeBlogTag || post.tags.includes(activeBlogTag);
    return matchSearch && matchTag;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5 text-secondary">
        <i class="bi bi-journal-x fs-2 mb-2"></i>
        <p>No articles found matching filters.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(post => `
    <div class="col-md-6 mb-4 fade-in">
      <div class="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
        <div>
          <div class="d-flex justify-content-between align-items-center mb-2">
            <small class="text-cyan">${post.author}</small>
            <small class="text-muted">${post.date}</small>
          </div>
          <h5 class="text-white fw-bold mb-2">${post.title}</h5>
          <p class="text-secondary small mb-3">${post.summary}</p>
          <div class="d-flex flex-wrap gap-1 mb-4">
            ${post.tags.map(t => `<span class="badge bg-secondary text-secondary-50" style="font-size: 0.7rem;">#${t}</span>`).join('')}
          </div>
        </div>
        <button class="btn btn-secondary-glass btn-sm w-100 mt-auto" onclick="openBlogArticle('${post.id}')">Read Full Article</button>
      </div>
    </div>
  `).join('');
}

function renderTags() {
  const container = document.getElementById('blog-tags-container');
  if (!container) return;

  const list = window.placementData?.blogs || [];
  const tagsSet = new Set();
  list.forEach(post => post.tags.forEach(t => tagsSet.add(t)));

  container.innerHTML = `
    <button class="btn btn-sm ${activeBlogTag === '' ? 'btn-primary-glass' : 'btn-secondary-glass'} py-1 px-3 m-1" onclick="filterBlogByTag('')">All</button>
    ${Array.from(tagsSet).map(tag => `
      <button class="btn btn-sm ${activeBlogTag === tag ? 'btn-primary-glass' : 'btn-secondary-glass'} py-1 px-3 m-1" onclick="filterBlogByTag('${tag}')">#${tag}</button>
    `).join('')}
  `;
}

window.filterBlogByTag = function(tag) {
  activeBlogTag = tag;
  renderTags();
  renderBlogCards();
};

window.openBlogArticle = function(id) {
  const post = window.placementData?.blogs.find(p => p.id === id);
  if (!post) return;

  const modalEl = document.getElementById('blogArticleModal');
  if (modalEl) {
    const titleEl = document.getElementById('blogArticleModalLabel');
    const metaEl = document.getElementById('blog-modal-meta');
    const contentEl = document.getElementById('blog-modal-body');

    if (titleEl) titleEl.textContent = post.title;
    if (metaEl) metaEl.textContent = `Written by ${post.author} on ${post.date}`;
    if (contentEl) {
      contentEl.innerHTML = `
        <p class="text-secondary" style="line-height: 1.7;">
          ${post.summary}
        </p>
        <p class="text-secondary" style="line-height: 1.7;">
          Preparing for campus interviews requires patience and structure. Start by consolidating core computer science concepts (Data Structures, Algorithms, DBMS, and Operating Systems) first. Maintain a continuous coding streak on daily platforms, participate in mock placement sessions, and refine your resume templates using target keywords matching the job requirements. Focus on articulating your project contributions clearly using the STAR framework.
        </p>
        <p class="text-secondary" style="line-height: 1.7; font-weight: 500;">
          Key takeaway: Consistent revisions, peer reviews, and simulated pressure environments are your best paths to success. Best of luck with your preparation journeys!
        </p>
      `;
    }

    const bootstrapModal = new bootstrap.Modal(modalEl);
    bootstrapModal.show();
  }
};
