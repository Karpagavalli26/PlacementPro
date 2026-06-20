// PlacementPro Aptitude Prep Quiz Engine
document.addEventListener('DOMContentLoaded', () => {
  initAptitudePage();
});

let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = []; // holds selected indices
let quizCompleted = false;

function initAptitudePage() {
  // Load topics dynamically or bind filters
  renderSubtopicFilters();
  bindFilterEvents();
  
  // Show default list of questions
  filterAndDisplayQuestions();
}

function renderSubtopicFilters() {
  const topicSelect = document.getElementById('filter-topic');
  const subtopicSelect = document.getElementById('filter-subtopic');
  if (!topicSelect || !subtopicSelect) return;

  topicSelect.addEventListener('change', () => {
    const selectedTopic = topicSelect.value;
    subtopicSelect.innerHTML = '<option value="">All Subtopics</option>';
    
    if (selectedTopic === 'Quantitative Aptitude') {
      subtopicSelect.innerHTML += `
        <option value="Profit & Loss">Profit & Loss</option>
        <option value="Time & Work">Time & Work</option>
        <option value="Speed & Distance">Speed & Distance</option>
        <option value="Simple Interest">Simple Interest</option>
      `;
    } else if (selectedTopic === 'Logical Reasoning') {
      subtopicSelect.innerHTML += `
        <option value="Number Series">Number Series</option>
        <option value="Syllogism">Syllogism</option>
        <option value="Blood Relations">Blood Relations</option>
        <option value="Coding-Decoding">Coding-Decoding</option>
      `;
    } else if (selectedTopic === 'Verbal Ability') {
      subtopicSelect.innerHTML += `
        <option value="Sentence Correction">Sentence Correction</option>
        <option value="Synonyms & Antonyms">Synonyms & Antonyms</option>
        <option value="Reading Comprehension">Reading Comprehension</option>
        <option value="Sentence Completion">Sentence Completion</option>
      `;
    } else if (selectedTopic === 'Data Interpretation') {
      subtopicSelect.innerHTML += `
        <option value="Bar Charts">Bar Charts</option>
        <option value="Pie Charts">Pie Charts</option>
        <option value="Table Charts">Table Charts</option>
        <option value="Line Graphs">Line Graphs</option>
      `;
    }
  });
}

function bindFilterEvents() {
  const triggerFilters = ['filter-topic', 'filter-subtopic', 'filter-difficulty', 'search-input'];
  triggerFilters.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', filterAndDisplayQuestions);
      el.addEventListener('change', filterAndDisplayQuestions);
    }
  });
}

// Filters the master dataset from window.placementData.aptitude
function getFilteredQuestions() {
  const topic = document.getElementById('filter-topic')?.value || '';
  const subtopic = document.getElementById('filter-subtopic')?.value || '';
  const diff = document.getElementById('filter-difficulty')?.value || '';
  const search = document.getElementById('search-input')?.value.toLowerCase() || '';

  const allQs = window.placementData?.aptitude || [];
  
  return allQs.filter(q => {
    const matchTopic = !topic || q.topic === topic;
    const matchSub = !subtopic || q.subtopic === subtopic;
    const matchDiff = !diff || q.difficulty === diff;
    const matchSearch = !search || q.question.toLowerCase().includes(search) || q.subtopic.toLowerCase().includes(search);
    return matchTopic && matchSub && matchDiff && matchSearch;
  });
}

