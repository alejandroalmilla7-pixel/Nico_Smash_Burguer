import { state } from './state.js';
import { cambiarCantidad, agregarAlCarrito } from './cart.js';

// Exponer funciones globales que se usan inline en HTML generados dinámicamente
window.agregarAlCarrito = agregarAlCarrito;
window.cambiarCantidad = cambiarCantidad;

export function iniciarPedido() {
    document.getElementById('landingView').style.display = 'none';
    document.getElementById('mainAppView').style.display = 'block';
}

export function volverAlInicio() {
    document.getElementById('mainAppView').style.display = 'none';
    document.getElementById('landingView').style.display = 'flex';
}

export function toggleCartModal() {
    const modal = document.getElementById('cartModal');
    modal.style.display = (modal.style.display === 'none' || modal.style.display === '') ? 'flex' : 'none';
}

export function renderizarFavorita(prod) {
    const container = document.getElementById('featuredProductContainer');
    container.innerHTML = `
        <div class="product-card favorite-card hero-favorite">
            <span class="badge-favorite">★ Favorita de la Casa</span>
            <div class="product-info">
                <h4>${prod.nombre}</h4>
                <p>${prod.descripcion}</p>
                <div class="product-price">$${prod.precio.toFixed(2)} MXN</div>
            </div>
            <button class="btn-agregar" onclick="window.agregarAlCarrito('${prod.categoria}', '${prod.nombre}', ${prod.precio})">+ Agregar</button>
        </div>
    `;
}

export function cambiarCategoria(categoria) {
    state.categoriaActual = categoria;
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    
    const botonActivo = Array.from(document.querySelectorAll('.cat-btn')).find(b => b.dataset.categoria === categoria);
    if (botonActivo) {
        botonActivo.classList.add('active');
    }

    const container = document.getElementById('catalogContainer');
    container.innerHTML = '';

    const productosCategoria = state.menuProductos[categoria] || [];
    if (productosCategoria.length === 0) {
        container.innerHTML = '<p style="color: white; text-align: center; font-style: italic;">No hay productos disponibles en esta categoría.</p>';
        return;
    }

    productosCategoria.forEach((prod) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-info">
                <h4>${prod.nombre}</h4>
                <p>${prod.descripcion}</p>
                <div class="product-price">$${prod.precio.toFixed(2)} MXN</div>
            </div>
            <button class="btn-agregar" onclick="window.agregarAlCarrito('${prod.categoria}', '${prod.nombre}', ${prod.precio})">+ Agregar</button>
        `;
        container.appendChild(card);
    });
}

export function actualizarVistaCarrito() {
    const lista = document.getElementById('cartItemsList');
    const submitBtn = document.getElementById('submitOrderBtn');
    const floatingBar = document.getElementById('floatingCartBar');
    const cartItemCount = document.getElementById('cartItemCount');
    const cartTotalPrice = document.getElementById('cartTotalPrice');
    
    lista.innerHTML = '';

    if (state.carrito.length === 0) {
        lista.innerHTML = '<p class="empty-cart">No hay productos seleccionados aún.</p>';
        submitBtn.disabled = true;
        floatingBar.style.display = 'none';
        return;
    }

    submitBtn.disabled = false;
    floatingBar.style.display = 'flex';

    let totalItems = 0;
    let precioTotal = 0;

    state.carrito.forEach(item => {
        totalItems += item.cantidad;
        precioTotal += (item.precio_unitario * item.cantidad);

        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <span><strong>${item.cantidad}x</strong> ${item.nombre_producto}</span>
            <div>
                <button type="button" onclick="window.cambiarCantidad('${item.nombre_producto}', -1)" style="padding: 2px 6px;">-</button>
                <button type="button" onclick="window.cambiarCantidad('${item.nombre_producto}', 1)" style="padding: 2px 6px;">+</button>
            </div>
        `;
        lista.appendChild(row);
    });

    cartItemCount.innerText = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
    cartTotalPrice.innerText = `$${precioTotal.toFixed(2)} MXN`;
}