const mongoose = require('mongoose');

const EventoSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    descripcion: { type: String, default: '' },
    fecha: { type: String, required: true },
    hora: { type: String, required: true },
    establecimiento: { type: String, required: true },
    // agenda = privado del establecimiento | daem = visible para todos
    tipo: {
        type: String,
        required: true,
        enum: ['agenda', 'daem']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Evento', EventoSchema);
