/* ==========================================================================
   Lógica del prototipo Restaurante Siglo XXI (Tarea 4)
   Maneja la carta, el tablero de cocina y el CRUD de usuarios
   ========================================================================== */

// platos de la carta
const dishes = [
  { id: 1, name: "Pastel de Choclo Casero", desc: "Receta tradicional en librillo de greda con pino y pollo.", price: 9500, time: 18, tag: "Clásico 50 años" },
  { id: 2, name: "Cazuela de Vacuno", desc: "Caldo casero con posta negra, choclo, zapallo y papa.", price: 8900, time: 12, tag: "Más pedido" },
  { id: 3, name: "Plateada al Jugo con Puré", desc: "Cocción lenta de 6 horas acompañada de puré rústico.", price: 11500, time: 10, tag: "Especialidad" },
  { id: 4, name: "Empanadas de Pino (2 un.)", desc: "Horneadas en horno de barro, carne picada a cuchillo.", price: 5400, time: 8, tag: "Entrada" }
];

// carrito de la mesa 04
let cart = [];

// pedidos que tiene cocina en este momento (datos de ejemplo)
let kdsOrders = [
  { id: "ORD-101", mesa: "Mesa 02", plato: "Pastel de Choclo Casero (x2)", llegada: "13:10", estMin: 18, prioridad: "ALTA", listo: false },
  { id: "ORD-102", mesa: "Mesa 07", plato: "Cazuela de Vacuno (x1)", llegada: "13:14", estMin: 12, prioridad: "MEDIA", listo: false },
  { id: "ORD-103", mesa: "Mesa 05", plato: "Empanadas de Pino (x2)", llegada: "13:16", estMin: 8, prioridad: "NORMAL", listo: true }
];

// usuarios de ejemplo para el módulo admin
let users = [
  { nombre: "José Contreras (Dueño)", correo: "jose@sigloxxi.cl", rol: "Administrador", activo: true },
  { nombre: "Marta Riquelme", correo: "bodega@sigloxxi.cl", rol: "Bodega", activo: true },
  { nombre: "Carlos Herrera", correo: "finanzas@sigloxxi.cl", rol: "Finanzas", activo: true },
  { nombre: "Chef Rodrigo Soto", correo: "cocina@sigloxxi.cl", rol: "Cocina", activo: true }
];

let isEnglish = false;

/**
 * Cambia entre las 3 vistas (cliente, operación y admin).
 */
function switchView(viewId, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + viewId).classList.add('active');
  btn.classList.add('active');
}

/**
 * Dibuja la carta en la vista del cliente.
 */
function renderMenu() {
  document.getElementById('menuGrid').innerHTML = dishes.map(d => `
    <div class="dish-card">
      <span class="badge badge-warn">${d.tag} • ⏱ ${d.time} min</span>
      <h3>${d.name}</h3>
      <p class="muted">${d.desc}</p>
      <div class="price">$${d.price.toLocaleString('es-CL')}</div>
      <button class="btn btn-primary btn-full" onclick="addToCart(${d.id})">+ Agregar al Pedido</button>
    </div>
  `).join('');
}

/**
 * Agrega el plato al carrito y recalcula el total.
 */
