const EventoRepository = require('../repositories/EventoRepository');
const Evento = require('../domain/Evento');

class EventoService {

    // Regla de negocio: solo DAEM puede crear eventos publicos ("daem"),
    // el resto de establecimientos crea eventos de agenda privada.
    esDAEM(establecimiento) {
        return String(establecimiento ?? '').trim().toUpperCase() === 'DAEM';
    }

    async registrarEvento(datos) {
        const tipoSolicitado = datos.tipo || (this.esDAEM(datos.establecimiento) ? 'daem' : 'agenda');

        if (tipoSolicitado === 'daem' && !this.esDAEM(datos.establecimiento)) {
            throw new Error('Regla de negocio: solo DAEM puede publicar eventos visibles para todos los establecimientos.');
        }

        // 1. Instanciar la clase de dominio (sus setters validan los datos)
        const eventoObj = new Evento(
            null, // id todavia no asignado
            datos.titulo,
            datos.descripcion,
            datos.fecha,
            datos.hora,
            datos.establecimiento,
            tipoSolicitado
        );

        console.log(`[Logica de Negocio] ${eventoObj.obtenerDetalles()}`);

        // 2. Persistir usando el Repositorio
        return await EventoRepository.crear({
            titulo: eventoObj.getTitulo(),
            descripcion: eventoObj.getDescripcion(),
            fecha: eventoObj.getFecha(),
            hora: eventoObj.getHora(),
            establecimiento: eventoObj.getEstablecimiento(),
            tipo: eventoObj.getTipo()
        });
    }

    // Devuelve los eventos de DAEM (publicos) + la agenda privada del establecimiento
    async obtenerEventos(establecimiento) {
        if (!establecimiento || String(establecimiento).trim().length < 3) {
            throw new Error('Debe indicar el establecimiento para consultar su calendario.');
        }
        return await EventoRepository.listarVisibles(String(establecimiento).trim());
    }

    async eliminarEvento(id, establecimiento) {
        if (!id) {
            throw new Error('Debe indicar el identificador del evento a eliminar.');
        }
        if (!establecimiento || String(establecimiento).trim().length < 3) {
            throw new Error('Debe indicar el establecimiento que solicita la eliminacion.');
        }
        const eliminado = await EventoRepository.eliminar(id, String(establecimiento).trim());
        if (!eliminado) {
            throw new Error('El evento no existe o no pertenece al establecimiento indicado.');
        }
        return eliminado;
    }
}

module.exports = new EventoService();
