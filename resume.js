// PlacementPro Resume Builder Engine
document.addEventListener('DOMContentLoaded', () => {
  initResumeBuilder();
});

// Default Mock values to pre-populate on first load
const defaultResumeData = {
  name: "Alex Mercer",
  title: "Full Stack Software Engineer",
  email: "alex.mercer@email.com",
  phone: "+91 98765 43210",
  location: "New Delhi, India",
  linkedin: "linkedin.com/in/alexmercer",
  github: "github.com/alexmercer",
  summary: "Enthusiastic and detail-oriented Computer Science student with practical experience building scalable web applications. Proficient in JavaScript, React, Node.js, and relational databases. Strong problem-solving skills and a passion for crafting clean code.",
  education: [
    { school: "State Institute of Technology", degree: "B.Tech in Computer Science & Engineering", year: "2023 - 2027", gpa: "CGPA: 9.1/10" }
  ],
  experience: [
    { company: "TechNova Solutions", role: "Software Engineering Intern", duration: "Jun 2025 - Aug 2025", desc: "Assisted in engineering responsive web frontends using React. Developed and optimized Node.js API endpoints, improving API latency by 15%." }
  ],
  projects: [
    { title: "PlacementPro Web Application", tech: "HTML5, CSS3, JS, Bootstrap", desc: "Designed a premium responsive preparation portal featuring dynamic mock tests, interactive questionnaires, and live progress dashboards." }
  ],
  skills: "JavaScript, Python, React.js, Node.js, Express, MongoDB, SQL, Git, Data Structures, Algorithms"
};

function initResumeBuilder() {
  loadSavedResumeData();
  bindFormEvents();
  renderSkillsSuggestions();
  updateResumePreview();
}

function loadSavedResumeData() {
  const saved = localStorage.getItem('user_resume_data');
  window.resumeData = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultResumeData));
  
  // Set form inputs values
  document.getElementById('res-name').value = window.resumeData.name;
  document.getElementById('res-title').value = window.resumeData.title;
  document.getElementById('res-email').value = window.resumeData.email;
  document.getElementById('res-phone').value = window.resumeData.phone;
  document.getElementById('res-location').value = window.resumeData.location;
  document.getElementById('res-linkedin').value = window.resumeData.linkedin;
  document.getElementById('res-github').value = window.resumeData.github;
  document.getElementById('res-summary').value = window.resumeData.summary;
  document.getElementById('res-skills').value = window.resumeData.skills;

  // Render arrays
  renderListInputs('education');
  renderListInputs('experience');
  renderListInputs('projects');
}

function bindFormEvents() {
  // Simple field updates
  const textFields = ['res-name', 'res-title', 'res-email', 'res-phone', 'res-location', 'res-linkedin', 'res-github', 'res-summary', 'res-skills'];
  textFields.forEach(id => {
    document.getElementById(id).addEventListener('input', (e) => {
      const prop = id.replace('res-', '');
      window.resumeData[prop] = e.target.value;
      saveResumeData();
      updateResumePreview();
    });
  });

  // Template switch
  document.getElementById('templateSelector').addEventListener('change', (e) => {
    const previewArea = document.getElementById('resumePreviewArea');
    previewArea.setAttribute('data-resume-template', e.target.value);
    updateResumePreview();
  });
}

function saveResumeData() {
  localStorage.setItem('user_resume_data', JSON.stringify(window.resumeData));
}

