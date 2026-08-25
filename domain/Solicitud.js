const ESTADOS_SOLICITUD = ['pendiente', 'en_espera', 'aprobada', 'rechazada'];

const ETIQUETAS_ESTADO = {
    pendiente: 'Pendiente',
    en_espera: 'En espera',
    aprobada: 'Aprobada',
    rechazada: 'Rechazada'
};

// Transiciones permitidas: aprobada y rechazada son estados finales
const TRANSICIONES_VALIDAS = {
    pendiente: ['en_espera', 'aprobada', 'rechazada'],
    en_espera: ['pendiente', 'aprobada', 'rechazada'],
    aprobada: [],
    rechazada: []
};

class Solicitud {
    #id;
    #establecimiento;
    #producto;
    #cantidad;
    #detalle;
    #estado;
    #fechaCreacion;

    constructor(id, establecimiento, producto, cantidad, detalle, estado = 'pendiente', fechaCreacion = null) {
        // Encapsulamiento: el estado solo se modifica mediante setters con validacion
        this.#id = id;
        this.setEstablecimiento(establecimiento);
        this.setProducto(producto);
        this.setCantidad(cantidad);
        this.setDetalle(detalle);
        this.#estado = estado;
        this.#fechaCreacion = fechaCreacion || new Date().toISOString();
    }

    getId() {
        return this.#id;
    }

    getEstablecimiento() {
        return this.#establecimiento;
    }

    getProducto() {
        return this.#producto;
    }

    getCantidad() {
        return this.#cantidad;
    }

    getDetalle() {
        return this.#detalle;
    }

    getEstado() {
        return this.#estado;
    }

    getFechaCreacion() {
        return this.#fechaCreacion;
    }

    setEstablecimiento(establecimiento) {
        if (typeof establecimiento !== 'string' || establecimiento.trim().length < 3) {
            throw new Error('Validacion [Solicitud.establecimiento]: el establecimiento es obligatorio (minimo 3 caracteres).');
        }
        this.#establecimiento = establecimiento.trim();
    }

    setProducto(producto) {
        if (typeof producto !== 'string' || producto.trim().length < 3) {
            throw new Error('Validacion [Solicitud.producto]: el producto solicitado es obligatorio (minimo 3 caracteres).');
        }
        this.#producto = producto.trim();
    }

    setCantidad(cantidad) {
        const cantidadNum = Number(cantidad);
        if (!Number.isInteger(cantidadNum) || cantidadNum < 1) {
            throw new Error('Validacion [Solicitud.cantidad]: la cantidad debe ser un numero entero mayor o igual a 1.');
        }
        this.#cantidad = cantidadNum;
    }

    setDetalle(detalle) {
        this.#detalle = typeof detalle === 'string' ? detalle.trim() : '';
    }

    // Transicion de estado validada por la maquina de estados del dominio
    cambiarEstado(nuevoEstado) {
        if (!ESTADOS_SOLICITUD.includes(nuevoEstado)) {
            throw new Error('Validacion [Solicitud.estado]: estado invalido.');
        }
        const permitidos = TRANSICIONES_VALIDAS[this.#estado];
        if (!permitidos.includes(nuevoEstado)) {
            throw new Error(`Regla de negocio: una solicitud ${ETIQUETAS_ESTADO[this.#estado]} no puede pasar a ${ETIQUETAS_ESTADO[nuevoEstado]}.`);
        }
        this.#estado = nuevoEstado;
    }

    etiquetaEstado() {
        return ETIQUETAS_ESTADO[this.#estado];
    }
}

module.exports = Solicitud;
module.exports.ESTADOS_SOLICITUD = ESTADOS_SOLICITUD;
module.exports.ETIQUETAS_ESTADO = ETIQUETAS_ESTADO;
module.exports.TRANSICIONES_VALIDAS = TRANSICIONES_VALIDAS;
