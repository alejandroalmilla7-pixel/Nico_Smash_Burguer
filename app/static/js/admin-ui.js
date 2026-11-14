import { adminState } from './admin-state.js';
import { actualizarEstadoPedidoAPI } from './admin-api.js';
import { calcularMetricasVentas } from './admin-metrics.js';

// Exponer manejadores globales para llamadas inline desde botones generados dinámicamente
window.cambiarEstadoPedidoGlobal = async function(pedidoId, nuevoEstado) {
    const exito = await actualizarEstadoPedidoAPI(pedidoId, nuevoEstado);
    if (exito) {
        document.dispatchEvent(new CustomEvent('recargarDatosAdmin'));
    } else {
        alert('Error al actualizar el estado del pedido.');
    }
};

export function cambiarVistaAdmin(vista) {
    const comandasView = document.getElementById('comandasView');
    const ventasView = document.getElementById('ventasView');
    const botones = document.querySelectorAll('.admin-tab-btn');

    botones.forEach(b => b.classList.remove('active'));

    if (vista === 'comandas') {
        comandasView.style.display = 'block';
        ventasView.style.display = 'none';
        botones[0].classList.add('active');
    } else {
        comandasView.style.display = 'none';
        ventasView.style.display = 'block';
        botones[1].classList.add('active');
        calcularMetricasVentas(adminState.cachePedidos);
    }
}

export function renderizarComandas(pedidos) {
    const contenedor = document.getElementById('listaPedidos');
    const badge = document.getElementById('counterBadge');
    
    if (!contenedor) return;
    contenedor.innerHTML = '';
    
    const pendientes = pedidos.filter(p => p.estado === 'pendiente');
    if (badge) {
        badge.textContent = pendientes.length;
    }

    if (pedidos.length === 0) {
        contenedor.innerHTML = '<p style="color: #f8d7da; text-align: center;">No hay pedidos registrados actualmente.</p>';
        return;
    }

    pedidos.forEach(p => {
        const card = document.createElement('div');
        card.className = 'pedido-card';

        let itemsHtml = '<ul style="margin: 5px 0; padding-left: 20px;">';
        let subtotalCalculado = 0;
        
        if (p.items && Array.isArray(p.items)) {
            p.items.forEach(i => {
                const subItem = (i.precio_unitario || 0) * i.cantidad;
                subtotalCalculado += subItem;
                itemsHtml += `<li><strong>${i.cantidad}x</strong> [${i.tipo_producto.toUpperCase()}] - ${i.nombre_producto} ($${subItem.toFixed(2)})</li>`;
            });
        }
        itemsHtml += '</ul>';

        let colorEstado = '#ffeb3b';
        if (p.estado === 'aceptado') colorEstado = '#28a745';
        if (p.estado === 'en_camino') colorEstado = '#17a2b8';
        if (p.estado === 'entregado') colorEstado = '#6c757d';
        if (p.estado === 'cancelado') colorEstado = '#dc3545';

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0; color: #8B0000;">Pedido #${p.id} - ${p.nombre_cliente || p.cliente || 'Cliente'}</h3>
                <span style="background: #333; padding: 4px 8px; border-radius: 4px; font-size: 0.85rem; color: ${colorEstado}; font-weight: bold;">Estado: ${p.estado.toUpperCase()}</span>
            </div>
            <p style="margin: 8px 0;"><strong>Método de Pago:</strong> ${(p.metodo_pago || 'efectivo').toUpperCase()}</p>
            <p style="margin: 8px 0;"><strong>Dirección:</strong> ${p.direccion_texto || 'No especificada'}</p>
            <p style="margin: 8px 0;"><strong>Detalle de Comanda:</strong></p>
            ${itemsHtml}
            <div style="margin-top: 8px; font-size: 14px; font-weight: bold; color: #333;">
                Total estimado: $${subtotalCalculado.toFixed(2)} MXN
            </div>
            <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
                <button onclick="window.cambiarEstadoPedidoGlobal(${p.id}, 'aceptado')" style="background: #28a745; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 4px; font-weight: bold;">Aceptar</button>
                <button onclick="window.cambiarEstadoPedidoGlobal(${p.id}, 'en_camino')" style="background: #17a2b8; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 4px; font-weight: bold;">En Camino</button>
                <button onclick="window.cambiarEstadoPedidoGlobal(${p.id}, 'entregado')" style="background: #6c757d; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 4px; font-weight: bold;">Entregado</button>
                <button onclick="window.cambiarEstadoPedidoGlobal(${p.id}, 'cancelado')" style="background: #dc3545; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 4px; font-weight: bold;">Cancelar</button>
            </div>
        `;
        contenedor.appendChild(card);
    });
}