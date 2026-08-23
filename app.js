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
