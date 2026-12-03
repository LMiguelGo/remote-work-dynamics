# Remote Work Dynamics

> **Infraestructura Telemática para el Análisis de Dinámicas de Trabajo Remoto**  
> *Proyecto Académico para la asignatura de Énfasis IV — Universidad del Cauca*

Plataforma telemática orientada al monitoreo no invasivo y análisis integral de la productividad y el bienestar en equipos de desarrollo de software bajo modalidad remota. El sistema combina telemetría ambiental (nodo IoT ESP32), señales de conectividad de red, metadatos de herramientas de ingeniería (GitHub, Jira y SonarQube) y encuestas breves de percepción para calcular indicadores normalizados sin capturar contenido sensible (código fuente, mensajes de commit, descripciones de tareas ni audio).

---

## Marco Teórico: Modelo SPACE

El diseño analítico del proyecto se fundamenta en el marco **SPACE**, propuesto por Forsgren et al. en el artículo *"The SPACE of Developer Productivity: There's more to it than you think"* (*ACM Queue*, 2021). Este enfoque plantea que la productividad en ingeniería de software es multidimensional y no puede evaluarse mediante una única métrica de actividad aislada, sino equilibrando medidas objetivas de telemetría con percepciones subjetivas a través de cinco dimensiones.

En esta implementación, el motor de analítica ([`server/analytics/`](server/analytics/README.md)) procesa **28 métricas** normalizadas en una escala de 0 a 10 (con estados de criticidad *óptimo*, *precaución* y *crítico*), agrupadas en las cinco dimensiones del marco SPACE:

| Dimensión SPACE | Enfoque en el proyecto | Métricas y fuentes principales |
| :--- | :--- | :--- |
| **S — Satisfacción y bienestar** (*Satisfaction and well-being*) | Evalúa la percepción del trabajador, la carga fuera de jornada y el confort físico del puesto remoto. | Tiempo extralaboral, ánimo (eNPS), fatiga y percepción de herramientas (`web_app`); ruido ambiental, temperatura y humedad (`esp32`). |
| **P — Rendimiento** (*Performance*) | Mide la calidad y estabilidad del trabajo entregado, más allá del volumen producido. | Tasa de PRs aprobados al primer intento (`github`); MTTR (`jira`); cobertura de pruebas, líneas duplicadas, deuda técnica y rating de seguridad (`sonarqube`). |
| **A — Actividad** (*Activity*) | Registra el ritmo de contribución y avance en ciclos de trabajo respecto al histórico propio del desarrollador. | Story points completados y tickets resueltos por sprint (`jira`); PRs cerrados por sprint y racha de días sin commits (`github`). |
| **C — Comunicación y colaboración** (*Communication and collaboration*) | Analiza la agilidad en revisiones, la cultura de documentación y la coordinación del equipo. | Tiempo de respuesta a revisiones de PR y commits de documentación (`github`); encuesta de coordinación TCS y percepción de documentación (`web_app`). |
| **E — Eficiencia y flujo** (*Efficiency and flow*) | Identifica fricciones en el proceso de entrega y condiciones de conectividad que interrumpen el trabajo continuo. | Tiempo de ciclo y porcentaje de tiempo bloqueado (`jira`); latencia, pérdida de paquetes, velocidad de descarga/carga e interrupciones de red (`network`). |

**Referencia principal:**  
Forsgren, N., Storey, M.-A., Maddila, C., Zimmermann, T., Houck, B., & Butler, J. (2021). *The SPACE of Developer Productivity: There's more to it than you think*. ACM Queue, 19(1), 20–48.

---

## Arquitectura y Flujo de Datos
- **Privacidad por diseño:** El sistema almacena únicamente metadatos y agregados estadísticos; las métricas individuales no se exponen con fines punitivos y cada rol (empleado, líder, gerente y administrador) accede solo a las vistas autorizadas.
- **Documentación técnica:** El detalle de contratos de eventos, esquema de base de datos e interoperabilidad entre contenedores se encuentra en [`docs/guia-despliegue/interoperabilidad.md`](docs/guia-despliegue/interoperabilidad.md) y [`docs/guia-despliegue/data_guide.md`](docs/guia-despliegue/data_guide.md).

