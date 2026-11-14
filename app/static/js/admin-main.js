import { adminState } from './admin-state.js';
import { obtenerPedidosAPI } from './admin-api.js';
import { cambiarVistaAdmin, renderizarComandas } from './admin-ui.js';
import { calcularMetricasVentas } from './admin-metrics.js';

async function cargarDatosAdmin() {
    try {
        const pedidos = await obtenerPedidosAPI();
        adminState.cachePedidos = pedidos;

        renderizarComandas(pedidos);
        
        const ventasView = document.getElementById('ventasView');
        if (ventasView && ventasView.style.display === 'block') {
            calcularMetricasVentas(pedidos);
        }
    } catch (error) {
        const listaPedidos = document.getElementById('listaPedidos');
        if (listaPedidos) {
            listaPedidos.innerHTML = '<p style="color: #ff6b6b; text-align: center;">Error al cargar los pedidos del servidor.</p>';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Carga inicial de datos
    cargarDatosAdmin();

    // 2. Polling automático de pedidos cada 10 segundos
    setInterval(cargarDatosAdmin, 10000);

    // 3. Listener personalizado para recargar la interfaz tras acciones de estado
    document.addEventListener('recargarDatosAdmin', () => {
        cargarDatosAdmin();
    });

    // 4. Listeners para pestañas de navegación superior
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const vista = e.currentTarget.getAttribute('data-vista');
            cambiarVistaAdmin(vista);
        });
    });
});