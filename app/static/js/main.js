import { state } from './state.js';
import { fetchProductos, enviarPedidoAPI } from './api.js';
import { iniciarPedido, volverAlInicio, toggleCartModal, renderizarFavorita, cambiarCategoria, actualizarVistaCarrito } from './ui.js';
import { vaciarCarrito } from './cart.js';

document.addEventListener('DOMContentLoaded', async () => {
    const productos = await fetchProductos();
    const smashProds = productos.filter(p => p.categoria === 'Smash');

    state.menuProductos = {
        'Smash': smashProds,
        'Papas': productos.filter(p => p.categoria === 'Papas'),
        'Sodas Italianas': productos.filter(p => p.categoria === 'Sodas Italianas'),
        'Refrescos': productos.filter(p => p.categoria === 'Refrescos')
    };

    if (smashProds.length > 0) {
        renderizarFavorita(smashProds[0]);
    }

    cambiarCategoria('Smash');

    document.getElementById('btnIniciarPedido').addEventListener('click', iniciarPedido);
    document.getElementById('btnVolverInicio').addEventListener('click', volverAlInicio);
    document.getElementById('floatingCartBar').addEventListener('click', toggleCartModal);
    document.getElementById('btnCloseModal').addEventListener('click', toggleCartModal);

    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cat = e.currentTarget.getAttribute('data-categoria');
            cambiarCategoria(cat);
        });
    });

    document.getElementById('pedidoForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = {
            nombre_cliente: document.getElementById('nombreCliente').value,
            metodo_pago: document.getElementById('metodoPago').value,
            direccion_texto: document.getElementById('direccionTexto').value,
            latitud: null,
            longitud: null,
            items: state.carrito.map(i => ({
                tipo_producto: i.tipo_producto,
                nombre_producto: i.nombre_producto,
                precio_unitario: i.precio_unitario, // <-- Enviado correctamente al backend
                cantidad: i.cantidad
            }))
        };

        try {
            const response = await enviarPedidoAPI(payload);

            if (response.ok) {
                alert('¡Pedido realizado con éxito! Comanda enviada a cocina.');
                vaciarCarrito();
                document.getElementById('pedidoForm').reset();
                toggleCartModal();
                volverAlInicio();
            } else {
                alert('Hubo un error al registrar el pedido.');
            }
        } catch (error) {
            console.error('Error de red:', error);
            alert('No se pudo conectar con el servidor.');
        }
    });
});