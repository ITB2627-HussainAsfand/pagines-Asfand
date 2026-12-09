/* =====================================================================
   DATOS DEL PORTFOLIO  —  edita SOLO este archivo para personalizarlo.
   - Añadir proyecto  : copia un bloque de PROJECTS (nuevo puerto + cable + equipo).
   - Eliminar proyecto: borra su bloque.
   - rackU: unidad del rack donde va su equipo (1-14). size: unidades que ocupa.
   - type : 'switch' | 'server' | 'nas' | 'firewall' | 'patch'
   - Página propia: cada proyecto se abre en Pagines/<id>/ (duplica una carpeta y renómbrala con el id).
     Para enlazar a otra web, añade url: "https://..." en el proyecto.
   - Imágenes / PDF: copia tus archivos a assets/img y assets/docs y pon la ruta.
   ===================================================================== */
const SITE = {
  name: "Tu Nombre",
  tagline: "Técnico en Administración de Sistemas Informáticos en Red · Laboratorio de redes y sistemas",
  about: "Estudiante de ASIR apasionado por las redes, los servidores y la seguridad. Me gusta montar, romper y volver a montar infraestructuras para entender cómo funcionan por dentro.",
  education: ["CFGS Administración de Sistemas Informáticos en Red (ASIR) — Tu centro, 2024-2026", "Curso de redes (Cisco / CCNA) — Plataforma, 2025"],
  skills: {
    "Sistemas operativos": ["Windows Server", "Ubuntu Server", "Debian", "Windows 11", "Kali Linux"],
    "Redes": ["VLAN", "Routing / OSPF", "DHCP", "DNS", "VPN", "NAT"],
    "Herramientas": ["VirtualBox", "VMware", "Wireshark", "Packet Tracer", "Git", "Docker"],
    "Habilidades": ["Resolución de problemas", "Documentación técnica", "Trabajo en equipo", "Autoaprendizaje"]
  },
  contact: { email: "tu@email.com", linkedin: "https://linkedin.com/in/tuusuario", github: "https://github.com/tuusuario" },
  cv: "assets/docs/cv.pdf"   // currículum descargable
};

const RACK_UNITS = 14;
// Equipos decorativos del rack (sin cable)
const RACK_DECOR = [
  { u: 1, type: "patch", size: 1, label: "Patch panel 24p" },
  { u: 14, type: "ups", size: 1, label: "SAI / UPS" }
];

const PROJECTS = [
  { id: "redes", label: "Proyecto de redes", color: "#38a8ff", rackU: 3, size: 1, type: "switch",
    name: "Diseño e implantación de red corporativa",
    desc: "Red con VLAN, routing entre VLAN y servicios básicos para una pyme simulada.",
    objectives: ["Segmentar la red por departamentos", "Garantizar la comunicación entre VLAN", "Documentar el direccionamiento IP"],
    tech: ["VLAN 802.1Q", "OSPF", "DHCP", "NAT"], os: ["Cisco IOS", "Ubuntu Server"], tools: ["Packet Tracer", "Wireshark"],
    procedure: ["Diseño del esquema lógico y plan de direccionamiento", "Configuración de switches y router", "Pruebas de conectividad y captura de tráfico"],
    results: ["Red segmentada y funcional", "Reducción del tráfico broadcast"],
    images: [], video: "", pdf: "assets/docs/redes.pdf", github: "" },
  { id: "servidores", label: "Administración de servidores", color: "#2dff8a", rackU: 5, size: 2, type: "server",
    name: "Servidor Linux multiservicio",
    desc: "Servidor con servicios web, DNS, DHCP y compartición de archivos.",
    objectives: ["Instalar y asegurar el servidor", "Automatizar copias de seguridad"],
    tech: ["Apache", "Bind9", "Samba", "SSH"], os: ["Ubuntu Server 24.04"], tools: ["systemd", "rsync", "cron"],
    procedure: ["Instalación base y bastionado", "Despliegue de servicios", "Monitorización y backups"],
    results: ["Servicios estables durante las pruebas"],
    images: [], video: "", pdf: "", github: "https://github.com/tuusuario/servidor-linux" },
  { id: "ciber", label: "Ciberseguridad", color: "#ff4d6d", rackU: 8, size: 1, type: "firewall",
    name: "Cortafuegos y hardening",
    desc: "Perímetro protegido con cortafuegos, reglas de filtrado y análisis de vulnerabilidades.",
    objectives: ["Filtrar el tráfico entrante y saliente", "Detectar y corregir vulnerabilidades"],
    tech: ["iptables / nftables", "IDS", "Fail2ban"], os: ["pfSense", "Kali Linux"], tools: ["Nmap", "OpenVAS"],
    procedure: ["Definición de políticas", "Implementación de reglas", "Auditoría con Nmap y OpenVAS"],
    results: ["Superficie de ataque reducida", "Informe de vulnerabilidades"],
    images: [], video: "", pdf: "", github: "" },
  { id: "virt", label: "Virtualización", color: "#b48cff", rackU: 9, size: 2, type: "server",
    name: "Laboratorio de virtualización",
    desc: "Entorno virtual con varias máquinas, redes internas y plantillas reutilizables.",
    objectives: ["Montar un laboratorio reproducible", "Crear plantillas y snapshots"],
    tech: ["Hipervisor tipo 1/2", "Redes virtuales", "Snapshots"], os: ["Proxmox", "Windows Server 2022"], tools: ["VirtualBox", "VMware"],
    procedure: ["Instalación del hipervisor", "Creación de VMs y redes", "Plantillas y backups"],
    results: ["Laboratorio desplegable en minutos"],
    images: [], video: "", pdf: "", github: "" },
  { id: "bbdd", label: "Bases de datos", color: "#ffb347", rackU: 11, size: 2, type: "nas",
    name: "Servidor de bases de datos",
    desc: "MySQL/MariaDB con replicación, usuarios, permisos y copias de seguridad.",
    objectives: ["Diseñar el modelo de datos", "Configurar replicación y backups"],
    tech: ["MariaDB", "SQL", "Replicación"], os: ["Debian 12"], tools: ["DBeaver", "mysqldump"],
    procedure: ["Modelo E/R y creación de tablas", "Gestión de usuarios", "Replicación maestro-esclavo"],
    results: ["Datos replicados y recuperables"],
    images: [], video: "", pdf: "", github: "" },
  { id: "scripting", label: "Automatización y scripting", color: "#3de0d0", rackU: 13, size: 1, type: "server",
    name: "Automatización con scripts",
    desc: "Scripts para altas de usuarios, copias de seguridad y tareas programadas.",
    objectives: ["Reducir tareas manuales repetitivas"],
    tech: ["Bash", "PowerShell", "Python"], os: ["Linux", "Windows"], tools: ["Git", "cron", "Task Scheduler"],
    procedure: ["Análisis de tareas", "Desarrollo y pruebas", "Programación y logs"],
    results: ["Altas masivas de usuarios en segundos"],
    images: [], video: "", pdf: "", github: "https://github.com/tuusuario/scripts" }
];
/* images: [{src:"assets/img/captura1.png", caption:"Topología"}]   video: "assets/img/demo.mp4" */
