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

    const pedidosValidos = pedidos.filter(p => p.estado !== 'cancelado');

    pedidosValidos.forEach(p => {
        let totalPedido = 0;
        if (p.items && Array.isArray(p.items)) {
            p.items.forEach(i => {
                totalPedido += (i.precio_unitario || 0) * i.cantidad;
            });
        }

        sumaTotalIngresos += totalPedido;
        totalComandasValidas++;

        ventasSemana += totalPedido;
        ventasHoy += totalPedido;

        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item-row';
        itemRow.style.margin = '8px 0';
        itemRow.innerHTML = `
            <span><strong>#${p.id}</strong> - ${p.nombre_cliente || p.cliente || 'Cliente'} (${p.estado.toUpperCase()})</span>
            <span style="color: #d9534f; font-weight: bold;">$${totalPedido.toFixed(2)} MXN</span>
        `;
        contenedorHistorico.appendChild(itemRow);
    });

    const ticketPromedio = totalComandasValidas > 0 ? (sumaTotalIngresos / totalComandasValidas) : 0;

    document.getElementById('metricHoy').textContent = `$${ventasHoy.toFixed(2)} MXN`;
    document.getElementById('metricTicket').textContent = `$${ticketPromedio.toFixed(2)} MXN`;
    document.getElementById('metricSemana').textContent = `$${ventasSemana.toFixed(2)} MXN`;
}