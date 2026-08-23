class Cliente {
    #nombre;
    #rut;
    #telefono;

    constructor(nombre, telefono, rut) {
        // Encapsulamiento: el estado solo se modifica mediante setters con validacion
        this.setNombre(nombre);
        this.setTelefono(telefono);
        this.setRut(rut);
    }

    getNombre() {
        return this.#nombre;
    }

    getRut() {
        return this.#rut;
    }

    getTelefono() {
        return this.#telefono;
    }

    // Encapsulamiento: setter con validacion
    setNombre(nombre) {
        if (typeof nombre !== 'string' || nombre.trim().length < 3) {
            throw new Error('Validacion [Cliente.nombre]: el nombre es obligatorio y debe tener al menos 3 caracteres.');
        }
        this.#nombre = nombre.trim();
    }

    // Encapsulamiento: setter con validacion de formato telefonico
    setTelefono(telefono) {
        const telefonoStr = String(telefono ?? '').trim();
        if (!/^[+]?[0-9\s-]{7,15}$/.test(telefonoStr)) {
            throw new Error('Validacion [Cliente.telefono]: el telefono debe tener entre 7 y 15 caracteres numericos.');
        }
        this.#telefono = telefonoStr;
    }

    // Valida el RUT chileno: formato con puntos y guion, mas digito verificador (modulo 11)
    validarRut(rut) {
        const limpio = String(rut ?? '').toUpperCase().replace(/[.\-\s]/g, '');
        if (!/^\d{7,8}[0-9K]$/.test(limpio)) {
            return false;
        }
        const cuerpo = limpio.slice(0, -1);
        const dv = limpio.slice(-1);
        let suma = 0;
        let factor = 2;
        for (let i = cuerpo.length - 1; i >= 0; i--) {
            suma += Number(cuerpo[i]) * factor;
            factor = factor === 7 ? 2 : factor + 1;
        }
        const resto = 11 - (suma % 11);
        const dvEsperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
        return dv === dvEsperado;
    }

    // Encapsulamiento: setter que usa validarRut() antes de asignar
    setRut(rut) {
        if (!this.validarRut(rut)) {
            throw new Error('Validacion [Cliente.rut]: el RUT ingresado es invalido (revise formato y digito verificador).');
        }
        this.#rut = String(rut).toUpperCase().trim();
    }
}

module.exports = Cliente;
