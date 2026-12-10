const formulario = document.getElementById("formularioPedido");
const resultado = document.getElementById("resultado");

formulario.addEventListener("submit", registrarPedido);

function mostrarMensaje(contenido, esError = false) {
  resultado.replaceChildren();
  const mensaje = document.createElement("p");
  mensaje.textContent = contenido;
  resultado.append(mensaje);
  resultado.classList.remove("oculto");
  resultado.classList.toggle("error", esError);
}

function formatearMoneda(valor) {
  return valor.toLocaleString("es-PE", {
    style: "currency",
    currency: "PEN"
  });
}

function redondearMoneda(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function mostrarPedido(pedido) {
  resultado.replaceChildren();
  resultado.classList.remove("oculto", "error");

  const titulo = document.createElement("h2");
  titulo.textContent = "Pedido registrado";
  resultado.append(titulo);

  const detalles = [
    ["Cliente", pedido.cliente],
    ["Producto", pedido.producto],
    ["Cantidad", pedido.cantidad],
    ["Precio unitario", formatearMoneda(pedido.precioUnitario)],
    ["Subtotal", formatearMoneda(pedido.subtotal)],
    ["IGV (18%)", formatearMoneda(pedido.igv)],
    ["Total antes del descuento", formatearMoneda(pedido.totalAntesDescuento)],
    ["Descuento", formatearMoneda(pedido.descuento)],
    ["Total a pagar", formatearMoneda(pedido.total)]
  ];

  for (const [etiqueta, valor] of detalles) {
    const parrafo = document.createElement("p");
    const textoEtiqueta = document.createElement("strong");
    textoEtiqueta.textContent = `${etiqueta}: `;
    parrafo.append(textoEtiqueta, document.createTextNode(String(valor)));
    resultado.append(parrafo);
  }
}

function registrarPedido(evento) {
  evento.preventDefault();

  try {
    const cliente = document.getElementById("cliente").value.trim();
    const producto = document.getElementById("producto").value.trim();
    const cantidadIngresada = document.getElementById("cantidad").value.trim();
    const precioIngresado = document.getElementById("precioUnitario").value.trim();

    if (cliente === "" || producto === "" || cantidadIngresada === "" || precioIngresado === "") {
      throw new Error("Complete todos los campos del pedido.");
    }

    const cantidad = Number(cantidadIngresada);
    const precioUnitario = Number(precioIngresado);

    if (!Number.isFinite(cantidad) || !Number.isFinite(precioUnitario)) {
      throw new Error("La cantidad y el precio deben ser valores numéricos.");
    }

    if (cantidad <= 0 || precioUnitario <= 0) {
      throw new Error("La cantidad y el precio deben ser mayores que cero.");
    }

    const subtotal = redondearMoneda(cantidad * precioUnitario);
    const igv = redondearMoneda(subtotal * 0.18);
    const totalAntesDescuento = redondearMoneda(subtotal + igv);
    let descuento;

    if (totalAntesDescuento > 200) {
      descuento = redondearMoneda(totalAntesDescuento * 0.10);
    } else {
      descuento = 0;
    }

    const total = redondearMoneda(totalAntesDescuento - descuento);

    const pedido = {
      cliente,
      producto,
      cantidad,
      precioUnitario,
      subtotal: subtotal,
      igv: igv,
      totalAntesDescuento: totalAntesDescuento,
      descuento: descuento,
      total: total
    };

    mostrarPedido(pedido);
    console.log("Pedido registrado:", pedido);
    console.log("Pedido en formato JSON:", JSON.stringify(pedido, null, 2));
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "Ocurrió un error inesperado.";
    console.error("Error al registrar el pedido:", error);
    mostrarMensaje(`Error: ${mensaje}`, true);
  }
}