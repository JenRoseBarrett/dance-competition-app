// ===== DATA =====

const STORAGE_KEY = 'dance-competition-organizer';

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { dancers: [] };
  } catch {
    return { dancers: [] };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

let appData = loadData();

// ===== STATE =====

// view: { name: 'dancers' | 'competitions' | 'competition', dancerId?, competitionId? }
let currentView = { name: 'dancers' };

// ===== NAVIGATION =====

function navigate(view) {
  currentView = view;
  render();
}

function goBack() {
  if (currentView.name === 'competition') {
    navigate({ name: 'competitions', dancerId: currentView.dancerId });
  } else if (currentView.name === 'competitions') {
    navigate({ name: 'dancers' });
  }
}

// ===== DATA ACCESS =====

function getDancer(id) {
  return appData.dancers.find(d => d.id === id);
}

function getCompetition(dancerId, compId) {
  return getDancer(dancerId).competitions.find(c => c.id === compId);
}

// ===== RENDER =====

function render() {
  const main = document.getElementById('main-content');
  const backBtn = document.getElementById('back-btn');
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');

  if (currentView.name === 'dancers') {
    backBtn.classList.remove('visible');
    headerTitle.textContent = 'Dance Competition Organizer';
    headerSubtitle.textContent = '';
    main.innerHTML = renderDancersView();

  } else if (currentView.name === 'competitions') {
    const dancer = getDancer(currentView.dancerId);
    backBtn.classList.add('visible');
    headerTitle.textContent = dancer.name;
    headerSubtitle.textContent = 'Competitions';
    main.innerHTML = renderCompetitionsView(dancer);

  } else if (currentView.name === 'competition') {
    const dancer = getDancer(currentView.dancerId);
    const comp = getCompetition(currentView.dancerId, currentView.competitionId);
    backBtn.classList.add('visible');
    headerTitle.textContent = comp.name;
    headerSubtitle.textContent = dancer.name + (comp.date ? ' • ' + formatDate(comp.date) : '');
    main.innerHTML = renderCompetitionView(dancer, comp);
  }
}

// ===== VIEWS =====

function renderDancersView() {
  const dancers = appData.dancers;
  return `
    <div class="view-actions">
      <button class="btn-primary" data-action="add-dancer">+ Add Dancer</button>
    </div>
    ${dancers.length === 0
      ? `<div class="empty-state"><p>No dancers yet. Add a dancer to get started!</p></div>`
      : `<div class="card-list">
          ${dancers.map(d => `
            <div class="card" data-action="open-dancer" data-dancer-id="${d.id}">
              <div class="card-body">
                <div class="card-title">${esc(d.name)}</div>
                <div class="card-meta">${d.competitions.length} competition${d.competitions.length !== 1 ? 's' : ''}</div>
              </div>
              <div class="card-actions">
                <button class="btn-icon" data-action="edit-dancer" data-dancer-id="${d.id}" title="Edit name">
                  ${iconEdit()}
                </button>
                <button class="btn-icon btn-danger" data-action="delete-dancer" data-dancer-id="${d.id}" title="Delete">
                  ${iconTrash()}
                </button>
                <svg class="chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
            </div>
          `).join('')}
        </div>`
    }`;
}

function renderCompetitionsView(dancer) {
  const comps = [...dancer.competitions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `
    <div class="view-actions">
      <button class="btn-primary" data-action="add-competition" data-dancer-id="${dancer.id}">+ Add Competition</button>
    </div>
    ${comps.length === 0
      ? `<div class="empty-state"><p>No competitions yet. Add one to get started!</p></div>`
      : `<div class="card-list">
          ${comps.map(c => `
            <div class="card" data-action="open-competition" data-dancer-id="${dancer.id}" data-competition-id="${c.id}">
              <div class="card-body">
                <div class="card-title">${esc(c.name)}</div>
                <div class="card-meta">${[formatDate(c.date), esc(c.venue), esc(c.location)].filter(Boolean).join(' • ')}</div>
                <div class="card-meta">${c.entries.length} dance${c.entries.length !== 1 ? 's' : ''}</div>
              </div>
              <div class="card-actions">
                <button class="btn-icon" data-action="edit-competition" data-dancer-id="${dancer.id}" data-competition-id="${c.id}" title="Edit">
                  ${iconEdit()}
                </button>
                <button class="btn-icon btn-danger" data-action="delete-competition" data-dancer-id="${dancer.id}" data-competition-id="${c.id}" title="Delete">
                  ${iconTrash()}
                </button>
                <svg class="chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
            </div>
          `).join('')}
        </div>`
    }`;
}

function renderCompetitionView(dancer, comp) {
  const entries = [...comp.entries].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const infoLines = [comp.venue, comp.location].filter(Boolean);

  return `
    ${infoLines.length > 0 ? `
      <div class="competition-info">
        <div class="competition-details">
          ${infoLines.map(l => `<div>${esc(l)}</div>`).join('')}
        </div>
        <button class="btn-icon" data-action="edit-competition" data-dancer-id="${dancer.id}" data-competition-id="${comp.id}" title="Edit competition">
          ${iconEdit()}
        </button>
      </div>` : `
      <div class="view-actions" style="display:flex; justify-content:flex-end; margin-bottom:0">
        <button class="btn-icon" data-action="edit-competition" data-dancer-id="${dancer.id}" data-competition-id="${comp.id}" title="Edit competition">
          ${iconEdit()}
        </button>
      </div>`
    }
    <div class="view-actions" style="margin-top:12px">
      <button class="btn-primary" data-action="add-entry" data-dancer-id="${dancer.id}" data-competition-id="${comp.id}">+ Add Dance</button>
    </div>
    ${entries.length === 0
      ? `<div class="empty-state"><p>No dances added yet. Add your first dance entry!</p></div>`
      : `<div class="entries-list">
          ${entries.map(e => renderEntryCard(e, dancer.id, comp.id)).join('')}
        </div>`
    }`;
}

function renderEntryCard(entry, dancerId, compId) {
  const fields = [
    { label: 'Costume',     value: entry.costume },
    { label: 'Hairstyle',   value: entry.hairstyle },
    { label: 'Accessories', value: entry.accessories },
    { label: 'Shoes',       value: entry.shoes },
    { label: 'Makeup',      value: entry.makeup },
    { label: 'Notes',       value: entry.notes },
  ].filter(f => f.value);

  return `
    <div class="entry-card">
      <div class="entry-header">
        <div>
          ${entry.time ? `<div class="entry-time">${formatTime(entry.time)}</div>` : ''}
          <div class="entry-name">${esc(entry.danceName)}</div>
          ${entry.danceStyle ? `<div class="entry-style">${esc(entry.danceStyle)}</div>` : ''}
          ${entry.stage ? `<div class="entry-stage">Stage: ${esc(entry.stage)}</div>` : ''}
        </div>
        <div class="entry-header-actions">
          <button class="btn-icon" data-action="edit-entry" data-dancer-id="${dancerId}" data-competition-id="${compId}" data-entry-id="${entry.id}" title="Edit">
            ${iconEdit()}
          </button>
          <button class="btn-icon btn-danger" data-action="delete-entry" data-dancer-id="${dancerId}" data-competition-id="${compId}" data-entry-id="${entry.id}" title="Delete">
            ${iconTrash()}
          </button>
        </div>
      </div>
      ${fields.length > 0 ? `
        <div class="entry-details">
          ${fields.map(f => `
            <div class="entry-field">
              <span class="field-label">${f.label}</span>
              <span class="field-value">${esc(f.value)}</span>
            </div>
          `).join('')}
        </div>` : ''
      }
    </div>`;
}

// ===== MODALS =====

function openModal(html) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal').innerHTML = html;
  overlay.classList.add('open');
  setTimeout(() => {
    const first = document.querySelector('.modal input, .modal textarea');
    if (first) first.focus();
  }, 50);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function showDancerModal(dancerId = null) {
  const dancer = dancerId ? getDancer(dancerId) : null;
  openModal(`
    <div class="modal-header">
      <h2>${dancer ? 'Edit Dancer' : 'Add Dancer'}</h2>
      <button class="btn-icon" data-action="close-modal">&#10005;</button>
    </div>
    <form id="modal-form">
      <div class="form-group">
        <label for="f-name">Dancer Name</label>
        <input type="text" id="f-name" placeholder="e.g. Emma" value="${esc(dancer?.name || '')}" required>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn-primary">${dancer ? 'Save' : 'Add Dancer'}</button>
      </div>
    </form>`);

  document.getElementById('modal-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('f-name').value.trim();
    if (!name) return;
    if (dancer) {
      dancer.name = name;
    } else {
      appData.dancers.push({ id: generateId(), name, competitions: [] });
    }
    saveData();
    closeModal();
    render();
  });
}

function showCompetitionModal(dancerId, compId = null) {
  const dancer = getDancer(dancerId);
  const comp = compId ? getCompetition(dancerId, compId) : null;
  openModal(`
    <div class="modal-header">
      <h2>${comp ? 'Edit Competition' : 'Add Competition'}</h2>
      <button class="btn-icon" data-action="close-modal">&#10005;</button>
    </div>
    <form id="modal-form">
      <div class="form-group">
        <label for="f-name">Competition Name</label>
        <input type="text" id="f-name" placeholder="e.g. Spring Showcase 2025" value="${esc(comp?.name || '')}" required>
      </div>
      <div class="form-group">
        <label for="f-date">Date</label>
        <input type="date" id="f-date" value="${comp?.date || ''}">
      </div>
      <div class="form-group">
        <label for="f-venue">Venue</label>
        <input type="text" id="f-venue" placeholder="e.g. City Convention Center" value="${esc(comp?.venue || '')}">
      </div>
      <div class="form-group">
        <label for="f-location">Location (City, State)</label>
        <input type="text" id="f-location" placeholder="e.g. Atlanta, GA" value="${esc(comp?.location || '')}">
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn-primary">${comp ? 'Save' : 'Add Competition'}</button>
      </div>
    </form>`);

  document.getElementById('modal-form').addEventListener('submit', e => {
    e.preventDefault();
    const updated = {
      name: document.getElementById('f-name').value.trim(),
      date: document.getElementById('f-date').value,
      venue: document.getElementById('f-venue').value.trim(),
      location: document.getElementById('f-location').value.trim(),
    };
    if (!updated.name) return;
    if (comp) {
      Object.assign(comp, updated);
    } else {
      dancer.competitions.push({ id: generateId(), ...updated, entries: [] });
    }
    saveData();
    closeModal();
    render();
  });
}

function showEntryModal(dancerId, compId, entryId = null) {
  const comp = getCompetition(dancerId, compId);
  const entry = entryId ? comp.entries.find(e => e.id === entryId) : null;

  openModal(`
    <div class="modal-header">
      <h2>${entry ? 'Edit Dance' : 'Add Dance'}</h2>
      <button class="btn-icon" data-action="close-modal">&#10005;</button>
    </div>
    <form id="modal-form">
      <div class="form-row">
        <div class="form-group">
          <label for="f-time">Time</label>
          <input type="time" id="f-time" value="${entry?.time || ''}">
        </div>
        <div class="form-group">
          <label for="f-stage">Stage / Room</label>
          <input type="text" id="f-stage" placeholder="e.g. Stage A" value="${esc(entry?.stage || '')}">
        </div>
      </div>
      <div class="form-group">
        <label for="f-dance-name">Dance Name</label>
        <input type="text" id="f-dance-name" placeholder="e.g. Solo Jazz" value="${esc(entry?.danceName || '')}" required>
      </div>
      <div class="form-group">
        <label for="f-dance-style">Dance Style</label>
        <input type="text" id="f-dance-style" placeholder="e.g. Lyrical, Tap, Hip Hop" value="${esc(entry?.danceStyle || '')}">
      </div>
      <div class="form-group">
        <label for="f-costume">Costume</label>
        <textarea id="f-costume" placeholder="Describe the costume...">${esc(entry?.costume || '')}</textarea>
      </div>
      <div class="form-group">
        <label for="f-hairstyle">Hairstyle</label>
        <textarea id="f-hairstyle" placeholder="Describe the hairstyle...">${esc(entry?.hairstyle || '')}</textarea>
      </div>
      <div class="form-group">
        <label for="f-accessories">Accessories</label>
        <textarea id="f-accessories" placeholder="e.g. pearl earrings, rhinestone bracelet...">${esc(entry?.accessories || '')}</textarea>
      </div>
      <div class="form-group">
        <label for="f-shoes">Shoes</label>
        <textarea id="f-shoes" placeholder="e.g. tan character shoes, size 5...">${esc(entry?.shoes || '')}</textarea>
      </div>
      <div class="form-group">
        <label for="f-makeup">Makeup</label>
        <textarea id="f-makeup" placeholder="Describe the makeup look...">${esc(entry?.makeup || '')}</textarea>
      </div>
      <div class="form-group">
        <label for="f-notes">Notes</label>
        <textarea id="f-notes" placeholder="Any other notes...">${esc(entry?.notes || '')}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn-primary">${entry ? 'Save Changes' : 'Add Dance'}</button>
      </div>
    </form>`);

  document.getElementById('modal-form').addEventListener('submit', e => {
    e.preventDefault();
    const updated = {
      time:        document.getElementById('f-time').value,
      stage:       document.getElementById('f-stage').value.trim(),
      danceName:   document.getElementById('f-dance-name').value.trim(),
      danceStyle:  document.getElementById('f-dance-style').value.trim(),
      costume:     document.getElementById('f-costume').value.trim(),
      hairstyle:   document.getElementById('f-hairstyle').value.trim(),
      accessories: document.getElementById('f-accessories').value.trim(),
      shoes:       document.getElementById('f-shoes').value.trim(),
      makeup:      document.getElementById('f-makeup').value.trim(),
      notes:       document.getElementById('f-notes').value.trim(),
    };
    if (!updated.danceName) return;
    if (entry) {
      Object.assign(entry, updated);
    } else {
      comp.entries.push({ id: generateId(), ...updated });
    }
    saveData();
    closeModal();
    render();
  });
}

function showConfirm(message, onConfirm) {
  openModal(`
    <div class="modal-header">
      <h2>Confirm Delete</h2>
    </div>
    <form id="modal-form" style="gap:20px">
      <p style="color:var(--text-secondary); font-size:0.95rem">${message}</p>
      <div class="form-actions">
        <button type="button" class="btn-secondary" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn-danger-solid">Delete</button>
      </div>
    </form>`);

  document.getElementById('modal-form').addEventListener('submit', e => {
    e.preventDefault();
    closeModal();
    onConfirm();
    render();
  });
}

// ===== EVENT HANDLING =====

function handleClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const { action, dancerId, competitionId, entryId } = btn.dataset;

  // Prevent card navigation when an inner button was clicked
  if (action !== 'open-dancer' && action !== 'open-competition') {
    e.stopPropagation();
  }

  switch (action) {
    case 'open-dancer':
      if (e.target.closest('[data-action]:not([data-action="open-dancer"])')) return;
      navigate({ name: 'competitions', dancerId });
      break;

    case 'open-competition':
      if (e.target.closest('[data-action]:not([data-action="open-competition"])')) return;
      navigate({ name: 'competition', dancerId, competitionId });
      break;

    case 'add-dancer':
      showDancerModal();
      break;

    case 'edit-dancer':
      showDancerModal(dancerId);
      break;

    case 'delete-dancer': {
      const d = getDancer(dancerId);
      showConfirm(`Delete <strong>${esc(d.name)}</strong> and all their competition data?`, () => {
        appData.dancers = appData.dancers.filter(x => x.id !== dancerId);
        saveData();
      });
      break;
    }

    case 'add-competition':
      showCompetitionModal(dancerId);
      break;

    case 'edit-competition':
      showCompetitionModal(dancerId, competitionId);
      break;

    case 'delete-competition': {
      const comp = getCompetition(dancerId, competitionId);
      showConfirm(`Delete <strong>${esc(comp.name)}</strong> and all its dance entries?`, () => {
        getDancer(dancerId).competitions = getDancer(dancerId).competitions.filter(x => x.id !== competitionId);
        saveData();
      });
      break;
    }

    case 'add-entry':
      showEntryModal(dancerId, competitionId);
      break;

    case 'edit-entry':
      showEntryModal(dancerId, competitionId, entryId);
      break;

    case 'delete-entry': {
      const comp = getCompetition(dancerId, competitionId);
      const entry = comp.entries.find(x => x.id === entryId);
      showConfirm(`Delete <strong>${esc(entry.danceName)}</strong>?`, () => {
        comp.entries = comp.entries.filter(x => x.id !== entryId);
        saveData();
      });
      break;
    }

    case 'close-modal':
      closeModal();
      break;
  }
}

// ===== ICONS =====

function iconEdit() {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>`;
}

function iconTrash() {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6l-1 14H6L5 6"></path>
    <path d="M10 11v6M14 11v6"></path>
    <path d="M9 6V4h6v2"></path>
  </svg>`;
}

// ===== UTILS =====

function formatDate(str) {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(str) {
  if (!str) return '';
  const [h, m] = str.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ===== INIT =====

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('back-btn').addEventListener('click', goBack);
  document.getElementById('main-content').addEventListener('click', handleClick);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
    const btn = e.target.closest('[data-action="close-modal"]');
    if (btn) closeModal();
  });
  render();
});
