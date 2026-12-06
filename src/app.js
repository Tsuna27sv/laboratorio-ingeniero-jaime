import { icon } from './icons.js';
import './style.css';

const STORE_USERS = 'tecnofix.users.v1';
const STORE_SESSION = 'tecnofix.session.v1';
const STORE_JOBS = 'tecnofix.jobs.v1';
const app = document.querySelector('#app');
let activeUser = null;
let editingId = null;
let filterValue = 'Todos';

const safeRead = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const users = () => safeRead(STORE_USERS, []);
const jobs = () => safeRead(STORE_JOBS, []);
const saveJobs = (data) => localStorage.setItem(STORE_JOBS, JSON.stringify(data));
const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase() || '').join('');
const dateText = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString('es-SV', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha';
const deviceIcons = new Map([
  ['Computadora', 'desktop_windows'],
  ['Laptop', 'laptop_windows'],
  ['Redes', 'router'],
  ['Impresora', 'print']
]);
const userJobs = () => jobs().filter(x => x.owner === activeUser.email);

async function passwordHash(password, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
}

function renderAuth(mode = 'login', message = '') {
  const register = mode === 'register';
  app.innerHTML = `
    <main class="auth-shell">
      <aside class="auth-cover">
        <div class="brand"><span class="brand-mark">${icon('build')}</span> TecnoFix</div>
        <div class="cover-content">
          <h1>Órdenes<br> de taller<span>.</span></h1>
          <p>Registrá equipos, anotá el diagnóstico y revisá qué reparaciones están listas para entregar.</p>
        </div>
        <div class="cover-drawing" aria-hidden="true">${icon('handyman')}</div>
      </aside>
      <section class="auth-content" aria-labelledby="auth-title">
        <div class="auth-card">
          <h2 id="auth-title">${register ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
          ${message ? `<p class="notice" role="alert">${esc(message)}</p>` : ''}
          <form id="authForm" class="form-stack">
            ${register ? '<label>Nombre completo<input name="name" autocomplete="name" required maxlength="60" placeholder="Ej. Ana Martínez"></label>' : ''}
            <label>Correo electrónico<input name="email" type="email" autocomplete="email" required placeholder="correo@ejemplo.com"></label>
            <label>Contraseña<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" minlength="6" required ${register ? 'placeholder="Mínimo 6 caracteres"' : ''}></label>
            ${register ? '<label>Confirmar contraseña<input name="confirm" type="password" autocomplete="new-password" minlength="6" required></label>' : ''}
            <button class="button primary auth-submit" type="submit">${register ? 'Crear cuenta' : 'Entrar'} ${icon('arrow_forward')}</button>
          </form>
          <p class="switch-auth">${register ? '¿Ya tenés cuenta?' : '¿Primera vez en TecnoFix?'} <button id="switchAuth" class="text-button">${register ? 'Iniciar sesión' : 'Crear cuenta'}</button></p>
          <p class="privacy-note">Demostración académica. Usá datos ficticios.</p>
        </div>
      </section>
    </main>`;
  document.querySelector('#switchAuth').onclick = () => renderAuth(register ? 'login' : 'register');
  document.querySelector('#authForm').onsubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim().toLowerCase();
    const password = String(form.get('password'));
    if (register) {
      const name = String(form.get('name')).trim();
      if (password !== form.get('confirm')) return renderAuth('register', 'Las contraseñas no coinciden.');
      if (!name) return renderAuth('register', 'Escribe tu nombre.');
      const salt = crypto.randomUUID();
      const hash = await passwordHash(password, salt);
      const list = users();
      if (list.some(u => u.email === email)) return renderAuth('register', 'Ya existe una cuenta con ese correo.');
      list.push({ name, email, salt, passwordHash: hash });
      localStorage.setItem(STORE_USERS, JSON.stringify(list));
      localStorage.setItem(STORE_SESSION, JSON.stringify({ email }));
      activeUser = { name, email };
      renderDashboard();
    } else {
      const user = users().find(u => u.email === email);
      if (!user || user.passwordHash !== await passwordHash(password, user.salt)) return renderAuth('login', 'Correo o contraseña incorrectos.');
      localStorage.setItem(STORE_SESSION, JSON.stringify({ email }));
      activeUser = { name: user.name, email };
      renderDashboard();
    }
  };
}

