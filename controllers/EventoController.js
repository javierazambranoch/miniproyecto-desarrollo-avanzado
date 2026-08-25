const EventoService = require('../services/EventoService');

class EventoController {
    async crearEvento(req, res) {
        try {
            const evento = await EventoService.registrarEvento(req.body);
            res.status(201).json({
                success: true,
                data: evento
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    async obtenerEventos(req, res) {
        try {
            const eventos = await EventoService.obtenerEventos(req.query.establecimiento);
            res.status(200).json({
                success: true,
                data: eventos
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    async eliminarEvento(req, res) {
        try {
            const eliminado = await EventoService.eliminarEvento(req.params.id, req.query.establecimiento);
            res.status(200).json({
                success: true,
                data: eliminado
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new EventoController();
