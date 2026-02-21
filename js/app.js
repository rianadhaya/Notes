// ============================================
// Personal Notes Website - Main Application
// Accordion-style note expansion
// ============================================

// ============================================
// LOGIN GATE SYSTEM (Static - No Backend)
// ============================================

// Login Credentials (Change these as needed)
const AUTHORIZED_USERS = [
  { username: 'Selai Kacang', password: 'Selai Kacang' },
];

const AUTH_STORAGE_KEY = 'notes_auth_status';
const AUTH_TIMESTAMP_KEY = 'notes_auth_timestamp';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds (change as needed)

// Login DOM Elements
const loginElements = {
  overlay: null,
  form: null,
  usernameInput: null,
  passwordInput: null,
  errorDiv: null,
  loginBtn: null,
  appWorkspace: null
};

// Initialize login elements
function initializeLoginElements() {
  loginElements.overlay = document.getElementById('login-overlay');
  loginElements.form = document.getElementById('loginForm');
  loginElements.usernameInput = document.getElementById('loginUsername');
  loginElements.passwordInput = document.getElementById('loginPassword');
  loginElements.errorDiv = document.getElementById('loginError');
  loginElements.loginBtn = document.getElementById('loginBtn');
  loginElements.appWorkspace = document.querySelector('.app-workspace');
}

// Check if session has expired
function isSessionExpired() {
  const timestamp = localStorage.getItem(AUTH_TIMESTAMP_KEY);
  if (!timestamp) return true;

  const lastActivity = parseInt(timestamp, 10);
  const now = Date.now();
  const elapsed = now - lastActivity;

  return elapsed > SESSION_TIMEOUT;
}

// Update session timestamp (keep session alive)
function updateSessionTimestamp() {
  if (localStorage.getItem(AUTH_STORAGE_KEY) === 'true') {
    localStorage.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
  }
}

// Setup activity tracking to keep session alive
function setupActivityTracking() {
  const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
  let lastUpdate = 0;

  const handleActivity = () => {
    const now = Date.now();
    // Only update every 60 seconds to avoid excessive writes
    if (now - lastUpdate > 60000) {
      lastUpdate = now;
      updateSessionTimestamp();
    }
  };

  activityEvents.forEach(event => {
    document.addEventListener(event, handleActivity, { passive: true });
  });

  // Also update when page becomes visible again
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      // Check if session expired while page was hidden
      if (localStorage.getItem(AUTH_STORAGE_KEY) === 'true' && isSessionExpired()) {
        logout();
      } else {
        updateSessionTimestamp();
      }
    }
  });
}

// Check if user is already authenticated
function checkAuthStatus() {
  initializeLoginElements();

  const isAuthenticated = localStorage.getItem(AUTH_STORAGE_KEY) === 'true';

  if (isAuthenticated) {
    // Check if session has expired
    if (isSessionExpired()) {
      // Session expired, clear auth and show login
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_TIMESTAMP_KEY);
      showLogin();
      setupLoginListeners();
    } else {
      // Session still valid, update timestamp and show app
      updateSessionTimestamp();
      setupActivityTracking();
      showApp();
    }
  } else {
    // User is not logged in, show login form
    showLogin();
    setupLoginListeners();
  }
}

// Show the main application
function showApp() {
  if (loginElements.overlay) {
    loginElements.overlay.classList.add('hidden');
  }
  if (loginElements.appWorkspace) {
    loginElements.appWorkspace.style.display = 'flex';
  }
}

// Show login form
function showLogin() {
  if (loginElements.overlay) {
    loginElements.overlay.classList.remove('hidden');
  }
  if (loginElements.appWorkspace) {
    loginElements.appWorkspace.style.display = 'none';
  }
}

// Setup login form listeners
function setupLoginListeners() {
  if (loginElements.form) {
    loginElements.form.addEventListener('submit', (e) => {
      e.preventDefault();
      checkLogin();
    });
  }

  if (loginElements.loginBtn) {
    loginElements.loginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      checkLogin();
    });
  }

  // Clear error on input
  if (loginElements.usernameInput) {
    loginElements.usernameInput.addEventListener('input', clearLoginError);
  }
  if (loginElements.passwordInput) {
    loginElements.passwordInput.addEventListener('input', clearLoginError);
  }
}

// Clear login error message
function clearLoginError() {
  if (loginElements.errorDiv) {
    loginElements.errorDiv.textContent = '';
  }
}

