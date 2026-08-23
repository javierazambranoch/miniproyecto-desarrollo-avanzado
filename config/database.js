const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Conectado: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error de conexion MongoDB: ${error.message}`);
        // No detenemos el servidor si la base de datos no conecta inicialmente
        // para permitir que la aplicacion siga corriendo (segun requerimiento de la nota de evaluacion)
        console.log("Asegurate de configurar MONGO_URI en el archivo .env");
    }
};

module.exports = connectDB;

