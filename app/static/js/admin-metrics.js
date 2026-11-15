export function calcularMetricasVentas(pedidos) {
    let ventasHoy = 0;
    let ventasSemana = 0;
    let totalComandasValidas = 0;
    let sumaTotalIngresos = 0;

    const contenedorHistorico = document.getElementById('listaVentasHistorico');
    if (!contenedorHistorico) return;
    
    contenedorHistorico.innerHTML = '';

    if (pedidos.length === 0) {
        contenedorHistorico.innerHTML = '<p style="color: #888; text-align: center; font-style: italic;">No hay registros de ventas.</p>';
        document.getElementById('metricHoy').textContent = '$0.00 MXN';
        document.getElementById('metricTicket').textContent = '$0.00 MXN';
        document.getElementById('metricSemana').textContent = '$0.00 MXN';
        return;
    }

    // Filtrar pedidos que no estén cancelados para el cálculo financiero real
    const pedidosValidos = pedidos.filter(p => p.estado !== 'cancelado');

    // Referencias de tiempo actual
    const ahora = new Date();
    const hoyStr = ahora.toDateString(); // Ej: "Sat Nov 14 2026"
    
    // Definir el rango de la semana (últimos 7 días móviles)
    const inicioSemana = new Date();
    inicioSemana.setDate(ahora.getDate() - 7);

    pedidosValidos.forEach(p => {
        let totalPedido = 0;
        if (p.items && Array.isArray(p.items)) {
            p.items.forEach(i => {
                totalPedido += (i.precio_unitario || 0) * i.cantidad;
            });
        }

        sumaTotalIngresos += totalPedido;
        totalComandasValidas++;

        // Convertir la fecha de creación del pedido a objeto Date de JavaScript
        const fechaPedido = new Date(p.fecha_creacion);

        // 1. Filtrar Ventas de Hoy (Mismo día, mes y año)
        if (fechaPedido.toDateString() === hoyStr) {
            ventasHoy += totalPedido;
        }

        // 2. Filtrar Ventas de la Semana (Últimos 7 días)
        if (fechaPedido >= inicioSemana) {
            ventasSemana += totalPedido;
        }

        // Formatear fecha legible para el historial
        const fechaFormateada = fechaPedido.toLocaleString('es-MX', {
            dateStyle: 'short',
            timeStyle: 'short'
        });

        // 3. Renderizar tarjeta en el histórico con su fecha y monto real
        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item-row';
        itemRow.style.margin = '8px 0';
        itemRow.innerHTML = `
            <span><strong>#${p.id}</strong> - ${p.nombre_cliente || p.cliente || 'Cliente'} <small style="color: #666;">(${fechaFormateada})</small> (${p.estado.toUpperCase()})</span>
            <span style="color: #d9534f; font-weight: bold;">$${totalPedido.toFixed(2)} MXN</span>
        `;
        contenedorHistorico.appendChild(itemRow);
    });

    const ticketPromedio = totalComandasValidas > 0 ? (sumaTotalIngresos / totalComandasValidas) : 0;

    // Inyectar los valores dinámicos calculados en el DOM del panel de finanzas
    document.getElementById('metricHoy').textContent = `$${ventasHoy.toFixed(2)} MXN`;
    document.getElementById('metricTicket').textContent = `$${ticketPromedio.toFixed(2)} MXN`;
    document.getElementById('metricSemana').textContent = `$${ventasSemana.toFixed(2)} MXN`;
}