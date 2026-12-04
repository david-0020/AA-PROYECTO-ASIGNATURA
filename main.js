import * as THREE from 'three';

// ==========================================
// 1. CONFIGURACIÓN BÁSICA DE ESCENA Y CÁMARA
// ==========================================
const contenedor = document.getElementById('canvas-container');
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x070d19);
escena.fog = new THREE.FogExp2(0x070d19, 0.022);

const camara = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camara.position.set(0, 1.75, 8.5);
camara.rotation.order = 'YXZ';

const renderizador = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.15;
contenedor.appendChild(renderizador.domElement);

// ==========================================
// 2. GENERADORES DE TEXTURAS PROCEDURALES
// ==========================================
function crearTexturaPiso() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 512;
  const contexto = lienzo.getContext('2d');

  contexto.fillStyle = '#c8d2dc';
  contexto.fillRect(0, 0, 512, 512);

  // Juntas de losetas
  contexto.strokeStyle = '#9aa8b6';
  contexto.lineWidth = 4;
  contexto.strokeRect(2, 2, 252, 252);
  contexto.strokeRect(258, 2, 252, 252);
  contexto.strokeRect(2, 258, 252, 252);
  contexto.strokeRect(258, 258, 252, 252);

  // Detalle sutil de textura
  contexto.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 600; i++) {
    contexto.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }

  const textura = new THREE.CanvasTexture(lienzo);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(10, 8);
  return textura;
}

function crearTexturaPared() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 512;
  const contexto = lienzo.getContext('2d');

  contexto.fillStyle = '#2d3748';
  contexto.fillRect(0, 0, 512, 512);

  contexto.strokeStyle = '#1e2633';
  contexto.lineWidth = 3;
  for (let y = 0; y < 512; y += 128) {
    contexto.beginPath();
    contexto.moveTo(0, y);
    contexto.lineTo(512, y);
    contexto.stroke();
  }
  const textura = new THREE.CanvasTexture(lienzo);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(6, 2);
  return textura;
}

function crearTexturaRackServidores() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 256;
  lienzo.height = 512;
  const contexto = lienzo.getContext('2d');

  contexto.fillStyle = '#0b111e';
  contexto.fillRect(0, 0, 256, 512);

  for (let y = 16; y < 490; y += 22) {
    contexto.fillStyle = '#162033';
    contexto.fillRect(14, y, 228, 16);
    contexto.strokeStyle = '#253552';
    contexto.strokeRect(14, y, 228, 16);

    // LEDs de actividad
    for (let x = 24; x < 180; x += 14) {
      const activo = Math.random() > 0.35;
      contexto.fillStyle = activo ? (Math.random() > 0.2 ? '#00d2ff' : '#00ff88') : '#1e293b';
      contexto.fillRect(x, y + 5, 6, 6);
    }
  }
  return new THREE.CanvasTexture(lienzo);
}

function crearTexturaLetrero(titulo, tipoIcono) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 128;
  const contexto = lienzo.getContext('2d');

  contexto.fillStyle = '#0c192e';
  contexto.beginPath();
  contexto.roundRect(8, 8, 496, 112, 24);
  contexto.fill();

  contexto.strokeStyle = '#00b4ff';
  contexto.lineWidth = 4;
  contexto.stroke();

  // Icono circular
  contexto.fillStyle = '#0095ff';
  contexto.beginPath();
  contexto.arc(68, 64, 32, 0, Math.PI * 2);
  contexto.fill();

  contexto.fillStyle = '#ffffff';
  contexto.font = 'bold 28px Segoe UI';
  contexto.textAlign = 'center';
  const simbolo = tipoIcono === 'bd' ? '🗄️' : tipoIcono === 'escudo' ? '🛡️' : '☝️';
  contexto.fillText(simbolo, 68, 74);

  // Texto del letrero
  contexto.textAlign = 'left';
  contexto.font = 'bold 32px Segoe UI';
  contexto.fillStyle = '#f8fafc';
  contexto.fillText(titulo, 118, 75);

  return new THREE.CanvasTexture(lienzo);
}

// ==========================================
// 3. ILUMINACIÓN MIXTA (TEMA 4)
// ==========================================
// 1. Luz general (Hemisférica)
const luzHemisferica = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
escena.add(luzHemisferica);

// 2. Luz principal tipo sol (con sombras suaves en piso y paredes)
const luzSol = new THREE.DirectionalLight(0xffffff, 1.4);
luzSol.position.set(2, 11, 5);
luzSol.castShadow = true;
luzSol.shadow.mapSize.width = 2048;
luzSol.shadow.mapSize.height = 2048;
luzSol.shadow.camera.near = 1;
luzSol.shadow.camera.far = 25;
const limiteSombra = 12;
luzSol.shadow.camera.left = -limiteSombra;
luzSol.shadow.camera.right = limiteSombra;
luzSol.shadow.camera.top = limiteSombra;
luzSol.shadow.camera.bottom = -limiteSombra;
luzSol.shadow.bias = -0.0005;
escena.add(luzSol);

// 3. Luces focales en estaciones clave
const focoCentroDatos = new THREE.SpotLight(0x00aaff, 18, 15, Math.PI / 4, 0.5);
focoCentroDatos.position.set(-6.5, 4.5, 0);
focoCentroDatos.target.position.set(-6.5, 0, -1);
escena.add(focoCentroDatos, focoCentroDatos.target);

