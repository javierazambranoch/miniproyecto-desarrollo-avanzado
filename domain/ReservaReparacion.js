const Reserva = require('./Reserva');

class ReservaReparacion extends Reserva {
    #sintoma; // descripcion del problema
    #equipo;

    constructor(id, fecha, hora, cliente, sintoma, equipo) {
        super(id, fecha, hora, cliente);
        this.#sintoma = sintoma;
        this.#equipo = equipo;
    }

    getSintoma() {
        return this.#sintoma;
    }

    getEquipo() {
        return this.#equipo;
    }

    // Polimorfismo
    obtenerDetalles() {
        return `Reserva de Reparacion para el equipo ${this.#equipo}. ` +
               `Sintoma reportado: "${this.#sintoma}". ` +
               `Fecha: ${this.getFecha()} a las ${this.getHora()}. Cliente: ${this.getCliente().getNombre()}`;
    }

    // Polimorfismo
    calcularDuracionEstimada() {
        return 6; // 6 horas (las reparaciones suelen tomar mas tiempo y requieren evaluacion)
    }
}

module.exports = ReservaReparacion;

