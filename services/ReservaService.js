const ReservaRepository = require('../repositories/ReservaRepository');
const Cliente = require('../domain/Cliente');
const ReservaMantenimiento = require('../domain/ReservaMantenimiento');
const ReservaReparacion = require('../domain/ReservaReparacion');

class ReservaService {
    async agendarReserva(datos) {
        // 1. Instanciar clase relacionada Cliente
        const clienteObj = new Cliente(datos.cliente.nombre, datos.cliente.telefono, datos.cliente.rut);

        // 2. Aplicar polimorfismo instanciando la clase correspondiente
        let reservaObj;
        if (datos.tipo === 'mantenimiento') {
            reservaObj = new ReservaMantenimiento(
                null, // id todavia no asignado
                datos.fecha,
                datos.hora,
                clienteObj,
                datos.tipoMantenimiento,
                datos.equipo
            );
        } else if (datos.tipo === 'reparacion') {
            reservaObj = new ReservaReparacion(
                null,
                datos.fecha,
                datos.hora,
                clienteObj,
                datos.sintoma,
                datos.equipo
            );
        } else {
            throw new Error("Tipo de reserva invalido.");
        }

        // Aqui demostramos polimorfismo llamando a calcularDuracionEstimada() y obtenerDetalles()
        // Esta informacion podria enviarse en un correo o guardarse en la BD.
        const duracion = reservaObj.calcularDuracionEstimada();
        const detalles = reservaObj.obtenerDetalles();

        console.log(`[Logica de Negocio] Duracion calculada: ${duracion} horas`);
        console.log(`[Logica de Negocio] Detalles: ${detalles}`);

        // 3. Persistir en la base de datos usando el Repositorio
        // Le pasamos el objeto literal, aunque tambien podriamos mapear la instancia
        const reservaGuardada = await ReservaRepository.crear({
            tipo: datos.tipo,
            fecha: reservaObj.getFecha(),
            hora: reservaObj.getHora(),
            cliente: {
                nombre: clienteObj.getNombre(),
                rut: clienteObj.getRut(),
                telefono: clienteObj.getTelefono()
            },
            equipo: reservaObj.getEquipo(),
            tipoMantenimiento: datos.tipo === 'mantenimiento' ? reservaObj.getTipoMantenimiento() : undefined,
            sintoma: datos.tipo === 'reparacion' ? reservaObj.getSintoma() : undefined
        });

        // Retornamos los datos persistidos junto con la duracion estimada gracias al polimorfismo
        return {
            reserva: reservaGuardada,
            duracionEstimada: duracion,
            mensajeConfirmacion: detalles
        };
    }

    async obtenerReservas() {
        return await ReservaRepository.listarTodas();
    }
}

module.exports = new ReservaService();