const focoMonitoreo = new THREE.SpotLight(0x38bdf8, 15, 14, Math.PI / 3, 0.5);
focoMonitoreo.position.set(0.5, 4.5, -1);
focoMonitoreo.target.position.set(0.5, 1.5, -5.5);
escena.add(focoMonitoreo, focoMonitoreo.target);

const focoAcceso = new THREE.SpotLight(0x00e5ff, 14, 12, Math.PI / 4, 0.5);
focoAcceso.position.set(7.2, 4.5, 1.5);
focoAcceso.target.position.set(7.2, 1, -2);
escena.add(focoAcceso, focoAcceso.target);

// ==========================================
// 4. ARQUITECTURA DE LA SALA
// ==========================================
const grupoSala = new THREE.Group();
escena.add(grupoSala);

// Piso reflectante
const materialPiso = new THREE.MeshStandardMaterial({
  map: crearTexturaPiso(),
  roughness: 0.22,
  metalness: 0.15
});
const piso = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), materialPiso);
piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
grupoSala.add(piso);

// Paredes
const materialPared = new THREE.MeshStandardMaterial({
  map: crearTexturaPared(),
  roughness: 0.7,
  metalness: 0.1
});

const paredFondo = new THREE.Mesh(new THREE.BoxGeometry(22, 5.5, 0.4), materialPared);
paredFondo.position.set(0, 2.75, -6);
paredFondo.receiveShadow = true;
grupoSala.add(paredFondo);

const paredIzquierda = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.5, 16), materialPared);
paredIzquierda.position.set(-11, 2.75, 0);
paredIzquierda.receiveShadow = true;
grupoSala.add(paredIzquierda);

const paredDerecha = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.5, 16), materialPared);
paredDerecha.position.set(11, 2.75, 0);
paredDerecha.receiveShadow = true;
grupoSala.add(paredDerecha);

// Techo con tragaluz central para proyectar sombras en retícula
const materialTecho = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
const techoIzquierdo = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 16), materialTecho);
techoIzquierdo.position.set(-7, 5.5, 0);
techoIzquierdo.castShadow = true;
grupoSala.add(techoIzquierdo);

const techoDerecho = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 16), materialTecho);
techoDerecho.position.set(7, 5.5, 0);
techoDerecho.castShadow = true;
grupoSala.add(techoDerecho);

// Vigas del tragaluz (generan las sombras cuadradas en el piso)
for (let x = -3; x <= 3; x += 1.5) {
  const viga = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.25, 16), materialTecho);
  viga.position.set(x, 5.45, 0);
  viga.castShadow = true;
  grupoSala.add(viga);
}
for (let z = -6; z <= 6; z += 2) {
  const vigaTransversal = new THREE.Mesh(new THREE.BoxGeometry(6, 0.25, 0.15), materialTecho);
  vigaTransversal.position.set(0, 5.45, z);
  vigaTransversal.castShadow = true;
  grupoSala.add(vigaTransversal);
}

// Tira LED neón perimetral superior
const materialNeonAzul = new THREE.MeshBasicMaterial({ color: 0x00b4ff });
const tiraNeonSuperior = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.08, 0.08), materialNeonAzul);
tiraNeonSuperior.position.set(0, 5.15, -5.75);
grupoSala.add(tiraNeonSuperior);

// ==========================================
// 5. ESTACIÓN 1: CENTRO DE DATOS (IZQUIERDA)
// ==========================================
const objetosInteractivos = [];
const grupoCentroDatos = new THREE.Group();
escena.add(grupoCentroDatos);

// Letrero "Centro de Datos"
const letreroCentroDatos = new THREE.Mesh(
  new THREE.PlaneGeometry(3.4, 0.85),
  new THREE.MeshBasicMaterial({ map: crearTexturaLetrero('Centro de Datos', 'bd'), transparent: true })
);
letreroCentroDatos.position.set(-6.8, 4.45, -1.2);
letreroCentroDatos.rotation.y = 0.25;
grupoCentroDatos.add(letreroCentroDatos);

// Racks de servidores
const texturaRack = crearTexturaRackServidores();
const materialCuerpoRack = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7, roughness: 0.3 });
const materialFrenteRack = new THREE.MeshStandardMaterial({
  map: texturaRack,
  emissiveMap: texturaRack,
  emissive: 0x0088ff,
  emissiveIntensity: 0.65,
  roughness: 0.3
});

for (let i = 0; i < 5; i++) {
  const rack = new THREE.Group();
  const caja = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.2), materialCuerpoRack);
  caja.castShadow = true;
  caja.receiveShadow = true;

  const frente = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 3.05), materialFrenteRack);
  frente.position.x = 0.56;
  frente.rotation.y = Math.PI / 2;

  const tiraLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.1, 0.05), materialNeonAzul);
  tiraLed.position.set(0.57, 0, 0.54);

  rack.add(caja, frente, tiraLed);
  rack.position.set(-9.2, 1.6, -4.5 + i * 1.65);
  grupoCentroDatos.add(rack);

  // Hacer interactivo el rack central
  if (i === 2) {
    caja.userData = {
      id: 'rack-servidores',
      titulo: 'Clúster de Servidores Blade',
      etiqueta: 'ESTACIÓN 1 · INFRAESTRUCTURA',
      descripcion: 'Nodos de procesamiento de alta disponibilidad con virtualización en la nube, almacenamiento RAID redundante y enfriamiento de precisión.',
      especificaciones: ['Virtualización: KVM / Docker / Kubernetes', 'Red troncal: Fibra Óptica 100 Gbps', 'Disponibilidad: Tier III (99.982%)']
    };
    objetosInteractivos.push(caja);
  }
}