// Render dynamic forms for array fields
function renderListInputs(type) {
  const container = document.getElementById(`${type}-form-container`);
  if (!container) return;

  const items = window.resumeData[type] || [];
  container.innerHTML = items.map((item, index) => {
    if (type === 'education') {
      return `
        <div class="border border-secondary border-opacity-10 p-3 rounded mb-3 position-relative bg-dark bg-opacity-10">
          <button class="btn btn-sm btn-link text-danger position-absolute top-0 end-0 mt-2 me-2 p-0" onclick="removeListItem('education', ${index})"><i class="bi bi-x-lg"></i></button>
          <div class="row g-2">
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="School/University" value="${item.school}" oninput="updateListItem('education', ${index}, 'school', this.value)">
            </div>
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Degree" value="${item.degree}" oninput="updateListItem('education', ${index}, 'degree', this.value)">
            </div>
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Duration (e.g. 2023 - 2027)" value="${item.year}" oninput="updateListItem('education', ${index}, 'year', this.value)">
            </div>
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Grade/GPA" value="${item.gpa}" oninput="updateListItem('education', ${index}, 'gpa', this.value)">
            </div>
          </div>
        </div>
      `;
    }
    if (type === 'experience') {
      return `
        <div class="border border-secondary border-opacity-10 p-3 rounded mb-3 position-relative bg-dark bg-opacity-10">
          <button class="btn btn-sm btn-link text-danger position-absolute top-0 end-0 mt-2 me-2 p-0" onclick="removeListItem('experience', ${index})"><i class="bi bi-x-lg"></i></button>
          <div class="row g-2">
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Company" value="${item.company}" oninput="updateListItem('experience', ${index}, 'company', this.value)">
            </div>
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Role/Title" value="${item.role}" oninput="updateListItem('experience', ${index}, 'role', this.value)">
            </div>
            <div class="col-12">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Duration" value="${item.duration}" oninput="updateListItem('experience', ${index}, 'duration', this.value)">
            </div>
            <div class="col-12">
              <textarea class="form-control form-control-sm glass-input" placeholder="Role Description..." rows="2" oninput="updateListItem('experience', ${index}, 'desc', this.value)">${item.desc}</textarea>
            </div>
          </div>
        </div>
      `;
    }
    if (type === 'projects') {
      return `
        <div class="border border-secondary border-opacity-10 p-3 rounded mb-3 position-relative bg-dark bg-opacity-10">
          <button class="btn btn-sm btn-link text-danger position-absolute top-0 end-0 mt-2 me-2 p-0" onclick="removeListItem('projects', ${index})"><i class="bi bi-x-lg"></i></button>
          <div class="row g-2">
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Project Title" value="${item.title}" oninput="updateListItem('projects', ${index}, 'title', this.value)">
            </div>
            <div class="col-6">
              <input type="text" class="form-control form-control-sm glass-input" placeholder="Tech Stack" value="${item.tech}" oninput="updateListItem('projects', ${index}, 'tech', this.value)">
            </div>
            <div class="col-12">
              <textarea class="form-control form-control-sm glass-input" placeholder="Project Description..." rows="2" oninput="updateListItem('projects', ${index}, 'desc', this.value)">${item.desc}</textarea>
            </div>
          </div>
        </div>
      `;
    }
  }).join('');
}

window.addListItem = function(type) {
  const list = window.resumeData[type] || [];
  if (type === 'education') {
    list.push({ school: 'New School', degree: 'Degree', year: 'Year', gpa: 'Grade' });
  } else if (type === 'experience') {
    list.push({ company: 'New Company', role: 'Role', duration: 'Duration', desc: 'Description' });
  } else if (type === 'projects') {
    list.push({ title: 'New Project', tech: 'Tech Stack', desc: 'Description' });
  }
  window.resumeData[type] = list;
  saveResumeData();
  renderListInputs(type);
  updateResumePreview();
};

window.updateListItem = function(type, index, field, value) {
  window.resumeData[type][index][field] = value;
  saveResumeData();
  updateResumePreview();
};

window.removeListItem = function(type, index) {
  window.resumeData[type].splice(index, 1);
  saveResumeData();
  renderListInputs(type);
  updateResumePreview();
  showNotification('Removed', `Item removed from ${type}.`, 'warning');
};

// Skill Autocomplete Suggestions
const skillsSet = ["JavaScript", "Python", "Java", "C++", "React.js", "Node.js", "Express.js", "MongoDB", "PostgreSQL", "SQL", "HTML5", "CSS3", "Git", "Docker", "AWS", "Machine Learning", "Data Structures", "Algorithms", "Bootstrap", "TailwindCSS"];

function renderSkillsSuggestions() {
  const container = document.getElementById('skills-suggestions');
  if (!container) return;

  container.innerHTML = skillsSet.map(skill => `
    <button class="btn btn-sm btn-secondary-glass py-1 px-2 m-1 small" style="font-size: 0.75rem;" onclick="addSkillFromSuggestion('${skill}')">+ ${skill}</button>
  `).join('');
}

window.addSkillFromSuggestion = function(skill) {
  let cur = document.getElementById('res-skills').value.trim();
  const arr = cur ? cur.split(',').map(s => s.trim()) : [];
  
  if (!arr.includes(skill)) {
    arr.push(skill);
    const newVal = arr.join(', ');
    document.getElementById('res-skills').value = newVal;
    window.resumeData.skills = newVal;
    saveResumeData();
    updateResumePreview();
    showNotification('Added', `${skill} added to skills.`, 'success');
  }
};

