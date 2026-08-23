const mongoose = require('mongoose');

const connectDB = async () => {
    // Si no hay cadena de conexion configurada, se informa y la aplicacion
    // continua con almacenamiento en memoria (ver repositories/ReservaRepository)
    if (!process.env.MONGO_URI) {
        console.warn('ADVERTENCIA: MONGO_URI no esta definida.');
        console.warn('La API funcionara con almacenamiento en MEMORIA (persistencia simulada).');
        console.warn('Para usar MongoDB Atlas, crea un archivo .env segun el README del proyecto.');
        return;
    }

    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 8000
        });
        console.log(`MongoDB Conectado: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error de conexion MongoDB: ${error.message}`);
        console.warn('La API funcionara con almacenamiento en MEMORIA (persistencia simulada).');
        console.warn('Verifica tu conexion a internet o que tu IP tenga acceso al cluster de Atlas.');
    }
};

module.exports = connectDB;