// Mampara de cristal templado y puerta abatible
const materialCristal = new THREE.MeshPhysicalMaterial({
  color: 0x88ccff,
  transparent: true,
  opacity: 0.22,
  roughness: 0.05,
  metalness: 0.1,
  transmission: 0.6
});
const materialMarco = new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.8, roughness: 0.2 });

const muroCristalFijo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.8, 5.2), materialCristal);
muroCristalFijo.position.set(-4.6, 1.9, -3.2);
grupoCentroDatos.add(muroCristalFijo);

// Puerta de cristal interactiva
const pivotePuertaCD = new THREE.Group();
pivotePuertaCD.position.set(-4.6, 0, -0.5);
const cristalPuertaCD = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 1.6), materialCristal);
cristalPuertaCD.position.set(0, 1.8, 0.8);
const marcoPuertaCD = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 0.08), materialMarco);
marcoPuertaCD.position.set(0, 1.8, 1.6);
pivotePuertaCD.add(cristalPuertaCD, marcoPuertaCD);
grupoCentroDatos.add(pivotePuertaCD);

let puertaCDAbierta = false;
cristalPuertaCD.userData = {
  id: 'puerta-cd',
  titulo: 'Puerta de Contención Fría',
  etiqueta: 'ESTACIÓN 1 · ACCESO FÍSICO',
  descripcion: 'Puerta hermética de cristal templado que mantiene el aislamiento térmico de los pasillos de servidores.',
  especificaciones: ['Clic para abrir o cerrar la compuerta'],
  alInteractuar: () => {
    puertaCDAbierta = !puertaCDAbierta;
  }
};
objetosInteractivos.push(cristalPuertaCD);

// ==========================================
// 6. ESTACIÓN 2: MONITOREO Y SEGURIDAD (CENTRO)
// ==========================================
const grupoMonitoreo = new THREE.Group();
escena.add(grupoMonitoreo);

const letreroMonitoreo = new THREE.Mesh(
  new THREE.PlaneGeometry(3.8, 0.85),
  new THREE.MeshBasicMaterial({ map: crearTexturaLetrero('Monitoreo y Seguridad', 'escudo'), transparent: true })
);
letreroMonitoreo.position.set(0.3, 4.45, -5.75);
grupoMonitoreo.add(letreroMonitoreo);

// Videowall animado en Canvas 2D
const lienzoVideowall = document.createElement('canvas');
lienzoVideowall.width = 1024;
lienzoVideowall.height = 512;
const contextoVideowall = lienzoVideowall.getContext('2d');
const texturaVideowall = new THREE.CanvasTexture(lienzoVideowall);

function actualizarLienzoVideowall(tiempo) {
  contextoVideowall.fillStyle = '#061124';
  contextoVideowall.fillRect(0, 0, 1024, 512);

  // Cuadrícula de fondo
  contextoVideowall.strokeStyle = 'rgba(0, 180, 255, 0.14)';
  contextoVideowall.lineWidth = 1;
  for (let x = 0; x < 1024; x += 32) {
    contextoVideowall.beginPath(); contextoVideowall.moveTo(x, 0); contextoVideowall.lineTo(x, 512); contextoVideowall.stroke();
  }
  for (let y = 0; y < 512; y += 32) {
    contextoVideowall.beginPath(); contextoVideowall.moveTo(0, y); contextoVideowall.lineTo(1024, y); contextoVideowall.stroke();
  }

  // Silueta estilizada de nodos mundiales (Mapa SOC)
  contextoVideowall.fillStyle = '#0ea5e9';
  const continentes = [
    [140, 140, 150, 90], [220, 260, 80, 130], // América
    [460, 130, 110, 75], [480, 220, 95, 130],  // Europa / África
    [600, 130, 170, 110], [720, 300, 75, 55]   // Asia / Oceanía
  ];
  continentes.forEach(([cx, cy, cw, ch]) => {
    contextoVideowall.beginPath();
    contextoVideowall.roundRect(cx, cy, cw, ch, 18);
    contextoVideowall.fill();
  });

  // Arcos animados de tráfico de red
  contextoVideowall.strokeStyle = '#38bdf8';
  contextoVideowall.lineWidth = 2.5;
  const pulso = (Math.sin(tiempo * 3) + 1) * 0.5;
  contextoVideowall.beginPath();
  contextoVideowall.moveTo(210, 180);
  contextoVideowall.quadraticCurveTo(380, 60 - pulso * 30, 510, 165);
  contextoVideowall.stroke();

  contextoVideowall.beginPath();
  contextoVideowall.moveTo(510, 165);
  contextoVideowall.quadraticCurveTo(600, 90 + pulso * 25, 680, 185);
  contextoVideowall.stroke();

  // Escudo de Ciberseguridad a la derecha del videowall
  contextoVideowall.fillStyle = '#0284c7';
  contextoVideowall.beginPath();
  contextoVideowall.roundRect(810, 90, 170, 210, 24);
  contextoVideowall.fill();
  contextoVideowall.strokeStyle = '#38bdf8';
  contextoVideowall.lineWidth = 4;
  contextoVideowall.stroke();

  contextoVideowall.fillStyle = '#ffffff';
  contextoVideowall.font = 'bold 64px Segoe UI';
  contextoVideowall.textAlign = 'center';
  contextoVideowall.fillText('🔒', 895, 205);
  contextoVideowall.font = 'bold 18px Segoe UI';
  contextoVideowall.fillText('FIREWALL ACTIVO', 895, 260);

  // Gráficas de barras inferiores animadas
  for (let i = 0; i < 18; i++) {
    const alturaBarra = 25 + Math.abs(Math.sin(tiempo * 2.5 + i * 0.6)) * 65;
    contextoVideowall.fillStyle = i % 3 === 0 ? '#00f0ff' : '#0284c7';
    contextoVideowall.fillRect(40 + i * 22, 480 - alturaBarra, 14, alturaBarra);
  }

  texturaVideowall.needsUpdate = true;
}

