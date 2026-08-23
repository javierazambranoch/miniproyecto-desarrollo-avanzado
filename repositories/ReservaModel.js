const mongoose = require('mongoose');

const ReservaSchema = new mongoose.Schema({
    tipo: {
        type: String,
        required: true,
        enum: ['mantenimiento', 'reparacion']
    },
    fecha: { type: String, required: true },
    hora: { type: String, required: true },
    cliente: {
        nombre: { type: String, required: true },
        rut: { type: String, required: true },
        telefono: { type: String, required: true }
    },
    // Campos especificos dependiendo del tipo
    equipo: { type: String, required: true },
    tipoMantenimiento: { type: String }, // preventivo, correctivo (solo si tipo='mantenimiento')
    sintoma: { type: String } // descripcion del problema (solo si tipo='reparacion')
}, {
    timestamps: true
});

module.exports = mongoose.model('Reserva', ReservaSchema);