// Renders the preview box on the right
function updateResumePreview() {
  const preview = document.getElementById('resumePreviewArea');
  if (!preview) return;

  const data = window.resumeData;
  const template = document.getElementById('templateSelector').value;

  const skillsHTML = data.skills.split(',')
    .map(s => s.trim())
    .filter(s => s)
    .map(s => `<span class="badge bg-secondary text-dark me-1 mb-1" style="font-size: 0.8rem; background: #e2e8f0 !important; color: #1e293b !important; border: 1px solid #cbd5e1;">${s}</span>`)
    .join('');

  const educationHTML = (data.education || []).map(edu => `
    <div class="mb-2">
      <div class="d-flex justify-content-between">
        <strong>${escapeHtml(edu.school)}</strong>
        <span class="text-muted small">${escapeHtml(edu.year)}</span>
      </div>
      <div class="d-flex justify-content-between small text-secondary">
        <span>${escapeHtml(edu.degree)}</span>
        <span>${escapeHtml(edu.gpa)}</span>
      </div>
    </div>
  `).join('');

  const experienceHTML = (data.experience || []).map(exp => `
    <div class="mb-3">
      <div class="d-flex justify-content-between">
        <strong>${escapeHtml(exp.role)}</strong>
        <span class="text-muted small">${escapeHtml(exp.duration)}</span>
      </div>
      <div class="text-secondary small fw-medium">${escapeHtml(exp.company)}</div>
      <p class="small text-secondary mt-1 mb-0" style="line-height: 1.4; white-space: pre-wrap;">${escapeHtml(exp.desc)}</p>
    </div>
  `).join('');

  const projectsHTML = (data.projects || []).map(proj => `
    <div class="mb-3">
      <div class="d-flex justify-content-between">
        <strong>${escapeHtml(proj.title)}</strong>
        <span class="text-muted small italic">${escapeHtml(proj.tech)}</span>
      </div>
      <p class="small text-secondary mt-1 mb-0" style="line-height: 1.4; white-space: pre-wrap;">${escapeHtml(proj.desc)}</p>
    </div>
  `).join('');

  // Apply layout modifications depending on chosen template styles
  if (template === 'professional') {
    preview.style.fontFamily = "'Times New Roman', Times, serif";
    preview.style.fontSize = '10pt';
    preview.innerHTML = `
      <div class="text-center border-bottom pb-2 mb-3">
        <h3 class="mb-1 text-uppercase fw-bold" style="color: #000000 !important;">${escapeHtml(data.name)}</h3>
        <p class="mb-1 text-muted text-uppercase fw-semibold">${escapeHtml(data.title)}</p>
        <div class="small text-secondary">
          ${escapeHtml(data.email)} | ${escapeHtml(data.phone)} | ${escapeHtml(data.location)}
        </div>
        <div class="small text-secondary mt-1">
          GitHub: ${escapeHtml(data.github)} | LinkedIn: ${escapeHtml(data.linkedin)}
        </div>
      </div>
      <div class="mb-3">
        <h6 class="fw-bold border-bottom text-uppercase" style="color: #111111 !important; border-bottom: 1px solid #000 !important; font-size: 11pt;">Summary</h6>
        <p class="mb-0 text-dark small" style="text-align: justify;">${escapeHtml(data.summary)}</p>
      </div>
      ${educationHTML ? `
      <div class="mb-3">
        <h6 class="fw-bold border-bottom text-uppercase" style="color: #111111 !important; border-bottom: 1px solid #000 !important; font-size: 11pt;">Education</h6>
        ${educationHTML}
      </div>` : ''}
      ${experienceHTML ? `
      <div class="mb-3">
        <h6 class="fw-bold border-bottom text-uppercase" style="color: #111111 !important; border-bottom: 1px solid #000 !important; font-size: 11pt;">Work Experience</h6>
        ${experienceHTML}
      </div>` : ''}
      ${projectsHTML ? `
      <div class="mb-3">
        <h6 class="fw-bold border-bottom text-uppercase" style="color: #111111 !important; border-bottom: 1px solid #000 !important; font-size: 11pt;">Academic Projects</h6>
        ${projectsHTML}
      </div>` : ''}
      ${skillsHTML ? `
      <div class="mb-2">
        <h6 class="fw-bold border-bottom text-uppercase" style="color: #111111 !important; border-bottom: 1px solid #000 !important; font-size: 11pt;">Technical Skills</h6>
        <div class="d-flex flex-wrap mt-2">${skillsHTML}</div>
      </div>` : ''}
    `;
  } else if (template === 'creative') {
    preview.style.fontFamily = "'Outfit', sans-serif";
    preview.style.fontSize = '14px';
    preview.innerHTML = `
      <div class="row g-4">
        <div class="col-4 border-end" style="border-right: 1px solid #e2e8f0 !important;">
          <h4 class="fw-bold text-dark mb-1">${escapeHtml(data.name)}</h4>
          <p class="small text-secondary mb-3">${escapeHtml(data.title)}</p>
          
          <hr>
          
          <div class="d-flex flex-column gap-2 mb-4 small text-secondary">
            <div><i class="bi bi-envelope-fill me-2"></i>${escapeHtml(data.email)}</div>
            <div><i class="bi bi-telephone-fill me-2"></i>${escapeHtml(data.phone)}</div>
            <div><i class="bi bi-geo-alt-fill me-2"></i>${escapeHtml(data.location)}</div>
            <div><i class="bi bi-github me-2"></i>${escapeHtml(data.github)}</div>
            <div><i class="bi bi-linkedin me-2"></i>${escapeHtml(data.linkedin)}</div>
          </div>

          <h6 class="fw-bold text-uppercase text-dark mb-2">Skills</h6>
          <div class="d-flex flex-wrap">${skillsHTML}</div>
        </div>
        
        <div class="col-8 text-dark">
          <div class="mb-3">
            <h6 class="fw-bold text-primary text-uppercase mb-2">Professional Summary</h6>
            <p class="small text-secondary mb-0" style="text-align: justify;">${escapeHtml(data.summary)}</p>
          </div>
          ${educationHTML ? `
          <div class="mb-3">
            <h6 class="fw-bold text-primary text-uppercase mb-2">Education</h6>
            ${educationHTML}
          </div>` : ''}
          ${experienceHTML ? `
          <div class="mb-3">
            <h6 class="fw-bold text-primary text-uppercase mb-2">Experience</h6>
            ${experienceHTML}
          </div>` : ''}
          ${projectsHTML ? `
          <div class="mb-3">
            <h6 class="fw-bold text-primary text-uppercase mb-2">Projects</h6>
            ${projectsHTML}
          </div>` : ''}
        </div>
      </div>
    `;
  } else { // Modern (Default)
    preview.style.fontFamily = "'Inter', sans-serif";
    preview.style.fontSize = '14px';
    preview.innerHTML = `
      <div class="border-bottom pb-3 mb-3">
        <h3 class="fw-bold text-dark mb-1">${escapeHtml(data.name)}</h3>
        <p class="text-primary fw-medium mb-2">${escapeHtml(data.title)}</p>
        <div class="row g-2 small text-secondary">
          <div class="col-md-6"><i class="bi bi-envelope me-2"></i>${escapeHtml(data.email)}</div>
          <div class="col-md-6"><i class="bi bi-telephone me-2"></i>${escapeHtml(data.phone)}</div>
          <div class="col-md-6"><i class="bi bi-geo-alt me-2"></i>${escapeHtml(data.location)}</div>
          <div class="col-md-6">
            <i class="bi bi-github me-2"></i>${escapeHtml(data.github)} &nbsp;|&nbsp; 
            <i class="bi bi-linkedin me-2"></i>${escapeHtml(data.linkedin)}
          </div>
        </div>
      </div>
      <div class="mb-4">
        <h5 class="fw-bold text-dark border-bottom pb-1 mb-2">Summary</h5>
        <p class="small text-secondary mb-0" style="line-height: 1.5;">${escapeHtml(data.summary)}</p>
      </div>
      ${educationHTML ? `
      <div class="mb-4">
        <h5 class="fw-bold text-dark border-bottom pb-1 mb-2">Education</h5>
        ${educationHTML}
      </div>` : ''}
      ${experienceHTML ? `
      <div class="mb-4">
        <h5 class="fw-bold text-dark border-bottom pb-1 mb-2">Work Experience</h5>
        ${experienceHTML}
      </div>` : ''}
      ${projectsHTML ? `
      <div class="mb-4">
        <h5 class="fw-bold text-dark border-bottom pb-1 mb-2">Key Projects</h5>
        ${projectsHTML}
      </div>` : ''}
      ${skillsHTML ? `
      <div class="mb-2">
        <h5 class="fw-bold text-dark border-bottom pb-1 mb-2">Skills</h5>
        <div class="d-flex flex-wrap mt-2">${skillsHTML}</div>
      </div>` : ''}
    `;
  }
}

function escapeHtml(text) {
  return text ? text.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;") : '';
}

// Download PDF (Triggers Print layout)
window.downloadResumePDF = function() {
  window.print();
};