const marcoVideowall = new THREE.Mesh(
  new THREE.BoxGeometry(5.6, 2.3, 0.15),
  new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.8, roughness: 0.2 })
);
marcoVideowall.position.set(0.3, 2.75, -5.72);
grupoMonitoreo.add(marcoVideowall);

const pantallaVideowall = new THREE.Mesh(
  new THREE.PlaneGeometry(5.45, 2.15),
  new THREE.MeshBasicMaterial({ map: texturaVideowall })
);
pantallaVideowall.position.set(0.3, 2.75, -5.63);
pantallaVideowall.userData = {
  id: 'videowall-soc',
  titulo: 'Centro de Operaciones de Seguridad (SOC)',
  etiqueta: 'ESTACIÓN 2 · MONITOREO EN VIVO',
  descripcion: 'Panel de telemetría global que analiza paquetes de red, detecta intrusiones (IDS/IPS) y bloquea ataques DDoS en tiempo real.',
  especificaciones: ['SIEM: Correlación de eventos 24/7', 'Cifrado: TLS 1.3 / AES-256', 'Estado: 0 amenazas críticas activas']
};
objetosInteractivos.push(pantallaVideowall);
grupoMonitoreo.add(pantallaVideowall);

// Escritorio operativo y monitores
const materialEscritorio = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.3 });
const cubiertaEscritorio = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 1.2), materialEscritorio);
cubiertaEscritorio.position.set(0.3, 0.85, -4.4);
cubiertaEscritorio.castShadow = true;
cubiertaEscritorio.receiveShadow = true;
grupoMonitoreo.add(cubiertaEscritorio);

// Patas del escritorio
[-1.8, 0.3, 2.4].forEach((posX) => {
  const pata = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 1.0), materialMarco);
  pata.position.set(posX, 0.425, -4.4);
  pata.castShadow = true;
  grupoMonitoreo.add(pata);
});

// 4 Monitores en el escritorio
for (let m = 0; m < 4; m++) {
  const grupoMonitor = new THREE.Group();
  const baseMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.08), materialMarco);
  baseMonitor.position.y = 0.12;
  const pantallaMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.55, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x0b192c, emissive: 0x0066aa, emissiveIntensity: 0.6 })
  );
  pantallaMonitor.position.y = 0.38;
  grupoMonitor.add(baseMonitor, pantallaMonitor);
  grupoMonitor.position.set(-1.35 + m * 1.1, 0.9, -4.55);
  grupoMonitoreo.add(grupoMonitor);
}

// 2 Sillas ergonómicas
[-0.7, 1.3].forEach((posX) => {
  const silla = new THREE.Group();
  const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), materialMarco);
  asiento.position.y = 0.48;
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.08), materialMarco);
  respaldo.position.set(0, 0.82, 0.24);
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.48), materialMarco);
  piston.position.y = 0.24;
  const estrellaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12), materialMarco);
  estrellaBase.position.y = 0.02;
  silla.add(asiento, respaldo, piston, estrellaBase);
  silla.position.set(posX, 0, -3.55);
  silla.castShadow = true;
  grupoMonitoreo.add(silla);
});

// ==========================================
// 7. ESTACIÓN 3: ACCESO SEGURO (DERECHA)
// ==========================================
const grupoAcceso = new THREE.Group();
escena.add(grupoAcceso);

const letreroAcceso = new THREE.Mesh(
  new THREE.PlaneGeometry(3.4, 0.85),
  new THREE.MeshBasicMaterial({ map: crearTexturaLetrero('Acceso Seguro', 'huella'), transparent: true })
);
letreroAcceso.position.set(7.4, 4.45, -2.5);
letreroAcceso.rotation.y = -0.25;
grupoAcceso.add(letreroAcceso);

// Panel gráfico "Protegiendo lo que importa"
const lienzoEscudo = document.createElement('canvas');
lienzoEscudo.width = 512;
lienzoEscudo.height = 768;
const contextoEscudo = lienzoEscudo.getContext('2d');
contextoEscudo.fillStyle = '#07142b';
contextoEscudo.fillRect(0, 0, 512, 768);
contextoEscudo.strokeStyle = '#00b4ff';
contextoEscudo.lineWidth = 8;
contextoEscudo.strokeRect(12, 12, 488, 744);
contextoEscudo.fillStyle = '#00a8ff';
contextoEscudo.font = 'bold 140px Segoe UI';
contextoEscudo.textAlign = 'center';
contextoEscudo.fillText('🛡️', 256, 330);
contextoEscudo.fillStyle = '#ffffff';
contextoEscudo.font = 'bold 42px Segoe UI';
contextoEscudo.fillText('Protegiendo', 256, 480);
contextoEscudo.fillText('lo que importa', 256, 535);

