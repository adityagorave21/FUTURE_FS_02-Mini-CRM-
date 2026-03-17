// ===== DATA STORE (localStorage) =====
const STORAGE_KEY = 'crm_leads';

function getLeads() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveLeads(leads) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

// Seed demo data if empty
if (!getLeads().length) {
  saveLeads([
    { id: 1, name: 'Priya Sharma', email: 'priya@email.com', phone: '+91 9876500001', source: 'Website', status: 'new', notes: ['Interested in web services'], date: '2026-02-05' },
    { id: 2, name: 'Rohan Mehta', email: 'rohan@email.com', phone: '+91 9876500002', source: 'LinkedIn', status: 'contacted', notes: ['Called on 5 Feb', 'Follow up next week'], date: '2026-02-10' },
    { id: 3, name: 'Sneha Patil', email: 'sneha@email.com', phone: '+91 9876500003', source: 'Referral', status: 'converted', notes: ['Project signed'], date: '2026-02-15' },
    { id: 4, name: 'Arjun Kulkarni', email: 'arjun@email.com', phone: '', source: 'Social Media', status: 'new', notes: [], date: '2026-03-01' },
  ]);
}

// ===== LOGIN =====
function doLogin() {
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value.trim();
  const err = document.getElementById('loginErr');
  if (u === 'admin' && p === 'admin123') {
    document.getElementById('loginOverlay').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    initApp();
  } else {
    err.textContent = 'Invalid username or password.';
  }
}
document.getElementById('loginPass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

function doLogout() {
  document.getElementById('app').style.display = 'none';
  document.getElementById('loginOverlay').style.display = 'flex';
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
  document.getElementById('loginErr').textContent = '';
}

// ===== APP INIT =====
function initApp() {
  document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  renderDashboard();
  renderLeads();
}

// ===== VIEW SWITCHING =====
function showView(name, el) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');
  if (el) el.classList.add('active');
  if (name === 'dashboard') renderDashboard();
  if (name === 'leads') renderLeads();
  if (name === 'add') { resetForm(); document.getElementById('formTitle').textContent = 'Add New Lead'; }
}

// ===== DASHBOARD =====
function renderDashboard() {
  const leads = getLeads();
  const total = leads.length;
  const newL = leads.filter(l => l.status === 'new').length;
  const contacted = leads.filter(l => l.status === 'contacted').length;
  const converted = leads.filter(l => l.status === 'converted').length;

  document.getElementById('statsRow').innerHTML = `
    <div class="stat-card blue"><div class="stat-num-big">${total}</div><div class="stat-lbl">Total Leads</div></div>
    <div class="stat-card red"><div class="stat-num-big">${newL}</div><div class="stat-lbl">New</div></div>
    <div class="stat-card amber"><div class="stat-num-big">${contacted}</div><div class="stat-lbl">Contacted</div></div>
    <div class="stat-card green"><div class="stat-num-big">${converted}</div><div class="stat-lbl">Converted</div></div>
  `;

  const recent = [...leads].reverse().slice(0, 5);
  const body = document.getElementById('recentBody');
  if (!recent.length) {
    body.innerHTML = '<tr class="empty-row"><td colspan="5">No leads yet. Add your first lead!</td></tr>';
    return;
  }
  body.innerHTML = recent.map(l => `
    <tr>
      <td><strong>${esc(l.name)}</strong></td>
      <td>${esc(l.email)}</td>
      <td>${esc(l.source)}</td>
      <td>${badgeHTML(l.status)}</td>
      <td>
        <button class="btn-sm btn-edit" onclick="editLead(${l.id})">Edit</button>
      </td>
    </tr>
  `).join('');
}

