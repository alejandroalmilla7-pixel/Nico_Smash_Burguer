import { state } from './state.js';
import { fetchProductos, enviarPedidoAPI } from './api.js';
import { iniciarPedido, volverAlInicio, toggleCartModal, renderizarFavorita, cambiarCategoria } from './ui.js';
import { vaciarCarrito } from './cart.js';
import { abrirModalEstado, cerrarModalEstado, consultarYRenderizarPedido, guardarUltimoPedidoId } from './order-status.js';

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

    // Navegación principal
    document.getElementById('btnIniciarPedido').addEventListener('click', iniciarPedido);
    document.getElementById('btnVolverInicio').addEventListener('click', volverAlInicio);
    document.getElementById('floatingCartBar').addEventListener('click', toggleCartModal);
    document.getElementById('btnCloseModal').addEventListener('click', toggleCartModal);

    // Eventos de seguimiento de estado de pedido
    document.getElementById('btnVerEstadoPedido').addEventListener('click', () => abrirModalEstado());
    document.getElementById('btnCloseStatusModal').addEventListener('click', cerrarModalEstado);
    document.getElementById('buscarPedidoForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const folio = document.getElementById('inputBuscarFolio').value.trim();
        if (folio) {
            consultarYRenderizarPedido(folio, true);
        }
    });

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
                precio_unitario: i.precio_unitario,
                cantidad: i.cantidad
            }))
        };

        try {
            const response = await enviarPedidoAPI(payload);

            if (response.ok) {
                const data = await response.json();
                guardarUltimoPedidoId(data.pedido_id);

                vaciarCarrito();
                document.getElementById('pedidoForm').reset();
                toggleCartModal();
                volverAlInicio();

                // Abre automáticamente el modal mostrando el estado de la orden recién creada
                abrirModalEstado(data.pedido_id);
            } else {
                alert('Hubo un error al registrar el pedido.');
            }
        } catch (error) {
            console.error('Error de red:', error);
            alert('No se pudo conectar con el servidor.');
        }
    });
});