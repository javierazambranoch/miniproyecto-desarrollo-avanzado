const mongoose = require('mongoose');
const ReservaModel = require('./ReservaModel');

// Respaldo en memoria: si MongoDB no esta disponible (sin .env, sin internet o
// red que bloquee el puerto 27017), la API sigue funcionando de forma simulada.
const reservasEnMemoria = [];
let contadorMemoria = 1;

class ReservaRepository {

    conectado() {
        return mongoose.connection.readyState === 1;
    }

    crearEnMemoria(datosReserva) {
        const reserva = Object.assign({ _id: 'MEM-' + String(contadorMemoria++).padStart(4, '0') }, datosReserva);
        reservasEnMemoria.push(reserva);
        console.warn('[Repositorio] Reserva guardada en MEMORIA (MongoDB no disponible)');
        return reserva;
    }

    listarEnMemoria() {
        console.warn('[Repositorio] Listado servido desde MEMORIA (MongoDB no disponible)');
        return reservasEnMemoria.slice().reverse();
    }

    async crear(datosReserva) {
        if (!this.conectado()) {
            return this.crearEnMemoria(datosReserva);
        }
        try {
            const nuevaReserva = new ReservaModel(datosReserva);
            return await nuevaReserva.save();
        } catch (error) {
            throw new Error(`Error al crear la reserva en la BD: ${error.message}`);
        }
    }

    async listarTodas() {
        if (!this.conectado()) {
            return this.listarEnMemoria();
        }
        try {
            return await ReservaModel.find().sort({ createdAt: -1 });
        } catch (error) {
            throw new Error(`Error al obtener las reservas de la BD: ${error.message}`);
        }
    }
}

module.exports = new ReservaRepository();
