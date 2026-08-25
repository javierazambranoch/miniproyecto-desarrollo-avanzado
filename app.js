const form = document.getElementById('reserva-form');
const tipoSelect = document.getElementById('tipo');
const extraMantenimiento = document.getElementById('extra-mantenimiento');
const extraReparacion = document.getElementById('extra-reparacion');
const btnActualizar = document.getElementById('btn-actualizar');
const listaReservas = document.getElementById('lista-reservas');
const divMensaje = document.getElementById('mensaje');
const contador = document.getElementById('contador');

// Mostrar y/o ocultar campos segun tipo de reserva
tipoSelect.addEventListener('change', (e) => {
    const tipo = e.target.value;
    if (tipo === 'mantenimiento') {
        extraMantenimiento.classList.remove('hidden');
        extraReparacion.classList.add('hidden');
    } else if (tipo === 'reparacion') {
        extraReparacion.classList.remove('hidden');
        extraMantenimiento.classList.add('hidden');
    } else {
        extraMantenimiento.classList.add('hidden');
        extraReparacion.classList.add('hidden');
    }
});

// Enviar formulario
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        cliente: {
            nombre: document.getElementById('nombre').value,
            telefono: document.getElementById('telefono').value,
            rut: document.getElementById('rut').value
        },
        equipo: document.getElementById('equipo').value,
        fecha: document.getElementById('fecha').value,
        hora: document.getElementById('hora').value,
        tipo: document.getElementById('tipo').value
    };

    if (datos.tipo === 'mantenimiento') {
        datos.tipoMantenimiento = document.getElementById('tipoMantenimiento').value;
    } else if (datos.tipo === 'reparacion') {
        datos.sintoma = document.getElementById('sintoma').value;
    }

    try {
        const res = await fetch('/api/reservas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const data = await res.json();

        if (data.success) {
            mostrarMensaje(`Reserva creada con exito. Duracion estimada: ${data.data.duracionEstimada} horas.`, 'success');
            form.reset();
            extraMantenimiento.classList.add('hidden');
            extraReparacion.classList.add('hidden');
            cargarReservas();
        } else {
            mostrarMensaje(data.message, 'error');
        }
    } catch (error) {
        mostrarMensaje('Error de conexion con el servidor', 'error');
    }
});

function mostrarMensaje(texto, tipo) {
    divMensaje.textContent = texto;
    divMensaje.className = tipo;
    setTimeout(() => {
        divMensaje.textContent = '';
        divMensaje.className = '';
    }, 6000);
}

// Formatea "2026-08-30" como "30/08/2026"
function formatearFecha(fechaISO) {
    const [anio, mes, dia] = fechaISO.split('-');
    return `${dia}/${mes}/${anio}`;
}

// Cargar reservas
async function cargarReservas() {
    try {
        listaReservas.innerHTML = '<p class="vacio">Cargando...</p>';
        const res = await fetch('/api/reservas');
        const data = await res.json();

        if (data.success) {
            listaReservas.innerHTML = '';
            contador.textContent = `(${data.data.length})`;

            if (data.data.length === 0) {
                listaReservas.innerHTML = '<p class="vacio">No hay reservas registradas todavia.</p>';
                return;
            }

            data.data.forEach(reserva => {
                const card = document.createElement('article');
                card.className = 'reserva-card ' + reserva.tipo;

                const detalleExtra = reserva.tipo === 'mantenimiento'
                    ? `<div><strong>Mantenimiento:</strong> ${reserva.tipoMantenimiento}</div>`
                    : `<div><strong>Sintoma:</strong> ${reserva.sintoma}</div>`;

                card.innerHTML = `
                    <div class="reserva-head">
                        <span class="badge">${reserva.tipo.toUpperCase()}</span>
                        <span class="ticket">#${reserva._id.slice(-6)}</span>
                    </div>
                    <div class="reserva-info">
                        <div><strong>Cliente:</strong> ${reserva.cliente.nombre} &middot; RUT ${reserva.cliente.rut || '--'} &middot; Tel: ${reserva.cliente.telefono}</div>
                        <div><strong>Equipo:</strong> ${reserva.equipo}</div>
                        <div><strong>Fecha:</strong> ${formatearFecha(reserva.fecha)} a las ${reserva.hora} hrs</div>
                        ${detalleExtra}
                    </div>
                `;
                listaReservas.appendChild(card);
            });
        }
    } catch (error) {
        listaReservas.innerHTML = '<p class="vacio error">Error al cargar las reservas.</p>';
    }
}