function addToCart(dishId) {
  const dish = dishes.find(d => d.id === dishId);
  cart.push(dish);
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  if (cart.length === 0) {
    container.innerHTML = '<p class="muted">Aún no has agregado platos.</p>';
    document.getElementById('cartTotal').innerText = '$0';
    return;
  }
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span>${item.name}</span>
      <strong>$${item.price.toLocaleString('es-CL')}</strong>
    </div>
  `).join('');
  const total = cart.reduce((sum, i) => sum + i.price, 0);
  document.getElementById('cartTotal').innerText = '$' + total.toLocaleString('es-CL');
}

/**
 * Manda el pedido a cocina (queda primero en el KDS).
 */
function sendOrder() {
  if (cart.length === 0) return alert("Agrega al menos un plato antes de enviar el pedido.");
  const resumen = cart.map(c => c.name).join(", ");
  kdsOrders.unshift({
    id: "ORD-" + (104 + kdsOrders.length),
    mesa: "Mesa 04",
    plato: resumen,
    llegada: "Ahora",
    estMin: 15,
    prioridad: "ALTA",
    listo: false
  });
  cart = [];
  renderCart();
  renderKDS();
  alert("¡Pedido enviado a Cocina! Puedes verlo priorizado en la pestaña 'Cocina KDS'.");
}

function callWaiter() {
  alert("🔔 Se ha notificado al garzón asignado a la Mesa N.° 04.");
}

/**
 * Dibuja el tablero de cocina.
 */
function renderKDS() {
  document.getElementById('kdsBoard').innerHTML = kdsOrders.map((o, idx) => `
    <div class="kds-ticket ${o.listo ? 'done' : ''}">
      <div style="display:flex; justify-content:space-between;">
        <strong>${o.id} — ${o.mesa}</strong>
        <span class="badge ${o.listo ? 'badge-ok' : 'badge-danger'}">${o.listo ? 'LISTO GARZÓN' : 'PRIORIDAD ' + o.prioridad}</span>
      </div>
      <p style="margin:8px 0;">${o.plato}</p>
      <small class="muted">Llegada: ${o.llegada} • Cocción est.: ${o.estMin} min</small><br/>
      ${!o.listo ? `<button class="btn btn-primary btn-small" style="margin-top:8px;" onclick="markReady(${idx})">✔ Marcar Listo y Avisar Garzón</button>` : ''}
    </div>
  `).join('');
}

function markReady(index) {
  kdsOrders[index].listo = true;
  renderKDS();
}

/**
 * CRUD de usuarios (subtarea 4B). Esta función dibuja la tabla.
 */
function renderAdminUsers() {
  document.getElementById('adminUsersTable').innerHTML = users.map((u, idx) => `
    <tr>
      <td>${u.nombre}</td>
      <td>${u.correo}</td>
      <td><span class="badge badge-info">${u.rol}</span></td>
      <td><span class="badge ${u.activo ? 'badge-ok' : 'badge-danger'}">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
      <td>
        <button class="btn btn-amber btn-small" onclick="toggleUser(${idx})">${u.activo ? 'Desactivar' : 'Activar'}</button>
        <button class="btn btn-danger btn-small" onclick="deleteUser(${idx})">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

function saveUser() {
  const nombre = document.getElementById('uNombre').value.trim();
  const correo = document.getElementById('uCorreo').value.trim();
  const rol = document.getElementById('uRol').value;
  if (!nombre || !correo) return alert("Complete Nombre y Correo Corporativo.");
  users.push({ nombre, correo, rol, activo: true });
  document.getElementById('uNombre').value = "";
  document.getElementById('uCorreo').value = "";
  renderAdminUsers();
}

function toggleUser(idx) {
  users[idx].activo = !users[idx].activo;
  renderAdminUsers();
}

function deleteUser(idx) {
  users.splice(idx, 1);
  renderAdminUsers();
}

/**
 * Idioma, ayuda y tickets de soporte.
 */
function toggleLang() {
  isEnglish = !isEnglish;
  document.getElementById('txtMenuTitle').innerText = isEnglish
    ? "Digital Menu — Table #04 (English Mode)"
    : "Carta Digital — Mesa N.° 04";
}

function openHelp() {
  alert("Ayuda Rápida Restaurante Siglo XXI:\n• App Mesa: Selecciona platos y envía a cocina.\n• Cocina KDS: Prioriza órdenes automáticamente y avisa al garzón.\n• Admin: Gestiona usuarios (CRUD), roles RBAC y tickets de soporte.");
}

function sendTicket() {
  const tipo = document.getElementById('soporteTipo').value;
  alert("Ticket de soporte generado correctamente para: " + tipo + ". Código #SUP-2026-09.");
  document.getElementById('soporteDesc').value = "";
}

// al cargar la página dibujamos todo
renderMenu();
renderKDS();
renderAdminUsers();
