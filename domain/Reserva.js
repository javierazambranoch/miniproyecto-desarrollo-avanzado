const Cliente = require('./Cliente');

class Reserva {
    #id;
    #fecha;
    #hora;
    #cliente;

    constructor(id, fecha, hora, cliente) {
        // Encapsulamiento: el estado solo se modifica mediante setters con validacion
        this.#id = id;
        this.setFecha(fecha);
        this.setHora(hora);
        this.setCliente(cliente);
    }

    getId() {
        return this.#id;
    }

    getFecha() {
        return this.#fecha;
    }

    getHora() {
        return this.#hora;
    }

    getCliente() {
        return this.#cliente;
    }

    // Encapsulamiento: setter con validacion de formato (AAAA-MM-DD) y fecha no pasada
    setFecha(fecha) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha))) {
            throw new Error('Validacion [Reserva.fecha]: la fecha debe tener el formato AAAA-MM-DD.');
        }
        const [anio, mes, dia] = String(fecha).split('-').map(Number);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const fechaIngresada = new Date(anio, mes - 1, dia);
        if (fechaIngresada < hoy) {
            throw new Error('Validacion [Reserva.fecha]: no se permiten reservas en fechas pasadas.');
        }
        this.#fecha = String(fecha);
    }

    // Encapsulamiento: setter con validacion de formato de hora (HH:MM en 24 horas)
    setHora(hora) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(hora))) {
            throw new Error('Validacion [Reserva.hora]: la hora debe tener el formato HH:MM.');
        }
        this.#hora = String(hora);
    }

    // Encapsulamiento: setter con validacion de tipo (relacion con la clase Cliente)
    setCliente(cliente) {
        if (!(cliente instanceof Cliente)) {
            throw new Error('Validacion [Reserva.cliente]: la reserva debe estar asociada a un Cliente valido.');
        }
        this.#cliente = cliente;
    }

    // Metodo que sera sobreescrito (polimorfismo)
    obtenerDetalles() {
        return `Reserva base para el ${this.#fecha} a las ${this.#hora}. Cliente: ${this.#cliente.getNombre()}`;
    }

    // Metodo que sera sobreescrito (polimorfismo)
    calcularDuracionEstimada() {
        return 1; // 1 hora por defecto
    }
}

module.exports = Reserva;