// Check login credentials
function checkLogin() {
  const username = loginElements.usernameInput?.value.trim() || '';
  const password = loginElements.passwordInput?.value || '';

  if (!username || !password) {
    showLoginError('Please enter both username and password');
    return false;
  }

  // Check against array of authorized users
  const userFound = AUTHORIZED_USERS.find(user => user.username === username && user.password === password);

  if (userFound) {
    // Login successful
    localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    localStorage.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
    setupActivityTracking();
    showApp();

    // Initialize the main app
    initializeElements();
    initializeTheme();
    renderCategories();
    renderNotes();
    setupEventListeners();
    setupAdminPanel();

    return true;
  } else {
    // Login failed
    showLoginError('Invalid username or password');
    loginElements.passwordInput.value = '';
    loginElements.passwordInput.focus();
    return false;
  }
}

// Show login error message
function showLoginError(message) {
  if (loginElements.errorDiv) {
    loginElements.errorDiv.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" x2="12" y1="8" y2="12"></line>
        <line x1="12" x2="12.01" y1="16" y2="16"></line>
      </svg>
      <span>${message}</span>
    `;
  }
}

// Logout function
function logout() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_TIMESTAMP_KEY);
  showLogin();

  // Clear form
  if (loginElements.usernameInput) loginElements.usernameInput.value = '';
  if (loginElements.passwordInput) loginElements.passwordInput.value = '';
  clearLoginError();

  // Focus on username input
  setTimeout(() => {
    if (loginElements.usernameInput) loginElements.usernameInput.focus();
  }, 100);
}

// ============================================
// END OF LOGIN GATE SYSTEM
// ============================================

// ============================================
// ADMIN PANEL (Dock Quick Access)
// ============================================
function setupAdminPanel() {
  const panel = document.getElementById('scriptAccessPanel');
  const toggleBtn = document.getElementById('adminToggle');
  const form = document.getElementById('scriptAccessForm');
  const userInput = document.getElementById('scriptUser');
  const passInput = document.getElementById('scriptPass');
  const errorDiv = document.getElementById('scriptAccessError');

  if (!toggleBtn || !panel) return;

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      userInput?.focus();
    }
  });

  // Close panel on outside click
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && e.target !== toggleBtn) {
      panel.classList.add('hidden');
    }
  });

  if (!form) return;

  const handleLogin = (e) => {
    e.preventDefault();
    const u = userInput.value.trim();
    const p = passInput.value;

    const found = AUTHORIZED_USERS.find(a => a.username === u && a.password === p);
    if (found) {
      localStorage.setItem('script_admin_auth', 'true');
      localStorage.setItem('script_admin_timestamp', Date.now().toString());
      window.location.href = 'script.html';
    } else {
      errorDiv.textContent = 'Invalid credentials';
      passInput.value = '';
    }
  };

  form.addEventListener('submit', handleLogin);
}
// ============================================
// END OF SCRIPT ACCESS PANEL
// ============================================

// State Management
let currentCategory = 'all';
let searchQuery = '';
let expandedNoteId = null;
// DOM Elements
const elements = {
  searchInput: null,
  categoryRibbon: null,
  notesList: null,
  themeToggle: null,
  notesTitle: null,
  notesSubtitle: null,
  viewToggle: null,
  modal: null,
  modalContent: null,
  modalClose: null
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  initializeTheme();
  checkAuthStatus();

  if (localStorage.getItem(AUTH_STORAGE_KEY) === 'true') {
    initializeElements();
    initializeTheme(); // Call again to ensure icon updates now that elements exist
    renderCategories();
    renderNotes();
    setupEventListeners();
    setupAdminPanel();
  }
});

// Cache DOM elements
function initializeElements() {
  elements.searchInput = document.getElementById('searchInput');
  elements.categoryRibbon = document.getElementById('categoryList');
  elements.notesList = document.getElementById('notesList');
  elements.themeToggle = document.getElementById('themeToggle');
  elements.notesTitle = document.getElementById('notesTitle');
  elements.notesSubtitle = document.getElementById('notesSubtitle');
  elements.viewToggle = document.getElementById('viewToggle');
  elements.modal = document.getElementById('noteModal');
  elements.modalContent = document.getElementById('modalContent');
  elements.modalClose = document.getElementById('modalClose');
}

// ============================================
// Theme Management
// ============================================
function initializeTheme() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  // Default to dark mode if no preference is saved
  const theme = savedTheme || 'dark';
  setTheme(theme);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  updateThemeIcon(theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
}

function updateThemeIcon(theme) {
  if (!elements.themeToggle) return;

  if (theme === 'dark') {
    elements.themeToggle.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
      </svg>
    `;
    elements.themeToggle.title = "Dark Mode Active";
  } else {
    elements.themeToggle.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>
    `;
    elements.themeToggle.title = "Light Mode Active";
  }
}

// ============================================
// Modal Management (Focused Reading)
// ============================================
function openNoteModal(noteId) {
  const note = notesData.find(n => n.id === noteId);
  if (!note) return;

  elements.modalContent.innerHTML = `
    <article class="modal-reading-view">
      <header class="modal-header">
        <span class="note-card-category">${note.category}</span>
        <h1 class="modal-title">${note.title}</h1>
        <div class="modal-meta">
          <span>${calculateReadingTime(note.content)}</span>
        </div>
      </header>
      <div class="modal-text">
        ${parseContent(note.content)}
      </div>
    </article>
  `;

  elements.modal.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeNoteModal() {
  elements.modal.classList.remove('visible');
  document.body.style.overflow = '';
}

// ============================================
// Categories
// ============================================
function getCategories() {
  const categories = ['all'];
  notesData.forEach(note => {
    if (!categories.includes(note.category)) {
      categories.push(note.category);
    }
  });
  return categories;
}

function getCategoryCount(category) {
  if (category === 'all') return notesData.length;
  return notesData.filter(note => note.category === category).length;
}

function getCategoryIcon(category) {
  const icons = {
    all: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"></rect><rect width="7" height="7" x="14" y="3" rx="1"></rect><rect width="7" height="7" x="14" y="14" rx="1"></rect><rect width="7" height="7" x="3" y="14" rx="1"></rect></svg>`,
    Guide: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`,
    Coding: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    Network: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg>`,
    Server: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect><rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect><line x1="6" x2="6.01" y1="6" y2="6"></line><line x1="6" x2="6.01" y1="18" y2="18"></line></svg>`
  };
  return icons[category] || icons.all;
}

function renderCategories() {
  const categories = getCategories();

  elements.categoryRibbon.innerHTML = `
    <ul class="ribbon-list">
      ${categories.map(category => `
        <li>
          <button 
            class="category-btn ${category === currentCategory ? 'active' : ''}" 
            data-category="${category}"
          >
            <span>${category === 'all' ? 'All Archive' : category}</span>
            <span class="category-count">${getCategoryCount(category)}</span>
          </button>
        </li>
      `).join('')}
    </ul>
  `;

  elements.categoryRibbon.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCategory = btn.dataset.category;
      renderCategories();
      renderNotes();
    });
  });
}

// ============================================
// Notes Rendering
// ============================================
function getFilteredNotes() {
  return notesData.filter(note => {
    const matchesCategory = currentCategory === 'all' || note.category === currentCategory;
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });
}

function calculateReadingTime(content) {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${minutes} min read`;
}


function getPreview(content) {
  const plainText = content
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*/g, '')
    .replace(/`{1,3}[^`]*`{1,3}/g, '')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plainText.substring(0, 180) + (plainText.length > 180 ? '...' : '');
}

function parseContent(content) {
  // First, process code blocks before escaping HTML
  // Handle escaped backticks (\`\`\`) and regular backticks (```)
  let html = content
    // Replace escaped triple backticks code blocks first
    .replace(/\\`\\`\\`(\w+)?\n([\s\S]*?)\\`\\`\\`/g, '<pre><code>$2</code></pre>')
    // Replace regular triple backticks code blocks
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');

  // Now escape HTML entities (but not inside <pre><code> blocks)
  const codeBlocks = [];
  html = html.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (match, code) => {
    codeBlocks.push(code);
    return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
  });

  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/\\`([^`]+)\\`/g, '<code>$1</code>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^---$/gm, '<hr>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/\|(.+)\|/g, (match, content) => {
      const cells = content.split('|').map(cell => cell.trim());
      const isHeader = cells.some(cell => cell.match(/^-+$/));
      if (isHeader) return '';
      return '<tr>' + cells.map(cell => `<td>${cell}</td>`).join('') + '</tr>';
    })
    .replace(/✅/g, '<span style="color: #22c55e;">✅</span>');

  // Restore code blocks
  codeBlocks.forEach((code, index) => {
    // Escape HTML inside code blocks
    const escapedCode = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    html = html.replace(`__CODE_BLOCK_${index}__`, `<pre><code>${escapedCode}</code></pre>`);
  });

  html = html.replace(/(<li>[\s\S]*?<\/li>\n?)+/g, match => `<ul>${match}</ul>`);
  html = html.replace(/(<tr>[\s\S]*?<\/tr>\n?)+/g, match => `<table>${match}</table>`);
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  html = html.replace(/<\/table>\s*<table>/g, '');

  const lines = html.split('\n');
  html = lines.map(line => {
    line = line.trim();
    if (!line) return '';
    if (line.startsWith('<')) return line;
    return `<p>${line}</p>`;
  }).join('\n');

  html = html.replace(/<p>\s*<\/p>/g, '');

  return html;
}

function renderNotes() {
  const filteredNotes = getFilteredNotes();

  const categoryName = currentCategory === 'all' ? 'Celestial Archive' : currentCategory;
  elements.notesTitle.textContent = categoryName;
  elements.notesSubtitle.textContent = `${filteredNotes.length} consciousness segments retrieved`;

  if (filteredNotes.length === 0) {
    elements.notesList.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state-title">Archive Empty</h3>
        <p class="empty-state-text">The desired consciousness data was not found in this segment.</p>
      </div>
    `;
    return;
  }

  elements.notesList.innerHTML = filteredNotes.map(note => `
    <article class="note-card" data-id="${note.id}">
      <div class="note-card-header">
        <span class="note-card-category">${note.category}</span>
        <h2 class="note-card-title">${note.title}</h2>
        <p class="note-card-preview">${getPreview(note.content)}</p>
        <div class="modal-meta" style="margin-top: auto; padding-top: 15px; border-top: 1px solid var(--border-light); border-bottom: none; margin-bottom: 0;">
          <span>${calculateReadingTime(note.content)}</span>
        </div>
      </div>
    </article>
  `).join('');

  // Add click listeners for modal
  elements.notesList.querySelectorAll('.note-card').forEach(card => {
    card.addEventListener('click', () => {
      const noteId = parseInt(card.dataset.id);
      openNoteModal(noteId);
    });
  });
}

