class MensajeChat {
    constructor(solicitudId, autor, texto, tipo = 'texto') {
        // Encapsulamiento: los datos se asignan solo mediante setters con validacion
        this.setSolicitudId(solicitudId);
        this.setAutor(autor);
        this.setTexto(texto);
        this.setTipo(tipo);
        this.fecha = new Date().toISOString();
    }

    setSolicitudId(solicitudId) {
        if (!solicitudId || String(solicitudId).trim() === '') {
            throw new Error('Validacion [MensajeChat.solicitudId]: debe estar asociado a una solicitud.');
        }
        this.solicitudId = String(solicitudId);
    }

    setAutor(autor) {
        if (typeof autor !== 'string' || autor.trim().length < 3) {
            throw new Error('Validacion [MensajeChat.autor]: el autor del mensaje es obligatorio (DAEM o establecimiento).');
        }
        this.autor = autor.trim();
    }

    setTexto(texto) {
        if (typeof texto !== 'string' || texto.trim().length === 0) {
            throw new Error('Validacion [MensajeChat.texto]: el mensaje no puede estar vacio.');
        }
        this.texto = texto.trim();
    }

    setTipo(tipo) {
        if (!['texto', 'estado'].includes(tipo)) {
            throw new Error('Validacion [MensajeChat.tipo]: el tipo debe ser "texto" o "estado".');
        }
        this.tipo = tipo;
    }
}

module.exports = MensajeChat;
