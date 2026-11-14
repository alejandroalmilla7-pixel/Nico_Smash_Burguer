export async function fetchProductos() {
    try {
        const res = await fetch('/productos');
        if (!res.ok) throw new Error('Error al obtener los productos');
        return await res.json();
    } catch (error) {
        console.error("Error al cargar el catálogo:", error);
        return [];
    }
}

export async function enviarPedidoAPI(payload) {
    const response = await fetch('/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    return response;
}