import { state } from './state.js';
import { actualizarVistaCarrito } from './ui.js';

export function agregarAlCarrito(tipo, nombre, precio) {
    const itemExistente = state.carrito.find(item => item.nombre_producto === nombre);
    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        state.carrito.push({
            tipo_producto: tipo,
            nombre_producto: nombre,
            precio_unitario: precio, // <-- Propiedad clave añadida
            cantidad: 1
        });
    }
    actualizarVistaCarrito();
}

export function cambiarCantidad(nombre, delta) {
    const item = state.carrito.find(i => i.nombre_producto === nombre);
    if (item) {
        item.cantidad += delta;
        if (item.cantidad <= 0) {
            state.carrito = state.carrito.filter(i => i.nombre_producto !== nombre);
        }
    }
    actualizarVistaCarrito();
}

export function vaciarCarrito() {
    state.carrito = [];
    actualizarVistaCarrito();
}