btnActualizar.addEventListener('click', cargarReservas);

// Cargar al inicio
cargarReservas();

// ============================================================
// Calendario de eventos (agenda por establecimiento + DAEM)
// ============================================================

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const inputFechaEvento = document.getElementById('evento-fecha');
const calEstablecimiento = document.getElementById('cal-establecimiento');
const calAvisoSesion = document.getElementById('cal-aviso-sesion');
const extraAlcance = document.getElementById('extra-alcance');
const selAlcance = document.getElementById('evento-alcance');
const btnCalPrev = document.getElementById('cal-prev');
const btnCalNext = document.getElementById('cal-next');
const calTituloMes = document.getElementById('cal-titulo-mes');
const calDias = document.getElementById('cal-dias');
const eventoForm = document.getElementById('evento-form');
const mensajeEvento = document.getElementById('mensaje-evento');
const listaEventosDia = document.getElementById('lista-eventos-dia');
const tituloDiaSeleccionado = document.getElementById('titulo-dia-seleccionado');

let calMes = new Date().getMonth();
let calAnio = new Date().getFullYear();
let fechaSeleccionada = null;
let eventosCache = [];

function fechaISO(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function hoyISO() {
    return fechaISO(new Date());
}

fechaSeleccionada = hoyISO();
inputFechaEvento.min = hoyISO();
inputFechaEvento.value = fechaSeleccionada;

function establecerAvisoSesion() {
    const esDAEM = calEstablecimiento.value.toUpperCase() === 'DAEM';
    // Solo DAEM elige visibilidad: publico para todos o agenda privada propia
    extraAlcance.classList.toggle('hidden', !esDAEM);
    calAvisoSesion.textContent = esDAEM
        ? 'Eliges si publicas para TODOS o lo guardas solo en tu agenda'
        : 'Registras eventos en tu agenda privada';
}

function renderizarCalendario() {
    calTituloMes.textContent = `${MESES[calMes]} ${calAnio}`;
    calDias.innerHTML = '';

    // Desplazamiento para que la semana parta el lunes
    let desplazamiento = new Date(calAnio, calMes, 1).getDay() - 1;
    if (desplazamiento < 0) desplazamiento = 6;

    for (let i = 0; i < desplazamiento; i++) {
        const celda = document.createElement('span');
        celda.className = 'cal-celda vacia';
        calDias.appendChild(celda);
    }

    const diasDelMes = new Date(calAnio, calMes + 1, 0).getDate();

    for (let dia = 1; dia <= diasDelMes; dia++) {
        const iso = `${calAnio}-${String(calMes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
        const celda = document.createElement('button');
        celda.type = 'button';
        celda.className = 'cal-celda';
        celda.textContent = dia;

        if (iso === hoyISO()) celda.classList.add('hoy');
        if (iso === fechaSeleccionada) celda.classList.add('seleccionado');

        const delDia = eventosCache.filter(ev => ev.fecha === iso);
        if (delDia.some(ev => ev.tipo === 'daem')) celda.classList.add('tiene-daem');
        if (delDia.some(ev => ev.tipo === 'agenda')) celda.classList.add('tiene-agenda');

        celda.addEventListener('click', () => seleccionarDia(iso));
        calDias.appendChild(celda);
    }
}

function seleccionarDia(iso) {
    fechaSeleccionada = iso;
    inputFechaEvento.value = iso;
    renderizarCalendario();
    mostrarEventosDia();
}

function mostrarEventosDia() {
    const sesion = calEstablecimiento.value;
    const delDia = eventosCache
        .filter(ev => ev.fecha === fechaSeleccionada)
        .slice()
        .sort((a, b) => a.hora.localeCompare(b.hora));

    tituloDiaSeleccionado.textContent = `Eventos del ${formatearFecha(fechaSeleccionada)}`;
    listaEventosDia.innerHTML = '';

    if (delDia.length === 0) {
        listaEventosDia.innerHTML = '<p class="vacio">Sin eventos para este dia.</p>';
        return;
    }

    delDia.forEach(evento => {
        const esPropio = evento.establecimiento === sesion;
        const card = document.createElement('article');
        card.className = 'evento-card ' + evento.tipo;

        const origen = evento.tipo === 'daem'
            ? '<span class="badge">DAEM &middot; todos</span>'
            : `<span class="badge">${evento.establecimiento}</span>`;

        card.innerHTML = `
            <div class="reserva-head">
                ${origen}
                <span class="ticket">${evento.hora} hrs</span>
            </div>
            <div class="reserva-info">
                <div><strong>${evento.titulo}</strong></div>
                ${evento.descripcion ? `<div>${evento.descripcion}</div>` : ''}
                <div><strong>Organiza:</strong> ${evento.establecimiento}${esPropio ? ' (tu agenda)' : ''}</div>
            </div>
        `;

        if (esPropio) {
            const btnEliminar = document.createElement('button');
            btnEliminar.className = 'btn-secondary btn-eliminar-evento';
            btnEliminar.textContent = 'Eliminar';
            btnEliminar.addEventListener('click', () => eliminarEvento(evento._id));
            card.appendChild(btnEliminar);
        }

        listaEventosDia.appendChild(card);
    });
}

function mostrarMensajeEvento(texto, tipo) {
    mensajeEvento.textContent = texto;
    mensajeEvento.className = tipo;
    setTimeout(() => {
        mensajeEvento.textContent = '';
        mensajeEvento.className = '';
    }, 6000);
}

async function cargarEventos() {
    try {
        listaEventosDia.innerHTML = '<p class="vacio">Cargando...</p>';
        const res = await fetch(`/api/eventos?establecimiento=${encodeURIComponent(calEstablecimiento.value)}`);
        const data = await res.json();

        if (data.success) {
            eventosCache = data.data;
            renderizarCalendario();
            mostrarEventosDia();
        } else {
            mostrarMensajeEvento(data.message, 'error');
        }
    } catch (error) {
        listaEventosDia.innerHTML = '<p class="vacio error">Error al cargar los eventos.</p>';
    }
}

eventoForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        titulo: document.getElementById('evento-titulo').value,
        descripcion: document.getElementById('evento-descripcion').value,
        fecha: inputFechaEvento.value,
        hora: document.getElementById('evento-hora').value,
        establecimiento: calEstablecimiento.value
    };

    // DAEM define el alcance; el resto de establecimientos siempre agenda privada
    if (calEstablecimiento.value.toUpperCase() === 'DAEM') {
        datos.tipo = selAlcance.value;
    }

    try {
        const res = await fetch('/api/eventos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const data = await res.json();

        if (data.success) {
            const alcance = data.data.tipo === 'daem'
                ? 'visible para todos los establecimientos.'
                : 'guardado en tu agenda privada.';
            mostrarMensajeEvento(`Evento registrado y ${alcance}`, 'success');
            eventoForm.reset();
            inputFechaEvento.value = fechaSeleccionada;
            cargarEventos();
        } else {
            mostrarMensajeEvento(data.message, 'error');
        }
    } catch (error) {
        mostrarMensajeEvento('Error de conexion con el servidor', 'error');
    }
});

async function eliminarEvento(id) {
    try {
        const res = await fetch(`/api/eventos/${encodeURIComponent(id)}?establecimiento=${encodeURIComponent(calEstablecimiento.value)}`, {
            method: 'DELETE'
        });
        const data = await res.json();
        if (data.success) {
            mostrarMensajeEvento('Evento eliminado de la agenda.', 'success');
        } else {
            mostrarMensajeEvento(data.message, 'error');
        }
        cargarEventos();
    } catch (error) {
        mostrarMensajeEvento('Error de conexion con el servidor', 'error');
    }
}

btnCalPrev.addEventListener('click', () => {
    calMes--;
    if (calMes < 0) { calMes = 11; calAnio--; }
    renderizarCalendario();
});

btnCalNext.addEventListener('click', () => {
    calMes++;
    if (calMes > 11) { calMes = 0; calAnio++; }
    renderizarCalendario();
});

calEstablecimiento.addEventListener('change', () => {
    aplicarSesion();
    cargarEventos();
    cargarSolicitudes();
});

// Iniciar calendario
establecerAvisoSesion();
renderizarCalendario();
cargarEventos();

// ============================================================
// Solicitudes de productos al DAEM + chat personal
// ============================================================

const ETIQUETAS_ESTADO_UI = {
    pendiente: 'Pendiente',
    en_espera: 'En espera',
    aprobada: 'Aprobada',
    rechazada: 'Rechazada'
};

// Espejo de las transiciones validas del dominio (aprobada/rechazada son finales)
const TRANSICIONES_UI = {
    pendiente: ['en_espera', 'aprobada', 'rechazada'],
    en_espera: ['pendiente', 'aprobada', 'rechazada'],
    aprobada: [],
    rechazada: []
};

const solicitudForm = document.getElementById('solicitud-form');
const mensajeSolicitud = document.getElementById('mensaje-solicitud');
const listaSolicitudes = document.getElementById('lista-solicitudes');
const contadorSolicitudes = document.getElementById('contador-solicitudes');
const btnActualizarSolicitudes = document.getElementById('btn-actualizar-solicitudes');
const solFormBox = document.getElementById('sol-form-box');
const chatTitulo = document.getElementById('chat-titulo');
const chatSubtitulo = document.getElementById('chat-subtitulo');
const chatMensajes = document.getElementById('chat-mensajes');
const chatForm = document.getElementById('chat-form');
const chatTexto = document.getElementById('chat-texto');

let solicitudesCache = [];
let solicitudSeleccionadaId = null;

function esSesionDAEM() {
    return calEstablecimiento.value.toUpperCase() === 'DAEM';
}

function formatearHora(iso) {
    const fecha = new Date(iso);
    if (isNaN(fecha.getTime())) return '';
    return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')} ${fecha.getDate()}/${String(fecha.getMonth() + 1).padStart(2, '0')}`;
}

// El comentario es opcional en todos los estados; solo el rechazo exige motivo
function placeholderComentario(estado) {
    return estado === 'rechazada'
        ? 'Motivo del rechazo (obligatorio)'
        : 'Comentario para el establecimiento (opcional)';
}

function mostrarMensajeSolicitud(texto, tipo) {
    mensajeSolicitud.textContent = texto;
    mensajeSolicitud.className = tipo;
    setTimeout(() => {
        mensajeSolicitud.textContent = '';
        mensajeSolicitud.className = '';
    }, 6000);
}

async function cargarSolicitudes() {
    try {
        listaSolicitudes.innerHTML = '<p class="vacio">Cargando...</p>';
        const res = await fetch(`/api/solicitudes?establecimiento=${encodeURIComponent(calEstablecimiento.value)}`);
        const data = await res.json();

        if (data.success) {
            solicitudesCache = data.data;
            renderizarSolicitudes();
        } else {
            listaSolicitudes.innerHTML = `<p class="vacio error">${data.message}</p>`;
        }
    } catch (error) {
        listaSolicitudes.innerHTML = '<p class="vacio error">Error al cargar las solicitudes.</p>';
    }
}

function renderizarSolicitudes() {
    listaSolicitudes.innerHTML = '';
    contadorSolicitudes.textContent = `(${solicitudesCache.length})`;

    if (solicitudesCache.length === 0) {
        listaSolicitudes.innerHTML = '<p class="vacio">No hay solicitudes registradas.</p>';
        return;
    }

    const daem = esSesionDAEM();

    solicitudesCache.forEach(solicitud => {
        const card = document.createElement('article');
        card.className = `solicitud-card estado-${solicitud.estado}`;
        card.dataset.id = solicitud._id;

        const transiciones = daem ? (TRANSICIONES_UI[solicitud.estado] || []) : [];
        const opcionesEstado = transiciones
            .map(e => `<option value="${e}">${ETIQUETAS_ESTADO_UI[e]}</option>`)
            .join('');

        card.innerHTML = `
            <div class="reserva-head">
                <span class="badge">${ETIQUETAS_ESTADO_UI[solicitud.estado]}</span>
                <span class="ticket">#${String(solicitud._id).slice(-6)}</span>
            </div>
            <div class="reserva-info">
                <div><strong>Producto:</strong> ${solicitud.producto} x${solicitud.cantidad}</div>
                ${daem ? `<div><strong>Establecimiento:</strong> ${solicitud.establecimiento}</div>` : ''}
                ${solicitud.detalle ? `<div><strong>Detalle:</strong> ${solicitud.detalle}</div>` : ''}
                <div><strong>Creada:</strong> ${formatearHora(solicitud.createdAt)}</div>
            </div>
        `;

        // Panel de gestion de estado (solo para DAEM y estados no finales)
        if (daem && opcionesEstado) {
            const primerEstado = TRANSICIONES_UI[solicitud.estado][0];
            const gestion = document.createElement('div');
            gestion.className = 'sol-gestion';
            gestion.innerHTML = `
                <select class="sol-nuevo-estado">${opcionesEstado}</select>
                <input type="text" class="sol-comentario" placeholder="${placeholderComentario(primerEstado)}">
                <button type="button" class="btn-secondary btn-guardar-estado">Guardar estado</button>
            `;
            card.appendChild(gestion);
        } else if (daem) {
            const cerrada = document.createElement('p');
            cerrada.className = 'sol-cerrada';
            cerrada.textContent = 'Solicitud finalizada: su estado ya no puede modificarse.';
            card.appendChild(cerrada);
        }

        const btnChat = document.createElement('button');
        btnChat.type = 'button';
        btnChat.className = 'btn-secondary btn-abrir-chat';
        btnChat.textContent = 'Abrir chat personal';
        card.appendChild(btnChat);

        listaSolicitudes.appendChild(card);
    });
}

// Al cambiar el estado seleccionado, se ajusta el aviso del comentario
listaSolicitudes.addEventListener('change', (e) => {
    if (e.target.classList.contains('sol-nuevo-estado')) {
        const card = e.target.closest('.solicitud-card');
        const input = card.querySelector('.sol-comentario');
        input.placeholder = placeholderComentario(e.target.value);
    }
});

listaSolicitudes.addEventListener('click', async (e) => {
    const card = e.target.closest('.solicitud-card');
    if (!card) return;
    const id = card.dataset.id;

    // Abrir el chat personal de esta solicitud
    if (e.target.classList.contains('btn-abrir-chat')) {
        seleccionarSolicitud(id);
        return;
    }

    // Guardar nuevo estado con comentario (solo visible para DAEM)
    if (e.target.classList.contains('btn-guardar-estado')) {
        const nuevoEstado = card.querySelector('.sol-nuevo-estado').value;
        const comentario = card.querySelector('.sol-comentario').value;
        try {
            const res = await fetch(`/api/solicitudes/${encodeURIComponent(id)}/estado`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    estado: nuevoEstado,
                    comentario: comentario,
                    establecimiento: calEstablecimiento.value
                })
            });
            const data = await res.json();
            if (data.success) {
                mostrarMensajeSolicitud(`Solicitud actualizada a "${ETIQUETAS_ESTADO_UI[nuevoEstado]}" y aviso enviado por chat al establecimiento.`, 'success');
                cargarSolicitudes();
                if (solicitudSeleccionadaId === id) cargarChat();
            } else {
                mostrarMensajeSolicitud(data.message, 'error');
            }
        } catch (error) {
            mostrarMensajeSolicitud('Error de conexion con el servidor', 'error');
        }
    }
});

