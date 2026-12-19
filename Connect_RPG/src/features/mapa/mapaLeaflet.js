import L from "leaflet";
import "leaflet-routing-machine";
import { locaisRPG, calcularStatusReal } from "../../lib/locais";

// Reexportados para quem já importa do mapa
export { locaisRPG, calcularStatusReal };

// Estado do mapa montado no momento (recriado a cada visita à página)
let mapInstance = null;
let markers = [];
let routingControl = null;
let userLocation = null;
let userMarker = null;
let infoRotaEl = null;

// ==============================
// ÍCONE GOOGLE STYLE
// ==============================

function criarIcone(local, status) {
  const gradientId = "grad-" + local.nome.normalize("NFD").replace(/[^A-Za-z0-9]/g, "");

  return L.divIcon({
    className: "marker-rpg",
    html: `
      <svg viewBox="0 0 24 36">
        <defs>
          <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${status.aberto ? '#f2ff9c' : '#8a8796'}"/>
            <stop offset="100%" stop-color="${status.aberto ? '#7f9a1c' : '#3a3846'}"/>
          </linearGradient>
        </defs>

        <path
          d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z"
          fill="url(#${gradientId})"
        />

        <circle cx="12" cy="12" r="4.5" fill="#0a0a0e"/>
      </svg>
    `,
    iconSize: [36, 54],
    iconAnchor: [18, 54],
    popupAnchor: [0, -45]
  });
}

// ==============================
// INIT / DESTRUIR MAPA
// ==============================

// Cria o mapa no elemento informado. Se já existir um mapa de uma visita anterior, ele é destruído antes.
export function initMapa(container = "map") {
  destruirMapa();

  const limitesFortaleza = L.latLngBounds(
    [-3.9000, -38.6500],
    [-3.6500, -38.4300]
  );

  mapInstance = L.map(container, {
    maxBounds: limitesFortaleza,
    maxBoundsViscosity: 1.0,
    minZoom: 12,
    maxZoom: 18
  }).setView([-3.7445, -38.5322], 14);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(mapInstance);

  markers = locaisRPG.map(local => {
    const status = calcularStatusReal(local);
    return L.marker(local.coords, { icon: criarIcone(local, status) })
      .addTo(mapInstance)
      .bindPopup(`<b>${local.nome}</b><br>${status.msg}`);
  });

  return mapInstance;
}

// Atualiza ícones e popups com o status de agora (chamado periodicamente pela página)
export function atualizarStatusMarcadores() {
  if (!mapInstance) return;
  markers.forEach((marker, i) => {
    const local = locaisRPG[i];
    const status = calcularStatusReal(local);
    marker.setIcon(criarIcone(local, status));
    marker.setPopupContent(`<b>${local.nome}</b><br>${status.msg}`);
  });
}

// Remove o mapa e tudo que foi criado por ele (chamado ao sair da página)
export function destruirMapa() {
  if (mapInstance) {
    mapInstance.stop();
    mapInstance.off();
    mapInstance.remove();
  }
  infoRotaEl?.remove();
  mapInstance = null;
  markers = [];
  routingControl = null;
  userMarker = null;
  infoRotaEl = null;
}

// ==============================
// FOCO
// ==============================

export function focarLocal(coords) {
  if (!mapInstance) return;

  mapInstance.flyTo(coords, 16, { duration: 0.6 });
}

// ==============================
// LOCALIZAÇÃO
// ==============================

export function sincronizarUsuario() {
  if (!mapInstance) return;
  const mapa = mapInstance;

  mapa.locate({ setView: true, maxZoom: 16 });

  mapa.once("locationfound", function (e) {
    if (mapa !== mapInstance) return;
    userLocation = e.latlng;

    // Um único marcador de posição, atualizado a cada sincronização
    if (userMarker) {
      userMarker.setLatLng(e.latlng);
    } else {
      userMarker = L.circleMarker(e.latlng, {
        radius: 8,
        fillColor: "#ff5ca8",
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
      }).addTo(mapa);
    }

    mostrarPopupSucesso("📍 Localização sincronizada com sucesso!");
  });

  mapa.once("locationerror", function () {
    mostrarPopupErro("❌ Não foi possível obter sua localização.");
  });
}

// ==============================
// CRIAR ROTA
// ==============================

// Retorna true se a rota foi solicitada (há localização do usuário)
export function criarRota(destinoCoords) {
  if (!mapInstance) return false;
  if (!userLocation) {
    mostrarPopupErro("📍 Ative sua localização em \"Sincronizar Bússola\" para traçar a rota.");
    return false;
  }

  if (routingControl) {
    mapInstance.removeControl(routingControl);
  }

  routingControl = L.Routing.control({
    waypoints: [
      L.latLng(userLocation.lat, userLocation.lng),
      L.latLng(destinoCoords[0], destinoCoords[1])
    ],
    routeWhileDragging: false,
    addWaypoints: false,
    draggableWaypoints: false,
    fitSelectedRoutes: true,
    show: false,
    lineOptions: {
      styles: [{ color: "#0a0a0e", weight: 10, opacity: 0.5 }, { color: "#d9f45a", weight: 5 }]
    },
    createMarker: () => null
  }).addTo(mapInstance);

  const mapa = mapInstance;
  routingControl.on("routesfound", function (e) {
    if (mapa !== mapInstance) return;
    const rota = e.routes[0];

    const distancia = rota.summary.totalDistance;
    const tempo = rota.summary.totalTime;

    const distanciaFormatada =
      distancia > 1000
        ? (distancia / 1000).toFixed(2) + " km"
        : Math.round(distancia) + " m";

    const tempoMin = Math.round(tempo / 60);

    // A caixa de informações fica dentro do mapa e some junto com ele
    infoRotaEl?.remove();
    infoRotaEl = document.createElement("div");
    infoRotaEl.id = "info-rota";
    infoRotaEl.style.cssText = `
      position:absolute;
      bottom:20px;
      left:50%;
      transform:translateX(-50%);
      background:rgba(18,18,25,0.92);
      padding:12px 22px;
      border-radius:999px;
      border:1px solid #d9f45a;
      font-family:"Space Grotesk",sans-serif;
      color:white;
      font-weight:600;
      z-index:1000;
    `;
    infoRotaEl.textContent = `Distância: ${distanciaFormatada} • Tempo estimado: ${tempoMin} min`;
    mapa.getContainer().appendChild(infoRotaEl);
  });

  return true;
}




function mostrarPopupSucesso(mensagem) {
  criarPopup(mensagem, "#3ddc84");
}

function mostrarPopupErro(mensagem) {
  criarPopup(mensagem, "#ff5c78");
}

function criarPopup(mensagem, cor) {
  const antigo = document.getElementById("popup-status");
  if (antigo) antigo.remove();

  const div = document.createElement("div");
  div.id = "popup-status";
  div.style.cssText = `
    position:fixed;
    top:20px;
    right:20px;
    border-left:5px solid ${cor};
    padding:14px 20px;
    border-radius:12px;
    color:white;
    font-weight:600;
    background-color: #121219;
    border-top:1px solid rgba(255,255,255,0.1);
    font-family:"Space Grotesk",sans-serif;
    box-shadow:0 18px 40px rgba(0, 0, 0, 0.5);
    z-index:9999;
    animation:fadeIn 0.3s ease;
  `;
  div.textContent = mensagem;

  document.body.appendChild(div);

  setTimeout(() => {
    div.remove();
  }, 3000);
}
