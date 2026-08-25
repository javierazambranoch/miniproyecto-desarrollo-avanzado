class Evento {
    #id;
    #titulo;
    #descripcion;
    #fecha;
    #hora;
    #establecimiento;
    #tipo;

    constructor(id, titulo, descripcion, fecha, hora, establecimiento, tipo = 'agenda') {
        // Encapsulamiento: el estado solo se modifica mediante setters con validacion
        this.#id = id;
        this.setTitulo(titulo);
        this.setDescripcion(descripcion);
        this.setFecha(fecha);
        this.setHora(hora);
        this.setEstablecimiento(establecimiento);
        this.setTipo(tipo);
    }

    getId() {
        return this.#id;
    }

    getTitulo() {
        return this.#titulo;
    }

    getDescripcion() {
        return this.#descripcion;
    }

    getFecha() {
        return this.#fecha;
    }

    getHora() {
        return this.#hora;
    }

    getEstablecimiento() {
        return this.#establecimiento;
    }

    getTipo() {
        return this.#tipo;
    }

    // Encapsulamiento: setter con validacion
    setTitulo(titulo) {
        if (typeof titulo !== 'string' || titulo.trim().length < 3) {
            throw new Error('Validacion [Evento.titulo]: el titulo es obligatorio y debe tener al menos 3 caracteres.');
        }
        this.#titulo = titulo.trim();
    }

    setDescripcion(descripcion) {
        this.#descripcion = typeof descripcion === 'string' ? descripcion.trim() : '';
    }

    // Encapsulamiento: setter con validacion de formato (AAAA-MM-DD) y fecha no pasada
    setFecha(fecha) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha))) {
            throw new Error('Validacion [Evento.fecha]: la fecha debe tener el formato AAAA-MM-DD.');
        }
        const [anio, mes, dia] = String(fecha).split('-').map(Number);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const fechaIngresada = new Date(anio, mes - 1, dia);
        if (fechaIngresada < hoy) {
            throw new Error('Validacion [Evento.fecha]: no se permiten eventos en fechas pasadas.');
        }
        this.#fecha = String(fecha);
    }

    // Encapsulamiento: setter con validacion de formato de hora (HH:MM en 24 horas)
    setHora(hora) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(hora))) {
            throw new Error('Validacion [Evento.hora]: la hora debe tener el formato HH:MM.');
        }
        this.#hora = String(hora);
    }

    setEstablecimiento(establecimiento) {
        if (typeof establecimiento !== 'string' || establecimiento.trim().length < 3) {
            throw new Error('Validacion [Evento.establecimiento]: el establecimiento es obligatorio (minimo 3 caracteres).');
        }
        this.#establecimiento = establecimiento.trim();
    }

    setTipo(tipo) {
        if (!['agenda', 'daem'].includes(tipo)) {
            throw new Error('Validacion [Evento.tipo]: el tipo debe ser "agenda" o "daem".');
        }
        this.#tipo = tipo;
    }

    // Los eventos de DAEM son visibles para todos los establecimientos
    esPublico() {
        return this.#tipo === 'daem';
    }

    obtenerDetalles() {
        const alcance = this.esPublico()
            ? 'publicado por DAEM (visible para todos los establecimientos)'
            : `agenda privada de ${this.#establecimiento}`;
        return `Evento "${this.#titulo}" el ${this.#fecha} a las ${this.#hora} hrs, ${alcance}.`;
    }
}

module.exports = Evento;
