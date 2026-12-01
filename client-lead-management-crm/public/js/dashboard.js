const $ = id => document.getElementById(id);
let leads = [];
let editingId = null;
let searchTimer;

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) { location.href = "/login.html"; throw new Error("Please log in again."); }
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
function showMessage(text, error = false) {
  $("dashboardMessage").textContent = text;
  $("dashboardMessage").classList.toggle("error", error);
}
function dateText(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
async function loadStats() {
  const s = await api("/api/leads/stats");
  $("totalCount").textContent = s.total; $("newCount").textContent = s.new;
  $("contactedCount").textContent = s.contacted; $("convertedCount").textContent = s.converted;
}
async function loadLeads() {
  const params = new URLSearchParams();
  if ($("searchInput").value.trim()) params.set("search", $("searchInput").value.trim());
  if ($("statusFilter").value) params.set("status", $("statusFilter").value);
  const data = await api("/api/leads?" + params.toString());
  leads = data.leads;
  renderLeads();
}
function renderLeads() {
  const body = $("leadRows");
  if (!leads.length) { body.innerHTML = '<tr><td colspan="6" class="empty">No leads found. Add a lead or submit the contact form.</td></tr>'; return; }
  body.innerHTML = leads.map(lead => `<tr>
    <td><span class="client-name">${escapeHtml(lead.name)}</span><span class="client-email">${escapeHtml(lead.email)}</span></td>
    <td>${escapeHtml(lead.source || "—")}</td><td><span class="status ${lead.status}">${lead.status}</span></td>
    <td>${dateText(lead.followUpDate)}</td><td>${dateText(lead.createdAt)}</td>
    <td><button class="action-btn" data-action="edit" data-id="${lead._id}">Open</button><button class="action-btn" data-action="delete" data-id="${lead._id}">Delete</button></td></tr>`).join("");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function openModal(lead = null) {
  editingId = lead ? lead._id : null;
  $("modalTitle").textContent = lead ? "Update lead" : "Add a lead";
  $("leadId").value = editingId || "";
  $("leadName").value = lead?.name || ""; $("leadEmail").value = lead?.email || "";
  $("leadPhone").value = lead?.phone || ""; $("leadCompany").value = lead?.company || "";
  $("leadSource").value = lead?.source || "Manual"; $("leadStatus").value = lead?.status || "New";
  $("leadFollowUp").value = lead?.followUpDate ? new Date(lead.followUpDate).toISOString().slice(0, 10) : "";
  $("leadMessage").value = lead?.message || "";
  $("notesArea").classList.toggle("hidden", !lead);
  if (lead) renderNotes(lead.notes || []);
  $("leadModal").classList.remove("hidden");
}
function closeModal() { $("leadModal").classList.add("hidden"); }
function renderNotes(notes) {
  $("notesList").innerHTML = notes.length ? notes.map(n => `<div class="note-item">${escapeHtml(n.text)}<span class="note-date">${dateText(n.createdAt)}</span></div>`).join("") : '<p class="muted">No notes yet.</p>';
}
$("leadRows").addEventListener("click", async e => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const lead = leads.find(item => item._id === btn.dataset.id);
  if (btn.dataset.action === "edit") openModal(lead);
  if (btn.dataset.action === "delete" && confirm(`Delete the lead for ${lead.name}?`)) {
    try { await api(`/api/leads/${lead._id}`, { method: "DELETE" }); await refresh(); showMessage("Lead deleted."); }
    catch (err) { showMessage(err.message, true); }
  }
});
$("leadForm").addEventListener("submit", async e => {
  e.preventDefault();
  const payload = { name: $("leadName").value, email: $("leadEmail").value, phone: $("leadPhone").value, company: $("leadCompany").value, source: $("leadSource").value, status: $("leadStatus").value, followUpDate: $("leadFollowUp").value || null, message: $("leadMessage").value };
  try {
    await api(editingId ? `/api/leads/${editingId}` : "/api/leads", { method: editingId ? "PATCH" : "POST", body: JSON.stringify(payload) });
    closeModal(); await refresh(); showMessage(editingId ? "Lead updated." : "Lead added.");
  } catch (err) { showMessage(err.message, true); }
});
$("noteForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!editingId) return;
  try {
    const data = await api(`/api/leads/${editingId}/notes`, { method: "POST", body: JSON.stringify({ text: $("noteText").value }) });
    $("noteText").value = ""; renderNotes(data.lead.notes); await refresh();
  } catch (err) { showMessage(err.message, true); }
});
async function refresh() { await Promise.all([loadStats(), loadLeads()]); }
$("addLeadBtn").addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal); $("cancelModal").addEventListener("click", closeModal);
$("leadModal").addEventListener("click", e => { if (e.target === $("leadModal")) closeModal(); });
$("statusFilter").addEventListener("change", () => loadLeads().catch(e => showMessage(e.message, true)));
$("searchInput").addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => loadLeads().catch(e => showMessage(e.message, true)), 250); });
$("logoutBtn").addEventListener("click", async () => { await api("/api/auth/logout", { method: "POST" }); location.href = "/login.html"; });
(async () => {
  try { const data = await api("/api/auth/me"); $("adminName").textContent = data.admin.name; await refresh(); }
  catch (err) { if (!String(err.message).includes("log in")) showMessage(err.message, true); }
})();