const panelSeguridad = new THREE.Mesh(
  new THREE.PlaneGeometry(2.4, 3.6),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzoEscudo) })
);
panelSeguridad.position.set(8.6, 2.0, -5.75);
grupoAcceso.add(panelSeguridad);

// Lector biométrico interactivo
const lectorBiometrico = new THREE.Mesh(
  new THREE.BoxGeometry(0.28, 0.45, 0.1),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x00d2ff, emissiveIntensity: 0.7 })
);
lectorBiometrico.position.set(6.8, 1.55, -5.72);
grupoAcceso.add(lectorBiometrico);

// Torniquetes ópticos con barreras móviles
const materialAcero = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
const posicionesTorniquetes = [6.3, 8.3];
const compuertasTorniquetes = [];

posicionesTorniquetes.forEach((posX, indice) => {
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 1.3), materialAcero);
  pedestal.position.set(posX, 0.525, -1.8);
  pedestal.castShadow = true;

  const ledSuperior = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 1.32), materialNeonAzul);
  ledSuperior.position.set(posX, 1.06, -1.8);

  // Ala/barrera retráctil
  const pivoteCompuerta = new THREE.Group();
  pivoteCompuerta.position.set(posX + (indice === 0 ? 0.16 : -0.16), 0.75, -1.8);
  const alaCristal = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.48, 0.04),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  alaCristal.position.x = indice === 0 ? 0.38 : -0.38;
  pivoteCompuerta.add(alaCristal);

  compuertasTorniquetes.push({ pivote: pivoteCompuerta, direccion: indice === 0 ? 1 : -1 });
  grupoAcceso.add(pedestal, ledSuperior, pivoteCompuerta);
});

let accesoConcedido = false;
function alternarTorniquetes() {
  accesoConcedido = !accesoConcedido;
  lectorBiometrico.material.emissive.setHex(accesoConcedido ? 0x00ff88 : 0x00d2ff);
}

lectorBiometrico.userData = {
  id: 'lector-biometrico',
  titulo: 'Control Biométrico Multifactor',
  etiqueta: 'ESTACIÓN 3 · SEGURIDAD PERIMETRAL',
  descripcion: 'Autenticación mediante huella dactilar, reconocimiento facial y tarjeta RFID para restringir el paso físico.',
  especificaciones: ['Clic para simular validación de acceso y abrir torniquetes'],
  alInteractuar: alternarTorniquetes
};
objetosInteractivos.push(lectorBiometrico);

// ==========================================
// 8. ANIMACIÓN MATEMÁTICA CONTINUA (TEMA 5)
// ==========================================
// Núcleo holográfico flotante sobre la zona central
const grupoHolograma = new THREE.Group();
grupoHolograma.position.set(-2.5, 2.2, -1.5);
escena.add(grupoHolograma);

const nucleoHolograma = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.32, 0),
  new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x0088ff,
    emissiveIntensity: 0.9,
    wireframe: true
  })
);
grupoHolograma.add(nucleoHolograma);

const anilloHolograma = new THREE.Mesh(
  new THREE.TorusGeometry(0.52, 0.015, 16, 48),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
);
anilloHolograma.rotation.x = Math.PI / 3;
grupoHolograma.add(anilloHolograma);

// Esferas orbitales (paquetes de datos)
const paquetesDatos = [];
for (let p = 0; p < 3; p++) {
  const paquete = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x00ffaa })
  );
  grupoHolograma.add(paquete);
  paquetesDatos.push(paquete);
}

nucleoHolograma.userData = {
  id: 'nodo-holografico',
  titulo: 'Nodo de Telemetría en la Nube',
  etiqueta: 'ANIMACIÓN MATEMÁTICA · FLUJO DE DATOS',
  descripcion: 'Representación visual de paquetes cifrados viajando entre servidores locales y la nube híbrida mediante funciones trigonométricas.',
  especificaciones: ['Movimiento vertical: y(t) = y₀ + A·sin(ωt)', 'Órbita de paquetes: x = r·cos(θ), z = r·sin(θ)']
};
objetosInteractivos.push(nucleoHolograma);

// ==========================================
// 9. TÓTEM DE IDENTIDAD INSTITUCIONAL (RÚBRICA)
// ==========================================
const grupoTotem = new THREE.Group();
grupoTotem.position.set(3.2, 0, 1.8);
grupoTotem.rotation.y = -0.35;
escena.add(grupoTotem);

const baseTotem = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 0.55), materialMarco);
baseTotem.position.y = 0.09;
const cuerpoTotem = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.22), materialMarco);
cuerpoTotem.position.y = 1.25;
cuerpoTotem.castShadow = true;

const bordeTotem = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.4, 0.18), materialNeonAzul);
bordeTotem.position.y = 1.25;

grupoTotem.add(baseTotem, cuerpoTotem, bordeTotem);

const lienzoTotem = document.createElement('canvas');
lienzoTotem.width = 512;
lienzoTotem.height = 1024;
const contextoTotem = lienzoTotem.getContext('2d');
const texturaTotem = new THREE.CanvasTexture(lienzoTotem);

// Cargar imágenes de los logos por defecto
const imagenLogoTecNM = new Image();
imagenLogoTecNM.src = './logos/itsfcp.jpeg';

