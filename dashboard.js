// PlacementPro Student Dashboard Console
document.addEventListener('DOMContentLoaded', () => {
  // Initialize mock progress data if not exists
  initMockUserData();
  
  // Render Dashboard Elements
  renderProgressStats();
  renderCharts();
  renderLeaderboard();
  renderAchievements();
  renderPlanner();
  renderDailyChallenge();

  // Listen to theme change events to update chart colors
  window.addEventListener('themechanged', () => {
    renderCharts();
  });
});

// Setup mock progress history in localStorage
function initMockUserData() {
  if (!localStorage.getItem('currentUser')) {
    // Guest User default
    localStorage.setItem('currentUser', JSON.stringify({
      name: "Alex Mercer",
      college: "State Institute of Technology",
      branch: "Computer Science",
      batch: "2027",
      streak: 5
    }));
  }

  // Pre-load mock quiz completions if empty
  if (!localStorage.getItem('user_scores')) {
    const scores = [
      { testName: "General Aptitude Test 1", score: 75, date: "2026-06-12", total: 10 },
      { testName: "Java Core & OOP Quiz", score: 90, date: "2026-06-14", total: 10 },
      { testName: "DBMS Queries Practice", score: 60, date: "2026-06-15", total: 10 },
      { testName: "Full Placement Mock Test A", score: 82, date: "2026-06-18", total: 30 }
    ];
    localStorage.setItem('user_scores', JSON.stringify(scores));
  }

  // Pre-load planner tasks if empty
  if (!localStorage.getItem('planner_tasks')) {
    const tasks = [
      { id: 1, text: "Revise Binary Tree Traversals (In/Pre/Post-order)", completed: true },
      { id: 2, text: "Solve 20 Quant questions on Profit & Loss", completed: false },
      { id: 3, text: "Watch SQL joins crash course notes", completed: false },
      { id: 4, text: "Prepare answers for standard behavioral interview questions", completed: false }
    ];
    localStorage.setItem('planner_tasks', JSON.stringify(tasks));
  }
}

// Render Stats Cards
function renderProgressStats() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const scores = JSON.parse(localStorage.getItem('user_scores')) || [];
  
  // Update Profile Panel
  const profileName = document.getElementById('dash-profile-name');
  const profileBranch = document.getElementById('dash-profile-branch');
  if (profileName) profileName.textContent = user.name;
  if (profileBranch) profileBranch.textContent = `${user.branch} | Batch of ${user.batch}`;

  // Calculations
  const completedCount = scores.length;
  const avgScore = completedCount > 0 
    ? Math.round(scores.reduce((sum, item) => sum + (item.score / item.total * 100), 0) / completedCount) 
    : 0;
  
  // Set in DOM
  const testsCompletedEl = document.getElementById('stat-tests-completed');
  const avgScoreEl = document.getElementById('stat-avg-score');
  const streakEl = document.getElementById('stat-streak');
  
  if (testsCompletedEl) testsCompletedEl.textContent = completedCount;
  if (avgScoreEl) avgScoreEl.textContent = `${avgScore}%`;
  if (streakEl) streakEl.textContent = `${user.streak} Days`;
}

// Render Progress Chart.js
let progressChartInstance = null;
let masteryChartInstance = null;

