
let allCourses = [];
let enrolledCourseIds = [];
let currentUser = null;

function showLoading() {
  document.getElementById('loading').classList.add('active');
}

function hideLoading() {
  document.getElementById('loading').classList.remove('active');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'check-circle';
  if (type === 'error') icon = 'exclamation-circle';
  if (type === 'warning') icon = 'exclamation-triangle';
  
  toast.innerHTML = `
    <i class="fas fa-${icon}"></i>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">
      <i class="fas fa-times"></i>
    </button>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.4s ease forwards';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

function getUserFromSession() {
  return JSON.parse(sessionStorage.getItem('user') || 'null');
}

function updateNavForAuth() {
  const user = getUserFromSession();
  const userInfo = document.getElementById('userInfo');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginNav = document.getElementById('loginNav');
  
  if (user) {
    currentUser = user;
    if (userInfo) {
      userInfo.style.display = 'flex';
      document.getElementById('userName').textContent = user.name;
      document.getElementById('userAvatar').innerHTML = '<i class="fas fa-user"></i>';
    }
    if (logoutBtn) logoutBtn.style.display = 'flex';
    if (loginNav) loginNav.style.display = 'none';
  } else {
    if (userInfo) userInfo.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (loginNav) loginNav.style.display = 'flex';
  }
}

function logout() {
  sessionStorage.removeItem('user');
  showToast('Logged out successfully!', 'success');
  setTimeout(() => {
    window.location.href = '/';
  }, 1000);
}

if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageEl = document.getElementById('message');
    
    try {
      const res = await fetch('/api/students/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (res.ok) {
        sessionStorage.setItem('user', JSON.stringify(data.user));
        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => window.location.href = '/courses', 1000);
      } else {
        messageEl.textContent = data.error || 'Login failed';
        messageEl.className = 'form-message error';
        showToast(data.error || 'Login failed', 'error');
      }
    } catch (err) {
      messageEl.textContent = 'An error occurred. Please try again.';
      messageEl.className = 'form-message error';
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      hideLoading();
    }
  });
}

if (document.getElementById('registerForm')) {
  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageEl = document.getElementById('message');
    
    try {
      const res = await fetch('/api/students/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      
      if (res.ok) {
        showToast('Registration successful! Please login.', 'success');
        setTimeout(() => window.location.href = '/login', 1500);
      } else {
        messageEl.textContent = data.error || 'Registration failed';
        messageEl.className = 'form-message error';
        showToast(data.error || 'Registration failed', 'error');
      }
    } catch (err) {
      messageEl.textContent = 'An error occurred. Please try again.';
      messageEl.className = 'form-message error';
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      hideLoading();
    }
  });
}

async function loadCourses() {
  showLoading();
  try {
    const res = await fetch('/api/courses');
    allCourses = await res.json();
    
    const user = getUserFromSession();
    if (user) {
      const enrollRes = await fetch('/api/enrollments');
      const enrollments = await enrollRes.json();
      enrolledCourseIds = enrollments.map(e => e.course._id);
    }
    
    populateInstructorFilter();
    renderCourses(allCourses);
  } catch (err) {
    console.error('Error loading courses:', err);
    showToast('Failed to load courses', 'error');
  } finally {
    hideLoading();
  }
}

function populateInstructorFilter() {
  const select = document.getElementById('instructorFilter');
  const instructors = [...new Set(allCourses.map(c => c.instructor))];
  select.innerHTML = '<option value="">All Instructors</option>';
  instructors.forEach(inst => {
    select.innerHTML += `<option value="${inst}">${inst}</option>`;
  });
}

function filterCourses() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const instructorFilter = document.getElementById('instructorFilter').value;
  
  const filtered = allCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm) || 
                         course.description.toLowerCase().includes(searchTerm);
    const matchesInstructor = !instructorFilter || course.instructor === instructorFilter;
    return matchesSearch && matchesInstructor;
  });
  
  renderCourses(filtered);
}

function renderCourses(courses) {
  const coursesDiv = document.getElementById('courses');
  const user = getUserFromSession();
  
  if (courses.length === 0) {
    coursesDiv.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fas fa-search"></i>
        <p>No courses found</p>
      </div>
    `;
    return;
  }
  
  const icons = ['fa-laptop-code', 'fa-brain', 'fa-calculator', 'fa-flask', 'fa-palette', 'fa-music', 'fa-camera', 'fa-heartbeat'];
  
  coursesDiv.innerHTML = courses.map((c, index) => {
    const isEnrolled = enrolledCourseIds.includes(c._id);
    const isFull = c.enrolled >= c.capacity;
    const percentage = Math.min((c.enrolled / c.capacity) * 100, 100);
    const icon = icons[index % icons.length];
    
    return `
      <div class="course-card">
        ${isEnrolled ? '<span class="course-badge enrolled"><i class="fas fa-check"></i> Enrolled</span>' : ''}
        <div class="course-image">
          <i class="fas ${icon}"></i>
        </div>
        <div class="course-content">
          <h3 class="course-title">${c.title}</h3>
          <p class="course-description">${c.description}</p>
          <div class="course-meta">
            <span class="course-meta-item"><i class="fas fa-user-tie"></i> ${c.instructor}</span>
            <span class="course-meta-item"><i class="fas fa-users"></i> ${c.enrolled}/${c.capacity}</span>
          </div>
          <div class="capacity-text">
            <span>Capacity</span>
            <span>${percentage.toFixed(0)}% full</span>
          </div>
          <div class="capacity-bar">
            <div class="capacity-fill ${isFull ? 'full' : ''}" style="width: ${percentage}%"></div>
          </div>
          ${user ? `
            <button class="enroll-btn ${isEnrolled ? 'enrolled' : ''}" 
                    onclick="enroll('${c._id}')" 
                    ${isEnrolled || isFull ? 'disabled' : ''}>
              ${isEnrolled ? '<i class="fas fa-check"></i> Enrolled' : isFull ? '<i class="fas fa-times"></i> Full' : '<i class="fas fa-plus"></i> Enroll'}
            </button>
          ` : '<a href="/login" class="enroll-btn"><i class="fas fa-sign-in-alt"></i> Login to Enroll</a>'}
        </div>
      </div>
    `;
  }).join('');
}