function renderDashboard() {
  const records = userJobs();
  const visible = filterValue === 'Todos' ? records : records.filter(x => x.status === filterValue);
  const open = records.filter(x => ['Recibido', 'En diagnóstico', 'En reparación'].includes(x.status)).length;
  const ready = records.filter(x => x.status === 'Listo').length;
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand"><span class="brand-mark">${icon('build')}</span> TecnoFix</div>
        <div class="profile">
          <span class="profile-name">${esc(activeUser.name)}</span>
          <span class="avatar" aria-hidden="true">${esc(initials(activeUser.name))}</span>
          <button id="logout" class="icon-button" title="Cerrar sesión" aria-label="Cerrar sesión">${icon('logout')}</button>
        </div>
      </div>
    </header>
    <main class="workspace">
      <header class="page-heading">
        <div><p class="today">${new Date().toLocaleDateString('es-SV', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>Órdenes de reparación</h1></div>
        <button class="button primary" id="newJob">${icon('add')} Nueva reparación</button>
      </header>
      <dl class="stats">
        <div><dt>${icon('assignment')} Registradas</dt><dd>${records.length}</dd></div>
        <div><dt>${icon('schedule')} En proceso</dt><dd>${open}</dd></div>
        <div><dt>${icon('task_alt')} Listas para entregar</dt><dd>${ready}</dd></div>
      </dl>
      <section class="records-panel" aria-label="Órdenes del taller">
        <div class="table-toolbar">
          <p>${visible.length} de ${records.length} órdenes</p>
          <label class="filter">Estado<select id="statusFilter">${['Todos','Recibido','En diagnóstico','En reparación','Listo','Entregado'].map(x => `<option ${filterValue === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        </div>
        ${visible.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th scope="col">Equipo y cliente</th><th scope="col">Falla reportada</th><th scope="col">Recepción</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
              <tbody>${visible.sort((a, b) => b.updatedAt - a.updatedAt).map(recordRow).join('')}</tbody>
            </table>
          </div>` : `
          <div class="empty-state">
            <div class="empty-icon">${icon(records.length ? 'filter_alt_off' : 'inventory_2')}</div>
            <h2>${records.length ? 'No hay órdenes con ese estado' : 'Aún no hay reparaciones'}</h2>
            <p>${records.length ? 'Elegí otro estado para ver más órdenes.' : 'Las reparaciones que guardés aparecerán aquí.'}</p>
          </div>`}
      </section>
    </main>
    <div id="modalRoot"></div><div id="toast" class="toast" role="status"></div>`;
  document.querySelector('#logout').onclick = () => { localStorage.removeItem(STORE_SESSION); activeUser = null; filterValue = 'Todos'; renderAuth(); };
  document.querySelector('#newJob').onclick = () => openForm();
  document.querySelector('#statusFilter').onchange = (e) => { filterValue = e.target.value; renderDashboard(); };
  document.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => openForm(button.dataset.edit));
  document.querySelectorAll('[data-delete]').forEach(button => button.onclick = () => deleteRecord(button.dataset.delete));
}

function recordRow(record) {
  const statusClass = {'Recibido':'received','En diagnóstico':'diagnostic','En reparación':'repair','Listo':'ready','Entregado':'delivered'}[record.status];
  return `<tr><td><div class="device-cell"><div class="device-icon">${icon(deviceIcons.get(record.type) ?? 'devices_other')}</div><div><b>${esc(record.device)}</b><small>${esc(record.client)} · ${esc(record.type)}</small></div></div></td><td class="fault-cell">${esc(record.issue)}</td><td class="date-cell">${dateText(record.date)}</td><td><span class="status ${statusClass}">${esc(record.status)}</span></td><td><div class="row-actions"><button class="icon-button" data-edit="${esc(record.id)}" title="Editar" aria-label="Editar reparación">${icon('edit')}</button><button class="icon-button delete-button" data-delete="${esc(record.id)}" title="Eliminar" aria-label="Eliminar reparación">${icon('delete')}</button></div></td></tr>`;
}

function openForm(id = null) {
  editingId = id;
  const record = id ? userJobs().find(x => x.id === id) : null;
  const today = new Intl.DateTimeFormat('sv-SE').format(new Date());
  const root = document.querySelector('#modalRoot');
  const opener = document.activeElement;
  root.innerHTML = `
    <dialog class="modal" aria-labelledby="job-title">
      <header class="modal-head">
        <h2 id="job-title">${record ? 'Editar reparación' : 'Nueva reparación'}</h2>
        <button id="closeModal" class="icon-button" type="button" title="Cerrar" aria-label="Cerrar">${icon('close')}</button>
      </header>
      <form id="jobForm" class="job-form">
        <fieldset class="form-section">
          <legend>Recepción del equipo</legend>
          <div class="form-row">
            <label>Cliente<input name="client" required maxlength="70" value="${esc(record?.client || '')}" placeholder="Ej. Ana Martínez" autofocus></label>
            <label>Fecha de recepción<input name="date" type="date" required value="${esc(record?.date || today)}"></label>
          </div>
          <div class="form-row">
            <label>Tipo de equipo<select name="type" required>${['Computadora', 'Laptop', 'Redes', 'Impresora', 'Otro'].map(x => `<option ${record?.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
            <label>Equipo o modelo<input name="device" required maxlength="80" value="${esc(record?.device || '')}" placeholder="Ej. Dell Inspiron 15"></label>
          </div>
          <label>Falla reportada<textarea name="issue" rows="2" required maxlength="300" placeholder="Ej. El equipo no enciende">${esc(record?.issue || '')}</textarea></label>
        </fieldset>
        <fieldset class="form-section">
          <legend>Seguimiento</legend>
          <div class="form-row">
            <label>Estado del servicio<select name="status">${['Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado'].map(x => `<option ${record?.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
            <label>Costo estimado ($)<input name="cost" type="number" min="0" step="0.01" value="${esc(record?.cost ?? '')}" placeholder="0.00"></label>
          </div>
          <label>Notas técnicas<textarea name="notes" rows="2" maxlength="300" placeholder="Diagnóstico, piezas o trabajo realizado">${esc(record?.notes || '')}</textarea></label>
        </fieldset>
        <footer class="modal-actions">
          <button type="button" id="cancelModal" class="button secondary">Cancelar</button>
          <button type="submit" class="button primary">${record ? 'Guardar cambios' : 'Guardar reparación'}</button>
        </footer>
      </form>
    </dialog>`;
  const dialog = root.querySelector('dialog');
  const close = () => {
    dialog.close();
    root.replaceChildren();
    editingId = null;
    opener?.focus();
  };
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  document.querySelector('#closeModal').onclick = close;
  document.querySelector('#cancelModal').onclick = close;
  dialog.showModal();
  document.querySelector('#jobForm').onsubmit = (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const list = jobs();
    const wasEditing = Boolean(editingId);
    if (editingId) {
      const index = list.findIndex(x => x.id === editingId && x.owner === activeUser.email);
      if (index < 0) return close();
      list[index] = { ...list[index], ...data, updatedAt: Date.now() };
    } else {
      list.push({ id: crypto.randomUUID(), owner: activeUser.email, ...data, createdAt: Date.now(), updatedAt: Date.now() });
    }
    saveJobs(list);
    close();
    renderDashboard();
    showToast(wasEditing ? 'Cambios guardados correctamente.' : 'Reparación registrada correctamente.');
  };
}

function deleteRecord(id) {
  const record = userJobs().find(x => x.id === id);
  if (!record || !confirm(`¿Eliminar la reparación de “${record.device}”?`)) return;
  saveJobs(jobs().filter(x => !(x.id === id && x.owner === activeUser.email)));
  renderDashboard();
  showToast('Registro eliminado.');
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 2600);
}

function start() {
  const session = safeRead(STORE_SESSION, null);
  const user = session && users().find(x => x.email === session.email);
  if (user) { activeUser = { name: user.name, email: user.email }; renderDashboard(); }
  else renderAuth();
}

start();
