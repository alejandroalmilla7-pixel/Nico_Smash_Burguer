export async function obtenerPedidosAPI() {
    try {
        const res = await fetch('/pedidos');
        if (!res.ok) throw new Error('Error al obtener los pedidos del servidor');
        return await res.json();
    } catch (error) {
        console.error('Error de red al obtener pedidos:', error);
        throw error;
    }
}

export async function actualizarEstadoPedidoAPI(pedidoId, nuevoEstado) {
    try {
        const res = await fetch(`/pedidos/${pedidoId}/estado`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });
        return res.ok;
    } catch (error) {
        console.error('Error de red al actualizar estado:', error);
        return false;
    }
}