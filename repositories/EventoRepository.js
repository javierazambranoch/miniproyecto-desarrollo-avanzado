const mongoose = require('mongoose');
const EventoModel = require('./EventoModel');

// Respaldo en memoria: si MongoDB no esta disponible (sin .env, sin internet o
// red que bloquee el puerto 27017), la API sigue funcionando de forma simulada.
const eventosEnMemoria = [];
let contadorMemoria = 1;

class EventoRepository {

    conectado() {
        return mongoose.connection.readyState === 1;
    }

    crearEnMemoria(datosEvento) {
        const evento = Object.assign({ _id: 'MEM-E' + String(contadorMemoria++).padStart(4, '0') }, datosEvento);
        eventosEnMemoria.push(evento);
        console.warn('[Repositorio] Evento guardado en MEMORIA (MongoDB no disponible)');
        return evento;
    }

    listarVisiblesEnMemoria(establecimiento) {
        console.warn('[Repositorio] Listado de eventos servido desde MEMORIA (MongoDB no disponible)');
        return eventosEnMemoria
            .filter(e => e.tipo === 'daem' || e.establecimiento === establecimiento)
            .slice()
            .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    }

    eliminarEnMemoria(id, establecimiento) {
        const indice = eventosEnMemoria.findIndex(e => e._id === id && e.establecimiento === establecimiento);
        if (indice === -1) {
            return null;
        }
        return eventosEnMemoria.splice(indice, 1)[0];
    }

    async crear(datosEvento) {
        if (!this.conectado()) {
            return this.crearEnMemoria(datosEvento);
        }
        try {
            const nuevoEvento = new EventoModel(datosEvento);
            return await nuevoEvento.save();
        } catch (error) {
            throw new Error(`Error al crear el evento en la BD: ${error.message}`);
        }
    }

    // Devuelve los eventos publicos de DAEM mas la agenda privada del establecimiento
    async listarVisibles(establecimiento) {
        if (!this.conectado()) {
            return this.listarVisiblesEnMemoria(establecimiento);
        }
        try {
            return await EventoModel.find({
                $or: [
                    { tipo: 'daem' },
                    { establecimiento: establecimiento }
                ]
            }).sort({ fecha: 1, hora: 1 });
        } catch (error) {
            throw new Error(`Error al obtener los eventos de la BD: ${error.message}`);
        }
    }

    // Solo se puede eliminar un evento propio (los de DAEM solo los elimina DAEM)
    async eliminar(id, establecimiento) {
        if (!this.conectado()) {
            return this.eliminarEnMemoria(id, establecimiento);
        }
        try {
            return await EventoModel.findOneAndDelete({
                _id: id,
                establecimiento: establecimiento
            });
        } catch (error) {
            if (error.name === 'CastError') {
                return null; // id con formato invalido
            }
            throw new Error(`Error al eliminar el evento de la BD: ${error.message}`);
        }
    }
}

module.exports = new EventoRepository();
