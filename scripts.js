//Función para calcular el factorial (n!)
function factorial(num) {
  if (num === 0 || num === 1) return 1;
  let res = 1;
  for (let i = 2; i <= num; i++) {
    if (res * i === Infinity) return Infinity;
    res *= i;
  }
  return res;
}

//Función para calcular Binomial (n, k)
function combinacion(n, k) {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;

  if (k > n / 2) k = n - k;

  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = res * (n - i + 1) / i;
  }
  return res;
}

//Función de Probabilidad Puntual P(X=k)
function probabilidadBinomial(n, k, p) {
  const q = 1 - p;
  const comb = combinacion(n, k);
  const prob = comb * Math.pow(p, k) * Math.pow(q, n - k);
  return prob;
}

function calcular() {
  //Validación de entradas
  const n = parseInt(document.getElementById("n").value);
  const p = parseFloat(document.getElementById("p").value);
  const k = parseInt(document.getElementById("k").value);
  const resultadoDiv = document.getElementById("resultado");
  const canvas = document.getElementById("grafico");
  const ctx = canvas.getContext("2d");

  //Muestra error si los campos no están completos.
  if (isNaN(n) || isNaN(p) || isNaN(k)) {
    resultadoDiv.innerHTML = "<p style='color: #ff7b72; font-weight: bold;'>Ingresa valores en todos los campos para calcular.</p>";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  if (p < 0 || p > 1 || k > n || n < 1 || k < 0) {
    resultadoDiv.innerHTML = "<p style='color: #ff7b72; font-weight: bold;'>Error: Ingresa valores válidos (0 ≤ p ≤ 1, k ≤ n, n ≥ 1).</p>";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  //Calcula todas las probabilidades binomiales (Opciones posibles)
  let resultados = [];
  let probAcumuladaHastaK = 0;

  for (let i = 0; i <= n; i++) {
    const pk = probabilidadBinomial(n, i, p);
    resultados.push({ x: i, pk });
    if (i <= k) {
      probAcumuladaHastaK += pk;
    }
  }

  //Cálculos Acumulada y Medidas Centrales/Dispersión
  const pkSeleccionado = probabilidadBinomial(n, k, p);

  const probAcumuladaHastaKMenosUno = k > 0 ? (probAcumuladaHastaK - pkSeleccionado) : 0;
  const probAlMenosK = 1 - probAcumuladaHastaKMenosUno;

  const q = 1 - p;
  const media = n * p; // μ = n*p
  const varianza = n * p * q; // σ² = n*p*q
  const desviacionTipica = Math.sqrt(varianza); // σ = sqrt(σ²)

  //Generación del Contenido HTML: Estadísticas Clave
  let estadisticasHtml = `
      <h2>Estadísticas Clave (n=${n}, p=${p})</h2>
      <div class="stats-grid">
          <div class="stat-box info">
              <p>Media:</p>
              <p class="value">${media.toFixed(3)}</p>
          </div>
          <div class="stat-box info">
              <p>Desviación Típica:</p>
              <p class="value">${desviacionTipica.toFixed(3)}</p>
          </div>
          <div class="stat-box success">
              <p>P(X ≤ ${k}) (A lo sumo ${k} éxitos):</p>
              <p class="value">${(probAcumuladaHastaK * 100).toFixed(4)}%</p>
          </div>
          <div class="stat-box success">
              <p>P(X ≥ ${k}) (Al menos ${k} éxitos):</p>
              <p class="value">${(probAlMenosK * 100).toFixed(4)}%</p>
          </div>
      </div>
  `;

  //Probabilidad Puntual y Tabla Completa
  let tabla = `
      ${estadisticasHtml}
      <hr style="border-color: #30363d; margin: 20px 0;">
      
      <h2>Probabilidad Puntual</h2>
      <p class="descripcion">Probabilidad de obtener exactamente <strong>${k}</strong> éxitos:</p>
      <div class="resultado-principal">
          <span class="etiqueta">P(X = ${k})</span>
          <span class="valor">${(pkSeleccionado * 100).toFixed(4)}%</span>
      </div>
      <p class="formula">
          Fórmula Puntual: <code>P(X=k) = (n,k) p<sup>k</sup> (1-p)<sup>n-k</sup></code>
      </p>
      
      <!-- Opciones de Probabilidad Posibles (Tabla Completa) -->
      <table>
          <tr><th>k (éxitos)</th><th>P(X = k)</th><th>P(X = k) %</th><th>P(X ≤ k) (Acumulada)</th></tr>
  `;

  let acumulado = 0;
  resultados.forEach(r => {
    acumulado += r.pk;
    const clase = r.x === k ? "destacado" : "";
    tabla += `
          <tr class="${clase}">
              <td>${r.x}</td>
              <td>${r.pk.toFixed(5)}</td>
              <td>${(r.pk * 100).toFixed(2)}%</td>
              <td>${acumulado.toFixed(5)}</td>
          </tr>`;
  });

  tabla += "</table>";
  resultadoDiv.innerHTML = tabla;

  //Grafica la distribución (Canvas)
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const maxProb = Math.max(...resultados.map(r => r.pk));
  const barWidth = canvas.width / (n + 1);
  const scale = (canvas.height - 50) / maxProb;

  resultados.forEach((r, i) => {
    const barHeight = r.pk * scale;
    ctx.fillStyle = (r.x === k) ? "#2ea043" : "#58a6ff";
    const xPos = i * barWidth + 5;
    const yPos = canvas.height - barHeight - 20;

    //Dibuja la barra
    ctx.fillRect(xPos, yPos, barWidth - 10, barHeight);

    //Etiqueta numérica sobre cada barra
    ctx.fillStyle = "#e6edf3";
    ctx.font = "11px Inter";
    const text = (r.pk * 100).toFixed(1) + "%";
    const textWidth = ctx.measureText(text).width;

    //Centra el texto
    const textX = xPos + (barWidth - 10) / 2 - textWidth / 2;
    let textY = yPos - 5;

    if (barHeight < 20) {
      textY = yPos - 10;
    }
    ctx.fillText(text, textX, textY);
  });

  //Ejes y etiquetas inferiores
  ctx.strokeStyle = "#f0f6fc";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - 20);
  ctx.lineTo(canvas.width, canvas.height - 20);
  ctx.stroke();

  ctx.fillStyle = "#e6edf3";
  ctx.font = "12px Inter";
  resultados.forEach((r, i) => {
    //Etiqueta el valor 'k' en el eje X
    ctx.fillText(r.x, i * barWidth + barWidth / 2 - 5, canvas.height - 5);
  });
}

//Función para limpiar campos y restablecer la vista inicial
function limpiarCampos() {
  document.getElementById("n").value = null;
  document.getElementById("k").value = null;
  document.getElementById("p").value = null;
  document.getElementById("resultado").innerHTML = `
      <p id="mensaje-inicial" class="descripcion">Ingresa los parámetros (n, k, p) y haz clic en Calcular.</p>
  `;
  const ctx = document.getElementById("grafico").getContext("2d");
  ctx.clearRect(0, 0, document.getElementById("grafico").width, document.getElementById("grafico").height);
}