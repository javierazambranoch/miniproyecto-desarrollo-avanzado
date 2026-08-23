const ReservaService = require('../services/ReservaService');

class ReservaController {
    async crearReserva(req, res) {
        try {
            const resultado = await ReservaService.agendarReserva(req.body);
            res.status(201).json({
                success: true,
                data: resultado
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    async obtenerReservas(req, res) {
        try {
            const reservas = await ReservaService.obtenerReservas();
            res.status(200).json({
                success: true,
                data: reservas
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new ReservaController();
