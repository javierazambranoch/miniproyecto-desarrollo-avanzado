const mongoose = require('mongoose');

const SolicitudSchema = new mongoose.Schema({
    establecimiento: { type: String, required: true },
    producto: { type: String, required: true },
    cantidad: { type: Number, required: true, min: 1 },
    detalle: { type: String, default: '' },
    estado: {
        type: String,
        required: true,
        enum: ['pendiente', 'en_espera', 'aprobada', 'rechazada'],
        default: 'pendiente'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Solicitud', SolicitudSchema);
