const express = require('express');
const router = express.Router();
const ReservaController = require('../controllers/ReservaController');

router.post('/', ReservaController.crearReserva);
router.get('/', ReservaController.obtenerReservas);

module.exports = router;
