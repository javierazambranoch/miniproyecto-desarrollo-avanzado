const mongoose = require('mongoose');
const SolicitudModel = require('./SolicitudModel');

// Respaldo en memoria: si MongoDB no esta disponible, la API sigue funcionando.
const solicitudesEnMemoria = [];
let contadorMemoria = 1;

class SolicitudRepository {

    conectado() {
        return mongoose.connection.readyState === 1;
    }

    crearEnMemoria(datosSolicitud) {
        const solicitud = Object.assign({
            _id: 'MEM-S' + String(contadorMemoria++).padStart(4, '0'),
            estado: 'pendiente',
            createdAt: new Date().toISOString()
        }, datosSolicitud);
        solicitudesEnMemoria.push(solicitud);
        console.warn('[Repositorio] Solicitud guardada en MEMORIA (MongoDB no disponible)');
        return solicitud;
    }

    listarEnMemoria(establecimiento) {
        console.warn('[Repositorio] Listado de solicitudes servido desde MEMORIA');
        const lista = establecimiento
            ? solicitudesEnMemoria.filter(s => s.establecimiento === establecimiento)
            : solicitudesEnMemoria.slice();
        return lista.slice().reverse(); // mas recientes primero
    }

    obtenerPorIdEnMemoria(id) {
        return solicitudesEnMemoria.find(s => s._id === id) || null;
    }

    async crear(datosSolicitud) {
        if (!this.conectado()) {
            return this.crearEnMemoria(datosSolicitud);
        }
        try {
            const nuevaSolicitud = new SolicitudModel(datosSolicitud);
            return await nuevaSolicitud.save();
        } catch (error) {
            throw new Error(`Error al crear la solicitud en la BD: ${error.message}`);
        }
    }

    // establecimiento = null significa "todas" (vista DAEM)
    async listar(establecimiento) {
        const filtro = establecimiento ? { establecimiento: establecimiento } : {};
        if (!this.conectado()) {
            return this.listarEnMemoria(establecimiento);
        }
        try {
            return await SolicitudModel.find(filtro).sort({ createdAt: -1 });
        } catch (error) {
            throw new Error(`Error al obtener las solicitudes de la BD: ${error.message}`);
        }
    }

    async obtenerPorId(id) {
        if (!this.conectado()) {
            return this.obtenerPorIdEnMemoria(id);
        }
        try {
            return await SolicitudModel.findById(id);
        } catch (error) {
            if (error.name === 'CastError') {
                return null; // id con formato invalido
            }
            throw new Error(`Error al buscar la solicitud en la BD: ${error.message}`);
        }
    }

    async actualizarEstado(id, nuevoEstado) {
        if (!this.conectado()) {
            const enMemoria = this.obtenerPorIdEnMemoria(id);
            if (enMemoria) {
                enMemoria.estado = nuevoEstado;
            }
            return enMemoria;
        }
        try {
            return await SolicitudModel.findByIdAndUpdate(id, { estado: nuevoEstado }, { new: true });
        } catch (error) {
            if (error.name === 'CastError') {
                return null;
            }
            throw new Error(`Error al actualizar el estado en la BD: ${error.message}`);
        }
    }
}

module.exports = new SolicitudRepository();