function renderCharts() {
  const scores = JSON.parse(localStorage.getItem('user_scores')) || [];
  const theme = document.documentElement.getAttribute('data-theme') || 'dark';
  
  const labelColor = theme === 'dark' ? '#94a3b8' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';

  // Line Chart: Performance Trend
  const ctxProgress = document.getElementById('progressChart');
  if (ctxProgress) {
    if (progressChartInstance) {
      progressChartInstance.destroy();
    }
    
    const chartLabels = scores.map(item => item.date);
    const chartData = scores.map(item => Math.round(item.score / item.total * 100));

    progressChartInstance = new Chart(ctxProgress, {
      type: 'line',
      data: {
        labels: chartLabels.length > 0 ? chartLabels : ["No Data"],
        datasets: [{
          label: 'Test Score (%)',
          data: chartData.length > 0 ? chartData : [0],
          borderColor: theme === 'dark' ? '#06b6d4' : '#4361ee',
          backgroundColor: theme === 'dark' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(67, 97, 238, 0.15)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: theme === 'dark' ? '#a855f7' : '#7209b7',
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: labelColor }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: labelColor },
            min: 0,
            max: 100
          }
        }
      }
    });
  }

  // Polar Area Chart: Topic Mastery
  const ctxMastery = document.getElementById('masteryChart');
  if (ctxMastery) {
    if (masteryChartInstance) {
      masteryChartInstance.destroy();
    }

    // Default mastery levels (Quantitative, Logical, Verbal, Coding, Database)
    masteryChartInstance = new Chart(ctxMastery, {
      type: 'polarArea',
      data: {
        labels: ['Aptitude', 'Java/C++', 'Python', 'DBMS', 'OS/Networks'],
        datasets: [{
          data: [78, 65, 88, 55, 70],
          backgroundColor: [
            'rgba(6, 182, 212, 0.6)',
            'rgba(168, 85, 247, 0.6)',
            'rgba(236, 72, 153, 0.6)',
            'rgba(16, 185, 129, 0.6)',
            'rgba(245, 158, 11, 0.6)'
          ],
          borderWidth: 1,
          borderColor: theme === 'dark' ? '#1e293b' : '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            grid: { color: gridColor },
            ticks: { display: false },
            angleLines: { color: gridColor }
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: labelColor, boxWidth: 15 }
          }
        }
      }
    });
  }
}

// Render Leaderboard
function renderLeaderboard() {
  const container = document.getElementById('leaderboard-list');
  if (!container) return;

  const data = window.placementData?.leaderboard || [];
  container.innerHTML = data.map(user => `
    <div class="d-flex align-items-center justify-content-between p-3 border-bottom border-secondary border-opacity-10">
      <div class="d-flex align-items-center gap-3">
        <span class="fs-5 fw-bold text-cyan" style="min-width: 25px;">#${user.rank}</span>
        <div>
          <h6 class="mb-0 text-white">${user.name}</h6>
          <small class="text-muted">${user.badge}</small>
        </div>
      </div>
      <div class="text-end">
        <span class="badge bg-primary-glass fs-7">${user.score} pts</span>
        <div class="small text-secondary mt-1">${user.tests} tests</div>
      </div>
    </div>
  `).join('');
}

// Render Achievement Badges
function renderAchievements() {
  const container = document.getElementById('achievements-grid');
  if (!container) return;

  const scores = JSON.parse(localStorage.getItem('user_scores')) || [];
  const completed = scores.length;
  
  const badges = [
    { id: 'badge1', name: 'Explorer', desc: 'Attempt your first practice test.', unlocked: completed >= 1, icon: 'bi-compass-fill', color: 'cyan' },
    { id: 'badge2', name: 'Aptitude Hero', desc: 'Attempt at least 3 prep quizzes.', unlocked: completed >= 3, icon: 'bi-gem', color: 'purple' },
    { id: 'badge3', name: 'High Flyer', desc: 'Score above 85% on any quiz.', unlocked: scores.some(item => (item.score / item.total * 100) >= 85), icon: 'bi-trophy-fill', color: 'warning' },
    { id: 'badge4', name: 'Master Mind', desc: 'Maintain a 5-day study streak.', unlocked: true, icon: 'bi-fire', color: 'danger' } // defaults true due to mock data
  ];

  container.innerHTML = badges.map(badge => `
    <div class="col-6 col-md-3 text-center mb-4">
      <div class="glass-panel p-3 d-flex flex-column align-items-center justify-content-center h-100 ${badge.unlocked ? 'pulse-glow' : 'opacity-50'}">
        <div class="fs-1 text-${badge.color} mb-2">
          <i class="bi ${badge.icon}"></i>
        </div>
        <h6 class="mb-1 fw-bold text-white">${badge.name}</h6>
        <p class="mb-0 text-secondary small">${badge.desc}</p>
        <span class="badge ${badge.unlocked ? 'bg-success' : 'bg-secondary'} mt-2">
          ${badge.unlocked ? 'Unlocked' : 'Locked'}
        </span>
      </div>
    </div>
  `).join('');
}

