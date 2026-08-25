const express = require('express');
const router = express.Router();
const SolicitudController = require('../controllers/SolicitudController');

router.post('/', SolicitudController.crear);
router.get('/', SolicitudController.listar);
router.patch('/:id/estado', SolicitudController.cambiarEstado);
router.get('/:id/mensajes', SolicitudController.listarMensajes);
router.post('/:id/mensajes', SolicitudController.enviarMensaje);

module.exports = router;
