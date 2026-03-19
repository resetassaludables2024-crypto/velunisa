// ===== ESTADO =====
let productos = [];
let carrito = [];
let categoriaActiva = 'Todos';

// ===== INICIALIZAR =====
async function init() {
  await cargarProductos();
  renderCategorias();
  renderCatalogo();
}

// ===== PRODUCTOS =====
async function cargarProductos() {
  const res = await fetch('/api/productos');
  productos = await res.json();
}

function renderCategorias() {
  const categorias = ['Todos', ...new Set(productos.map(p => p.categoria))];
  const bar = document.getElementById('categoriesBar');
  bar.innerHTML = categorias.map(c => `
    <button class="cat-btn ${c === categoriaActiva ? 'active' : ''}"
      data-cat="${c}" onclick="filtrarCategoria('${c}')">
      ${c === 'Todos' ? '✦ Todos' : c}
    </button>
  `).join('');
}

function filtrarCategoria(cat) {
  categoriaActiva = cat;
  renderCategorias();
  renderCatalogo();
}

function renderCatalogo() {
  const grid = document.getElementById('catalogGrid');
  const lista = categoriaActiva === 'Todos'
    ? productos.filter(p => p.disponible)
    : productos.filter(p => p.categoria === categoriaActiva && p.disponible);

  if (lista.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:60px;grid-column:1/-1">No hay productos en esta categoría</p>';
    return;
  }

  grid.innerHTML = lista.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.05}s">
      <div class="product-emoji">${p.emoji || '🍽️'}</div>
      <div class="product-cat">${p.categoria}</div>
      <div class="product-name">${p.nombre}</div>
      <div class="product-desc">${p.descripcion}</div>
      <div class="product-footer">
        <span class="product-price">$${Number(p.precio).toFixed(2)}</span>
        <button class="btn-add-cart" onclick="agregarAlCarrito('${p.id}')" title="Agregar">+</button>
      </div>
    </div>
  `).join('');
}

// ===== CARRITO =====
function agregarAlCarrito(id) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;
  const existe = carrito.find(c => c.id === id);
  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({ ...prod, cantidad: 1 });
  }
  actualizarCarritoUI();
  flashCartBtn();
}

function cambiarCantidad(id, delta) {
  const idx = carrito.findIndex(c => c.id === id);
  if (idx === -1) return;
  carrito[idx].cantidad += delta;
  if (carrito[idx].cantidad <= 0) carrito.splice(idx, 1);
  actualizarCarritoUI();
}

function actualizarCarritoUI() {
  const badge = document.getElementById('cartBadge');
  const total = carrito.reduce((s, c) => s + c.cantidad, 0);
  badge.textContent = total;

  const itemsEl = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  const totalEl = document.getElementById('cartTotal');

  if (carrito.length === 0) {
    itemsEl.innerHTML = `<div class="cart-empty"><span>🛒</span><p>Tu carrito está vacío</p></div>`;
    footer.style.display = 'none';
    return;
  }

  itemsEl.innerHTML = carrito.map(item => `
    <div class="cart-item">
      <span class="cart-item-emoji">${item.emoji || '🍽️'}</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.nombre}</div>
        <div class="cart-item-price">$${(item.precio * item.cantidad).toFixed(2)}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="cambiarCantidad('${item.id}', -1)">−</button>
        <span class="qty-num">${item.cantidad}</span>
        <button class="qty-btn" onclick="cambiarCantidad('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join('');

  const totalPrecio = carrito.reduce((s, c) => s + c.precio * c.cantidad, 0);
  totalEl.textContent = '$' + totalPrecio.toFixed(2);
  footer.style.display = 'block';
}

function flashCartBtn() {
  const btn = document.querySelector('.cart-btn');
  btn.style.transform = 'scale(1.2)';
  setTimeout(() => btn.style.transform = '', 200);
}

function toggleCart() {
  const panel = document.getElementById('cartPanel');
  const overlay = document.getElementById('cartOverlay');
  panel.classList.toggle('open');
  overlay.classList.toggle('show');
}

// ===== CHECKOUT =====
function abrirCheckout() {
  if (carrito.length === 0) return;
  const summary = document.getElementById('orderSummary');
  const total = carrito.reduce((s, c) => s + c.precio * c.cantidad, 0);

  summary.innerHTML = `
    ${carrito.map(c => `<div>${c.emoji} ${c.nombre} x${c.cantidad} — $${(c.precio * c.cantidad).toFixed(2)}</div>`).join('')}
    <div class="sum-total">Total: $${total.toFixed(2)}</div>
  `;
  document.getElementById('checkoutModal').style.display = 'flex';
}

function cerrarCheckout() {
  document.getElementById('checkoutModal').style.display = 'none';
}

async function confirmarPedido() {
  const nombre = document.getElementById('nombreCliente').value.trim();
  const direccion = document.getElementById('direccionEntrega').value.trim();
  const pago = document.querySelector('input[name="pago"]:checked').value;

  if (!nombre || !direccion) {
    alert('Por favor completa todos los campos obligatorios.');
    return;
  }

  const pedido = {
    cliente: nombre,
    direccion,
    metodoPago: pago,
    items: carrito.map(c => ({
      id: c.id, nombre: c.nombre, emoji: c.emoji,
      precio: c.precio, cantidad: c.cantidad
    }))
  };

  try {
    const res = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido)
    });
    const data = await res.json();

    cerrarCheckout();
    toggleCart();

    document.getElementById('successPedidoId').textContent = `Pedido: ${data.id}`;
    document.getElementById('successModal').style.display = 'flex';

    carrito = [];
    actualizarCarritoUI();
    document.getElementById('nombreCliente').value = '';
    document.getElementById('direccionEntrega').value = '';
  } catch (e) {
    alert('Error al enviar el pedido. Intenta de nuevo.');
  }
}

function cerrarSuccess() {
  document.getElementById('successModal').style.display = 'none';
}

// ===== ARRANCAR =====
init();