const imagenLogoISC = new Image();
imagenLogoISC.src = './logos/isc.jpeg';

function dibujarTexturaTotem() {
  contextoTotem.fillStyle = '#091526';
  contextoTotem.fillRect(0, 0, 512, 1024);

  // Encabezado blanco para los logos institucionales
  contextoTotem.fillStyle = '#ffffff';
  contextoTotem.beginPath();
  contextoTotem.roundRect(24, 24, 464, 175, 16);
  contextoTotem.fill();

  // Dibujar Logo de la Institución (TecNM)
  if (imagenLogoTecNM.complete && imagenLogoTecNM.naturalWidth > 0) {
    contextoTotem.drawImage(imagenLogoTecNM, 65, 36, 140, 140);
  }

  // Dibujar Logo de la Carrera (ISC)
  if (imagenLogoISC.complete && imagenLogoISC.naturalWidth > 0) {
    contextoTotem.drawImage(imagenLogoISC, 305, 36, 140, 140);
  }

  // Títulos Institucionales
  contextoTotem.textAlign = 'left';
  contextoTotem.fillStyle = '#38bdf8';
  contextoTotem.font = 'bold 20px Segoe UI';
  contextoTotem.fillText('TECNOLÓGICO NACIONAL DE MÉXICO', 32, 245);
  contextoTotem.fillStyle = '#cbd5e1';
  contextoTotem.font = '18px Segoe UI';
  contextoTotem.fillText('Campus Felipe Carrillo Puerto', 32, 272);

  // Línea separadora
  contextoTotem.strokeStyle = '#00b4ff';
  contextoTotem.lineWidth = 3;
  contextoTotem.beginPath();
  contextoTotem.moveTo(32, 295);
  contextoTotem.lineTo(480, 295);
  contextoTotem.stroke();

  // Datos fijos por defecto de la ficha técnica
  const camposFicha = [
    ['Alumno(a):', 'Jesus David Coba Pool'],
    ['Asignatura:', 'Graficación'],
    ['Semestre y Grupo:', '3° Semestre · Grupo A (ISC-3A-2026-2)'],
    ['Carrera:', 'Ingeniería en Sistemas Computacionales'],
    ['Docente:', 'MTI. Paloma Góngora Sabido']
  ];

  let posicionY = 355;
  camposFicha.forEach(([etiqueta, valor]) => {
    contextoTotem.fillStyle = '#00d2ff';
    contextoTotem.font = 'bold 22px Segoe UI';
    contextoTotem.fillText(etiqueta, 32, posicionY);

    contextoTotem.fillStyle = '#ffffff';
    contextoTotem.font = '21px Segoe UI';
    contextoTotem.fillText(valor, 32, posicionY + 32);
    posicionY += 115;
  });

  texturaTotem.needsUpdate = true;
}

// Renderizar en cuanto carguen los logos y en el inicio
imagenLogoTecNM.onload = dibujarTexturaTotem;
imagenLogoISC.onload = dibujarTexturaTotem;
dibujarTexturaTotem();

const pantallaTotem = new THREE.Mesh(
  new THREE.PlaneGeometry(1.06, 2.22),
  new THREE.MeshBasicMaterial({ map: texturaTotem })
);
pantallaTotem.position.set(0, 1.25, 0.12);
pantallaTotem.userData = {
  id: 'totem-ficha',
  titulo: 'Ficha Técnica e Identidad Institucional',
  etiqueta: 'TECNM · CAMPUS FELIPE CARRILLO PUERTO',
  descripcion: 'Proyecto de la asignatura de Graficación (ISC-3A-2026-2) · Docente: MTI. Paloma Góngora Sabido.',
  especificaciones: [
    'Alumno(a): Jesus David Coba Pool',
    'Carrera: Ingeniería en Sistemas Computacionales'
  ]
};
objetosInteractivos.push(pantallaTotem);
grupoTotem.add(pantallaTotem);

// ==========================================
// 10. NAVEGACIÓN DUAL (LIBRE + RECORRIDO GUIADO)
// ==========================================
const teclasPresionadas = {};
window.addEventListener('keydown', (evento) => {
  teclasPresionadas[evento.code] = true;
  if (enRecorridoGuiado) detenerRecorridoGuiado();
});
window.addEventListener('keyup', (evento) => (teclasPresionadas[evento.code] = false));

// Rotación de cámara arrastrando ratón
let arrastrandoRaton = false;
let ratonPrevio = { x: 0, y: 0 };
let giroHorizontal = 0;
let giroVertical = 0;

renderizador.domElement.addEventListener('mousedown', (evento) => {
  arrastrandoRaton = true;
  ratonPrevio = { x: evento.clientX, y: evento.clientY };
});
window.addEventListener('mouseup', () => (arrastrandoRaton = false));
window.addEventListener('mousemove', (evento) => {
  actualizarDeteccionPuntero(evento);
  if (!arrastrandoRaton) return;
  if (enRecorridoGuiado) detenerRecorridoGuiado();

  const deltaX = evento.clientX - ratonPrevio.x;
  const deltaY = evento.clientY - ratonPrevio.y;
  ratonPrevio = { x: evento.clientX, y: evento.clientY };

  giroHorizontal -= deltaX * 0.003;
  giroVertical = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, giroVertical - deltaY * 0.003));
  camara.rotation.y = giroHorizontal;
  camara.rotation.x = giroVertical;
});

