// PlacementPro Technical MCQ Engine
document.addEventListener('DOMContentLoaded', () => {
  initTechnicalPage();
});

let currentTechQuizQuestions = [];
let currentTechQuestionIndex = 0;
let userTechAnswers = [];
let techQuizCompleted = false;

function initTechnicalPage() {
  bindTechFilterEvents();
  filterAndDisplayTechQuestions();
}

function bindTechFilterEvents() {
  const triggerFilters = ['filter-tech-topic', 'filter-tech-difficulty', 'search-tech-input'];
  triggerFilters.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', filterAndDisplayTechQuestions);
      el.addEventListener('change', filterAndDisplayTechQuestions);
    }
  });
}

function getFilteredTechQuestions() {
  const topic = document.getElementById('filter-tech-topic')?.value || '';
  const diff = document.getElementById('filter-tech-difficulty')?.value || '';
  const search = document.getElementById('search-tech-input')?.value.toLowerCase() || '';

  const allQs = window.placementData?.technical || [];
  
  return allQs.filter(q => {
    const matchTopic = !topic || q.topic === topic;
    const matchDiff = !diff || q.difficulty === diff;
    const matchSearch = !search || q.question.toLowerCase().includes(search) || q.topic.toLowerCase().includes(search);
    return matchTopic && matchDiff && matchSearch;
  });
}

