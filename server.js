require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');
const reservaRoutes = require('./routes/reservaRoutes');
const eventoRoutes = require('./routes/eventoRoutes');
const solicitudRoutes = require('./routes/solicitudRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Conectar a MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos del frontend sueltos
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/app.js', (req, res) => res.sendFile(path.join(__dirname, 'app.js')));
app.get('/style.css', (req, res) => res.sendFile(path.join(__dirname, 'style.css')));

// Rutas API
app.use('/api/reservas', reservaRoutes);
app.use('/api/eventos', eventoRoutes);
app.use('/api/solicitudes', solicitudRoutes);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