// Puntos de interés para el recorrido guiado y botones
const puntosRuta = {
  inicio: {
    posicion: new THREE.Vector3(1.8, 1.75, 5.2),
    mirarA: new THREE.Vector3(3.2, 1.35, 1.8),
    titulo: 'Identidad Institucional',
    etiqueta: 'BIENVENIDA',
    descripcion: 'Tótem con los datos académicos de la asignatura de Graficación y logos oficiales del TecNM FCP.',
    especificaciones: ['Carrera: Ingeniería en Sistemas Computacionales', 'Grupo: ISC-3A-2026-2']
  },
  datacenter: {
    posicion: new THREE.Vector3(-2.8, 1.75, 1.2),
    mirarA: new THREE.Vector3(-7.5, 1.8, -2.0),
    titulo: 'Estación 1: Centro de Datos',
    etiqueta: 'INFRAESTRUCTURA FÍSICA',
    descripcion: 'Sala climatizada con racks de servidores de alto rendimiento, cableado estructurado y contención de cristal.',
    especificaciones: ['Haz clic en la puerta de cristal para abrirla', 'Haz clic en los racks para ver especificaciones']
  },
  monitoreo: {
    posicion: new THREE.Vector3(0.3, 1.85, -1.2),
    mirarA: new THREE.Vector3(0.3, 2.3, -5.6),
    titulo: 'Estación 2: Monitoreo y Seguridad',
    etiqueta: 'CENTRO DE OPERACIONES (SOC)',
    descripcion: 'Visualización en tiempo real del tráfico global, detección de amenazas y análisis de vulnerabilidades.',
    especificaciones: ['Videowall dinámico con telemetría activa', 'Estaciones de trabajo para analistas SOC']
  },
  acceso: {
    posicion: new THREE.Vector3(5.8, 1.75, 1.8),
    mirarA: new THREE.Vector3(7.4, 1.5, -3.5),
    titulo: 'Estación 3: Acceso Seguro',
    etiqueta: 'CONTROL PERIMETRAL',
    descripcion: 'Barreras ópticas y lectores biométricos que garantizan que solo personal autorizado ingrese al área crítica.',
    especificaciones: ['Haz clic en el lector biométrico azul para activar los torniquetes']
  }
};

let posicionDestinoCamara = null;
let objetivoMiradaCamara = null;
let enRecorridoGuiado = false;
let indiceRecorrido = 0;
let temporizadorRecorrido = 0;
const clavesRecorrido = ['inicio', 'datacenter', 'monitoreo', 'acceso'];

function irAPuntoRuta(clave) {
  const punto = puntosRuta[clave];
  if (!punto) return;
  posicionDestinoCamara = punto.posicion.clone();
  objetivoMiradaCamara = punto.mirarA.clone();
  mostrarPanelInformativo(punto);

  document.querySelectorAll('.nav-btn').forEach((boton) => {
    boton.classList.toggle('active', boton.dataset.target === clave);
  });
}

function detenerRecorridoGuiado() {
  enRecorridoGuiado = false;
  posicionDestinoCamara = null;
  document.getElementById('btn-toggle-tour').textContent = '▶ Iniciar Recorrido Guiado';
  document.getElementById('tour-status').textContent = 'Modo: Exploración Libre';
}

document.getElementById('btn-toggle-tour').addEventListener('click', () => {
  if (enRecorridoGuiado) {
    detenerRecorridoGuiado();
  } else {
    enRecorridoGuiado = true;
    indiceRecorrido = 0;
    temporizadorRecorrido = 0;
    document.getElementById('btn-toggle-tour').textContent = '⏹ Detener Recorrido';
    document.getElementById('tour-status').textContent = 'Modo: Recorrido Guiado Automático';
    irAPuntoRuta(clavesRecorrido[0]);
  }
});

document.querySelectorAll('.nav-btn').forEach((boton) => {
  boton.addEventListener('click', () => {
    detenerRecorridoGuiado();
    irAPuntoRuta(boton.dataset.target);
  });
});

// ==========================================
// 11. INTERACTIVIDAD CON RAYCASTER Y UI
// ==========================================
const lanzadorRayos = new THREE.Raycaster();
const ratonNormalizado = new THREE.Vector2();
let objetoApuntado = null;

const etiquetaFlotante = document.getElementById('hover-tooltip');
const tituloEtiquetaFlotante = document.getElementById('tooltip-title');

function actualizarDeteccionPuntero(evento) {
  ratonNormalizado.x = (evento.clientX / window.innerWidth) * 2 - 1;
  ratonNormalizado.y = -(evento.clientY / window.innerHeight) * 2 + 1;

  lanzadorRayos.setFromCamera(ratonNormalizado, camara);
  const intersecciones = lanzadorRayos.intersectObjects(objetosInteractivos, false);

  if (intersecciones.length > 0) {
    objetoApuntado = intersecciones[0].object;
    document.body.style.cursor = 'pointer';
    tituloEtiquetaFlotante.textContent = objetoApuntado.userData.titulo;
    etiquetaFlotante.classList.remove('hidden');
  } else {
    objetoApuntado = null;
    document.body.style.cursor = arrastrandoRaton ? 'grabbing' : 'default';
    etiquetaFlotante.classList.add('hidden');
  }
}

window.addEventListener('click', (evento) => {
  if (evento.target.closest('.hud-top, .hud-bottom, .info-panel, .modal')) return;
  if (objetoApuntado && objetoApuntado.userData) {
    if (typeof objetoApuntado.userData.alInteractuar === 'function') {
      objetoApuntado.userData.alInteractuar();
    }
    mostrarPanelInformativo(objetoApuntado.userData);
  }
});

