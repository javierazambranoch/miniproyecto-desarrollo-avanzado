const mongoose = require('mongoose');

// El id de la solicitud se guarda como String para ser compatible con el
// modo memoria (ids tipo MEM-S0001) y con MongoDB (ObjectId como texto)
const MensajeSchema = new mongoose.Schema({
    solicitudId: { type: String, required: true },
    autor: { type: String, required: true }, // 'DAEM' o nombre del establecimiento
    texto: { type: String, required: true },
    // texto = mensaje del chat | estado = aviso automatico de cambio de estado
    tipo: {
        type: String,
        required: true,
        enum: ['texto', 'estado'],
        default: 'texto'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MensajeChat', MensajeSchema);
