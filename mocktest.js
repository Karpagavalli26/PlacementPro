// PlacementPro Mock Exam Center Logic
document.addEventListener('DOMContentLoaded', () => {
  // Mock test doesn't start automatically; user must click "Start Mock Test"
  initMockTestHub();
});

let examQuestions = [];
let examAnswers = []; // user selections
let examVisited = []; // boolean array
let examTimer = null;
let examTimeLeft = 1800; // 30 minutes in seconds
let examActive = false;
let currentExamIndex = 0;
let tabSwitchCount = 0;

function initMockTestHub() {
  // Show welcome screen, hide test area
  const testArea = document.getElementById('mocktest-active-area');
  const welcomeArea = document.getElementById('mocktest-welcome-area');
  if (testArea) testArea.classList.add('d-none');
  if (welcomeArea) welcomeArea.classList.remove('d-none');
}

window.startFullMockTest = function() {
  // Setup exam questions (15 Aptitude + 15 Technical)
  const apt = [...(window.placementData?.aptitude || [])].sort(() => 0.5 - Math.random()).slice(0, 15);
  const tech = [...(window.placementData?.technical || [])].sort(() => 0.5 - Math.random()).slice(0, 15);

  examQuestions = [...apt, ...tech];
  examAnswers = new Array(examQuestions.length).fill(null);
  examVisited = new Array(examQuestions.length).fill(false);
  
  examTimeLeft = 1800; // 30 min
  currentExamIndex = 0;
  tabSwitchCount = 0;
  examActive = true;

  // Toggle sections
  document.getElementById('mocktest-welcome-area').classList.add('d-none');
  document.getElementById('mocktest-active-area').classList.remove('d-none');

  // Launch functions
  startExamTimer();
  renderExamQuestion();
  renderExamPalette();
  setupSecurityTracker();

  showNotification('Test Started', '30-minute timer is running. Do not switch tabs.', 'warning');
};

function startExamTimer() {
  const timerEl = document.getElementById('exam-timer-display');
  if (examTimer) clearInterval(examTimer);

  examTimer = setInterval(() => {
    examTimeLeft--;
    if (examTimeLeft <= 0) {
      clearInterval(examTimer);
      autoSubmitExam("Time Out");
    }

    const mins = Math.floor(examTimeLeft / 60);
    const secs = examTimeLeft % 60;
    if (timerEl) {
      timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      if (examTimeLeft < 300) { // Under 5 minutes
        timerEl.classList.remove('text-white');
        timerEl.classList.add('text-danger', 'fw-bold');
      }
    }
  }, 1000);
}

// Window Blur Detection
function setupSecurityTracker() {
  window.addEventListener('blur', handleTabSwitchAlert);
}

function handleTabSwitchAlert() {
  if (!examActive) return;

  tabSwitchCount++;
  if (tabSwitchCount >= 3) {
    autoSubmitExam("Security Breach (Tab Switch)");
    window.removeEventListener('blur', handleTabSwitchAlert);
  } else {
    showNotification(
      'Warning!', 
      `Tab/Window switch detected! Warning ${tabSwitchCount} of 2. Third switch auto-submits exam.`, 
      'danger'
    );
  }
}