function filterAndDisplayQuestions() {
  const listContainer = document.getElementById('questions-list');
  if (!listContainer) return;

  const filtered = getFilteredQuestions();
  const countEl = document.getElementById('matching-count');
  if (countEl) countEl.textContent = filtered.length;

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <h5 class="text-secondary"><i class="bi bi-search-heart me-2"></i>No matching practice questions found.</h5>
        <p class="text-muted small">Try broadening your topic selection or difficulty filters.</p>
      </div>
    `;
    return;
  }

  // Display first 15 questions as previews
  const itemsToDisplay = filtered.slice(0, 15);
  listContainer.innerHTML = itemsToDisplay.map((q, index) => `
    <div class="col-12 mb-3">
      <div class="glass-panel p-4">
        <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
          <div>
            <span class="badge bg-primary-glass text-cyan me-2">${q.topic}</span>
            <span class="badge bg-secondary text-secondary-50 me-2">${q.subtopic}</span>
          </div>
          <span class="badge bg-${getDiffColor(q.difficulty)}-glass text-${getDiffColor(q.difficulty)}">${q.difficulty}</span>
        </div>
        <p class="text-white fw-medium mb-3">Q${index+1}. ${q.question}</p>
        <div class="row g-2">
          ${q.options.map((opt, oIdx) => `
            <div class="col-md-6">
              <div class="p-2 rounded border border-secondary border-opacity-25 text-secondary small bg-dark bg-opacity-20">${String.fromCharCode(65 + oIdx)}. ${opt}</div>
            </div>
          `).join('')}
        </div>
        <div class="mt-3 d-flex justify-content-between align-items-center">
          <button class="btn btn-secondary-glass btn-sm" onclick="toggleStaticAnswer(this, '${q.id}')">Show Answer</button>
          <span class="text-success small fw-semibold d-none answer-block" id="ans-${q.id}">
            Correct Answer: Option ${String.fromCharCode(65 + q.correct)}<br>
            <small class="text-secondary">${q.explanation.replace(/\n/g, '<br>')}</small>
          </span>
        </div>
      </div>
    </div>
  `).join('');
}

function getDiffColor(diff) {
  if (diff === 'Easy') return 'success';
  if (diff === 'Medium') return 'warning';
  return 'danger';
}

window.toggleStaticAnswer = function(btn, qId) {
  const ansEl = document.getElementById(`ans-${qId}`);
  if (ansEl) {
    if (ansEl.classList.contains('d-none')) {
      ansEl.classList.remove('d-none');
      btn.textContent = "Hide Answer";
    } else {
      ansEl.classList.add('d-none');
      btn.textContent = "Show Answer";
    }
  }
};

// ==========================================
// INTERACTIVE QUIZ PRACTICE ENGINE
// ==========================================
window.startAptitudePractice = function() {
  const filtered = getFilteredQuestions();
  if (filtered.length === 0) {
    showNotification('No Questions', 'Select other filters to find questions to practice.', 'warning');
    return;
  }

  // Shuffle and pick 5 questions (or less if pool is smaller)
  const pool = [...filtered].sort(() => 0.5 - Math.random());
  currentQuizQuestions = pool.slice(0, Math.min(5, pool.length));
  
  currentQuestionIndex = 0;
  userAnswers = new Array(currentQuizQuestions.length).fill(null);
  quizCompleted = false;

  // Open the Modal
  const quizModalEl = document.getElementById('quizPracticeModal');
  if (quizModalEl) {
    const bootstrapModal = new bootstrap.Modal(quizModalEl);
    bootstrapModal.show();
    renderQuizQuestion();
  }
};

function renderQuizQuestion() {
  const container = document.getElementById('quiz-modal-content');
  if (!container) return;

  const q = currentQuizQuestions[currentQuestionIndex];
  const qNum = currentQuestionIndex + 1;
  const total = currentQuizQuestions.length;
  const progressPercent = Math.round((qNum / total) * 100);

  container.innerHTML = `
    <div class="modal-header border-secondary border-opacity-25">
      <h5 class="modal-title text-white" id="quizPracticeModalLabel">Practice Quiz (${q.topic})</h5>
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
      
      <p class="fs-6 fw-semibold mb-3">${q.question}</p>
      
      <div class="d-flex flex-column gap-2 mb-3">
        ${q.options.map((opt, oIdx) => {
          const isSelected = userAnswers[currentQuestionIndex] === oIdx;
          const isSubmitted = userAnswers[currentQuestionIndex] !== null;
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
            <button class="${btnClass}" ${isSubmitted ? 'disabled' : ''} onclick="submitQuizAnswer(${oIdx})">
              <span class="fw-bold me-2">${String.fromCharCode(65 + oIdx)}.</span> ${opt}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Explanation Panel -->
      ${userAnswers[currentQuestionIndex] !== null ? `
        <div class="glass-panel p-3 border-start border-success border-3 mt-3 fade-in">
          <h6 class="text-success mb-1 fw-bold"><i class="bi bi-patch-check-fill me-1"></i>Solution & Explanation</h6>
          <p class="small text-secondary mb-0">${q.explanation.replace(/\n/g, '<br>')}</p>
        </div>
      ` : ''}
    </div>
    <div class="modal-footer border-secondary border-opacity-25">
      ${currentQuestionIndex > 0 ? `<button type="button" class="btn btn-secondary-glass" onclick="prevQuizQuestion()">Previous</button>` : ''}
      ${currentQuestionIndex < total - 1 
        ? `<button type="button" class="btn btn-primary-glass" ${userAnswers[currentQuestionIndex] === null ? 'disabled' : ''} onclick="nextQuizQuestion()">Next</button>` 
        : `<button type="button" class="btn btn-success" ${userAnswers[currentQuestionIndex] === null ? 'disabled' : ''} onclick="finishQuizPractice()">Finish Quiz</button>`
      }
    </div>
  `;
}

window.submitQuizAnswer = function(optIndex) {
  if (userAnswers[currentQuestionIndex] !== null) return;
  userAnswers[currentQuestionIndex] = optIndex;
  
  const q = currentQuizQuestions[currentQuestionIndex];
  if (optIndex === q.correct) {
    showNotification('Correct!', 'Good job!', 'success');
  } else {
    showNotification('Incorrect', 'Check the explanation below.', 'danger');
  }
  renderQuizQuestion();
};

window.nextQuizQuestion = function() {
  if (currentQuestionIndex < currentQuizQuestions.length - 1) {
    currentQuestionIndex++;
    renderQuizQuestion();
  }
};

window.prevQuizQuestion = function() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    renderQuizQuestion();
  }
};

window.finishQuizPractice = function() {
  quizCompleted = true;
  const total = currentQuizQuestions.length;
  let correctCount = 0;
  currentQuizQuestions.forEach((q, index) => {
    if (userAnswers[index] === q.correct) {
      correctCount++;
    }
  });

  // Save score to local storage
  const savedScores = JSON.parse(localStorage.getItem('user_scores')) || [];
  const testRecord = {
    testName: `Aptitude: ${currentQuizQuestions[0].topic}`,
    score: correctCount,
    total: total,
    date: new Date().toISOString().split('T')[0]
  };
  savedScores.push(testRecord);
  localStorage.setItem('user_scores', JSON.stringify(savedScores));

  // Render score breakdown in modal
  const container = document.getElementById('quiz-modal-content');
  if (container) {
    container.innerHTML = `
      <div class="modal-header border-secondary border-opacity-25">
        <h5 class="modal-title text-white">Quiz Practice Results</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body text-center text-white py-4">
        <div class="fs-1 text-warning mb-3">
          <i class="bi bi-award-fill"></i>
        </div>
        <h3 class="fw-bold mb-2">Practice Completed!</h3>
        <p class="text-secondary">You scored <strong class="text-info fs-5">${correctCount}</strong> out of <strong class="fs-5">${total}</strong> questions.</p>
        <div class="progress mx-auto mb-4 bg-dark bg-opacity-50" style="width: 200px; height: 10px;">
          <div class="progress-bar bg-success" style="width: ${Math.round((correctCount / total) * 100)}%;"></div>
        </div>
        <p class="small text-secondary">This score has been loaded onto your Student Dashboard progress tracking profile.</p>
      </div>
      <div class="modal-footer border-secondary border-opacity-25">
        <button type="button" class="btn btn-primary-glass" data-bs-dismiss="modal" onclick="window.location.href='dashboard.html'">Go to Dashboard</button>
        <button type="button" class="btn btn-secondary-glass" data-bs-dismiss="modal">Close</button>
      </div>
    `;
  }

  showNotification('Saved!', 'Quiz score saved to profile.', 'success');
};