---

## Equipo de Trabajo y Asignación de Módulos

Para garantizar un desarrollo ordenado y libre de conflictos en Git, el proyecto se organizó en módulos independientes con responsabilidades definidas por integrante:

| Integrante | Rol / Especialidad | Módulo Principal | Responsabilidades Técnicas |
| :--- | :--- | :--- | :--- |
| **Karol Tatiana Palechor** | Líder / Scrum Master | `docs/`<br>`.github/` | Gestión de backlog, revisión y aprobación de Pull Requests (PRs), plantillas de issues y seguimiento de sprints. |
| **Briyith Vaneza Guacas** | Arquitecta Telemática | `docs/guia-despliegue/`<br>`server/` | Diagramación de arquitectura telemática, flujos de red, Docker Compose y topología del sistema. |
| **Layla Vanessa Zúñiga** | Captura / Sensores | `esp-32/` | Lectura de sensores ambientales (DHT22 e INMP441) y calibración del nodo físico. |
| **Luis Miguel Gomez** | Comunicaciones / Edge / MQTT | `esp-32/`<br>`server/mosquitto/` | Transmisión de eventos por MQTT/TLS, configuración del broker Mosquitto y proxy inverso con Nginx. |
| **Jose Martin Gonzalez** | Backend / APIs | `server/backend/`<br>`server/database/` | Desarrollo de API REST, ingesta de webhooks, persistencia en PostgreSQL/TimescaleDB y control de acceso por roles. |
| **Yulieth Gabriela Jaramillo** | Analítica de Datos | `server/analytics/`<br>`integrations/` | Implementación de las 28 métricas SPACE, normalización, cálculo de correlaciones e integración con Jira y GitHub. |
| **Angela Isabel Becerra** | UX / Dashboard / Ética | `server/frontend/`<br>`docs/pruebas/` | Interfaz web para roles de usuario, visualización de indicadores y lineamientos de privacidad (*Privacy by Design*). |

---

## Estructura del Repositorio

```text
remote-work-dynamics/
├── .github/                   # Plantillas de Issues/PRs y CODEOWNERS
├── docs/                      # Documentación técnica y validación del proyecto
│   ├── guia-despliegue/       # Guías de despliegue, interoperabilidad y contrato de datos
│   └── pruebas/               # Casos de prueba, evidencias y pruebas de rendimiento
├── esp-32/                    # Firmware PlatformIO para nodo ambiental ESP32 (DHT22 + INMP441)
├── integrations/              # Documentación y configuración de conectores externos
│   ├── github/                # Webhooks de commits, PRs y revisiones
│   └── jira/                  # Reglas de automatización de incidencias y sprints
└── server/                    # Infraestructura de servicios en Docker Compose
    ├── analytics/             # Motor FastAPI para cálculo SPACE, ETL y correlaciones
    ├── backend/               # API REST Node.js/Express, ingesta y consumidor MQTT
    ├── database/              # Scripts de inicialización y esquema TimescaleDB
    ├── frontend/              # Aplicación web React + TypeScript + Vite
    ├── mosquitto/             # Configuración del broker MQTT
    └── nginx/                 # Proxy inverso (Nginx Proxy Manager)
```

---

## Guía de Clonación y Despliegue Rápido

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/LMiguelGo/remote-work-dynamics.git
   cd remote-work-dynamics
   ```

2. **Configurar variables de entorno y levantar los servicios:**

   ```bash
   cd server
   cp .env.example .env
   docker compose up -d --build
   ```

3. **Inicializar credenciales MQTT y datos base (primera ejecución):**

   ```bash
   docker exec -it mosquitto mosquitto_passwd -cb /mosquitto/config/password_file test-backend test-password-1
   docker compose exec backend npm run seed
   ```

Para el despliegue completo paso a paso (incluyendo carga de datos de prueba, configuración de Nginx y pruebas), consulte:

- [Guía de despliegue](docs/guia-despliegue/deploy-guide.md)
- [Pruebas del MVP telemático](docs/pruebas/PRUEBAS.md)
- [Firmware ESP32](esp-32/README.md)