function toggleNote(noteId) {
  if (expandedNoteId === noteId) {
    // Collapse if already expanded
    expandedNoteId = null;
  } else {
    // Expand this note
    expandedNoteId = noteId;
  }
  renderNotes();

  // Scroll to the expanded note
  if (expandedNoteId !== null) {
    setTimeout(() => {
      const expandedCard = document.querySelector(`.note-card[data-id="${expandedNoteId}"]`);
      if (expandedCard) {
        expandedCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }
}

// ============================================
// Event Listeners
// ============================================
function setupEventListeners() {
  elements.themeToggle.addEventListener('click', toggleTheme);

  let searchTimeout;
  elements.searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      searchQuery = e.target.value;
      renderNotes();
    }, 200);
  });

  elements.viewToggle.addEventListener('click', toggleView);
  elements.modalClose.addEventListener('click', closeNoteModal);
  elements.modal.addEventListener('click', (e) => {
    if (e.target === elements.modal) closeNoteModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNoteModal();
      document.getElementById('adminPanel').classList.add('hidden');
    }
  });
}

// ============================================
// View Management
// ============================================
function toggleView() {
  isGridView = !isGridView;
  localStorage.setItem('viewMode', isGridView ? 'grid' : 'list');

  if (isGridView) {
    elements.notesList.classList.add('grid-view');
  } else {
    elements.notesList.classList.remove('grid-view');
  }

  updateViewIcon();
}