function seleccionarSolicitud(id) {
    solicitudSeleccionadaId = id;
    listaSolicitudes.querySelectorAll('.solicitud-card').forEach(c => {
        c.classList.toggle('seleccionada', c.dataset.id === id);
    });
    chatMensajes.classList.remove('hidden');
    chatForm.classList.remove('hidden');
    cargarChat();
}

async function cargarChat() {
    if (!solicitudSeleccionadaId) return;
    try {
        const res = await fetch(`/api/solicitudes/${encodeURIComponent(solicitudSeleccionadaId)}/mensajes?establecimiento=${encodeURIComponent(calEstablecimiento.value)}`);
        const data = await res.json();

        if (!data.success) {
            chatTitulo.textContent = 'Chat de la solicitud';
            chatSubtitulo.textContent = data.message;
            return;
        }

        const solicitud = solicitudesCache.find(s => s._id === solicitudSeleccionadaId);
        chatTitulo.textContent = solicitud
            ? `Chat: ${solicitud.producto}`
            : 'Chat de la solicitud';
        chatSubtitulo.textContent = solicitud
            ? `${solicitud.establecimiento} - Estado: ${ETIQUETAS_ESTADO_UI[solicitud.estado]}`
            : '';

        const sesion = calEstablecimiento.value;
        chatMensajes.innerHTML = '';
        data.data.forEach(mensaje => {
            const burbuja = document.createElement('div');
            if (mensaje.tipo === 'estado') {
                burbuja.className = 'mensaje-estado';
            } else {
                burbuja.className = `burbuja ${mensaje.autor === sesion ? 'mia' : 'otra'}`;
            }
            burbuja.innerHTML = `
                <span class="autor">${mensaje.autor} - ${formatearHora(mensaje.createdAt)}</span>
                <span>${mensaje.texto}</span>
            `;
            chatMensajes.appendChild(burbuja);
        });

        if (data.data.length === 0) {
            chatMensajes.innerHTML = '<p class="vacio">Aun no hay mensajes en esta conversacion.</p>';
        }

        chatMensajes.scrollTop = chatMensajes.scrollHeight;
    } catch (error) {
        chatSubtitulo.textContent = 'Error al cargar los mensajes.';
    }
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!solicitudSeleccionadaId) return;

    try {
        const res = await fetch(`/api/solicitudes/${encodeURIComponent(solicitudSeleccionadaId)}/mensajes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                autor: calEstablecimiento.value,
                texto: chatTexto.value
            })
        });
        const data = await res.json();
        if (data.success) {
            chatTexto.value = '';
            cargarChat();
        }
    } catch (error) {
        chatSubtitulo.textContent = 'Error al enviar el mensaje.';
    }
});

solicitudForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        establecimiento: calEstablecimiento.value,
        producto: document.getElementById('sol-producto').value,
        cantidad: Number(document.getElementById('sol-cantidad').value),
        detalle: document.getElementById('sol-detalle').value
    };

    try {
        const res = await fetch('/api/solicitudes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const data = await res.json();
        if (data.success) {
            mostrarMensajeSolicitud('Solicitud enviada al DAEM con exito.', 'success');
            solicitudForm.reset();
            document.getElementById('sol-cantidad').value = 1;
            cargarSolicitudes();
        } else {
            mostrarMensajeSolicitud(data.message, 'error');
        }
    } catch (error) {
        mostrarMensajeSolicitud('Error de conexion con el servidor', 'error');
    }
});

btnActualizarSolicitudes.addEventListener('click', () => {
    cargarSolicitudes();
    if (solicitudSeleccionadaId) cargarChat();
});

// Aplica la sesion elegida: avisos, visibilidad de formularios y reinicio del chat
function aplicarSesion() {
    establecerAvisoSesion();
    solFormBox.classList.toggle('hidden', esSesionDAEM());
    solicitudSeleccionadaId = null;
    chatMensajes.classList.add('hidden');
    chatForm.classList.add('hidden');
    chatTitulo.textContent = 'Chat de la solicitud';
    chatSubtitulo.textContent = 'Selecciona una solicitud para ver su conversacion personal con el establecimiento.';
}

// Iniciar solicitudes
aplicarSesion();
cargarSolicitudes();
