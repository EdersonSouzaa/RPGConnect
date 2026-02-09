import L from "leaflet";

export function initMapa() {
  const container = document.getElementById("map");
  if (!container || container._leaflet_id) return;

  // Centralizado em Fortaleza, CE
  const fortalezaCoords = [-3.7445, -38.5322];

  const map = L.map("map", {
    center: fortalezaCoords,
    zoom: 14,
    // Restringe o usuário à região de Fortaleza
    maxBounds: [
      [-3.88, -38.65], 
      [-3.68, -38.42]
    ],
    maxBoundsViscosity: 1.0
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap",
    minZoom: 12
  }).addTo(map);

  // === ÍCONE REDUZIDO (30x40) ===
  const svgIcon = `
    <svg width="30" height="40" viewBox="0 0 384 512" xmlns="http://www.w3.org/2000/svg">
      <path fill="#A345F5" stroke="#ffffff" stroke-width="25" d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0z"/>
      <circle fill="white" cx="192" cy="192" r="70" />
    </svg>
  `;

  const customIcon = L.divIcon({
    className: "marker-rpg",
    html: svgIcon,
    iconSize: [30, 40],     // Tamanho menor solicitado
    iconAnchor: [15, 40],   // Ponta do pin centralizada (metade da largura, altura total)
    popupAnchor: [0, -35]   // Balão de info um pouco mais baixo para alinhar com o pin menor
  });

  // Lista de Locais em Fortaleza
  const locaisRPG = [
    { 
      nome: "Dominaria Cards & Games", 
      coords: [-3.7408, -38.5358], 
      desc: "Loja e Mesas de RPG/TCG" 
    },
    { 
      nome: "Bunnys Board Games", 
      coords: [-3.7335, -38.4988], 
      desc: "Ludoteria e Café" 
    },
    { 
      nome: "Studio Games", 
      coords: [-3.7552, -38.4885], 
      desc: "Espaço Geek e Eventos" 
    },
    { 
      nome: "Livraria Leitura (RioMar)", 
      coords: [-3.7419, -38.4735], 
      desc: "Espaço tranquilo para sessões" 
    }
  ];

  locaisRPG.forEach(local => {
    L.marker(local.coords, { icon: customIcon })
      .addTo(map)
      .bindPopup(`
        <div style="text-align: center;">
          <b style="color:#A345F5; font-size: 14px;">${local.nome}</b><br>
          <span style="font-size: 12px; color: #555;">${local.desc}</span>
        </div>
      `);
  });

  // Garante o redimensionamento correto
  setTimeout(() => {
    map.invalidateSize();
  }, 400);
}