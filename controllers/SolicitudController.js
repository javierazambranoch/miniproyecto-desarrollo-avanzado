const SolicitudService = require('../services/SolicitudService');

class SolicitudController {
    async crear(req, res) {
        try {
            const solicitud = await SolicitudService.crear(req.body);
            res.status(201).json({
                success: true,
                data: solicitud
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    async listar(req, res) {
        try {
            const solicitudes = await SolicitudService.listar(req.query.establecimiento);
            res.status(200).json({
                success: true,
                data: solicitudes
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    async cambiarEstado(req, res) {
        try {
            const resultado = await SolicitudService.cambiarEstado(
                req.params.id,
                req.body.estado,
                req.body.comentario,
                req.body.establecimiento
            );
            res.status(200).json({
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

    async listarMensajes(req, res) {
        try {
            const mensajes = await SolicitudService.listarMensajes(req.params.id, req.query.establecimiento);
            res.status(200).json({
                success: true,
                data: mensajes
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    async enviarMensaje(req, res) {
        try {
            const mensaje = await SolicitudService.enviarMensaje(
                req.params.id,
                req.body.autor,
                req.body.texto
            );
            res.status(201).json({
                success: true,
                data: mensaje
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new SolicitudController();
