const mongoose = require('mongoose');
const MensajeModel = require('./MensajeModel');

// Respaldo en memoria para el chat de cada solicitud
const mensajesEnMemoria = [];
let contadorMemoria = 1;

class MensajeRepository {

    conectado() {
        return mongoose.connection.readyState === 1;
    }

    crearEnMemoria(datosMensaje) {
        const mensaje = Object.assign({
            _id: 'MEM-M' + String(contadorMemoria++).padStart(4, '0'),
            tipo: 'texto',
            createdAt: new Date().toISOString()
        }, datosMensaje);
        mensajesEnMemoria.push(mensaje);
        console.warn('[Repositorio] Mensaje guardado en MEMORIA (MongoDB no disponible)');
        return mensaje;
    }

    listarEnMemoria(solicitudId) {
        return mensajesEnMemoria
            .filter(m => m.solicitudId === solicitudId)
            .slice()
            .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    }

    async crear(datosMensaje) {
        if (!this.conectado()) {
            return this.crearEnMemoria(datosMensaje);
        }
        try {
            const nuevoMensaje = new MensajeModel(datosMensaje);
            return await nuevoMensaje.save();
        } catch (error) {
            throw new Error(`Error al guardar el mensaje en la BD: ${error.message}`);
        }
    }

    // Conversacion completa de una solicitud, ordenada del mas antiguo al mas reciente
    async listarPorSolicitud(solicitudId) {
        if (!this.conectado()) {
            return this.listarEnMemoria(solicitudId);
        }
        try {
            return await MensajeModel.find({ solicitudId: String(solicitudId) }).sort({ createdAt: 1 });
        } catch (error) {
            throw new Error(`Error al obtener los mensajes de la BD: ${error.message}`);
        }
    }
}

module.exports = new MensajeRepository();