async function loadEnrollments() {
  try {
    const res = await fetch('/api/enrollments');
    const enrollments = await res.json();
    const enrollmentsDiv = document.getElementById('enrollments');
    
    if (enrollments.length === 0) {
      enrollmentsDiv.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-bookmark"></i>
          <p>You are not enrolled in any courses yet.</p>
          <a href="/courses" class="enroll-btn" style="display: inline-flex; margin-top: 15px;">Browse Courses</a>
        </div>
      `;
    } else {
      enrollmentsDiv.innerHTML = `
        <table class="enrollments-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Instructor</th>
              <th>Enrolled Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${enrollments.map(e => `
              <tr>
                <td><strong>${e.course.title}</strong></td>
                <td>${e.course.instructor}</td>
                <td>${new Date(e.date).toLocaleDateString()}</td>
                <td><span class="status-badge">Active</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  } catch (err) {
    console.error('Error loading enrollments:', err);
  }
}

async function enroll(courseId) {
  const user = getUserFromSession();
  if (!user) {
    showToast('Please login to enroll', 'warning');
    setTimeout(() => window.location.href = '/login', 1000);
    return;
  }
  
  showLoading();
  try {
    const res = await fetch('/api/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId })
    });
    const data = await res.json();
    
    if (res.ok) {
      showToast(data.message || 'Enrolled successfully!', 'success');
      await loadCourses();
      await loadEnrollments();
    } else {
      showToast(data.error || 'Enrollment failed', 'error');
    }
  } catch (err) {
    showToast('An error occurred. Please try again.', 'error');
  } finally {
    hideLoading();
  }
}

if (window.location.pathname === '/courses') {
  updateNavForAuth();
  loadCourses();
  loadEnrollments();
}

if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
  updateNavForAuth();
}