function filterAndDisplayTechQuestions() {
  const listContainer = document.getElementById('tech-questions-list');
  if (!listContainer) return;

  const filtered = getFilteredTechQuestions();
  const countEl = document.getElementById('tech-matching-count');
  if (countEl) countEl.textContent = filtered.length;

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <h5 class="text-secondary"><i class="bi bi-cpu me-2"></i>No matching technical questions found.</h5>
        <p class="text-muted small">Try broadening your subject selection or difficulty filters.</p>
      </div>
    `;
    return;
  }

  // Display first 15 questions
  const itemsToDisplay = filtered.slice(0, 15);
  listContainer.innerHTML = itemsToDisplay.map((q, index) => {
    // Format question content: if it has code snippets (multiline with code structures), wrap them in pre blocks
    const formattedQuestion = formatQuestionText(q.question);

    return `
      <div class="col-12 mb-3">
        <div class="glass-panel p-4">
          <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
            <div>
              <span class="badge bg-primary-glass text-cyan me-2">${q.topic}</span>
            </div>
            <span class="badge bg-${getDiffColor(q.difficulty)}-glass text-${getDiffColor(q.difficulty)}">${q.difficulty}</span>
          </div>
          
          <div class="text-white fw-medium mb-3">${formattedQuestion}</div>
          
          <div class="row g-2">
            ${q.options.map((opt, oIdx) => `
              <div class="col-md-6">
                <div class="p-2 rounded border border-secondary border-opacity-25 text-secondary small bg-dark bg-opacity-20">${String.fromCharCode(65 + oIdx)}. ${escapeHtml(opt)}</div>
              </div>
            `).join('')}
          </div>
          <div class="mt-3 d-flex justify-content-between align-items-center">
            <button class="btn btn-secondary-glass btn-sm" onclick="toggleTechStaticAnswer(this, '${q.id}')">Show Explanation</button>
            <span class="text-success small fw-semibold d-none answer-block" id="ans-${q.id}">
              Correct Answer: Option ${String.fromCharCode(65 + q.correct)}<br>
              <small class="text-secondary">${q.explanation.replace(/\n/g, '<br>')}</small>
            </span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatQuestionText(text) {
  // Check if text contains typical C/C++ or programming elements like main(), #include, print, lst
  if (text.includes('#include') || text.includes('int main') || text.includes('print(') || text.includes('lst =') || text.includes('result =') || text.includes('\n')) {
    // If it's a split text where some is description and some is code
    const lines = text.split('\n');
    let output = '';
    let inCode = false;

    lines.forEach(line => {
      if (line.includes('#include') || line.includes('int main') || line.includes('    ') || line.includes('}') || line.includes('lst =') || line.includes('print(') || line.includes('int x =') || line.includes('int result =')) {
        if (!inCode) {
          output += '<pre class="p-3 bg-dark bg-opacity-50 text-cyan rounded border border-secondary border-opacity-20 my-2" style="font-family: monospace; font-size: 0.9rem;">';
          inCode = true;
        }
        output += escapeHtml(line) + '\n';
      } else {
        if (inCode) {
          output += '</pre>';
          inCode = false;
        }
        output += `<p class="mb-1">${line}</p>`;
      }
    });

    if (inCode) output += '</pre>';
    return output;
  }
  return `<p class="mb-0">${text}</p>`;
}

function getDiffColor(diff) {
  if (diff === 'Easy') return 'success';
  if (diff === 'Medium') return 'warning';
  return 'danger';
}

window.toggleTechStaticAnswer = function(btn, qId) {
  const ansEl = document.getElementById(`ans-${qId}`);
  if (ansEl) {
    if (ansEl.classList.contains('d-none')) {
      ansEl.classList.remove('d-none');
      btn.textContent = "Hide Explanation";
    } else {
      ansEl.classList.add('d-none');
      btn.textContent = "Show Explanation";
    }
  }
};

// ==========================================
// INTERACTIVE TECH QUIZ PRACTICE ENGINE
// ==========================================
window.startTechPractice = function() {
  const filtered = getFilteredTechQuestions();
  if (filtered.length === 0) {
    showNotification('No Questions', 'Select other filters to find questions to practice.', 'warning');
    return;
  }

  // Shuffle and pick 5 questions
  const pool = [...filtered].sort(() => 0.5 - Math.random());
  currentTechQuizQuestions = pool.slice(0, Math.min(5, pool.length));
  
  currentTechQuestionIndex = 0;
  userTechAnswers = new Array(currentTechQuizQuestions.length).fill(null);
  techQuizCompleted = false;

  const quizModalEl = document.getElementById('techQuizPracticeModal');
  if (quizModalEl) {
    const bootstrapModal = new bootstrap.Modal(quizModalEl);
    bootstrapModal.show();
    renderTechQuizQuestion();
  }
};

function renderTechQuizQuestion() {
  const container = document.getElementById('tech-quiz-modal-content');
  if (!container) return;

  const q = currentTechQuizQuestions[currentTechQuestionIndex];
  const qNum = currentTechQuestionIndex + 1;
  const total = currentTechQuizQuestions.length;
  const progressPercent = Math.round((qNum / total) * 100);

  container.innerHTML = `
    <div class="modal-header border-secondary border-opacity-25">
      <h5 class="modal-title text-white" id="techQuizPracticeModalLabel">Technical Quiz (${q.topic})</h5>
      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
    </div>
    <div class="modal-body text-white">
      <div class="progress mb-3 bg-dark bg-opacity-50" style="height: 6px;">
        <div class="progress-bar bg-gradient" style="width: ${progressPercent}%; background: linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-secondary) 100%);"></div>
      </div>
      <div class="d-flex justify-content-between align-items-center mb-3 small">
        <span class="text-secondary">Question ${qNum} of ${total}</span>
        <span class="badge bg-${getDiffColor(q.difficulty)}-glass text-${getDiffColor(q.difficulty)}">${q.difficulty}</span>
      </div>
      
      <div class="mb-3">${formatQuestionText(q.question)}</div>
      
      <div class="d-flex flex-column gap-2 mb-3">
        ${q.options.map((opt, oIdx) => {
          const isSelected = userTechAnswers[currentTechQuestionIndex] === oIdx;
          const isSubmitted = userTechAnswers[currentTechQuestionIndex] !== null;
          let btnClass = "btn btn-outline-secondary text-start text-secondary-50 border-secondary border-opacity-25 py-3 px-3";
          
          if (isSelected) {
            btnClass = "btn btn-info text-start text-white border-info py-3 px-3";
          }
          if (isSubmitted) {
            if (oIdx === q.correct) {
              btnClass = "btn btn-success text-start text-white border-success py-3 px-3";
            } else if (isSelected) {
              btnClass = "btn btn-danger text-start text-white border-danger py-3 px-3";
            }
          }

          return `
            <button class="${btnClass}" ${isSubmitted ? 'disabled' : ''} onclick="submitTechQuizAnswer(${oIdx})">
              <span class="fw-bold me-2">${String.fromCharCode(65 + oIdx)}.</span> ${escapeHtml(opt)}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Explanation Panel -->
      ${userTechAnswers[currentTechQuestionIndex] !== null ? `
        <div class="glass-panel p-3 border-start border-success border-3 mt-3 fade-in">
          <h6 class="text-success mb-1 fw-bold"><i class="bi bi-patch-check-fill me-1"></i>Solution & Explanation</h6>
          <p class="small text-secondary mb-0">${q.explanation.replace(/\n/g, '<br>')}</p>
        </div>
      ` : ''}
    </div>
    <div class="modal-footer border-secondary border-opacity-25">
      ${currentTechQuestionIndex > 0 ? `<button type="button" class="btn btn-secondary-glass" onclick="prevTechQuizQuestion()">Previous</button>` : ''}
      ${currentTechQuestionIndex < total - 1 
        ? `<button type="button" class="btn btn-primary-glass" ${userTechAnswers[currentTechQuestionIndex] === null ? 'disabled' : ''} onclick="nextTechQuizQuestion()">Next</button>` 
        : `<button type="button" class="btn btn-success" ${userTechAnswers[currentTechQuestionIndex] === null ? 'disabled' : ''} onclick="finishTechQuizPractice()">Finish Practice</button>`
      }
    </div>
  `;
}

window.submitTechQuizAnswer = function(optIndex) {
  if (userTechAnswers[currentTechQuestionIndex] !== null) return;
  userTechAnswers[currentTechQuestionIndex] = optIndex;
  
  const q = currentTechQuizQuestions[currentTechQuestionIndex];
  if (optIndex === q.correct) {
    showNotification('Correct!', 'Nice programming logic!', 'success');
  } else {
    showNotification('Incorrect', 'Observe the variable scopes in the trace explanation!', 'danger');
  }
  renderTechQuizQuestion();
};

window.nextTechQuizQuestion = function() {
  if (currentTechQuestionIndex < currentTechQuizQuestions.length - 1) {
    currentTechQuestionIndex++;
    renderTechQuizQuestion();
  }
};

window.prevTechQuizQuestion = function() {
  if (currentTechQuestionIndex > 0) {
    currentTechQuestionIndex--;
    renderTechQuizQuestion();
  }
};

window.finishTechQuizPractice = function() {
  techQuizCompleted = true;
  const total = currentTechQuizQuestions.length;
  let correctCount = 0;
  currentTechQuizQuestions.forEach((q, index) => {
    if (userTechAnswers[index] === q.correct) {
      correctCount++;
    }
  });

  // Save score to local storage
  const savedScores = JSON.parse(localStorage.getItem('user_scores')) || [];
  const testRecord = {
    testName: `Tech: ${currentTechQuizQuestions[0].topic}`,
    score: correctCount,
    total: total,
    date: new Date().toISOString().split('T')[0]
  };
  savedScores.push(testRecord);
  localStorage.setItem('user_scores', JSON.stringify(savedScores));

  // Render score breakdown
  const container = document.getElementById('tech-quiz-modal-content');
  if (container) {
    container.innerHTML = `
      <div class="modal-header border-secondary border-opacity-25">
        <h5 class="modal-title text-white">Quiz Results</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body text-center text-white py-4">
        <div class="fs-1 text-warning mb-3">
          <i class="bi bi-mortarboard-fill"></i>
        </div>
        <h3 class="fw-bold mb-2">Technical Practice Completed!</h3>
        <p class="text-secondary">You scored <strong class="text-info fs-5">${correctCount}</strong> out of <strong class="fs-5">${total}</strong> questions.</p>
        <div class="progress mx-auto mb-4 bg-dark bg-opacity-50" style="width: 200px; height: 10px;">
          <div class="progress-bar bg-success" style="width: ${Math.round((correctCount / total) * 100)}%;"></div>
        </div>
        <p class="small text-secondary">Results are updated on your dashboard progression charts.</p>
      </div>
      <div class="modal-footer border-secondary border-opacity-25">
        <button type="button" class="btn btn-primary-glass" data-bs-dismiss="modal" onclick="window.location.href='dashboard.html'">Go to Dashboard</button>
        <button type="button" class="btn btn-secondary-glass" data-bs-dismiss="modal">Close</button>
      </div>
    `;
  }

  showNotification('Saved!', 'Technical score added to profile.', 'success');
};
