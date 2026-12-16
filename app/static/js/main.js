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

        const nombreCliente = document.getElementById('nombreCliente').value.trim();
        const direccionTexto = document.getElementById('direccionTexto').value.trim();

        if (nombreCliente.length < 2) {
            alert('Ingresa un nombre válido de al menos 2 caracteres.');
            return;
        }

        if (direccionTexto.length < 5) {
            alert('Ingresa una dirección válida de al menos 5 caracteres.');
            return;
        }

        if (state.carrito.length === 0) {
            alert('Agrega al menos un producto al carrito.');
            return;
        }

        const items = state.carrito.map(i => ({
            tipo_producto: String(i.tipo_producto || '').trim(),
            nombre_producto: String(i.nombre_producto || '').trim(),
            precio_unitario: Number(i.precio_unitario),
            cantidad: Number(i.cantidad)
        }));

        if (items.some(item =>
            !item.tipo_producto ||
            !item.nombre_producto ||
            !Number.isFinite(item.precio_unitario) ||
            item.precio_unitario < 0 ||
            !Number.isInteger(item.cantidad) ||
            item.cantidad <= 0
        )) {
            alert('El carrito contiene un producto inválido. Elimina ese producto y agrégalo nuevamente.');
            return;
        }

        const payload = {
            nombre_cliente: nombreCliente,
            metodo_pago: document.getElementById('metodoPago').value,
            direccion_texto: direccionTexto,
            latitud: null,
            longitud: null,
            items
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
                let mensaje = 'Hubo un error al registrar el pedido.';

                if (response.status === 422) {
                    const detalle = await response.json();
                    const errores = detalle.detail || [];
                    if (errores.length > 0) {
                        const campos = errores.map(error => error.loc?.slice(1).join('.') || 'datos');
                        mensaje = `Datos inválidos en: ${[...new Set(campos)].join(', ')}.`;
                    }
                }

                console.error('Error al registrar el pedido:', response.status, mensaje);
                alert(mensaje);
            }
        } catch (error) {
            console.error('Error de red:', error);
            alert('No se pudo conectar con el servidor.');
        }
    });
});