const SolicitudRepository = require('../repositories/SolicitudRepository');
const MensajeRepository = require('../repositories/MensajeRepository');
const Solicitud = require('../domain/Solicitud');
const ETIQUETAS_ESTADO = require('../domain/Solicitud').ETIQUETAS_ESTADO;
const MensajeChat = require('../domain/MensajeChat');

class SolicitudService {

    esDAEM(establecimiento) {
        return String(establecimiento ?? '').trim().toUpperCase() === 'DAEM';
    }

    async crear(datos) {
        // 1. Instanciar la clase de dominio (sus setters validan los datos)
        const solicitudObj = new Solicitud(
            null, // id todavia no asignado
            datos.establecimiento,
            datos.producto,
            datos.cantidad,
            datos.detalle
        );

        console.log(`[Logica de Negocio] Nueva solicitud de ${solicitudObj.getEstablecimiento()}: ${solicitudObj.getProducto()} x${solicitudObj.getCantidad()}`);

        // 2. Persistir usando el Repositorio
        return await SolicitudRepository.crear({
            establecimiento: solicitudObj.getEstablecimiento(),
            producto: solicitudObj.getProducto(),
            cantidad: solicitudObj.getCantidad(),
            detalle: solicitudObj.getDetalle()
        });
    }

    // DAEM ve todas las solicitudes; cada establecimiento solo las suyas
    async listar(establecimiento) {
        if (!establecimiento || String(establecimiento).trim().length < 3) {
            throw new Error('Debe indicar el establecimiento que consulta.');
        }
        const esDAEM = this.esDAEM(establecimiento);
        return await SolicitudRepository.listar(esDAEM ? null : String(establecimiento).trim());
    }

    // Solo DAEM cambia el estado. Los estados "En espera" y "Rechazada" exigen
    // un comentario explicativo, que se entrega al establecimiento como chat personal.
    async cambiarEstado(id, nuevoEstado, comentario, solicitante) {
        if (!this.esDAEM(solicitante)) {
            throw new Error('Regla de negocio: solo DAEM puede cambiar el estado de una solicitud.');
        }
        // El comentario esta disponible en TODOS los estados; solo es obligatorio
        // al rechazar, donde debe explicarse el motivo al establecimiento
        if (nuevoEstado === 'rechazada') {
            const texto = String(comentario ?? '').trim();
            if (texto.length < 4) {
                throw new Error('Para rechazar la solicitud debes escribir el motivo en el comentario.');
            }
        }

        const almacenada = await SolicitudRepository.obtenerPorId(id);
        if (!almacenada) {
            throw new Error('La solicitud no existe.');
        }

        // 1. Validar la transicion con la maquina de estados del dominio
        const solicitudObj = new Solicitud(
            almacenada._id,
            almacenada.establecimiento,
            almacenada.producto,
            almacenada.cantidad,
            almacenada.detalle,
            almacenada.estado,
            almacenada.createdAt
        );
        solicitudObj.cambiarEstado(nuevoEstado);

        // 2. Persistir el nuevo estado
        const actualizada = await SolicitudRepository.actualizarEstado(id, nuevoEstado);

        // 3. Generar automaticamente el mensaje de chat personal para el establecimiento
        const textoComentario = String(comentario ?? '').trim();
        const textoMensaje = `[Su solicitud paso a estado: ${ETIQUETAS_ESTADO[nuevoEstado]}] ${textoComentario}`;
        const mensajeObj = new MensajeChat(id, 'DAEM', textoMensaje, 'estado');
        const mensaje = await MensajeRepository.crear({
            solicitudId: id,
            autor: mensajeObj.autor,
            texto: mensajeObj.texto,
            tipo: mensajeObj.tipo
        });

        console.log(`[Logica de Negocio] Solicitud ${id}: estado -> ${nuevoEstado}. Aviso enviado por chat a ${actualizada.establecimiento}.`);

        return { solicitud: actualizada, mensaje };
    }

    // Chat personal de una solicitud: solo participan DAEM y el establecimiento dueño
    async enviarMensaje(solicitudId, autor, texto) {
        const almacenada = await SolicitudRepository.obtenerPorId(solicitudId);
        if (!almacenada) {
            throw new Error('La solicitud no existe.');
        }

        const autorLimpio = String(autor ?? '').trim();
        if (autorLimpio !== 'DAEM' && autorLimpio.toUpperCase() !== String(almacenada.establecimiento).trim().toUpperCase()) {
            throw new Error('Este chat es personal: solo DAEM y el establecimiento que realizo la solicitud pueden participar.');
        }

        const mensajeObj = new MensajeChat(solicitudId, autorLimpio, texto);
        return await MensajeRepository.crear({
            solicitudId: solicitudId,
            autor: mensajeObj.autor,
            texto: mensajeObj.texto,
            tipo: mensajeObj.tipo
        });
    }

    async listarMensajes(solicitudId, solicitante) {
        const almacenada = await SolicitudRepository.obtenerPorId(solicitudId);
        if (!almacenada) {
            throw new Error('La solicitud no existe.');
        }
        const solicitanteLimpio = String(solicitante ?? '').trim();
        if (solicitanteLimpio !== 'DAEM' && solicitanteLimpio.toUpperCase() !== String(almacenada.establecimiento).trim().toUpperCase()) {
            throw new Error('Este chat es personal: solo DAEM y el establecimiento que realizo la solicitud pueden verlo.');
        }
        return await MensajeRepository.listarPorSolicitud(solicitudId);
    }
}

module.exports = new SolicitudService();
