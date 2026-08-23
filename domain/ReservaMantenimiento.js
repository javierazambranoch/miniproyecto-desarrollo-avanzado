const Reserva = require('./Reserva');

class ReservaMantenimiento extends Reserva {
    #tipoMantenimiento; // ej: preventivo, correctivo
    #equipo;

    constructor(id, fecha, hora, cliente, tipoMantenimiento, equipo) {
        super(id, fecha, hora, cliente);
        this.#tipoMantenimiento = tipoMantenimiento;
        this.#equipo = equipo;
    }

    getTipoMantenimiento() {
        return this.#tipoMantenimiento;
    }

    getEquipo() {
        return this.#equipo;
    }

    // Polimorfismo
    obtenerDetalles() {
        return `Reserva de Mantenimiento (${this.#tipoMantenimiento}) para el equipo ${this.#equipo}. ` +
               `Fecha: ${this.getFecha()} a las ${this.getHora()}. Cliente: ${this.getCliente().getNombre()}`;
    }

    // Polimorfismo
    calcularDuracionEstimada() {
        if (this.#tipoMantenimiento === 'preventivo') {
            return 2; // 2 horas
        }
        return 4; // 4 horas para otros
    }
}

module.exports = ReservaMantenimiento;
