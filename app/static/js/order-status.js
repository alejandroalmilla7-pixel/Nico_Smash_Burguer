import { fetchEstadoPedido } from './api.js';

const STORAGE_KEY = 'nico_smash_ultimo_pedido_id';
let pollingInterval = null;
let pedidoActualId = null;

export function guardarUltimoPedidoId(id) {
    if (id) {
        localStorage.setItem(STORAGE_KEY, String(id));
    }
}

export function obtenerUltimoPedidoId() {
    return localStorage.getItem(STORAGE_KEY);
}

export function abrirModalEstado(idForzado = null) {
    const modal = document.getElementById('orderStatusModal');
    const input = document.getElementById('inputBuscarFolio');
    if (modal) modal.style.display = 'flex';

    const targetId = idForzado || obtenerUltimoPedidoId();
    if (targetId && input) {
        input.value = targetId;
        consultarYRenderizarPedido(targetId, true);
    }
}

export function cerrarModalEstado() {
    const modal = document.getElementById('orderStatusModal');
    if (modal) modal.style.display = 'none';
    detenerPolling();
}

function detenerPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
}

function iniciarPolling(pedidoId) {
    detenerPolling();
    pedidoActualId = pedidoId;

    pollingInterval = setInterval(async () => {
        await consultarYRenderizarPedido(pedidoActualId, false);
    }, 10000); // Actualiza cada 10 segundos
}

export async function consultarYRenderizarPedido(pedidoId, mostrarCargando = true) {
    const contenedor = document.getElementById('orderStatusResult');
    if (!pedidoId || !contenedor) return;

    if (mostrarCargando) {
        contenedor.innerHTML = '<p class="empty-cart">Consultando comanda...</p>';
    }

    try {
        const data = await fetchEstadoPedido(pedidoId);

        if (data.notFound) {
            detenerPolling();
            contenedor.innerHTML = `
                <div class="status-error-box">
                    No se encontró ningún pedido con el folio <strong>#${pedidoId}</strong>. Verifica el número e intenta de nuevo.
                </div>
            `;
            return;
        }

        guardarUltimoPedidoId(data.id);
        renderizarDetalleEstado(contenedor, data);

        if (data.estado === 'entregado' || data.estado === 'cancelado') {
            detenerPolling();
        } else if (!pollingInterval || String(pedidoActualId) !== String(data.id)) {
            iniciarPolling(data.id);
        }
    } catch (error) {
        console.error('Error al consultar estado:', error);
        if (mostrarCargando) {
            contenedor.innerHTML = `
                <div class="status-error-box">
                    No se pudo conectar con el servidor. Intenta nuevamente.
                </div>
            `;
        }
    }
}

function renderizarDetalleEstado(contenedor, pedido) {
    const pasos = [
        { key: 'pendiente', label: 'Recibido en cocina', desc: 'Tu orden está en espera de confirmación.' },
        { key: 'aceptado', label: 'Preparando tus smash', desc: 'La carne ya está en la plancha.' },
        { key: 'en_camino', label: 'En camino', desc: 'El repartidor va hacia tu ubicación.' },
        { key: 'entregado', label: 'Entregado', desc: '¡Buen provecho!' }
    ];

    const indiceActual = pasos.findIndex(p => p.key === pedido.estado);
    const esCancelado = pedido.estado === 'cancelado';

    const total = pedido.items.reduce((acc, item) => acc + (item.precio_unitario * item.cantidad), 0);

    const itemsHtml = pedido.items.map(item => `
        <div class="status-item-row">
            <span><strong>${item.cantidad}x</strong> ${item.nombre_producto}</span>
            <span>$${(item.precio_unitario * item.cantidad).toFixed(2)}</span>
        </div>
    `).join('');

    let timelineHtml = '';
    if (esCancelado) {
        timelineHtml = `
            <div class="status-cancelled-banner">
                <strong>Pedido Cancelado</strong>
                <p>Este pedido fue cancelado. Si tienes dudas, contáctanos directamente.</p>
            </div>
        `;
    } else {
        timelineHtml = `
            <div class="status-timeline">
                ${pasos.map((paso, idx) => {
                    let claseEstado = 'step-pending';
                    if (idx < indiceActual) claseEstado = 'step-completed';
                    if (idx === indiceActual) claseEstado = 'step-active';

                    return `
                        <div class="status-step ${claseEstado}">
                            <div class="step-indicator">${idx <= indiceActual ? '✓' : idx + 1}</div>
                            <div class="step-info">
                                <div class="step-title">${paso.label}</div>
                                ${idx === indiceActual ? `<div class="step-desc">${paso.desc}</div>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    contenedor.innerHTML = `
        <div class="order-ticket-card">
            <div class="ticket-header">
                <span class="ticket-folio">Pedido #${pedido.id}</span>
                <span class="ticket-badge badge-${pedido.estado}">${pedido.estado.replace('_', ' ').toUpperCase()}</span>
            </div>

            ${timelineHtml}

            <div class="ticket-items-section">
                <h4>Resumen de tu orden</h4>
                ${itemsHtml}
                <div class="status-total-row">
                    <span>Total (${pedido.metodo_pago}):</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
            </div>
            ${!esCancelado && pedido.estado !== 'entregado' 
                ? '<p class="auto-refresh-note">Actualizando estado automáticamente cada 10s...</p>' 
                : ''}
        </div>
    `;
}