function mostrarPanelInformativo(datos) {
  const panel = document.getElementById('info-panel');
  document.getElementById('info-tag').textContent = datos.etiqueta || 'INFORMACIÓN';
  document.getElementById('info-title').textContent = datos.titulo;
  document.getElementById('info-desc').textContent = datos.descripcion;

  const listaEspecificaciones = document.getElementById('info-specs');
  listaEspecificaciones.innerHTML = '';
  (datos.especificaciones || []).forEach((item) => {
    const elementoLista = document.createElement('li');
    elementoLista.textContent = item;
    listaEspecificaciones.appendChild(elementoLista);
  });

  panel.classList.remove('hidden');
}

document.getElementById('btn-close-info').addEventListener('click', () => {
  document.getElementById('info-panel').classList.add('hidden');
});

// ==========================================
// 12. BUCLE DE ANIMACIÓN PRINCIPAL
// ==========================================
const reloj = new THREE.Clock();

function animar() {
  requestAnimationFrame(animar);
  const deltaTiempo = reloj.getDelta();
  const tiempoTranscurrido = reloj.getElapsedTime();

  // 1. Movimiento libre con teclado (WASD / Flechas)
  const velocidadMovimiento = 4.5 * deltaTiempo;
  const vectorAdelante = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), giroHorizontal);
  const vectorDerecha = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), giroHorizontal);

  if (teclasPresionadas['KeyW'] || teclasPresionadas['ArrowUp']) camara.position.addScaledVector(vectorAdelante, velocidadMovimiento);
  if (teclasPresionadas['KeyS'] || teclasPresionadas['ArrowDown']) camara.position.addScaledVector(vectorAdelante, -velocidadMovimiento);
  if (teclasPresionadas['KeyD'] || teclasPresionadas['ArrowRight']) camara.position.addScaledVector(vectorDerecha, velocidadMovimiento);
  if (teclasPresionadas['KeyA'] || teclasPresionadas['ArrowLeft']) camara.position.addScaledVector(vectorDerecha, -velocidadMovimiento);

  // Límites de colisión dentro de la sala
  camara.position.x = Math.max(-9.8, Math.min(9.8, camara.position.x));
  camara.position.z = Math.max(-4.8, Math.min(7.2, camara.position.z));

  // 2. Interpolación suave de cámara (Recorrido guiado o salto a estación)
  if (enRecorridoGuiado) {
    temporizadorRecorrido += deltaTiempo;
    if (temporizadorRecorrido > 6.5) {
      temporizadorRecorrido = 0;
      indiceRecorrido = (indiceRecorrido + 1) % clavesRecorrido.length;
      irAPuntoRuta(clavesRecorrido[indiceRecorrido]);
    }
  }

  if (posicionDestinoCamara && objetivoMiradaCamara) {
    camara.position.lerp(posicionDestinoCamara, 2.2 * deltaTiempo);
    const camaraAuxiliar = camara.clone();
    camaraAuxiliar.lookAt(objetivoMiradaCamara);
    camara.quaternion.slerp(camaraAuxiliar.quaternion, 2.5 * deltaTiempo);

    // Sincronizar ángulos para transición fluida al modo libre
    const angulosEuler = new THREE.Euler().setFromQuaternion(camara.quaternion, 'YXZ');
    giroHorizontal = angulosEuler.y;
    giroVertical = angulosEuler.x;

    if (!enRecorridoGuiado && camara.position.distanceTo(posicionDestinoCamara) < 0.08) {
      posicionDestinoCamara = null;
    }
  }

  // 3. Animaciones matemáticas continuas
  grupoHolograma.position.y = 2.2 + Math.sin(tiempoTranscurrido * 2.0) * 0.15;
  nucleoHolograma.rotation.y = tiempoTranscurrido * 1.1;
  nucleoHolograma.rotation.x = Math.sin(tiempoTranscurrido * 0.8) * 0.4;
  anilloHolograma.rotation.z = tiempoTranscurrido * 0.7;

  paquetesDatos.forEach((paquete, indice) => {
    const angulo = tiempoTranscurrido * 2.2 + (indice * Math.PI * 2) / 3;
    paquete.position.set(Math.cos(angulo) * 0.52, Math.sin(angulo * 1.5) * 0.12, Math.sin(angulo) * 0.52);
  });

  // 4. Animación suave de compuertas interactivas
  const anguloObjetivoPuerta = puertaCDAbierta ? -Math.PI / 2.2 : 0;
  pivotePuertaCD.rotation.y += (anguloObjetivoPuerta - pivotePuertaCD.rotation.y) * 5 * deltaTiempo;

  compuertasTorniquetes.forEach(({ pivote, direccion }) => {
    const anguloObjetivoCompuerta = accesoConcedido ? (Math.PI / 2) * direccion : 0;
    pivote.rotation.y += (anguloObjetivoCompuerta - pivote.rotation.y) * 6 * deltaTiempo;
  });

  // 5. Actualizar pantalla dinámica del Videowall SOC
  actualizarLienzoVideowall(tiempoTranscurrido);

  renderizador.render(escena, camara);
}

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight;
  camara.updateProjectionMatrix();
  renderizador.setSize(window.innerWidth, window.innerHeight);
});

animar();