function updateViewIcon() {
  const svg = elements.viewToggle.querySelector('svg');
  if (isGridView) {
    // Show List Icon (indicating "Click to switch to List")
    svg.innerHTML = `
      <line x1="8" x2="21" y1="6" y2="6"></line>
      <line x1="8" x2="21" y1="12" y2="12"></line>
      <line x1="8" x2="21" y1="18" y2="18"></line>
      <line x1="3" x2="3.01" y1="6" y2="6"></line>
      <line x1="3" x2="3.01" y1="12" y2="12"></line>
      <line x1="3" x2="3.01" y1="18" y2="18"></line>
    `;
    elements.viewToggle.setAttribute('aria-label', 'Switch to list view');
  } else {
    // Grid Icon (indicating "Click to switch to Grid")
    svg.innerHTML = `
      <rect width="7" height="7" x="3" y="3" rx="1"></rect>
      <rect width="7" height="7" x="14" y="3" rx="1"></rect>
      <rect width="7" height="7" x="14" y="14" rx="1"></rect>
      <rect width="7" height="7" x="3" y="14" rx="1"></rect>
    `;
  }
}

// ============================================
// View Management
// ============================================
function toggleView() {
  const isGridView = elements.notesList.classList.toggle('grid-view');
  
  if (isGridView) {
    elements.notesList.style.columns = '3 320px';
  } else {
    elements.notesList.style.columns = '1';
  }
}