function renderExamQuestion() {
  const container = document.getElementById('exam-question-viewport');
  if (!container) return;

  const q = examQuestions[currentExamIndex];
  examVisited[currentExamIndex] = true;
  const qNum = currentExamIndex + 1;
  const total = examQuestions.length;

  // Check if it's aptitude or technical by properties
  const isTech = !q.subtopic; // Technical questions don't have subtopics in our data model
  const categoryTag = isTech ? q.topic : `${q.topic} - ${q.subtopic}`;

  // Format code blocks if any
  let qContent = q.question;
  if (isTech && (qContent.includes('#include') || qContent.includes('int main') || qContent.includes('\n'))) {
    qContent = formatTechQuestion(qContent);
  } else {
    qContent = `<p class="fs-6 text-white mb-3">${qContent}</p>`;
  }

  container.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <span class="badge bg-primary-glass text-cyan">${categoryTag}</span>
      <span class="text-secondary small">Question ${qNum} of ${total}</span>
    </div>
    
    <div class="mb-4">${qContent}</div>
    
    <div class="d-flex flex-column gap-2 mb-4">
      ${q.options.map((opt, oIdx) => {
        const isSelected = examAnswers[currentExamIndex] === oIdx;
        let btnClass = "btn btn-outline-secondary text-start text-secondary-50 border-secondary border-opacity-25 py-3 px-3";
        if (isSelected) {
          btnClass = "btn btn-info text-start text-white border-info py-3 px-3";
        }
        return `
          <button class="${btnClass}" onclick="selectExamAnswer(${oIdx})">
            <span class="fw-bold me-2">${String.fromCharCode(65 + oIdx)}.</span> ${escapeHtml(opt)}
          </button>
        `;
      }).join('')}
    </div>
  `;

  // Update navigation button states
  document.getElementById('exam-prev-btn').disabled = currentExamIndex === 0;
  document.getElementById('exam-next-btn').disabled = currentExamIndex === total - 1;

  renderExamPalette();
}

function formatTechQuestion(text) {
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
      output += `<p class="mb-1 text-white">${line}</p>`;
    }
  });

  if (inCode) output += '</pre>';
  return output;
}

function escapeHtml(text) {
  return text ? text.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;") : '';
}

function renderExamPalette() {
  const container = document.getElementById('exam-palette-grid');
  if (!container) return;

  container.innerHTML = examQuestions.map((q, idx) => {
    const isAnswered = examAnswers[idx] !== null;
    const isVisited = examVisited[idx];
    const isCurrent = idx === currentExamIndex;
    
    let btnClass = "btn btn-sm btn-outline-secondary";
    if (isCurrent) {
      btnClass = "btn btn-sm btn-info text-white";
    } else if (isAnswered) {
      btnClass = "btn btn-sm btn-success text-white";
    } else if (isVisited) {
      btnClass = "btn btn-sm btn-danger text-white";
    }

    return `
      <button class="${btnClass}" style="width: 40px; height: 40px; border-radius: 8px;" onclick="goToExamQuestion(${idx})">
        ${idx + 1}
      </button>
    `;
  }).join('');
}

window.selectExamAnswer = function(optIndex) {
  examAnswers[currentExamIndex] = optIndex;
  renderExamQuestion();
  renderExamPalette();
};

window.goToExamQuestion = function(idx) {
  currentExamIndex = idx;
  renderExamQuestion();
};

window.examNextQuestion = function() {
  if (currentExamIndex < examQuestions.length - 1) {
    currentExamIndex++;
    renderExamQuestion();
  }
};

window.examPrevQuestion = function() {
  if (currentExamIndex > 0) {
    currentExamIndex--;
    renderExamQuestion();
  }
};

window.submitMockTest = function() {
  const unansweredCount = examAnswers.filter(a => a === null).length;
  let confirmMsg = "Are you sure you want to submit your mock test?";
  if (unansweredCount > 0) {
    confirmMsg = `You have ${unansweredCount} unanswered questions. Are you sure you want to submit?`;
  }

  if (confirm(confirmMsg)) {
    finishMockTest("User Submit");
  }
};

function autoSubmitExam(reason) {
  alert(`Mock test auto-submitted. Reason: ${reason}`);
  finishMockTest(reason);
}

function finishMockTest(reason) {
  examActive = false;
  clearInterval(examTimer);
  window.removeEventListener('blur', handleTabSwitchAlert);

  // Grade Calculations
  let correct = 0;
  let incorrect = 0;
  let skipped = 0;

  examQuestions.forEach((q, idx) => {
    const ans = examAnswers[idx];
    if (ans === null) {
      skipped++;
    } else if (ans === q.correct) {
      correct++;
    } else {
      incorrect++;
    }
  });

  const total = examQuestions.length;
  const scorePercent = Math.round((correct / total) * 100);

  // Save to localStorage under user_scores
  const savedScores = JSON.parse(localStorage.getItem('user_scores')) || [];
  savedScores.push({
    testName: `Mock Exam: 30-Question Set`,
    score: correct,
    total: total,
    date: new Date().toISOString().split('T')[0]
  });
  localStorage.setItem('user_scores', JSON.stringify(savedScores));

  // Toggle screens
  document.getElementById('mocktest-active-area').classList.add('d-none');
  const resultArea = document.getElementById('mocktest-result-area');
  resultArea.classList.remove('d-none');

  // Fill in scoreboard details
  document.getElementById('res-score-percent').textContent = `${scorePercent}%`;
  document.getElementById('res-score-count').textContent = `${correct} / ${total}`;
  document.getElementById('res-correct').textContent = correct;
  document.getElementById('res-incorrect').textContent = incorrect;
  document.getElementById('res-skipped').textContent = skipped;
  document.getElementById('res-reason').textContent = `Submission Type: ${reason}`;

  // Render question-by-question analysis
  const reviewContainer = document.getElementById('exam-review-container');
  if (reviewContainer) {
    reviewContainer.innerHTML = examQuestions.map((q, idx) => {
      const uAns = examAnswers[idx];
      const isCorrect = uAns === q.correct;
      const isSkipped = uAns === null;
      
      let statusBadge = `<span class="badge bg-success">Correct</span>`;
      let cardBorder = "border-success border-start border-4";
      if (isSkipped) {
        statusBadge = `<span class="badge bg-secondary">Skipped</span>`;
        cardBorder = "border-secondary border-start border-4";
      } else if (!isCorrect) {
        statusBadge = `<span class="badge bg-danger">Incorrect</span>`;
        cardBorder = "border-danger border-start border-4";
      }

      return `
        <div class="card glass-panel p-3 mb-3 ${cardBorder}">
          <div class="d-flex justify-content-between mb-2">
            <strong>Question ${idx + 1}</strong>
            ${statusBadge}
          </div>
          <p class="text-white-50 mb-2 small">${q.question.replace(/\n/g, '<br>')}</p>
          <div class="small text-secondary mb-2">
            Your Answer: ${isSkipped ? 'None' : escapeHtml(q.options[uAns])}<br>
            Correct Answer: ${escapeHtml(q.options[q.correct])}
          </div>
          <div class="p-2 bg-dark bg-opacity-20 rounded border border-secondary border-opacity-10 small text-secondary">
            <strong class="text-warning small d-block">Explanation:</strong>
            ${q.explanation.replace(/\n/g, '<br>')}
          </div>
        </div>
      `;
    }).join('');
  }

  showNotification('Test Completed!', `You scored ${scorePercent}%`, 'success');
}

window.restartMockTestPage = function() {
  // Refresh page or toggle to welcome state
  window.location.reload();
};