// ===== RENDER LEADS TABLE =====
function renderLeads() {
  const search = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const filter = document.getElementById('filterStatus')?.value || '';
  let leads = getLeads();

  if (search) leads = leads.filter(l =>
    l.name.toLowerCase().includes(search) ||
    l.email.toLowerCase().includes(search) ||
    l.source.toLowerCase().includes(search)
  );
  if (filter) leads = leads.filter(l => l.status === filter);

  const body = document.getElementById('leadsBody');
  if (!leads.length) {
    body.innerHTML = '<tr class="empty-row"><td colspan="6">No leads found.</td></tr>';
    return;
  }
  body.innerHTML = leads.map(l => `
    <tr>
      <td><strong>${esc(l.name)}</strong></td>
      <td>${esc(l.email)}</td>
      <td>${esc(l.source)}</td>
      <td>
        <select class="filter-select" style="padding:0.25rem 0.4rem;font-size:0.65rem" onchange="updateStatus(${l.id}, this.value)">
          <option value="new" ${l.status==='new'?'selected':''}>New</option>
          <option value="contacted" ${l.status==='contacted'?'selected':''}>Contacted</option>
          <option value="converted" ${l.status==='converted'?'selected':''}>Converted</option>
        </select>
      </td>
      <td>${l.date || '—'}</td>
      <td style="display:flex;gap:0.4rem;flex-wrap:wrap">
        <button class="btn-sm btn-notes" onclick="openNotes(${l.id})">Notes (${l.notes.length})</button>
        <button class="btn-sm btn-edit" onclick="editLead(${l.id})">Edit</button>
        <button class="btn-sm btn-delete" onclick="deleteLead(${l.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

// ===== STATUS UPDATE =====
function updateStatus(id, status) {
  const leads = getLeads();
  const lead = leads.find(l => l.id === id);
  if (lead) { lead.status = status; saveLeads(leads); renderDashboard(); }
}

// ===== ADD / EDIT LEAD =====
function saveLead() {
  const name = document.getElementById('fName').value.trim();
  const email = document.getElementById('fEmail').value.trim();
  const phone = document.getElementById('fPhone').value.trim();
  const source = document.getElementById('fSource').value;
  const status = document.getElementById('fStatus').value;
  const notes = document.getElementById('fNotes').value.trim();
  const editId = document.getElementById('editId').value;
  const fb = document.getElementById('formFeedback');

  if (!name || !email || !source) {
    fb.textContent = 'Please fill in all required fields (Name, Email, Source).';
    fb.style.color = '#e94560';
    return;
  }

  const leads = getLeads();
  if (editId) {
    const lead = leads.find(l => l.id === parseInt(editId));
    if (lead) {
      lead.name = name; lead.email = email; lead.phone = phone;
      lead.source = source; lead.status = status;
      if (notes && !lead.notes.includes(notes)) lead.notes.push(notes);
    }
    fb.textContent = 'Lead updated successfully!';
  } else {
    const newLead = {
      id: Date.now(),
      name, email, phone, source, status,
      notes: notes ? [notes] : [],
      date: new Date().toISOString().slice(0, 10)
    };
    leads.push(newLead);
    fb.textContent = 'Lead added successfully!';
  }

  fb.style.color = '#10b981';
  saveLeads(leads);
  setTimeout(() => { resetForm(); showView('leads', document.querySelectorAll('.nav-item')[1]); }, 1000);
}

function editLead(id) {
  const lead = getLeads().find(l => l.id === id);
  if (!lead) return;
  showView('add', document.querySelectorAll('.nav-item')[2]);
  document.getElementById('formTitle').textContent = 'Edit Lead';
  document.getElementById('editId').value = id;
  document.getElementById('fName').value = lead.name;
  document.getElementById('fEmail').value = lead.email;
  document.getElementById('fPhone').value = lead.phone || '';
  document.getElementById('fSource').value = lead.source;
  document.getElementById('fStatus').value = lead.status;
  document.getElementById('fNotes').value = '';
}

function deleteLead(id) {
  if (!confirm('Delete this lead? This cannot be undone.')) return;
  saveLeads(getLeads().filter(l => l.id !== id));
  renderLeads(); renderDashboard();
}

function resetForm() {
  ['fName','fEmail','fPhone','fNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('fSource').value = '';
  document.getElementById('fStatus').value = 'new';
  document.getElementById('editId').value = '';
  document.getElementById('formFeedback').textContent = '';
}

// ===== NOTES MODAL =====
let currentNoteLeadId = null;
function openNotes(id) {
  currentNoteLeadId = id;
  const lead = getLeads().find(l => l.id === id);
  if (!lead) return;
  document.getElementById('modalLeadName').textContent = lead.name + ' — Notes';
  renderModalNotes(lead);
  document.getElementById('newNote').value = '';
  document.getElementById('notesModal').classList.add('open');
}
function renderModalNotes(lead) {
  const container = document.getElementById('modalNotesContent');
  if (!lead.notes.length) {
    container.innerHTML = '<p class="no-notes">No notes yet. Add one below.</p>';
    return;
  }
  container.innerHTML = lead.notes.map((n, i) => `
    <div class="note-item">
      <div>${esc(n)}</div>
      <div class="note-time">Note ${i + 1}</div>
    </div>
  `).join('');
}
function addNote() {
  const noteText = document.getElementById('newNote').value.trim();
  if (!noteText) return;
  const leads = getLeads();
  const lead = leads.find(l => l.id === currentNoteLeadId);
  if (!lead) return;
  lead.notes.push(noteText);
  saveLeads(leads);
  renderModalNotes(lead);
  document.getElementById('newNote').value = '';
  renderLeads();
}
function closeNotes() { document.getElementById('notesModal').classList.remove('open'); }
function closeModal(e) { if (e.target === document.getElementById('notesModal')) closeNotes(); }

// ===== HELPERS =====
function badgeHTML(status) {
  const map = { new: 'badge-new', contacted: 'badge-contacted', converted: 'badge-converted' };
  return `<span class="badge ${map[status] || ''}">${status}</span>`;
}
function esc(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
