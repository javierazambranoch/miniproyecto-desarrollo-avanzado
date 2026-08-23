const ReservaModel = require('./ReservaModel');

class ReservaRepository {
    async crear(datosReserva) {
        try {
            const nuevaReserva = new ReservaModel(datosReserva);
            return await nuevaReserva.save();
        } catch (error) {
            throw new Error(`Error al crear la reserva en la BD: ${error.message}`);
        }
    }

    async listarTodas() {
        try {
            return await ReservaModel.find().sort({ createdAt: -1 });
        } catch (error) {
            throw new Error(`Error al obtener las reservas de la BD: ${error.message}`);
        }
    }
}

module.exports = new ReservaRepository();
