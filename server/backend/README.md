# Backend — Infraestructura Telemática para el Análisis de Dinámicas de Trabajo Remoto

El backend es el servicio central del sistema. Recibe los datos que envían el ESP32, GitHub, Jira y la aplicación web, los valida, los guarda en PostgreSQL con TimescaleDB y los entrega por medio de una API REST con control de acceso por rol. Los puntajes del marco SPACE los calcula el contenedor de analítica, y el backend lee esos resultados y le entrega a cada rol solo la información que le corresponde.

Está desarrollado con **Node.js 22** y **Express 4**, usa **JSON Web Tokens (JWT)** para las sesiones y el cliente **pg** para conectarse a PostgreSQL. Las lecturas del ESP32 llegan por medio del broker **MQTT** Mosquitto o por HTTP.

## Contenido

- [Descripción](#descripción)
- [Integración con los demás módulos](#integración-con-los-demás-módulos)
- [Arquitectura interna](#arquitectura-interna)
- [Requisitos](#requisitos)
- [Variables de entorno](#variables-de-entorno)
- [Ejecución](#ejecución)
- [API](#api)
- [Seguridad](#seguridad)
- [Pruebas](#pruebas)
- [Problemas que pueden presentarse y cómo solucionarlos](#problemas-que-pueden-presentarse-y-cómo-solucionarlos)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Decisiones de diseño](#decisiones-de-diseño)

---

## Descripción

El backend registra señales de la actividad de trabajo sin acceder a contenido privado, y su principio de diseño es guardar solo los datos necesarios. De cada commit guarda el hash corto y el prefijo de Conventional Commits, como `feat` o `fix`, y de cada pull request guarda el número, la acción y la cantidad de líneas agregadas y borradas, pero nunca guarda el mensaje del commit ni el código. De cada tarea de Jira guarda la clave, el tipo, los estados y los puntos de historia, pero nunca guarda el título ni la descripción. Del ESP32 guarda la temperatura, la humedad y el nivel de ruido, y nunca guarda audio. El token de sesión solo contiene el id y el rol de la persona y un indicador de si su clave todavía es temporal.

El servicio se encarga de recibir los datos, guardarlos y controlar quién accede a ellos, pero no calcula el puntaje SPACE. Ese cálculo lo hace el contenedor de analítica, que escribe sus resultados en dos tablas de la base de datos, y el backend lee esas tablas y entrega los resultados por la API. Si la analítica todavía no ha calculado resultados, la API responde con una estructura válida sin datos.

### Roles y visibilidad

| Rol | Información a la que accede y acciones que puede hacer |
|---|---|
| Administrador del sistema | Crea las cuentas, asigna los roles, restablece claves y configura cada cuántos minutos la analítica recalcula los resultados del día. No tiene acceso a las métricas |
| Empleado | Consulta las condiciones ambientales de su puesto de trabajo, su jornada, sus alertas y la información de qué datos se recogen. Inicia y finaliza su jornada, responde las encuestas y ajusta sus umbrales de temperatura, humedad y ruido. No tiene acceso a ninguna métrica de productividad, ni siquiera a las suyas |
| Líder de equipo | Consulta el puntaje de cada integrante de su equipo con el detalle por dimensión, el resultado agregado del equipo, los últimos registros de cada integrante y la conectividad del equipo |
| Gerente | Consulta los equipos de su organización agrupados por líder, el detalle de cualquier integrante de su organización, el estado de los dispositivos y la conectividad |

Las métricas solo se calculan para el rol de empleado. El líder y el gerente consultan esas métricas, pero el sistema no calcula métricas sobre ellos.

---

## Integración con los demás módulos

El backend es el único componente que procesa los datos que llegan desde fuera del servidor y el único que guarda eventos en la base de datos. Todos los contenedores están conectados a la red interna de Docker `app-network`, y desde Internet solo se puede acceder al contenedor de Nginx Proxy Manager, por los puertos 80, 443 y 8883.

```
 Internet                                    Servidor (red interna app-network)

 Navegador ── HTTPS 443 ──┐                 ┌── /      ──► frontend :3000
 GitHub ───── HTTPS 443 ──┤                 │
 Jira ─────── HTTPS 443 ──┼──► nginx ───────┼── /api   ──► backend :3000 ──── SQL ────► database :5432
 ESP32 ────── MQTTS 8883 ─┘  (Nginx Proxy   │                 ▲   │                         ▲
                              Manager)      │                 │   └── HTTP ──► analytics :8000 ┘ SQL
                                            └── 8883 ──► mosquitto :1883
                                                              │
                                                              └── el backend se suscribe al tópico del ESP32
```

### Comunicación con cada módulo

| Módulo | Forma de comunicación | Autenticación | Datos que se intercambian | Configuración en el backend |
|---|---|---|---|---|
| Nginx Proxy Manager | Recibe las conexiones HTTPS y reenvía al backend las peticiones cuya ruta empieza por `/api`, por HTTP dentro de la red interna, a `backend:3000`. También recibe las conexiones MQTT cifradas del puerto 8883 y las reenvía a `mosquitto:1883` | La conexión desde Internet está cifrada con TLS hasta Nginx Proxy Manager, con certificados de Let's Encrypt | Todas las peticiones de la API y de la ingesta | `trust proxy` en 1, para que el backend lea la IP real del cliente en la cabecera `X-Forwarded-For` |
| Frontend | Peticiones REST con cuerpo JSON a `/api`, que pasan por Nginx Proxy Manager | Token JWT en la cabecera `Authorization: Bearer` | Inicio de sesión, paneles por rol, jornada, encuestas, umbrales y administración de cuentas | `CORS_ORIGIN` |
| Mosquitto | El backend se conecta como cliente MQTT y se suscribe al tópico donde publican los ESP32 | Usuario y clave del broker, guardados en `password_file`. La lista de control de acceso (`acl_file`) le permite al backend leer los tópicos de los dispositivos y a cada ESP32 publicar solo en el suyo | Un mensaje JSON con una lectura cada 5 s por dispositivo | `MQTT_URL`, `MQTT_TOPIC`, `MQTT_USERNAME`, `MQTT_PASSWORD` |
| ESP32 por HTTP | `POST /api/ingesta/esp32`, como alternativa a MQTT | Token de ingesta en la cabecera `X-Ingest-Token` | La misma lectura JSON que se publica por MQTT | `INGEST_TOKEN` |
| GitHub | Webhook que envía cada notificación a `POST /api/ingesta/github` | Firma HMAC SHA-256 del cuerpo en la cabecera `X-Hub-Signature-256` | Notificaciones de los eventos `push`, `pull_request` y `pull_request_review` | `GITHUB_WEBHOOK_SECRET` |
| Jira | Dos reglas de Jira Automation que envían una solicitud web a `POST /api/ingesta/jira` | Token de ingesta en la cabecera `X-Ingest-Token` | Notificaciones de tarea creada y de cambio de estado de una tarea | `INGEST_TOKEN`, `JIRA_STORY_POINTS_FIELD` |
| Base de datos | Consultas SQL por medio de un pool de conexiones de `pg` hacia `database:5432` | Usuario y clave de PostgreSQL | Lee y escribe las cuentas, las fuentes de datos y los eventos, y lee los resultados de la analítica | `DATABASE_URL` |
| Analítica | Peticiones HTTP dentro de la red interna a `analytics:8000` | Ninguna, porque el puerto 8000 solo es accesible dentro de la red interna | Catálogo de las 28 métricas, correlaciones de cada persona y configuración del recálculo | `ANALYTICS_URL`, `ANALYTICS_TIMEOUT_MS`, `ANALYTICS_CATALOGO_TTL_MS` |

### Escritura y lectura de las tablas

| Tabla | Módulo que escribe | Módulo que lee |
|---|---|---|
| `users`, `roles`, `teams`, `team_roles` | El backend. El seed carga las cuatro tablas, y el administrador agrega filas a `users` cuando crea una cuenta | El backend |
| `employee_profiles` | El backend, con el seed, cuando el administrador crea una cuenta de empleado y cuando el empleado cambia sus umbrales | El backend y la analítica, que lee la jornada pactada |
| `data_sources` | El backend, con el seed y cuando el administrador crea una cuenta de empleado, que recibe su fuente `web_app`. Las fuentes de GitHub, Jira y el ESP32 se registran con una inserción SQL manual | El backend y la analítica |
| `events` | Solo el backend | El backend y la analítica |
| `dimension_analyses`, `metric_analyses` | Solo la analítica | El backend |
| `alerts` | Ningún módulo, porque la generación automática de alertas no está implementada | El backend |

### Comportamiento ante la falla de un módulo

| Módulo que falla | Efecto en el backend |
|---|---|
| La base de datos | El contenedor del backend sigue en ejecución, pero todas las rutas que consultan la base de datos responden 500 hasta que la base de datos vuelve a funcionar. Las lecturas MQTT que llegan durante ese tiempo no se pueden guardar y se pierden |
| Mosquitto | El cliente MQTT del backend intenta reconectarse cada 5 s y el resto del backend sigue en funcionamiento. Las lecturas que el ESP32 toma mientras el broker no está disponible se pierden, porque el firmware no tiene un búfer local |
| La analítica, antes de que el backend haya obtenido el catálogo de métricas | Las rutas de detalle de una persona responden 503. Las demás rutas siguen funcionando con normalidad |
| La analítica, cuando el backend ya obtuvo el catálogo de métricas | El backend usa el catálogo que tiene guardado en memoria, aunque ya haya vencido, y la respuesta del detalle incluye `correlaciones: null` |
| El backend, por ejemplo mientras se reinicia | GitHub y Jira registran la entrega como fallida y no la vuelven a enviar automáticamente. En GitHub se puede reenviar manualmente desde *Recent Deliveries* con la opción *Redeliver*, y Jira deja el error en el registro de auditoría de la regla. Las lecturas MQTT de ese intervalo se pierden |

### Contratos con los demás módulos

- [`docs/guia-despliegue/data_guide.md`](../../docs/guia-despliegue/data_guide.md) define el tipo y los campos de cada evento que guarda el backend.
- [`docs/guia-despliegue/interoperabilidad.md`](../../docs/guia-despliegue/interoperabilidad.md) indica qué módulo escribe y qué módulo lee cada tabla, y qué se debe revisar cuando una de ellas cambia.
- [`server/analytics/docs/contrato_backend.md`](../analytics/docs/contrato_backend.md) define las rutas que el backend consulta en la analítica y el formato de sus respuestas.
- [`integrations/jira/README.md`](../../integrations/jira/README.md) contiene la configuración de las dos reglas de Jira Automation, con su URL, sus encabezados y su cuerpo.

---

## Arquitectura interna

El código está organizado en capas. Cada capa tiene una sola responsabilidad y no depende de las capas que están por encima de ella.

```
backend/
├── scripts/
│   └── seed.js        Carga los roles, las cuentas iniciales y la estructura de equipos
├── src/
│   ├── server.js      Inicia el servidor HTTP y el cliente MQTT, y los cierra en orden cuando el contenedor se detiene
│   ├── app.js         Configura Express (helmet, CORS y el analizador de JSON) y registra las rutas
│   ├── config/        Lee las variables de entorno e impide que el servicio inicie en producción sin los secretos
│   ├── routes/        Define cada ruta y la cadena de middlewares que la protege
│   ├── middlewares/   Sesión, rol, clave temporal, token de ingesta, firma de GitHub, tipo de contenido, validación, límites y errores
│   ├── controllers/   Leen los datos de la petición, llaman a los repositorios y a los servicios y definen la respuesta HTTP
│   ├── services/      Lógica sin acceso a la base de datos, como la conversión de las notificaciones y de las lecturas en eventos, la preparación de los paneles y el cliente HTTP de la analítica
│   ├── repositories/  Consultas SQL parametrizadas, agrupadas por tabla
│   ├── db/            Pool de conexiones a PostgreSQL
│   ├── mqtt/          Cliente MQTT que se suscribe al tópico de los dispositivos y recibe las lecturas del ESP32
│   └── utils/         Validadores de entrada, política de claves y manejo de fechas
├── tests/             Pruebas automáticas con node:test
├── Dockerfile         Imagen de producción basada en node:22-alpine, sin las dependencias de desarrollo y con el usuario node
├── .env.example       Variables de ejemplo para desarrollo
└── package.json
```

### Flujo de control de una petición

1. Express recibe la petición y la procesa con la configuración de `app.js`, en este orden: `trust proxy`, helmet, CORS y el analizador del cuerpo JSON. Cuando el analizador lee el cuerpo, también guarda una copia sin modificar en `req.rawBody`, porque la firma de GitHub se calcula sobre el cuerpo exacto que se envió.
2. Según su ruta, la petición pasa al enrutador de `/api`, que atiende los paneles, o al de `/api/ingesta`, que recibe los datos de los sensores y de las integraciones. Cada ruta ejecuta en orden su cadena de middlewares, y cualquier middleware puede detener la petición y responder con un código de error.
3. En las rutas de los paneles, la cadena es `exigeSesion`, que responde 401 si el token no está, fue modificado o ya venció, `exigeClaveActualizada`, que responde 403 si la persona todavía no ha cambiado su clave temporal, `exigeRol`, que responde 403 si el rol no corresponde, `exigeJson`, que responde 415 si el cuerpo no es JSON, y `validarCon`, que responde 400 con la lista de errores de validación.
4. En las rutas de ingesta, la cadena es el límite de 60 peticiones por minuto, que responde 429, `exigeTokenIngesta` o `exigeFirmaGithub`, que responden 401, `exigeJson`, que responde 415, y la validación de la lectura, que responde 400.
5. El controlador lee los datos de la petición, llama a los repositorios para leer o escribir en la base de datos y a los servicios para preparar la respuesta, y define el código HTTP. Cuando el líder o el gerente consultan los datos de una persona, el controlador comprueba que la persona pertenezca a su equipo o a su organización y, si no pertenece, responde 404.
6. Si un controlador o un repositorio lanza un error, `error.middleware` lo escribe en el registro del contenedor y responde con el código HTTP del error o, si el error no tiene uno, con 500.

### Flujo de datos por capa

| Capa | Datos que recibe | Datos que entrega |
|---|---|---|
| `routes` | La petición HTTP con su método y su ruta | La petición a la cadena de middlewares y al controlador de esa ruta |
| `middlewares` | Las cabeceras y el cuerpo de la petición | `req.usuario` con el id y el rol de la persona cuando el token es válido, o una respuesta de error que detiene la petición |
| `controllers` | `req.params`, `req.query`, `req.body` y `req.usuario` | Los parámetros que necesitan los repositorios y los servicios, y al final la respuesta JSON con su código HTTP |
| `services` | Una notificación de GitHub o de Jira, una lectura del ESP32 o las filas que leyeron los repositorios | Eventos que solo contienen metadatos, o la respuesta del panel ya preparada. `analitica.client` entrega además el catálogo de métricas y las correlaciones que consulta en la analítica |
| `repositories` | Los valores de la consulta, por ejemplo el id de una persona o un evento para guardar | Las filas que devuelve PostgreSQL |
| `db` | La consulta SQL y sus parámetros | El resultado de PostgreSQL, por medio de una conexión del pool |
| `mqtt` | Cada mensaje que el broker entrega del tópico de los dispositivos | La lectura convertida a un objeto JSON, que se procesa con el mismo servicio de la ingesta por HTTP |

### Recorrido de una consulta del líder

```
GET /api/equipo   (token de un líder)
   │
   ├─ exigeSesion          verifica el token ──── si no es válido ──→ 401
   ├─ exigeRol('lider')    revisa el rol ──── si no es líder ──→ 403
   ├─ lider.controller     pide los integrantes del equipo y sus resultados
   ├─ repositories         leen los integrantes y las tablas de análisis
   ├─ equipo.service       prepara el detalle por dimensión y el resultado agregado del equipo
   └─ 200 con los datos del equipo
```

### Recorrido del detalle de una persona

```
GET /api/equipo/integrantes/4/analitica   (token de un líder)
   │
   ├─ exigeSesion, exigeRol ──── si no son válidos ──→ 401 o 403
   ├─ lider.controller      comprueba que la persona pertenezca a su equipo ──── si no pertenece ──→ 404
   ├─ analitica.controller  valida los parámetros dias y semanas ──── si no son válidos ──→ 400
   ├─ analitica.client      pide a la analítica el catálogo de métricas y lo guarda 10 minutos
   │                        ──── si no lo obtiene y no tiene uno guardado ──→ 503
   ├─ analyses.repo         lee de la base de datos los resultados guardados de la persona
   ├─ analitica.client      pide a la analítica las correlaciones (si la analítica no responde, quedan en null)
   ├─ analitica.service     prepara las cinco dimensiones con su historial, sus franjas y sus correlaciones
   └─ 200 con el detalle
```

### Recorrido de una lectura del ESP32

Por MQTT, que es la vía que usa el ESP32 en el despliegue actual:

```
El ESP32 publica en el tópico ──► mosquitto ──► mqtt/subscriber.js
   │
   ├─ JSON.parse              si el mensaje no es JSON válido, lo descarta y lo escribe en el registro
   ├─ ingest.service          valida la lectura ──── si está mal formada, la descarta
   ├─ dataSources.repo        busca la fuente por el campo dispositivo ──── si no existe, descarta la lectura
   ├─ ingest.service          convierte la lectura en un evento ambiental_reading
   └─ events.repo             INSERT en la tabla events
```

Por HTTP, el recorrido es el mismo, pero antes la petición pasa por el límite de peticiones, la validación del token de ingesta y la validación de la lectura. En lugar de descartar la lectura, el backend responde 401, 400 o 404.

### Recorrido de una notificación de GitHub o de Jira

```
POST /api/ingesta/github   (o /api/ingesta/jira)
   │
   ├─ límite de 60 peticiones por minuto ──── si se supera ──→ 429
   ├─ exigeFirmaGithub        (o exigeTokenIngesta en Jira) ──── si no es válido ──→ 401
   ├─ github.service          (o jira.service) convierte la notificación en eventos que solo contienen metadatos
   ├─ dataSources.repo        busca la fuente por el usuario de GitHub o por el accountId de Jira
   │                          ──── si no existe, no guarda el evento y escribe "Aviso de github ignorado" en el registro
   ├─ events.repo             INSERT de cada evento
   └─ 200 con { ok, guardados }
```

---

## Requisitos

- Docker y Docker Compose.
- Node.js 22 o una versión posterior, solo para ejecutar las pruebas fuera del contenedor.

La base de datos, el broker, la analítica y el frontend se ejecutan como servicios del mismo `docker-compose.yml`. La base de datos no publica ningún puerto hacia la máquina anfitriona ni hacia Internet, y solo los otros contenedores pueden conectarse a ella por la red interna.

---

## Variables de entorno

En el servidor, el backend no usa un archivo `.env` propio. Las variables se definen en `server/.env`, que se crea a partir de `server/.env.example`, y Docker Compose se las pasa al contenedor sin valores por defecto. Algunas variables cambian de nombre en ese paso. `CORS_ORIGINS` llega al backend como `CORS_ORIGIN`, `BACKEND_PORT` llega como `PORT`, y `DATABASE_URL` se forma con `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT` y `POSTGRES_DB`.

Si una variable no está definida en `server/.env`, Docker Compose la pasa al contenedor como una cadena vacía y el backend usa su valor de desarrollo. Por ejemplo, sin `MQTT_URL` el backend intenta conectarse a `mqtt://broker-mqtt:1883`, un nombre de host que no existe en este despliegue, porque el contenedor del broker se llama `mosquitto`. En producción, si falta `JWT_SECRET` o `INGEST_TOKEN`, el proceso del backend se detiene con un mensaje de error cuando intenta iniciar, y si falta `GITHUB_WEBHOOK_SECRET`, la ruta de GitHub responde 503.

| Variable | Descripción |
|---|---|
| `PORT` | Puerto en el que el backend recibe las peticiones. En el servidor toma el valor de `BACKEND_PORT`, que debe coincidir con el puerto configurado en Nginx Proxy Manager para `/api` (3000) |
| `NODE_ENV` | `production` en el servidor, definido en `server/.env`. En ese modo el backend no inicia sin un `JWT_SECRET` y un `INGEST_TOKEN` propios |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |
| `JWT_SECRET` | Clave con la que se firman los tokens de sesión |
| `INGEST_TOKEN` | Token que comparten el ESP32 cuando envía por HTTP, la ingesta por contrato y las reglas de Jira |
| `MQTT_URL` | Dirección del broker, por ejemplo `mqtt://mosquitto:1883` |
| `MQTT_TOPIC` | Tópico al que se suscribe el backend para recibir las lecturas del ESP32 |
| `MQTT_USERNAME`, `MQTT_PASSWORD` | Usuario y clave con los que el backend se autentica en el broker |
| `CORS_ORIGIN` | Orígenes que CORS permite, separados por comas |
| `GITHUB_WEBHOOK_SECRET` | Clave compartida con el webhook de GitHub, con la que se comprueba la firma de cada notificación |
| `GITHUB_TOKEN` | Variable reservada. El código actual no la usa |
| `JIRA_STORY_POINTS_FIELD` | Identificador del campo de puntos de historia en Jira, por ejemplo `customfield_10016` |
| `ANALYTICS_URL` | Dirección de la analítica en la red interna. El valor por defecto es `http://analytics:8000` |
| `ANALYTICS_TIMEOUT_MS`, `ANALYTICS_CATALOGO_TTL_MS` | Tiempo máximo que el backend espera una respuesta de la analítica (4000 ms) y tiempo que conserva el catálogo de métricas en memoria (10 minutos) |

Las tres variables de la analítica no están en el `docker-compose.yml`, así que en el servidor el backend usa sus valores por defecto.

El `JWT_SECRET` y el `INGEST_TOKEN` de producción se generan como cadenas largas y aleatorias, por ejemplo con `openssl rand -hex 32`. Los valores que traen los archivos `.env.example` solo sirven para desarrollo.

Los valores reales solo se guardan en `server/.env`, que está incluido en `.gitignore`, y se comparten con el equipo por un canal privado. Si una clave se sube al repositorio por error, no es suficiente con borrarla en un commit nuevo, porque queda en el historial. En ese caso se genera una clave nueva y se cambia en todos los lugares donde se usa. El `INGEST_TOKEN` está en `server/.env` y en las dos reglas de Jira, y la clave del webhook está en `server/.env` y en la configuración del webhook en GitHub. Después de cambiar `server/.env`, se vuelve a crear el contenedor del backend con `docker compose up -d backend`.

---

## Ejecución

La [guía de despliegue](../../docs/guia-despliegue/deploy-guide.md) explica cómo se configuran Nginx Proxy Manager y el modo de producción. Esta sección contiene los comandos propios del backend.

Desde la carpeta `server`, con el archivo `server/.env` ya creado a partir de `server/.env.example`, se construyen las imágenes y se inician todos los contenedores:

```bash
docker compose up -d --build
```

La primera vez que se inicia el sistema, se cargan los roles, las cuentas iniciales y la estructura de equipos con el script de seed, que se ejecuta dentro del contenedor del backend:

```bash
docker compose exec backend npm run seed
```

Salida esperada:

```
Seed completado. Usuarios creados: admin1, gerente1, lider1, empleado1, empleado2
Conteos: { ... }
```

Cada cuenta se crea con una clave temporal aleatoria, que cada persona debe cambiar la primera vez que inicia sesión. El seed escribe esas claves en el archivo `.seed-credenciales.txt`, dentro del contenedor. Las claves se entregan a cada persona por un canal privado y después el archivo se borra:

```bash
docker compose exec backend cat .seed-credenciales.txt
docker compose exec backend rm .seed-credenciales.txt
```

| Usuario | Rol | Información que muestra la aplicación cuando la persona inicia sesión |
|---|---|---|
| admin1 | administrador | La creación de cuentas y la configuración del recálculo |
| gerente1 | gerente | Los equipos de la organización agrupados por líder y el estado de los dispositivos |
| lider1 | líder | Su equipo, con el detalle de cada integrante y la conectividad |
| empleado1, empleado2 | empleado | Las condiciones ambientales de su puesto, sus alertas y el módulo de transparencia, sin métricas de productividad |

El contenedor del backend no publica ningún puerto hacia la máquina anfitriona. Para acceder a la API desde el navegador, se configura en Nginx Proxy Manager el proxy host que reenvía las rutas `/api` al backend, como indica la guía de despliegue. Para comprobar que el backend responde, se puede hacer una consulta desde el mismo contenedor:

```bash
docker compose exec backend sh -c 'wget -qO- "http://localhost:$PORT/api/estado"'
```

El seed no crea datos de analítica. En un entorno de pruebas, para que las gráficas muestren datos, se cargan los datos sintéticos desde el contenedor de analítica, como explica el README de analítica en la sección «Cargar datos de prueba».

Para que el backend guarde los datos de un ESP32, de una cuenta de GitHub o de una cuenta de Jira, cada uno necesita una fila en `data_sources` con su identificador exacto y el id de la persona a la que pertenece:

```sql
INSERT INTO data_sources (user_id, source_type, identifier, description)
VALUES (4, 'github', 'usuario-de-github', 'Cuenta de GitHub de empleado1');
```

---

## API

Todas las rutas de la API empiezan por `/api`, y las de ingesta empiezan por `/api/ingesta`. La columna Acceso indica qué se necesita para usar cada ruta. `sesión` es cualquier token de sesión válido, el nombre de un rol exige un token de ese rol, `token` exige el token de ingesta y `firma` exige la firma HMAC de GitHub.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/estado` | público | Indica si el servicio responde y si la base de datos ya tiene los datos del seed |
| `GET` | `/api/salud` | público | Estado del servicio y de la conexión con la base de datos |
| `POST` | `/api/login` | público | Entrega el token de sesión a partir del usuario y la clave |
| `POST` | `/api/cambiar-clave` | sesión | Cambia la clave de la persona que tiene la sesión |
| `POST` | `/api/usuarios` | admin | Crea una cuenta con su rol y una clave temporal |
| `GET` | `/api/usuarios` | admin | Lista las cuentas, sin el hash de la clave |
| `POST` | `/api/usuarios/:id/restablecer-clave` | admin | Genera una clave temporal nueva para una cuenta |
| `GET` | `/api/admin/analitica/recalculo` | admin | Consulta cada cuántos minutos la analítica recalcula los resultados del día en curso |
| `PUT` | `/api/admin/analitica/recalculo` | admin | Cambia ese intervalo, con un valor de 1 a 1440 minutos |
| `GET` | `/api/mi-panel` | empleado | Condiciones ambientales de su puesto, jornada, umbrales y alertas, sin métricas de productividad |
| `POST` | `/api/jornada/iniciar` | empleado | Inicia la jornada |
| `POST` | `/api/jornada/finalizar` | empleado | Finaliza la jornada abierta con su hora de fin |
| `POST` | `/api/encuesta-diaria` | empleado | Registra la encuesta del día, con valores enteros de 1 a 5 |
| `GET` | `/api/encuesta-semanal/estado` | empleado | Indica si la persona ya respondió la encuesta de la semana |
| `POST` | `/api/encuesta-semanal` | empleado | Registra la encuesta de la semana |
| `GET` | `/api/umbrales` | empleado | Consulta sus umbrales de temperatura, humedad y ruido |
| `PUT` | `/api/umbrales` | empleado | Cambia sus umbrales |
| `GET` | `/api/equipo` | líder | Su equipo, cada integrante y el resultado agregado, con el resultado de la última semana por dimensión |
| `GET` | `/api/equipo/conectividad` | líder | Conectividad de los integrantes de su equipo |
| `GET` | `/api/equipo/integrantes/:id/analitica` | líder | Historial por dimensión y por métrica de un integrante de su equipo |
| `GET` | `/api/equipo/integrantes/:id/registros?tipo=` | líder | Los 10 registros más recientes de un tipo de dato de un integrante de su equipo |
| `GET` | `/api/organizacion` | gerente | Los equipos de su organización agrupados por líder |
| `GET` | `/api/organizacion/equipo/:liderId` | gerente | Un equipo de su organización |
| `GET` | `/api/organizacion/integrantes/:id/analitica` | gerente | Historial por dimensión y por métrica de un integrante de su organización |
| `GET` | `/api/organizacion/integrantes/:id/registros?tipo=` | gerente | Los 10 registros más recientes de un tipo de dato de un integrante de su organización |
| `GET` | `/api/operacion/dispositivos` | gerente | Estado de cada fuente de datos: «en vivo» si envió datos en los últimos 120 s, «con historial» si solo tiene datos anteriores y «sin datos» si nunca ha enviado datos |
| `GET` | `/api/operacion/conectividad` | gerente | Conectividad de toda la organización |
| `GET` | `/api/operacion/config` | gerente | Consulta los parámetros de monitoreo, que son el tiempo para considerar una fuente «en vivo» y la ventana de retención |
| `PUT` | `/api/operacion/config` | gerente | Cambia los parámetros de monitoreo |
| `POST` | `/api/ingesta/esp32` | token | Recibe una lectura del ESP32 y la convierte en un evento |
| `POST` | `/api/ingesta` | token | Recibe un evento que ya tiene el formato del contrato de datos |
| `POST` | `/api/ingesta/github` | firma | Recibe las notificaciones del webhook de GitHub |
| `POST` | `/api/ingesta/jira` | token | Recibe las solicitudes web de las reglas de Jira Automation |

### Detalle de analítica de una persona

`GET /api/equipo/integrantes/:id/analitica` y `GET /api/organizacion/integrantes/:id/analitica` entregan todos los datos que el frontend necesita para dibujar las gráficas de una persona, de forma que el frontend no tiene que hacer ningún cálculo. Si la persona no pertenece al equipo o a la organización de quien hace la consulta, la respuesta es 404. El rol de empleado no tiene acceso a esta ruta.

Los parámetros opcionales son `dias`, de 1 a 120 con 30 por defecto, y `semanas`, de 1 a 26 con 8 por defecto. El periodo se cuenta hacia atrás desde el último día que la analítica ya calculó.

- La respuesta siempre incluye las cinco dimensiones. Los campos `diaria` y `semanal` tienen el valor `null` cuando la dimensión no tiene resultados de esa frecuencia. Por ejemplo, la dimensión C solo tiene resultados semanales, y las dimensiones S y P solo tienen resultados diarios.
- Cada métrica incluye su historial ordenado del valor más antiguo al más reciente, su último valor y las franjas de óptimo, precaución y crítico que define el catálogo de la analítica.
- Los puntajes van de 0 a 10. El backend no calcula ninguno, sino que los lee de `dimension_analyses` y `metric_analyses`.
- `correlaciones` tiene el valor `null` si la analítica no responde, y `recalculo_minutos` indica cada cuántos minutos se recalculan los resultados del día en curso.

En `/api/equipo` y en `/api/organizacion`, las dimensiones A y E muestran el resultado semanal, mientras que el detalle de una persona muestra primero el resultado del día. Por eso el puntaje puede ser distinto en las dos vistas, aunque los dos valores son correctos.

### Últimos registros

`GET .../registros?tipo=` devuelve los 10 eventos más recientes de un tipo de dato de una persona, por ejemplo con `tipo=commit`. Los tipos permitidos son `working_session`, `daily_survey`, `weekly_survey`, `ambiental_reading`, `pull_request`, `pull_request_review`, `commit`, `issue_created` e `issue_updated`. Si el tipo no está en la lista, la respuesta es 400. La respuesta solo incluye los campos permitidos para el tipo de cada evento, aunque el evento guardado tenga más campos.

### Ingesta por contrato

`POST /api/ingesta` recibe eventos que ya tienen el formato del contrato de datos. El cuerpo es `{ identifier, event_type, time, payload }`. El backend busca la fuente por `identifier` y guarda el `payload` tal como llega, y si la fuente no está registrada, responde 404. El ESP32 usa una ruta propia porque envía la lectura con otros nombres de campo, y el backend tiene que convertirla al formato del contrato.

```json
{
  "identifier": "SCRUM",
  "event_type": "issue_updated",
  "time": "2026-10-20T22:30:00Z",
  "payload": { "issue_key": "SCRUM-3", "status_from": "Bloqueado", "status_to": "En curso" }
}
```

---

## Seguridad

Los controles siguen las recomendaciones de OWASP para la autenticación, los límites de uso y las cabeceras HTTP.

- **Claves con bcrypt.** Las claves se guardan como hash y nunca en texto plano.
- **Sesión con JWT.** El token contiene solo el id, el rol y el indicador de clave temporal, y vence 8 horas después del inicio de sesión.
- **Control de acceso en el servidor.** Cada ruta exige una sesión y el rol que le corresponde, y las rutas de detalle comprueban además que la persona pertenezca al equipo o a la organización de quien hace la consulta.
- **Token de ingesta.** Las rutas de ingesta exigen un token compartido, que se compara en tiempo constante para que no se pueda deducir a partir del tiempo de respuesta.
- **Firma de GitHub.** La firma de cada notificación de GitHub se comprueba con HMAC SHA-256 sobre el cuerpo exacto. En producción, si la clave no está configurada, la ruta responde 503.
- **Validación de entrada.** Las peticiones con cuerpo deben tener el tipo de contenido `application/json`, o el backend responde 415, y pasan por un validador que solo acepta los campos permitidos, o el backend responde 400.
- **Límite de intentos.** El inicio de sesión acepta 10 intentos por IP cada 15 minutos, y las rutas de ingesta aceptan 60 peticiones por IP cada minuto. Cuando se supera el límite, el backend responde 429.
- **Cabeceras y CORS.** Helmet agrega las cabeceras de seguridad, y CORS solo acepta los orígenes definidos en `CORS_ORIGIN`.
- **Inicio seguro.** En producción, el backend no inicia si el `JWT_SECRET` o el `INGEST_TOKEN` no están definidos o tienen el valor de ejemplo.

### Seguridad de las cuentas

La gestión de cuentas sigue las recomendaciones de OWASP y de la guía NIST SP 800-63B.

- **Sin registro abierto.** Solo el administrador puede crear cuentas.
- **Clave temporal.** El administrador entrega una clave temporal, y el sistema obliga a cambiarla en el primer inicio de sesión. Mientras no se cambie, las rutas responden 403 con el código `debe_cambiar_clave`.
- **Política de claves.** La clave nueva debe tener entre 12 y 64 caracteres, no puede ser una clave común ni contener cadenas conocidas como `password` o `123456`, y no puede estar formada por un solo carácter repetido. No se exige combinar mayúsculas, números y símbolos, como recomienda NIST.
- **Sin enumeración de cuentas.** El inicio de sesión responde con el mismo error si el usuario no existe, si la cuenta está desactivada o si la clave es incorrecta. La única ruta que lista las cuentas es la del administrador.
- **Cuentas desactivables.** Una cuenta se puede desactivar en lugar de borrarla, y una cuenta desactivada no puede iniciar sesión. Las sesiones que ya estaban abiertas siguen activas hasta que vence su token, como se explica en [Problemas que pueden presentarse](#una-cuenta-desactivada-o-con-la-clave-restablecida-sigue-con-acceso-hasta-por-8-horas).

---

## Pruebas

Las pruebas automáticas del backend no necesitan la base de datos, porque prueban los servicios y los middlewares con datos de ejemplo. Se ejecutan desde la carpeta `server/backend`:

```bash
npm install
npm test
```

Las pruebas están en 20 archivos y usan `node:test`, el ejecutor de pruebas incluido en Node.js. Las pruebas de la API sobre el servidor desplegado, con sus comandos y sus capturas, están en [`docs/pruebas/PRUEBAS.md`](../../docs/pruebas/PRUEBAS.md), en la sección Backend y APIs.

---

## Problemas que pueden presentarse y cómo solucionarlos

Los siguientes problemas se pueden presentar con el despliegue actual en la máquina virtual de Oracle Cloud, porque se deben a la forma en que está construido y desplegado el sistema, y no a errores de configuración que ya se corrigieron. Cada problema describe el síntoma, la causa, la forma de comprobarlo y la solución. Los comandos se ejecutan en la terminal SSH del servidor, desde la carpeta `server` del repositorio.

### Se pierden todos los datos del sistema

**Síntoma.** Después de reiniciar los contenedores o de cambiar la contraseña de la base de datos, el sistema no tiene cuentas, eventos ni resultados de la analítica, y el seed se tiene que ejecutar otra vez.

**Causa.** Los eventos, las cuentas y los resultados de la analítica están en el volumen de Docker `db_data`, en el disco de la misma máquina virtual, y no hay copias de seguridad programadas. El comando `docker compose down -v` borra ese volumen junto con los contenedores. La guía de despliegue indica ese comando cuando se cambia la contraseña de la base de datos, porque PostgreSQL solo toma el valor de `POSTGRES_PASSWORD` la primera vez que crea la base de datos. Si se sigue ese paso en el servidor, o si falla el disco de la máquina virtual, se pierde todo el historial y la analítica ya no puede volver a calcular los días anteriores.

**Solución.** Para reiniciar los contenedores se usa `docker compose down` o `docker compose restart`, nunca con la opción `-v`. Para cambiar la contraseña sin borrar los datos, primero se cambia la contraseña del usuario dentro de PostgreSQL. El comando `\password` la pide dos veces y no la muestra en pantalla:

```bash
docker exec -it database sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "\password"'
```

Después se escribe la misma contraseña en `POSTGRES_PASSWORD` de `server/.env` y se vuelven a crear los contenedores con `docker compose up -d`, que conserva el volumen.

Para tener una copia de seguridad, se exporta la base de datos con `pg_dump` y el archivo se copia fuera del servidor, porque si la copia queda en el mismo disco, se pierde junto con él:

```bash
docker exec database sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > respaldo_$(date +%F).dump
```

Este comando se puede programar con `cron` en la máquina virtual. Para restaurar la copia se sigue el procedimiento de TimescaleDB, que ejecuta `timescaledb_pre_restore()` antes de `pg_restore` y `timescaledb_post_restore()` después.

### GitHub, Jira o un ESP32 envían datos, pero no se guardan

**Síntoma.** GitHub muestra la entrega con el código 200 y Jira registra la regla como ejecutada con éxito, pero el evento no aparece en la tabla `events` ni en los paneles. En el caso del ESP32, el dispositivo publica sus lecturas, pero el panel no las muestra.

**Causa.** El backend solo guarda un evento cuando encuentra en `data_sources` el identificador de quien lo envía, que es el usuario de GitHub, el `accountId` de Jira o el campo `dispositivo` de la lectura del ESP32. Si no lo encuentra, descarta el evento. A GitHub y a Jira les responde 200 para que no marquen la entrega como fallida, así que en los dos servicios la entrega aparece como correcta aunque no se haya guardado nada. Esta situación se presenta cuando se integra una persona nueva al equipo, cuando alguien trabaja con otra cuenta de GitHub o cuando se conecta otro ESP32, porque estas fuentes no se registran desde la aplicación, sino con una inserción SQL manual.

Un ESP32 nuevo también necesita su propio usuario en el broker. Si no lo tiene, o si su tópico no está en la lista de control de acceso, Mosquitto rechaza la conexión o la publicación y el backend nunca recibe la lectura.

**Cómo se comprueba.**

```bash
docker logs backend --since 30m 2>&1 | grep "sin data_source"
```

Los mensajes `Aviso de github ignorado: 'usuario' sin data_source.` y `Dispositivo 'id' sin data_source asignada.` muestran el identificador exacto que llegó. En la vista de operación del gerente, un dispositivo que no está guardando lecturas aparece como «con historial» o «sin datos», y no como «en vivo».

**Solución.** Registrar en `data_sources` el identificador tal como aparece en el mensaje, con el `user_id` de la persona y el `source_type` que corresponde (`github`, `jira` o `esp32`), como muestra la sección [Ejecución](#ejecución). Para un ESP32 nuevo, además, se crea su usuario en el broker, se agrega en `acl_file` una línea que solo le permita publicar en su propio tópico, se comprueba que el `MQTT_TOPIC` del backend incluya ese tópico, por ejemplo con un tópico que termine en `/#`, y se reinicia el broker:

```bash
docker exec -it mosquitto mosquitto_passwd /mosquitto/config/password_file usuario-del-dispositivo
docker compose restart mosquitto
```

Los datos que llegaron antes de registrar la fuente no se recuperan automáticamente. En GitHub, esas entregas se pueden reenviar desde *Recent Deliveries* con la opción *Redeliver*.

### Una cuenta desactivada o con la clave restablecida sigue con acceso hasta por 8 horas

**Síntoma.** Una persona cuya cuenta se desactivó, cuyo rol cambió o cuya clave se restableció sigue usando el sistema con los permisos que tenía antes del cambio.

**Causa.** `exigeSesion` solo comprueba la firma y el vencimiento del token, y no consulta la base de datos. Por eso, si se desactiva una cuenta, se le cambia el rol en la tabla `users` o el administrador le restablece la clave porque otra persona la conoce, los tokens emitidos antes del cambio siguen siendo válidos, con el rol que tenían, hasta que vencen 8 horas después del inicio de sesión. Durante ese tiempo, por ejemplo, un líder que ya salió de la empresa puede seguir consultando las métricas de su equipo.

**Solución.** Para cerrar todas las sesiones de inmediato, se cambia el `JWT_SECRET` en `server/.env` y se vuelve a crear el contenedor del backend:

```bash
docker compose up -d backend
```

Todas las personas tienen que iniciar sesión otra vez, pero el ESP32 y Jira no se ven afectados, porque usan el `INGEST_TOKEN`. La corrección de fondo es que `exigeSesion` consulte en la tabla `users` si la cuenta sigue activa y si su rol coincide con el del token, o que se guarde la fecha del último cambio de clave y se rechacen los tokens emitidos antes de esa fecha.

### Varias personas que comparten la misma IP no pueden iniciar sesión

**Síntoma.** Varias personas reciben el mensaje de demasiados intentos cuando inician sesión, aunque escriban correctamente su usuario y su clave.

**Causa.** El límite de 10 intentos cada 15 minutos se cuenta por IP e incluye todos los inicios de sesión, también los correctos, porque el limitador no tiene activada la opción `skipSuccessfulRequests`. En una oficina o en una universidad, las personas que se conectan a Internet a través de la misma red llegan al servidor con la misma IP pública, así que después de 10 inicios de sesión en 15 minutos el backend les responde 429 a todas.

**Cómo se comprueba.** El inicio de sesión responde 429 con el mensaje `Demasiados intentos de inicio de sesion. Espere unos minutos e intente de nuevo.`

**Solución.** Mientras se aplica la corrección, el conteo se borra cuando se reinicia el backend, porque el limitador guarda los intentos en la memoria del proceso:

```bash
docker compose restart backend
```

La corrección es activar la opción `skipSuccessfulRequests` en el limitador del inicio de sesión, en `rateLimit.middleware.js` y en `api.routes.js`, para que solo se cuenten los intentos fallidos.

### El ESP32 deja de conectarse al broker cuando se renueva el certificado

**Síntoma.** El ESP32 enviaba lecturas con normalidad, pero deja de enviarlas sin que se haya cambiado el firmware ni la configuración del servidor.

**Causa.** Con `VALIDAR_CERT` en 1, el ESP32 solo acepta la conexión del puerto 8883 si el certificado del servidor está firmado por alguno de los certificados guardados en `CA_CERT`. El README del ESP32 indica obtener esos certificados con `openssl s_client -showcerts`, y ese comando muestra los certificados que envía el servidor, que normalmente son el certificado del dominio y el certificado intermedio de Let's Encrypt, sin el certificado raíz. Nginx Proxy Manager renueva el certificado antes de que venza, y Let's Encrypt no siempre lo firma con el mismo certificado intermedio. Si en `CA_CERT` no está el certificado raíz y el certificado nuevo queda firmado por otro intermedio, el ESP32 rechaza la conexión y deja de publicar lecturas. El backend no registra ningún error, porque las lecturas nunca llegan al broker.

**Cómo se comprueba.** En la vista de operación del gerente, el dispositivo pasa de «en vivo» a «con historial», y en el monitor serie del ESP32 aparece `MQTT rc=-2` junto con `TLS lastError`.

**Solución.** Guardar en `CA_CERT` el certificado raíz de Let's Encrypt, ISRG Root X1, que se descarga de la página de certificados de Let's Encrypt, y volver a cargar el firmware en el ESP32. Así el ESP32 acepta el certificado aunque cambie el certificado intermedio que lo firma.

### Un ESP32 no puede enviar lecturas desde una red que bloquea el puerto 8883

**Síntoma.** El ESP32 se conecta a la red WiFi, pero no logra conectarse al broker.

**Causa.** El ESP32 publica por MQTT con TLS en el puerto 8883, y en las redes de empresas o de universidades es frecuente que el firewall bloquee las conexiones salientes hacia ese puerto. En ese caso, el dispositivo no llega al broker y el backend no recibe sus lecturas. El documento final del proyecto registra esta situación como una restricción técnica.

**Cómo se comprueba.** En el monitor serie del ESP32 aparece `MQTT rc=-2` aunque el WiFi esté conectado, y en la vista de operación del gerente el dispositivo no aparece como «en vivo».

**Solución.** El backend ya recibe la misma lectura por HTTPS en el puerto 443, en `POST /api/ingesta/esp32` con el `INGEST_TOKEN`, y ese puerto normalmente está permitido en esas redes. El firmware actual solo publica por MQTT, así que para usar esta vía se debe agregar al firmware el envío por HTTPS a esa ruta. Por HTTPS, los dispositivos que salen a Internet por la misma IP pública comparten el límite de 60 peticiones por minuto, así que, con una lectura cada 5 s, el límite alcanza para un máximo de 5 dispositivos por red.

### Un día queda sin puntajes en los paneles

**Síntoma.** En las gráficas de los paneles falta el puntaje de un día o de una semana.

**Causa.** La analítica calcula el día anterior a las 00:00 y la semana anterior los lunes a las 00:10, y guarda esas tareas programadas en la memoria del contenedor. Si el contenedor de analítica está detenido o reiniciándose a esa hora, por ejemplo porque superó su límite de 300 MB de memoria o porque se estaba volviendo a desplegar, ese cierre no se ejecuta y no se recupera automáticamente. El backend muestra los resultados que encuentra en la base de datos, así que ese día o esa semana no aparece en las gráficas.

**Cómo se comprueba.**

```bash
docker exec -i database sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
SELECT DISTINCT start_date FROM dimension_analyses
WHERE frequency = 'day' AND start_date = end_date
ORDER BY start_date DESC LIMIT 14;
SQL
```

La consulta muestra los últimos 14 días que tienen puntajes. Si en la lista falta un día, es probable que ese cierre no se haya ejecutado.

**Solución.** Ejecutar manualmente el cierre de ese día o de esa semana con los comandos de la sección «Cuándo se calcula» del [README de analítica](../analytics/README.md). Si se repite un cierre, los resultados no se duplican, porque la analítica revisa antes si ya existen.

---

## Limitaciones conocidas

- **Conversión incorrecta del ruido.** El firmware envía el nivel de ruido ya en decibeles en el campo `ruido_raw`, pero el backend lo trata como un valor de 0 a 4095 y lo convierte con la fórmula `30 + ruido_raw / 4095 × 60`. Por eso una lectura de 85 dB queda guardada como 31,2 dB. La corrección es guardar el valor de `ruido_raw` sin convertirlo.
- **Ingesta por contrato sin filtro de campos.** `POST /api/ingesta` guarda el `payload` tal como llega, así que puede guardar campos como el título o la descripción de una tarea. Las rutas de GitHub y Jira no tienen este problema, porque solo guardan los campos del contrato.
- **Valores fuera del rango físico.** La validación de las lecturas solo exige que los valores sean números, así que acepta, por ejemplo, 150 °C o 120 % de humedad.
- **Commits repetidos.** Cuando un pull request se integra en `main`, la notificación del push incluye otra vez los commits de la rama y el backend los guarda de nuevo, porque no revisa si ya existe un commit con el mismo hash.
- **Commits sin autor.** Si el correo del commit no está vinculado a una cuenta de GitHub, la notificación llega sin el usuario del autor y el backend le asigna el commit a la persona que hizo el push.
- **Hora de las lecturas.** Las lecturas del ESP32 se guardan con la hora en que llegan al backend, porque el firmware no envía la hora de la medición.
- **Lecturas perdidas.** El ESP32 publica con QoS 0, sin sesión persistente y sin un búfer local, así que las lecturas que se publican mientras el backend o el broker se reinician no se recuperan.
- **Tiempo bloqueado de Jira.** El evento de cambio de estado guarda `blocked_time_hours` con el valor `null`, porque para calcularlo se necesita el historial completo de cambios de la tarea.
- **Configuración de operación en memoria.** Los parámetros de monitoreo que cambia el gerente con `PUT /api/operacion/config` se guardan en la memoria del proceso, y vuelven a sus valores por defecto cuando se reinicia el backend.

---

## Decisiones de diseño

**PostgreSQL con TimescaleDB en lugar del SQLite del prototipo.** La cantidad de eventos crece con el tiempo, y por eso se guardan en una tabla de series de tiempo (hypertable), que TimescaleDB divide por fechas y a la que aplica una política de retención de 365 días. SQLite solo permite que un proceso escriba a la vez, y en este sistema escriben el backend y la analítica.

**El backend solo lee los resultados de la analítica.** Los puntajes los calcula el contenedor de analítica y los guarda en dos tablas. El backend lee esas tablas y le pide a la analítica el catálogo de métricas y las correlaciones, pero no calcula ningún puntaje. Así, cada servicio se puede modificar sin cambiar el código del otro.

**Las lecturas entran por MQTT y por HTTP.** Las dos vías pasan por la misma validación y guardan el mismo tipo de evento, así que para la analítica no hay diferencia entre una lectura que llegó por MQTT y una que llegó por HTTP.

**GitHub y Jira envían notificaciones al backend.** El backend recibe las notificaciones en el momento en que ocurren los cambios y no consulta las APIs de GitHub ni de Jira, así que no necesita guardar un token con permiso de lectura sobre los repositorios.

**El empleado no ve métricas de productividad.** Su panel muestra las condiciones ambientales de su puesto, su jornada, sus alertas y la información de qué datos se recogen, pero nunca un puntaje, para que el sistema no se convierta en una herramienta de vigilancia.

**El control de acceso siempre se aplica en el servidor.** El token identifica a la persona que hace la petición, y el backend solo devuelve los datos que ese rol puede ver. El frontend no decide qué datos se muestran.