// Render and Manage Study Planner
function renderPlanner() {
  const container = document.getElementById('planner-task-list');
  if (!container) return;

  const tasks = JSON.parse(localStorage.getItem('planner_tasks')) || [];
  container.innerHTML = tasks.length > 0 
    ? tasks.map(task => `
        <li class="list-group-item bg-transparent border-0 d-flex justify-content-between align-items-center py-2 px-0">
          <div class="d-flex align-items-center gap-3">
            <input class="form-check-input glass-input" type="checkbox" ${task.completed ? 'checked' : ''} onchange="togglePlannerTask(${task.id})">
            <span class="${task.completed ? 'text-decoration-line-through text-muted' : 'text-secondary'}">${task.text}</span>
          </div>
          <button class="btn btn-sm btn-link text-danger p-0" onclick="deletePlannerTask(${task.id})"><i class="bi bi-trash3-fill"></i></button>
        </li>
      `).join('')
    : `<p class="text-muted text-center py-3">No pending tasks. Add one below!</p>`;
}

window.addPlannerTask = function() {
  const input = document.getElementById('planner-task-input');
  if (!input || !input.value.trim()) return;

  const tasks = JSON.parse(localStorage.getItem('planner_tasks')) || [];
  const newTask = {
    id: Date.now(),
    text: input.value.trim(),
    completed: false
  };

  tasks.push(newTask);
  localStorage.setItem('planner_tasks', JSON.stringify(tasks));
  input.value = '';
  renderPlanner();
  showNotification('Success', 'Task added to planner.', 'success');
};

window.togglePlannerTask = function(id) {
  const tasks = JSON.parse(localStorage.getItem('planner_tasks')) || [];
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    localStorage.setItem('planner_tasks', JSON.stringify(tasks));
    renderPlanner();
  }
};

window.deletePlannerTask = function(id) {
  let tasks = JSON.parse(localStorage.getItem('planner_tasks')) || [];
  tasks = tasks.filter(t => t.id !== id);
  localStorage.setItem('planner_tasks', JSON.stringify(tasks));
  renderPlanner();
  showNotification('Deleted', 'Task removed from planner.', 'warning');
};

// Render and Manage Daily Challenge Section
function renderDailyChallenge() {
  const container = document.getElementById('daily-challenge-panel');
  if (!container) return;

  container.innerHTML = `
    <div class="glass-panel p-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <span class="badge bg-danger-glass text-danger"><i class="bi bi-fire me-1"></i>Daily Coding Challenge</span>
        <span class="text-secondary small">Points: +50 XP</span>
      </div>
      <h5 class="text-white mb-2">Reverse a Linked List in Groups of Size K</h5>
      <p class="text-secondary small">Given a linked list, write a function to reverse every k nodes (where k is an input to the function).</p>
      
      <div class="mb-3">
        <label class="form-label text-white small">Select Correct Time Complexity:</label>
        <div class="form-check mb-2">
          <input class="form-check-input" type="radio" name="challengeOpt" id="opt1" value="A">
          <label class="form-check-label text-secondary small" for="opt1">O(N * K)</label>
        </div>
        <div class="form-check mb-2">
          <input class="form-check-input" type="radio" name="challengeOpt" id="opt2" value="B">
          <label class="form-check-label text-secondary small" for="opt2">O(N) time and O(N/k) auxiliary stack space</label>
        </div>
        <div class="form-check mb-2">
          <input class="form-check-input" type="radio" name="challengeOpt" id="opt3" value="C">
          <label class="form-check-label text-secondary small" for="opt3">O(log N)</label>
        </div>
      </div>
      <button class="btn btn-primary-glass w-100" id="challengeSubmitBtn" onclick="submitDailyChallenge()">Submit Answer</button>
    </div>
  `;
}

window.submitDailyChallenge = function() {
  const selected = document.querySelector('input[name="challengeOpt"]:checked');
  if (!selected) {
    showNotification('Incomplete', 'Please select an option before submitting.', 'warning');
    return;
  }

  const btn = document.getElementById('challengeSubmitBtn');
  if (selected.value === 'B') {
    showNotification('Congratulations!', 'Correct Answer! +50 XP added to profile.', 'success');
    btn.disabled = true;
    btn.textContent = "Solved Successfully";
    btn.className = "btn btn-success w-100";
    
    // Increment User Streak and Score
    const user = JSON.parse(localStorage.getItem('currentUser'));
    user.streak += 1;
    localStorage.setItem('currentUser', JSON.stringify(user));
    renderProgressStats();
  } else {
    showNotification('Incorrect', 'That is incorrect. Hint: Check recursive call stack height!', 'danger');
  }
};
