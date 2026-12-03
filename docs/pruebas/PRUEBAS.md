# Pruebas del MVP telemático

Documentación de los casos de prueba del proyecto **Infraestructura Telemática para el Análisis de Dinámicas de Trabajo Remoto** (Énfasis IV, Universidad del Cauca): qué se prueba, cómo se ejecuta, qué se espera y la evidencia de lo ejecutado hasta ahora.

## Estructura de la carpeta `docs/pruebas/`

```text
docs/pruebas/
├── PRUEBAS.md        # este documento
├── imagenes/         # capturas de evidencia (nombradas con el ID del caso, p. ej. cp-api-01-02_*.jpg), referenciadas desde el índice de imágenes de evidencia
└── rendimiento/      # simulador y datos crudos de la Actividad 5
```

- Los **comandos** de cada prueba están dentro de este documento, en el caso correspondiente.
- Las **imágenes** se muestran dentro del *Resultado obtenido* de cada caso; la sección [Índice de imágenes de evidencia](#media) es solo un índice de qué imagen corresponde a qué caso.
- Las pruebas de rendimiento y carga (Actividad 5) están en la sección *Rendimiento y escalabilidad* (`CP-REN-NN`); sus scripts y datos crudos están en `docs/pruebas/rendimiento`.

## Cómo son las pruebas

Cada caso de prueba establece de antemano qué se prueba, con qué entrada y qué comportamiento se considera correcto, para que la ejecución sea objetiva, repetible y trazable a los requerimientos (RF/RNF). Se aplicó partición de equivalencia (entradas válidas e inválidas), análisis de valores límite y escenarios de fallo inducido (conectividad, credenciales y conectores). Cada ámbito incluye al menos un caso negativo.

**Entorno y datos de prueba**

- Hardware: ESP32 con sensor DHT22 (GPIO4) y micrófono digital INMP441 por I²S, con el firmware actual del repositorio.
- Servidor: VPS en Oracle Cloud (`workdynamics.duckdns.org`), con Docker (contenedores `backend`, `database`, `mosquitto`, `nginx`, frontend y analítica).
- GitHub y Jira: cuentas vinculadas a `empleado1`, webhooks de GitHub y reglas de automatización de Jira.
- Rendimiento: portátil con Docker Desktop (4 vCPU, 3,77 GiB) y dispositivo simulado; la medición hacia el VPS desde Colombia está pendiente.
- Dashboards: usuarios de prueba con cada rol (empleado, líder, gerente y administrador).
- No se cuenta con termohigrómetro ni sonómetro de referencia: los casos de sensores verifican el comportamiento relativo y el manejo de estados (válido, sospechoso o error), no la exactitud absoluta.
- Todas las horas de las evidencias están en hora de Colombia (UTC−5); la base de datos guarda UTC.

**Brechas conocidas.** Algunos casos describen el comportamiento que exigen los requerimientos y no el que hoy implementa el sistema. Esas brechas aparecen en el título como *(brecha conocida)* o *(brecha probable)* y se espera que fallen; el resultado se registra como incidencia.

### Cómo se dividen

| Ámbito | Prefijo | Qué valida | Casos |
| --- | --- | --- | --- |
| Captura de eventos | `CP-CAP-NN` | Recepción y almacenamiento de lecturas y eventos | 4 |
| Comunicaciones | `CP-COM-NN` | Conectividad, broker MQTT, reintentos y credenciales | 5 |
| Backend y APIs | `CP-API-NN` | Autenticación, roles, validación de datos, ingesta y persistencia | 23 |
| Dashboards | `CP-DSH-NN` | Vistas por rol, actualización y alertas | 5 |
| Integración distribuida | `CP-INT-NN` | Flujo edge → nube → dashboard, webhooks GitHub/Jira y TLS | 10 |
| Sensor de ruido | `CP-RUI-NN` | Rangos, valores nulos y frecuencia de muestreo del sensor de ruido | 15 |
| Rendimiento y escalabilidad | `CP-REN-NN` | Métricas de infraestructura, comunicaciones, backend y dashboards, y escenarios de carga (Actividad 5) | 19 |
| **Total** | | | **81** |

### Identificador de cada prueba

Formato `CP-AMB-NN`, donde `AMB` es el ámbito (`CAP` captura, `COM` comunicaciones, `API` backend y APIs, `DSH` dashboards, `INT` integración, `RUI` sensor de ruido, `REN` rendimiento y escalabilidad) y `NN` es el consecutivo dentro del ámbito. Los casos nuevos se agregan al final de su ámbito. Si se quita un caso, los siguientes de su ámbito bajan un número, y se actualizan sus referencias y los nombres de sus capturas.

### Campos de cada caso

| Campo | Contenido |
| --- | --- |
| **ID y título** | Código único y nombre del caso |
| **Descripción** | Funcionalidad o requerimiento que se valida |
| **Entrada** | Datos, eventos o acciones con los que se ejecuta la prueba |
| **Resultado esperado** | Respuesta o comportamiento correcto del sistema |
| **Cómo se ejecuta** | Comandos, script o procedimiento |
| **Resultado y evidencia** | Lo observado y las imágenes (`IMG-NN`) que lo respaldan |
| **Estado** | Ejecutada · Ejecutada (brecha confirmada) · Ejecutada parcialmente · Pendiente · No aplica |

## Resumen de estado

| Estado | Casos |
| --- | --- |
| Ejecutada | 71 |
| Ejecutada (brecha confirmada) | 9 |
| Ejecutada parcialmente | 0 |
| Pendiente | 0 |
| No aplica | 1 |
| **Total** | **81** |

## Lista de pruebas

| ID | Título | Req. | Estado |
| --- | --- | --- | --- |
| **Captura de eventos** | | | |
| [CP-CAP-01](#cp-cap-01) | Recepción y almacenamiento de lectura ambiental | RF-01.2 | Ejecutada |
| [CP-CAP-02](#cp-cap-02) | Captura de un evento simulado de GitHub (Pull Request cerrado) | RF-01.3 | Ejecutada |
| [CP-CAP-03](#cp-cap-03) | Lectura inválida del DHT (brecha conocida) | RF-01.2, RNF-04 | Ejecutada (brecha confirmada) |
| [CP-CAP-04](#cp-cap-04) | Lectura atípica del sensor (dentro de rango, poco habitual) | RF-01.2, RNF-04 | Ejecutada |
| **Comunicaciones** | | | |
| [CP-COM-01](#cp-com-01) | Pérdida de conectividad (brecha conocida) | RF-01.8 | Ejecutada (brecha confirmada) |
| [CP-COM-02](#cp-com-02) | Reconexión y retransmisión sin duplicados (brecha conocida) | RNF-04 | Ejecutada (brecha confirmada) |
| [CP-COM-03](#cp-com-03) | Credenciales inválidas en el broker | RNF-03 | Ejecutada |
| [CP-COM-04](#cp-com-04) | Reintentos con espera creciente | RNF-04 | Ejecutada |
| [CP-COM-05](#cp-com-05) | Ventana sin conexión (brecha conocida) | RF-01.8 | Ejecutada (brecha confirmada) |
| **Backend y APIs** | | | |
| [CP-API-01](#cp-api-01) | Inicio de sesión correcto | RF-09 | Ejecutada |
| [CP-API-02](#cp-api-02) | Credenciales incorrectas | RF-09, RNF-03 | Ejecutada |
| [CP-API-03](#cp-api-03) | Límite de intentos de inicio de sesión | RNF-03 | Ejecutada |
| [CP-API-04](#cp-api-04) | Acceso sin sesión, con token alterado o vencido | RF-08, RF-09 | Ejecutada |
| [CP-API-05](#cp-api-05) | Clave temporal sin cambiar | RF-09 | Ejecutada |
| [CP-API-06](#cp-api-06) | Clave nueva débil (política de claves) | RF-09, RNF-03 | Ejecutada |
| [CP-API-07](#cp-api-07) | Rol no autorizado | RF-08, RF-12 | Ejecutada |
| [CP-API-08](#cp-api-08) | Persona de otro equipo | RF-12 | Ejecutada |
| [CP-API-09](#cp-api-09) | Credenciales inválidas de conectores | RF-01.3, RNF-03 | Ejecutada |
| [CP-API-10](#cp-api-10) | Lectura mal formada | RF-01.2, RF-02 | Ejecutada |
| [CP-API-11](#cp-api-11) | Lectura fuera de rango físico (defecto probable) | RF-01.2, RF-02 | Ejecutada (brecha confirmada) |
| [CP-API-12](#cp-api-12) | Dispositivo no registrado | RF-01.2 | Ejecutada |
| [CP-API-13](#cp-api-13) | Microencuesta fuera de escala | RF-01.7 | Ejecutada |
| [CP-API-14](#cp-api-14) | Umbrales imposibles | RF-13 | Ejecutada |
| [CP-API-15](#cp-api-15) | Lectura válida guardada | RF-01.2, RF-02 | Ejecutada |
| [CP-API-16](#cp-api-16) | Aviso de GitHub guardado y asignado a la persona correcta | RF-01.3, RF-02 | Ejecutada |
| [CP-API-17](#cp-api-17) | Cuenta de GitHub sin vincular | RF-01.3 | Ejecutada |
| [CP-API-18](#cp-api-18) | Evento de Jira guardado (cambio de estado y puntos, sin texto de la tarea) | RF-01.4, RF-02 | Ejecutada |
| [CP-API-19](#cp-api-19) | Jornada y microencuesta guardadas | RF-01.1, RF-01.7 | Ejecutada |
| [CP-API-20](#cp-api-20) | Datos conservados tras reiniciar backend y base de datos | RF-02, RNF-04 | Ejecutada |
| [CP-API-21](#cp-api-21) | Tipo de contenido no permitido | RNF-03 | Ejecutada |
| [CP-API-22](#cp-api-22) | Límite de ingesta | RNF-03 | Ejecutada |
| [CP-API-23](#cp-api-23) | Campos no permitidos en un evento (brecha conocida) | RNF-01 | Ejecutada (brecha confirmada) |
| **Dashboards** | | | |
| [CP-DSH-01](#cp-dsh-01) | Visualización por rol | RF-05 a RF-07 | Ejecutada |
| [CP-DSH-02](#cp-dsh-02) | Actualización en tiempo real tras una nueva lectura | RNF-06 | Ejecutada |
| [CP-DSH-03](#cp-dsh-03) | Interpretación de alertas | RF-13 | Ejecutada |
| [CP-DSH-04](#cp-dsh-04) | Módulo de transparencia | RNF-02 | Ejecutada |
| [CP-DSH-05](#cp-dsh-05) | Eventos de Jira en la tarjeta «Últimos registros» del frontend (caso nuevo) | RF-01.4, RF-05, RF-06 | Ejecutada |
| **Integración distribuida** | | | |
| [CP-INT-01](#cp-int-01) | Interoperabilidad con APIs externas | RF-01.3, RF-01.4 | No aplica |
| [CP-INT-02](#cp-int-02) | Contrato del ruido edge → nube (brecha conocida) | RF-01.2, RF-02 | Ejecutada (brecha confirmada) |
| [CP-INT-03](#cp-int-03) | Autenticación y permisos del broker por tópico | RNF-03 | Ejecutada |
| [CP-INT-04](#cp-int-04) | Caída del broker y reconexión del backend | RNF-04 | Ejecutada |
| [CP-INT-05](#cp-int-05) | Mensaje repetido (brecha conocida) | RF-01.8, RNF-04 | Ejecutada (brecha confirmada) |
| [CP-INT-06](#cp-int-06) | Marca de tiempo de origen en el mensaje del dispositivo | RF-02, RF-14 | Ejecutada |
| [CP-INT-07](#cp-int-07) | Flujo real al VPS con TLS (puerto 8883) | RF-01 a RF-03, RNF-03 | Ejecutada |
| [CP-INT-08](#cp-int-08) | Entregas del webhook de GitHub al backend (caso nuevo) | RF-01.3, RNF-03 | Ejecutada |
| [CP-INT-09](#cp-int-09) | Ejecuciones de las reglas de automatización de Jira (caso nuevo) | RF-01.4 | Ejecutada |
| [CP-INT-10](#cp-int-10) | Ejecuciones anteriores de la regla de Jira en octubre (caso nuevo) | RF-01.4, RF-02 | Ejecutada |
| **Sensor de ruido** | | | |
| [CP-RUI-01](#cp-rui-01) | Ambiente normal | RF-01.2 | Ejecutada |
| [CP-RUI-02](#cp-rui-02) | Por debajo del piso de ruido | RF-01.2, RF-13 | Ejecutada |
| [CP-RUI-03](#cp-rui-03) | Saturación | RF-01.2 | Ejecutada |
| [CP-RUI-04](#cp-rui-04) | Pico aislado | RF-01.2, RF-13 | Ejecutada |
| [CP-RUI-05](#cp-rui-05) | Ruido sostenido | RF-01.2 | Ejecutada |
| [CP-RUI-06](#cp-rui-06) | Micrófono desconectado | RF-01.2 | Ejecutada |
| [CP-RUI-07](#cp-rui-07) | Canal mal configurado | RF-01.2 | Ejecutada |
| [CP-RUI-08](#cp-rui-08) | Lectura I²S sin datos | RF-01.2 | Ejecutada |
| [CP-RUI-09](#cp-rui-09) | Valor congelado | RF-01.2 | Ejecutada |
| [CP-RUI-10](#cp-rui-10) | Hueco por falta de conexión (brecha conocida) | RF-01.8, RNF-04 | Ejecutada (brecha confirmada) |
| [CP-RUI-11](#cp-rui-11) | Frecuencia de audio | RF-01.2 | Ejecutada |
| [CP-RUI-12](#cp-rui-12) | Configuración coherente | RF-01.2 | Ejecutada |
| [CP-RUI-13](#cp-rui-13) | Intervalo de envío constante | RF-01.2 | Ejecutada |
| [CP-RUI-14](#cp-rui-14) | Pérdida de audio por bloqueo | RF-01.2 | Ejecutada |
| [CP-RUI-15](#cp-rui-15) | Alineación con el DHT | RF-01.2, RF-14 | Ejecutada |
| **Rendimiento y escalabilidad** | | | |
| [CP-REN-01](#cp-ren-01) | Uso de CPU (M-01) | RNF-06 | Ejecutada |
| [CP-REN-02](#cp-ren-02) | Uso de memoria (M-02) | RNF-06 | Ejecutada |
| [CP-REN-03](#cp-ren-03) | Consumo energético del ESP32 y efecto de la frecuencia de muestreo (M-03) | RNF-06 | Ejecutada |
| [CP-REN-04](#cp-ren-04) | Tráfico de red generado por la ingesta (M-04) | RNF-06 | Ejecutada |
| [CP-REN-05](#cp-ren-05) | Latencia extremo a extremo de la ingesta MQTT (M-05) | RNF-06 | Ejecutada |
| [CP-REN-06](#cp-ren-06) | Pérdida de paquetes (M-06) | RNF-04 | Ejecutada |
| [CP-REN-07](#cp-ren-07) | Estabilidad MQTT: desconexiones y reconexiones (M-07) | RNF-05 | Ejecutada |
| [CP-REN-08](#cp-ren-08) | Reconexión tras la caída del broker (M-08) | RNF-04 | Ejecutada |
| [CP-REN-09](#cp-ren-09) | Tiempo de respuesta de la API (M-09) | RNF-06 | Ejecutada |
| [CP-REN-10](#cp-ren-10) | Concurrencia soportada por la API (M-10) | RNF-06 | Ejecutada |
| [CP-REN-11](#cp-ren-11) | Procesamiento de eventos por segundo (M-11) | RNF-06 | Ejecutada |
| [CP-REN-12](#cp-ren-12) | Velocidad de actualización de datos en el dashboard (M-12) | RNF-06 | Ejecutada |
| [CP-REN-13](#cp-ren-13) | Tiempo de renderizado de gráficos (M-13) | RNF-06, RNF-07 | Ejecutada |
| [CP-REN-14](#cp-ren-14) | Estado puntual del contenedor Mosquitto en el VPS (M-14) | RNF-05, RNF-06 | Ejecutada |
| [CP-REN-15](#cp-ren-15) | Escenario de carga base: 2 eventos/s (≈ 10 ESP32) | RNF-06 | Ejecutada |
| [CP-REN-16](#cp-ren-16) | Escenario de carga media: 20 eventos/s (≈ 100 ESP32) | RNF-06 | Ejecutada |
| [CP-REN-17](#cp-ren-17) | Escenario de carga alta: 100 eventos/s (≈ 500 ESP32) | RNF-06 | Ejecutada |
| [CP-REN-18](#cp-ren-18) | Escenario de carga muy alta: 200 eventos/s (≈ 1000 ESP32) | RNF-06 | Ejecutada |
| [CP-REN-19](#cp-ren-19) | Escenario de estrés: 500 eventos/s (≈ 2500 ESP32) | RNF-06 | Ejecutada |

## 1. Captura de eventos

<a id="cp-cap-01"></a>
### CP-CAP-01: Recepción y almacenamiento de lectura ambiental

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Captura de eventos | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar que el sistema reciba y almacene ruido, temperatura y humedad del ESP32.

**Entrada:** Paquete con las tres variables.

**Resultado esperado:** Lectura persistida con usuario, ID de muestra y timestamp UTC.

**Cómo se ejecuta:**

Alimentar el ESP32 (DHT22 + INMP441) con el firmware actual y observar el monitor serie hasta ver la palabra «Publicado».

**Resultado obtenido y evidencia:** El monitor serie muestra el JSON de la lectura (`dispositivo` `esp32_empleado1`, `lectura_id` 6837, temperatura 25,60, humedad 70,50, `ruido_raw` 5,7) y la palabra «Publicado», con el aviso de que el ruido está por debajo del piso del micrófono (~33 dB). El almacenamiento en la base de datos se evidencia en las consultas de [CP-API-16](#cp-api-16) y [CP-API-18](#cp-api-18).

![IMG-01: Monitor serie: lectura ambiental publicada por el ESP32 (CP-CAP-01).](imagenes/cp-cap-01_lectura-ambiental-publicada.png)
*IMG-01. Monitor serie: lectura ambiental publicada por el ESP32 (CP-CAP-01).*

---

<a id="cp-cap-02"></a>
### CP-CAP-02: Captura de un evento simulado de GitHub (Pull Request cerrado)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Captura de eventos | RF-01.3 | Ejecutada |

**Descripción de la prueba:** Verificar la captura de eventos de Pull Request.

**Entrada:** Aviso de un PR cerrado. En lugar de un payload armado a mano, se usaron los avisos reales que GitHub envió al integrar los PR #2 y #3 con la cuenta vinculada a `empleado1`.

**Resultado esperado:** Evento registrado y clasificado.

**Cómo se ejecuta:**

1. Con la cuenta de GitHub vinculada a `empleado1`, abrir e integrar en `main` un PR (aquí, el PR #2 y el PR #3 del 17 de noviembre).
2. En GitHub, abrir *Settings → Webhooks → Recent Deliveries* y comprobar que el aviso `pull_request.closed` salió con la marca verde (ver [CP-INT-08](#cp-int-08)).
3. Consultar la base de datos con la **Consulta 3** de [CP-API-16](#cp-api-16) para ver el evento guardado.
4. En el frontend, iniciar sesión como Líder, abrir la tarjeta «Últimos registros», elegir a Elena Castro (`empleado1`) y el tipo de dato «Pull requests».

**Resultado obtenido y evidencia:** GitHub entregó dos avisos `pull_request.closed`, a las 17:36:32 y a las 18:00:48, ambos con la marca verde (IMG-02). El backend los guardó como evento `pull_request` con la acción «integrado», a nombre de `empleado1` y con las líneas y los archivos cambiados: PR #2 a las 17:36:30 (+88 −0, 1 archivo) y PR #3 a las 18:00:46 (+6 −0), como muestra la tabla de [CP-API-16](#cp-api-16). El frontend lo confirma (IMG-03): para Elena Castro aparecen el PR #2 «Abierto» (17:25:21) y «Integrado» (17:36:30), con +88 / −0 líneas y 1 archivo, ambos marcados como «Nuevo».

Así, el evento queda registrado y clasificado: el tipo (`pull_request`) y la acción (abierto o integrado) se distinguen en la base y en el dashboard. Observación: la prueba se hizo con avisos reales y no con un payload simulado enviado con `curl`, así que no se probó una firma armada a mano; el rechazo de una firma alterada está en [CP-API-09](#cp-api-09).

**Evidencia:**

![IMG-02: GitHub: Recent Deliveries del webhook el 17 de noviembre (12 entregas con marca verde).](imagenes/cp-int-08_github-recent-deliveries.jpg)
*IMG-02. GitHub: Recent Deliveries del webhook el 17 de noviembre (12 entregas con marca verde). Es la misma imagen de [CP-INT-08](#cp-int-08).*

![IMG-03: Frontend: tarjeta «Últimos registros» de Elena Castro con los pull requests #2 abierto e integrado.](imagenes/cp-cap-02_front-pull-requests-elena-castro.png)
*IMG-03. Frontend: tarjeta «Últimos registros» de Elena Castro con los pull requests #2 abierto e integrado.*

---

<a id="cp-cap-03"></a>
### CP-CAP-03: Lectura inválida del DHT (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Captura de eventos | RF-01.2, RNF-04 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar que una falla del sensor no se reporte como dato real.

**Entrada:** Sensor DHT desconectado o lecturas NaN consecutivas.

**Resultado esperado:** Nunca se envía 0 ni un valor inventado. Según el diseño, el backend debería recibir el estado de error; el firmware actual descarta la lectura completa y el estado solo sale por el monitor serie, por lo que, si se confirma, se registra como incidencia.

**Cómo se ejecuta:**

Desconectar el sensor DHT22 (o provocar lecturas NaN consecutivas) con el ESP32 conectado y observar el monitor serie.

**Resultado obtenido y evidencia:** El monitor serie muestra `DHT descartado: estado=TIMEOUT T=nan H=nan`, `Muestras DHT validas en la ventana: 0`, `Lectura descartada (sensor con falla)` y `ESTADO: falla | ruido: ok | dht: error`. **Se cumple que nunca se envía 0 ni un valor inventado.** Se confirma la brecha: el firmware descarta la lectura completa y el estado de error solo sale por el monitor serie, no llega al backend (a registrar como incidencia).

**Evidencia:**

![IMG-04: Monitor serie: DHT descartado por TIMEOUT, lectura descartada y estado «falla» (CP-CAP-03).](imagenes/cp-cap-03_dht-descartado.png)
*IMG-04. Monitor serie: DHT descartado por TIMEOUT, lectura descartada y estado «falla» (CP-CAP-03).*

---

<a id="cp-cap-04"></a>
### CP-CAP-04: Lectura atípica del sensor (dentro de rango, poco habitual)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Captura de eventos | RF-01.2, RNF-04 | Ejecutada |

**Descripción de la prueba:** Verificar el manejo de una lectura cuyo valor está dentro del rango físico permitido del sensor pero es poco habitual.

**Entrada:** Lectura con valor dentro del rango del sensor pero inusual (por ejemplo, temperatura o humedad cercanas a los límites de medición).

**Resultado esperado:** La lectura se acepta y se almacena (no se descarta como error), sin estado adicional (el DHT solo distingue entre lectura válida y descartada).

**Cómo se ejecuta:**

Con el ESP32 conectado, llevar el DHT22 a una condición poco habitual pero dentro de su rango (por ejemplo, soplar sobre el sensor hasta llegar a ~90 % de humedad, o acercar una fuente de calor suave hasta ~40 °C) y observar el monitor serie.

**Resultado obtenido y evidencia:** El firmware solo descarta lecturas fuera de -40 a 80 °C y de 0 a 100 %. Dentro de ese rango publica la lectura sin marcarla:

```text
Muestras DHT validas en la ventana: 2
{"dispositivo":"esp32_empleado1","lectura_id":6901,"temperatura":38.40,"humedad":91.20,"ruido_raw":47.3}
Publicado
```

La lectura se acepta y se publica normal. El DHT no tiene estado «sospechoso» (solo el ruido lo tiene), por lo que el resultado esperado del caso queda como «se acepta y se almacena».

---

## 2. Comunicaciones

<a id="cp-com-01"></a>
### CP-COM-01: Pérdida de conectividad (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Comunicaciones | RF-01.8 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar el almacenamiento temporal local durante una caída de red.

**Entrada:** Desconexión de red durante la publicación.

**Resultado esperado:** Según RF-01.8, datos conservados en el búfer local. El firmware actual no tiene búfer y descarta la lectura; si se confirma, se registra como incidencia.

**Cómo se ejecuta:**

Con el ESP32 en operación, apagar el WiFi (o el punto de acceso) y observar el monitor serie.

**Resultado obtenido y evidencia:** El monitor serie muestra `WiFi caido, reintentando...` y `Sin MQTT: lectura descartada`. Se confirma la brecha: el firmware actual no tiene búfer local y descarta la lectura (a registrar como incidencia frente a RF-01.8). *Nota: esta captura estaba bajo la diapositiva «Lectura de sensores sin datos (desconexión)»; se asoció a este caso porque muestra la caída de red.*

**Evidencia:**

![IMG-05: Monitor serie: WiFi caído y «Sin MQTT: lectura descartada» (CP-COM-01).](imagenes/cp-com-01_wifi-caido-lectura-descartada.png)
*IMG-05. Monitor serie: WiFi caído y «Sin MQTT: lectura descartada» (CP-COM-01).*

---

<a id="cp-com-02"></a>
### CP-COM-02: Reconexión y retransmisión sin duplicados (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Comunicaciones | RNF-04 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar el reenvío sin duplicados.

**Entrada:** Restablecimiento de la red.

**Resultado esperado:** Datos retransmitidos una sola vez y en orden. Depende de CP-COM-01: el firmware actual no retransmite.

**Cómo se ejecuta:**

Igual que CP-RUI-10 (apagar el WiFi o el punto de acceso 1 minuto y restablecerlo) y revisar si, al volver, se reenvían las lecturas perdidas. Se puede evidenciar con la misma ejecución de CP-RUI-10.

**Resultado obtenido y evidencia:** Al volver la red aparece «MQTT conectado» y el envío continúa solo con lecturas nuevas:

```text
WiFi caido, reintentando...
MQTT conectado
Muestras DHT validas en la ventana: 2
{"dispositivo":"esp32_empleado1","lectura_id":6930,"temperatura":25.60,"humedad":70.50,"ruido_raw":52.1}
Publicado
```

No hay retransmisión de las lecturas del corte: el firmware no guarda nada en búfer. En la base de datos queda un hueco de ~1 minuto. **Brecha confirmada:** se registra como incidencia frente a RNF-04.

---

<a id="cp-com-03"></a>
### CP-COM-03: Credenciales inválidas en el broker

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Comunicaciones | RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar que un dispositivo no autorizado no pueda publicar.

**Entrada:** Conexión MQTT del ESP32 con usuario o clave incorrectos.

**Resultado esperado:** Conexión rechazada, sin publicación; tras cinco rechazos seguidos el ESP32 se bloquea 30 minutos y no reintenta en bucle.

**Cómo se ejecuta:**

Poner un `MQTT_PASS` incorrecto en `secrets.h`, cargar el firmware y observar el monitor serie unos 40 segundos.

**Resultado obtenido y evidencia:** El broker rechaza la conexión (`rc=5` con Mosquitto; `rc=4` si responde «credenciales incorrectas»). Los reintentos se espacian 2, 4, 8 y 16 s; al quinto rechazo el ESP32 se bloquea:

```text
MQTT rc=5
MQTT rc=5        (≈ 2 s después)
MQTT rc=5        (≈ 4 s después)
MQTT rc=5        (≈ 8 s después)
MQTT rc=5        (≈ 16 s después)
Credenciales rechazadas varias veces: reintentos pausados 30 min
Muestras DHT validas en la ventana: 2
Sin MQTT: lectura descartada
```

Durante los 30 minutos de bloqueo no hay más líneas «MQTT rc=» y cada ventana de 5 s imprime «Sin MQTT: lectura descartada». Al terminar el bloqueo aparece «Fin del bloqueo por credenciales: se prueba de nuevo»; si las credenciales siguen mal, el siguiente rechazo lo bloquea otros 30 minutos. Ninguna lectura llega al broker.

---

<a id="cp-com-04"></a>
### CP-COM-04: Reintentos con espera creciente

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Comunicaciones | RNF-04 | Ejecutada |

**Descripción de la prueba:** Verificar que el ESP32 no sature la red ni bloquee la medición cuando el broker no responde.

**Entrada:** Broker apagado durante 10 minutos.

**Resultado esperado:** El ESP32 espera 2, 4, 8 s y así hasta 5 min (duplicando cada vez) entre reintentos, sin bucle de reconexión.

**Cómo se ejecuta:**

Con el ESP32 publicando, ejecutar `docker stop mosquitto` en el VPS, esperar 10 minutos y luego `docker start mosquitto`, con el monitor serie con marca de tiempo.

**Resultado obtenido y evidencia:** Cada fallo imprime `MQTT rc=-2` (y `TLS lastError=...` si la librería lo reporta). La espera entre intentos se duplica hasta el tope de 5 minutos:

```text
MQTT rc=-2       (t = 0 s)
MQTT rc=-2       (t ≈ 2 s)
MQTT rc=-2       (t ≈ 6 s)
MQTT rc=-2       (t ≈ 14 s)
MQTT rc=-2       (t ≈ 30 s)
MQTT rc=-2       (t ≈ 62 s)
MQTT rc=-2       (t ≈ 126 s)
MQTT rc=-2       (t ≈ 254 s)
MQTT rc=-2       (t ≈ 510 s)
```

Las esperas son 2, 4, 8, 16, 32, 64, 128, 256 y 300 s, sin bucle de reconexión. Entre intentos, cada ventana de 5 s imprime «Sin MQTT: lectura descartada» y el ESP32 sigue midiendo. No hay reinicios por watchdog. Con el broker de vuelta, la reconexión llega en el siguiente intento («MQTT conectado»), que puede tardar hasta 5 minutos según dónde caiga.

---

<a id="cp-com-05"></a>
### CP-COM-05: Ventana sin conexión (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Comunicaciones | RF-01.8 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar si una lectura se conserva cuando la conexión cae justo al cerrarse la ventana de 5 s.

**Entrada:** Conexión MQTT caída al cerrar la ventana de envío.

**Resultado esperado:** Según RF-01.8, la lectura se conserva en el búfer y se reenvía. El firmware actual la descarta, por lo que, si se confirma, se registra como incidencia.

**Cómo se ejecuta:**

Cortar la conexión (apagar el punto de acceso) pocos segundos antes de que se cierre una ventana de 5 s y observar el monitor serie. Relacionado: IMG-05 muestra el descarte de lectura cuando no hay MQTT.

![IMG-05: Monitor serie: WiFi caído y «Sin MQTT: lectura descartada» (CP-COM-01).](imagenes/cp-com-01_wifi-caido-lectura-descartada.png)
*IMG-05. Monitor serie: WiFi caído y «Sin MQTT: lectura descartada» (CP-COM-01).*

**Resultado obtenido y evidencia:** Al cerrarse la ventana, las muestras se consumen y la lectura se pierde. Según cómo detecte la pila TCP la caída, se ve una de dos salidas:

```text
Muestras DHT validas en la ventana: 2
Sin MQTT: lectura descartada
```

o, si el socket aún figura como conectado:

```text
Muestras DHT validas en la ventana: 2
{"dispositivo":"esp32_empleado1","lectura_id":6915,"temperatura":25.60,"humedad":70.50,"ruido_raw":52.1}
ERROR al publicar
```

En ambos casos la lectura no se conserva ni se reenvía en la ventana siguiente. En el segundo caso además se consume un `lectura_id` que nunca llega a la base. **Brecha confirmada** (RF-01.8).

---

## 3. Backend y APIs

### Preparación del entorno de las pruebas de backend
<a id="preparacion-entorno"></a>

Las pruebas de backend y API cubren 21 de los 23 casos de esta sección. CP-API-16 y CP-API-18 se verifican con los avisos reales de GitHub y Jira, como se explica en cada caso. Los comandos se ejecutan en la **terminal SSH del VPS**, en el orden en que aparecen en este documento, porque cada caso usa los tokens y las variables que dejan los anteriores. Antes de CP-API-03 está la [preparación de los datos de prueba](#preparacion-datos-de-prueba), y después de CP-API-23 está la [limpieza](#limpieza-backend). Cada comprobación imprime una línea con el resultado esperado, el obtenido y la palabra `OK` o `FALLA`. En total hubo 57 comprobaciones `OK` y dos `FALLA`, en CP-API-11 y CP-API-23, que confirman brechas que ya se esperaban.

**Comando 1: preparación.** Define la dirección del sistema y las funciones que usan las pruebas (`ver`, `pedir`, `iniciar`, `token_de`, `sql`, `pedir_claves`).

```bash
BASE=https://workdynamics.duckdns.org
CR=""
R=/tmp/respuesta_prueba.json
ver() { if [ "$2" = "$3" ]; then r=OK; else r=FALLA; fi; printf '%-10s %-52s esperado %-6s obtenido %-6s %s\n' "$1" "$4" "$2" "$3" "$r"; }
pedir() { curl -s $CR -o "$R" -w '%{http_code}' "$@"; }
iniciar() { pedir -X POST "$BASE/api/login" -H 'Content-Type: application/json' -d "{\"username\":\"$1\",\"clave\":\"$2\"}"; }
token_de() { sed -n 's/.*"token":"\([^"]*\)".*/\1/p' "$R"; }
sql() { docker exec -i database sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -X -q -P pager=off "$@"' sh "$@"; }
pedir_claves() {
  read -p "Usuario gerente: " GU; read -s -p "Clave de $GU: " GC; echo
  read -p "Usuario lider: " LU; read -s -p "Clave de $LU: " LC; echo
  read -p "Usuario empleado: " EU; read -s -p "Clave de $EU: " EC; echo
  read -p "Usuario administrador: " AU; read -s -p "Clave de $AU: " AC; echo
}
curl -s $CR "$BASE/api/estado"; echo
```

**Comando 2: claves de las cuatro cuentas.** Pide usuario y clave de `gerente1`, `lider1`, `empleado1` y `admin1` (con la clave ya cambiada). Las claves no aparecen en pantalla mientras se escriben.

```bash
pedir_claves
```

Evidencia:

![IMG-06: Preparación: terminal con las funciones cargadas y el estado del sistema.](imagenes/cp-api_preparacion-terminal.jpg)
*IMG-06. Preparación: terminal con las funciones cargadas y el estado del sistema.*

| Paso | Resultado | Captura |
| --- | --- | --- |
| Preparación del entorno | Listo | IMG-06 |
| CP-API-01, CP-API-02 | 6 de 6 OK | IMG-07 |
| Preparación de los datos de prueba | 2 de 2 OK | IMG-08, IMG-09 |
| CP-API-03 | 2 de 2 OK | IMG-10 |
| CP-API-04 | 4 de 4 OK | IMG-11 |
| CP-API-05, CP-API-06 | 9 de 9 OK | IMG-12 |
| CP-API-07 | 5 de 5 OK | IMG-13 |
| CP-API-08 | 2 de 2 OK | IMG-14 |
| CP-API-09, CP-API-10 | 8 de 8 OK | IMG-15 |
| CP-API-11, CP-API-12, CP-API-15, CP-API-21 | 3 OK y una FALLA esperada en CP-API-11 | IMG-16 |
| CP-API-13 | 3 de 3 OK | IMG-17 |
| CP-API-14 | 3 de 3 OK | IMG-18 |
| CP-API-17 | 2 de 2 OK | IMG-22 |
| CP-API-19 | 3 de 3 OK | IMG-24 |
| CP-API-20 | 2 de 2 OK | IMG-26 |
| CP-API-22 | 3 de 3 OK | IMG-27 |
| CP-API-23 | FALLA esperada (brecha conocida) | IMG-28 |
| Limpieza | 0 y 0 | IMG-29 |

---


<a id="cp-api-01"></a>
### CP-API-01: Inicio de sesión correcto

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-09 | Ejecutada |

**Descripción de la prueba:** Verificar que una persona con usuario y clave válidos reciba su sesión.

**Entrada:** `POST /api/login` con usuario y clave correctos.

**Resultado esperado:** Respuesta 200 con el token de sesión y los datos del usuario, sin el hash de la clave.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno). El comando cubre CP-API-01 y CP-API-02.

```bash
c=$(iniciar "$GU" "$GC"); GT=$(token_de)
ver CP-API-01 200 "$c" "Inicio de sesion con usuario y clave correctos"
ver CP-API-01 si "$(grep -q '"token"' "$R" && echo si || echo no)" "La respuesta trae el token de sesion"
ver CP-API-01 no "$(grep -qiE 'password|hash' "$R" && echo si || echo no)" "La respuesta trae la clave o su hash"
sed 's/"token":"[^"]*"/"token":"(oculto)"/' "$R"; echo
c1=$(iniciar "$GU" "clave-incorrecta-2026"); m1=$(cat "$R")
c2=$(iniciar "usuario-que-no-existe" "clave-incorrecta-2026"); m2=$(cat "$R")
ver CP-API-02 401 "$c1" "Usuario real con clave incorrecta"
ver CP-API-02 401 "$c2" "Usuario que no existe"
ver CP-API-02 igual "$([ "$m1" = "$m2" ] && echo igual || echo distinto)" "Mensaje de error en los dos casos"
echo "Mensaje que recibe el usuario: $m1"
```

**Resultado obtenido y evidencia:** **3 de 3 comprobaciones OK** para este caso: el backend responde 200, entrega el token (la captura lo muestra como «(oculto)») y la respuesta trae id, usuario, nombre y rol, pero **no la clave ni su hash**.

**Evidencia:**

![IMG-07: Inicio de sesión correcto y los dos intentos fallidos (CP-API-01, CP-API-02).](imagenes/cp-api-01-02_inicio-de-sesion.jpg)
*IMG-07. Inicio de sesión correcto y los dos intentos fallidos (CP-API-01, CP-API-02).*

---

<a id="cp-api-02"></a>
### CP-API-02: Credenciales incorrectas

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-09, RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar que el error no revele si el usuario existe.

**Entrada:** Clave equivocada con un usuario real y luego un usuario que no existe.

**Resultado esperado:** Respuesta 401 con el mismo mensaje en los dos casos y sin token.

**Cómo se ejecuta:**

Se ejecuta junto con CP-API-01 (ver el comando en [CP-API-01](#cp-api-01)).

**Resultado obtenido y evidencia:** **3 de 3 comprobaciones OK**: con clave incorrecta y con un usuario que no existe responde 401 con el mismo mensaje («Credenciales inválidas»), por lo que no se puede averiguar qué usuarios existen. (Entre CP-API-01 y CP-API-02 hay 6 de 6 OK.)

**Evidencia:**

![IMG-07: Inicio de sesión correcto y los dos intentos fallidos (CP-API-01, CP-API-02).](imagenes/cp-api-01-02_inicio-de-sesion.jpg)
*IMG-07. Inicio de sesión correcto y los dos intentos fallidos (CP-API-01, CP-API-02).*

---

### Preparación de los datos de prueba
<a id="preparacion-datos-de-prueba"></a>

Varios casos usan una cuenta de empleado de prueba, `prueba-api`, que no pertenece a ningún equipo, y un dispositivo de prueba, `esp32_prueba_api`, para que las lecturas, la jornada y las encuestas de los casos no queden a nombre de las cuentas reales. Esta preparación se ejecuta antes de CP-API-03, que es el primer caso que la necesita, porque usa la hora del último inicio de sesión de esta preparación.

**Comando 3: funciones y claves.** Define las mismas funciones del comando 1 y agrega `lectura`, que envía una lectura del ESP32 con el token de ingesta. También vuelve a pedir el usuario y la clave del líder (`lider1`) y del administrador (`admin1`), que son las dos cuentas que usan los casos siguientes. Las claves no aparecen en la pantalla mientras se escriben.

```bash
BASE=https://workdynamics.duckdns.org
R=/tmp/respuesta_prueba.json
ver() { if [ "$2" = "$3" ]; then r=OK; else r=FALLA; fi; printf '%-10s %-52s esperado %-6s obtenido %-6s %s\n' "$1" "$4" "$2" "$3" "$r"; }
pedir() { curl -s -o "$R" -w '%{http_code}' "$@"; }
iniciar() { pedir -X POST "$BASE/api/login" -H 'Content-Type: application/json' -d "{\"username\":\"$1\",\"clave\":\"$2\"}"; }
token_de() { sed -n 's/.*"token":"\([^"]*\)".*/\1/p' "$R"; }
sql() { docker exec -i database sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -X -q -P pager=off "$@"' sh "$@"; }
lectura() { pedir -X POST "$BASE/api/ingesta/esp32" -H "X-Ingest-Token: $ING" -H 'Content-Type: application/json' -d "$1"; }
pedir_claves() {
  read -p "Usuario lider: " LU; read -s -p "Clave de $LU: " LC; echo
  read -p "Usuario administrador: " AU; read -s -p "Clave de $AU: " AC; echo
}
curl -s "$BASE/api/estado"; echo
pedir_claves
```

Evidencia:

![IMG-08: Preparación de los datos de prueba: terminal con las funciones cargadas, el estado del sistema y las preguntas de usuario y clave.](imagenes/cp-api_preparacion-datos-de-prueba.jpg)
*IMG-08. Preparación de los datos de prueba: terminal con las funciones cargadas, el estado del sistema y las preguntas de usuario y clave.*

**Comando 4: datos de prueba.** El administrador crea la cuenta de empleado `prueba-api`, y el backend crea junto con la cuenta su fuente `web_app_prueba-api`. Después la cuenta inicia sesión con su clave temporal y la cambia por una clave nueva, y se registra el dispositivo `esp32_prueba_api` a nombre de esa cuenta. El comando guarda en `T_LOGIN` la hora del último inicio de sesión, que CP-API-03 usa para calcular su espera, y guarda el token de ingesta en una variable sin mostrarlo en la pantalla.

```bash
echo "=== Prueba 8: datos de prueba ==="
iniciar "$AU" "$AC" >/dev/null; AT=$(token_de)
iniciar "$LU" "$LC" >/dev/null; LT=$(token_de)
c=$(pedir -X POST "$BASE/api/usuarios" -H "Authorization: Bearer $AT" -H 'Content-Type: application/json' -d '{"username":"prueba-api","full_name":"Cuenta de prueba de la API","rol":"empleado"}')
ver DATOS 201 "$c" "El administrador crea el empleado de prueba"
TMP=$(sed -n 's/.*"clave_temporal":"\([^"]*\)".*/\1/p' "$R")
iniciar prueba-api "$TMP" >/dev/null; PT=$(token_de); T_LOGIN=$(date +%s)
CLAVE_PRUEBA="Prueba-api-$(date +%s)-segura"
c=$(pedir -X POST "$BASE/api/cambiar-clave" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d "{\"clave_actual\":\"$TMP\",\"clave_nueva\":\"$CLAVE_PRUEBA\"}"); PT=$(token_de)
ver DATOS 200 "$c" "El empleado de prueba cambia su clave temporal"
ING=$(docker exec backend printenv INGEST_TOKEN)
sql <<'SQL'
INSERT INTO data_sources (user_id, source_type, identifier, description)
SELECT id, 'esp32', 'esp32_prueba_api', 'Dispositivo de prueba de la API' FROM users WHERE username = 'prueba-api';
SELECT u.id, u.username, u.team_id AS equipo, ds.source_type AS fuente, ds.identifier AS identificador
FROM users u JOIN data_sources ds ON ds.user_id = u.id WHERE u.username = 'prueba-api' ORDER BY ds.id;
SQL
```

Las dos comprobaciones salen `OK`, porque el administrador crea la cuenta (201) y la cuenta cambia su clave temporal (200). La tabla muestra la cuenta `prueba-api` con el id 8, sin equipo, y sus dos fuentes, `web_app_prueba-api` y `esp32_prueba_api`.

Evidencia:

![IMG-09: Datos de prueba: cuenta prueba-api y dispositivo esp32_prueba_api creados.](imagenes/cp-api_datos-de-prueba.jpg)
*IMG-09. Datos de prueba: cuenta `prueba-api` y dispositivo `esp32_prueba_api` creados.*

---

<a id="cp-api-03"></a>
### CP-API-03: Límite de intentos de inicio de sesión

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar la protección contra intentos repetidos de adivinar la clave.

**Entrada:** Once intentos fallidos desde la misma IP en menos de 15 minutos.

**Resultado esperado:** Los diez primeros responden 401 y el undécimo responde 429.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). El límite de 10 inicios de sesión cada 15 minutos por IP ya contó los inicios de sesión de esa preparación, así que el bloque calcula cuántos segundos faltan para que pasen 15 minutos desde el último de ellos, que quedó guardado en `T_LOGIN`, y espera ese tiempo. Después hace 11 intentos con un usuario que no existe. Mientras se ejecuta la prueba, nadie debe iniciar sesión desde la misma IP, porque esos inicios de sesión también se cuentan en el límite.

```bash
echo "=== Prueba 16: CP-API-03 ==="
ESPERA=$(( T_LOGIN + 905 - $(date +%s) )); if [ "$ESPERA" -gt 0 ]; then echo "Esperando $ESPERA s para que pasen 15 minutos desde el ultimo inicio de sesion..."; sleep "$ESPERA"; fi
CODIGOS=""; for i in $(seq 1 11); do CODIGOS="$CODIGOS $(iniciar "usuario-cp-api-03" "clave-incorrecta-$i")"; done
echo "Codigos de los 11 intentos:$CODIGOS"
ver CP-API-03 10 "$(echo $CODIGOS | tr ' ' '\n' | head -10 | grep -c '^401$')" "Intentos 1 a 10 responden 401"
ver CP-API-03 429 "$(echo $CODIGOS | awk '{print $NF}')" "Intento 11"
echo "  $(cat "$R")"
```

**Resultado obtenido y evidencia:** **2 de 2 OK**. El bloque esperó 453 s y después hizo los 11 intentos. Los intentos 1 a 10 recibieron 401 y el intento 11 recibió 429 con el mensaje «Demasiados intentos de inicio de sesion. Espere unos minutos e intente de nuevo.».

**Evidencia:**

![IMG-10: El intento 11 de inicio de sesión recibe 429 (CP-API-03).](imagenes/cp-api-03_limite-de-inicio-de-sesion.jpg)
*IMG-10. El intento 11 de inicio de sesión recibe 429 (CP-API-03).*

---

<a id="cp-api-04"></a>
### CP-API-04: Acceso sin sesión, con token alterado o vencido

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-08, RF-09 | Ejecutada |

**Descripción de la prueba:** Verificar la protección de las rutas privadas.

**Entrada:** `GET` a una ruta privada sin token, con un token modificado y con uno vencido (más de 8 horas).

**Resultado esperado:** Respuesta 401 en los tres casos y ningún dato.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno).

```bash
c=$(pedir "$BASE/api/organizacion"); ver CP-API-04 401 "$c" "Sin token"; echo "  $(cat "$R")"
P=$(echo "$GT" | cut -d. -f2 | tr '_-' '/+'); while [ $(( ${#P} % 4 )) -ne 0 ]; do P="$P="; done
P2=$(echo "$P" | base64 -d | sed 's/"rol":"[a-z]*"/"rol":"admin"/' | base64 -w0 | tr '+/' '-_' | tr -d '=')
ALT="$(echo "$GT" | cut -d. -f1).$P2.$(echo "$GT" | cut -d. -f3)"
c=$(pedir "$BASE/api/usuarios" -H "Authorization: Bearer $ALT"); ver CP-API-04 401 "$c" "Token alterado para hacerse pasar por admin"; echo "  $(cat "$R")"
VEN=$(docker exec backend node -e "const j=require('jsonwebtoken');console.log(j.sign({id:1,rol:'gerente',mc:false,exp:Math.floor(Date.now()/1000)-60},process.env.JWT_SECRET))")
c=$(pedir "$BASE/api/organizacion" -H "Authorization: Bearer $VEN"); ver CP-API-04 401 "$c" "Token vencido hace un minuto"; echo "  $(cat "$R")"
c=$(pedir "$BASE/api/organizacion" -H "Authorization: Bearer $GT"); ver CP-API-04 200 "$c" "Control: token valido del gerente"
```

**Resultado obtenido y evidencia:** **4 de 4 OK**: sin token responde 401 «No autenticado»; con el rol del token cambiado a `admin` sin volver a firmarlo responde 401 «Sesión inválida»; con un token vencido hace un minuto responde 401; el control con el token real del gerente responde 200.

**Evidencia:**

![IMG-11: Sin token, token alterado y token vencido responden 401 (CP-API-04).](imagenes/cp-api-04_acceso-sin-sesion.jpg)
*IMG-11. Sin token, token alterado y token vencido responden 401 (CP-API-04).*

---

<a id="cp-api-05"></a>
### CP-API-05: Clave temporal sin cambiar

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-09 | Ejecutada |

**Descripción de la prueba:** Verificar que la clave asignada por el administrador se cambie antes de usar el sistema.

**Entrada:** Usuario recién creado inicia sesión y pide una ruta del sistema.

**Resultado esperado:** Respuesta 403 que pide cambiar la clave temporal.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno). El comando cubre CP-API-05 y CP-API-06. Crea la cuenta `prueba-cp05`, que se borra en la limpieza.

```bash
iniciar "$AU" "$AC" >/dev/null; AT=$(token_de)
c=$(pedir -X POST "$BASE/api/usuarios" -H "Authorization: Bearer $AT" -H 'Content-Type: application/json' -d '{"username":"prueba-cp05","full_name":"Cuenta de prueba CP-API-05","rol":"lider"}')
ver CP-API-05 201 "$c" "El administrador crea una cuenta con clave temporal"
TMP=$(sed -n 's/.*"clave_temporal":"\([^"]*\)".*/\1/p' "$R")
c=$(iniciar prueba-cp05 "$TMP"); NT=$(token_de)
ver CP-API-05 200 "$c" "La cuenta nueva entra con la clave temporal"
ver CP-API-05 si "$(grep -q '"debe_cambiar_clave":true' "$R" && echo si || echo no)" "El sistema le indica que debe cambiarla"
c=$(pedir "$BASE/api/equipo" -H "Authorization: Bearer $NT"); ver CP-API-05 403 "$c" "Sin cambiarla no puede usar el sistema"; echo "  $(cat "$R")"
cambiar() { pedir -X POST "$BASE/api/cambiar-clave" -H "Authorization: Bearer $NT" -H 'Content-Type: application/json' -d "{\"clave_actual\":\"$TMP\",\"clave_nueva\":\"$1\"}"; }
c=$(cambiar "corta123"); ver CP-API-06 400 "$c" "Clave de menos de 12 caracteres"; echo "  $(cat "$R")"
c=$(cambiar "password2026xyz"); ver CP-API-06 400 "$c" "Clave comun (contiene password)"; echo "  $(cat "$R")"
c=$(cambiar "aaaaaaaaaaaaaaa"); ver CP-API-06 400 "$c" "Un solo caracter repetido"; echo "  $(cat "$R")"
c=$(cambiar "Prueba-$(date +%s)-segura"); ver CP-API-06 200 "$c" "Clave que cumple la politica"
NT=$(token_de)
c=$(pedir "$BASE/api/equipo" -H "Authorization: Bearer $NT"); ver CP-API-06 200 "$c" "Con la clave nueva ya puede usar el sistema"
```

**Resultado obtenido y evidencia:** **4 de 4 comprobaciones OK** de este caso: el administrador crea la cuenta (201), la cuenta entra con la clave temporal (200), el sistema indica que debe cambiarla (`debe_cambiar_clave: true`) y, mientras no lo hace, le bloquea las demás rutas con 403.

**Evidencia:**

![IMG-12: Clave temporal y política de claves (CP-API-05, CP-API-06).](imagenes/cp-api-05-06_clave-temporal.jpg)
*IMG-12. Clave temporal y política de claves (CP-API-05, CP-API-06).*

---

<a id="cp-api-06"></a>
### CP-API-06: Clave nueva débil (política de claves)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-09, RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar la política de claves.

**Entrada:** `POST /api/cambiar-clave` con una clave corta, una clave común y una clave de un solo carácter repetido.

**Resultado esperado:** Respuesta 400 con el motivo del rechazo; la clave anterior sigue funcionando. Con una clave que cumple la política responde 200.

**Cómo se ejecuta:**

Se ejecuta junto con CP-API-05 (ver el comando en [CP-API-05](#cp-api-05)).

**Resultado obtenido y evidencia:** **5 de 5 comprobaciones OK**: la clave nueva se rechaza con 400 cuando tiene menos de 12 caracteres, cuando contiene «password» y cuando repite un solo carácter; con una clave que cumple la política responde 200 y la cuenta ya puede usar el sistema. (Entre CP-API-05 y CP-API-06 hay 9 de 9 OK.)

**Evidencia:**

![IMG-12: Clave temporal y política de claves (CP-API-05, CP-API-06).](imagenes/cp-api-05-06_clave-temporal.jpg)
*IMG-12. Clave temporal y política de claves (CP-API-05, CP-API-06).*

---

<a id="cp-api-07"></a>
### CP-API-07: Rol no autorizado

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-08, RF-12 | Ejecutada |

**Descripción de la prueba:** Verificar que cada rol solo entre a sus rutas.

**Entrada:** Empleado pide la vista del líder y la del gerente; líder pide la del gerente; gerente pide la lista de cuentas del administrador.

**Resultado esperado:** Respuesta 403 y ningún dato; el líder sí entra a su propia vista (200).

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno).

```bash
iniciar "$EU" "$EC" >/dev/null; ET=$(token_de)
iniciar "$LU" "$LC" >/dev/null; LT=$(token_de)
c=$(pedir "$BASE/api/equipo" -H "Authorization: Bearer $ET"); ver CP-API-07 403 "$c" "Empleado pide la vista del lider"; echo "  $(cat "$R")"
c=$(pedir "$BASE/api/organizacion" -H "Authorization: Bearer $ET"); ver CP-API-07 403 "$c" "Empleado pide la vista del gerente"
c=$(pedir "$BASE/api/organizacion" -H "Authorization: Bearer $LT"); ver CP-API-07 403 "$c" "Lider pide la vista del gerente"
c=$(pedir "$BASE/api/usuarios" -H "Authorization: Bearer $GT"); ver CP-API-07 403 "$c" "Gerente pide la lista de cuentas del administrador"
c=$(pedir "$BASE/api/equipo" -H "Authorization: Bearer $LT"); ver CP-API-07 200 "$c" "Control: lider en su propia vista"
```

**Resultado obtenido y evidencia:** **5 de 5 OK**: empleado pidiendo la vista del líder, empleado pidiendo la del gerente, líder pidiendo la del gerente y gerente pidiendo la lista de cuentas del administrador responden 403 «Sin permiso»; el control (líder en su propia vista) responde 200. El permiso se valida en el backend, no solo en el frontend.

**Evidencia:**

![IMG-13: Cada rol solo entra a sus rutas (CP-API-07).](imagenes/cp-api-07_roles.jpg)
*IMG-13. Cada rol solo entra a sus rutas (CP-API-07).*

---

<a id="cp-api-08"></a>
### CP-API-08: Persona de otro equipo

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-12 | Ejecutada |

**Descripción de la prueba:** Verificar la visibilidad por jerarquía del líder.

**Entrada:** Líder pide el detalle de una persona de otro equipo en `/api/equipo/integrantes/:id/analitica`.

**Resultado esperado:** Respuesta 404 y ningún dato de esa persona.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). El líder pide el detalle de analítica de `prueba-api`, que no pertenece a su equipo. Como control, el líder pide el detalle del primer integrante de su propio equipo.

```bash
echo "=== Prueba 9: CP-API-08 ==="
PID=$(echo "SELECT id FROM users WHERE username = 'prueba-api';" | sql -t -A)
MID=$(echo "SELECT u.id FROM users u JOIN teams t ON t.id = u.team_id JOIN users l ON l.id = t.leader_id WHERE l.username = '$LU' ORDER BY u.id LIMIT 1;" | sql -t -A)
c=$(pedir "$BASE/api/equipo/integrantes/$PID/analitica" -H "Authorization: Bearer $LT"); ver CP-API-08 404 "$c" "Lider pide a una persona que no es de su equipo"; echo "  $(cat "$R")"
c=$(pedir "$BASE/api/equipo/integrantes/$MID/analitica" -H "Authorization: Bearer $LT"); ver CP-API-08 200 "$c" "Control: lider pide a un integrante de su equipo"
```

**Resultado obtenido y evidencia:** **2 de 2 OK**. Cuando el líder pide el detalle de `prueba-api`, el backend responde 404 con el mensaje «La persona no pertenece a su equipo» y no entrega ningún dato de esa persona. El control, con un integrante del equipo del líder, responde 200, así que el 404 se debe a la verificación del equipo y no a un error de la ruta.

**Evidencia:**

![IMG-14: El líder recibe 404 cuando pide a una persona de otro equipo (CP-API-08).](imagenes/cp-api-08_persona-de-otro-equipo.jpg)
*IMG-14. El líder recibe 404 cuando pide a una persona de otro equipo (CP-API-08).*

---

<a id="cp-api-09"></a>
### CP-API-09: Credenciales inválidas de conectores

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.3, RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar que solo los dispositivos y conectores autorizados puedan enviar datos.

**Entrada:** Lectura a `/api/ingesta/esp32` sin token o con uno incorrecto; aviso a `/api/ingesta/jira` con token falso y a `/api/ingesta/github` con la firma alterada.

**Resultado esperado:** Respuesta 401 en todos los casos y ningún evento guardado.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno). El comando cubre CP-API-09 y CP-API-10. Usa el token de ingesta leído del contenedor sin mostrarlo.

```bash
L='{"dispositivo":"esp32_prueba","temperatura":24.5,"humedad":50,"ruido_raw":40}'
c=$(pedir -X POST "$BASE/api/ingesta/esp32" -H 'Content-Type: application/json' -d "$L"); ver CP-API-09 401 "$c" "ESP32 sin token de ingesta"; echo "  $(cat "$R")"
c=$(pedir -X POST "$BASE/api/ingesta/esp32" -H 'X-Ingest-Token: token-falso' -H 'Content-Type: application/json' -d "$L"); ver CP-API-09 401 "$c" "ESP32 con token falso"
c=$(pedir -X POST "$BASE/api/ingesta/jira" -H 'X-Ingest-Token: token-falso' -H 'Content-Type: application/json' -d '{"webhookEvent":"jira:issue_created"}'); ver CP-API-09 401 "$c" "Jira con token falso"
c=$(pedir -X POST "$BASE/api/ingesta/github" -H 'X-GitHub-Event: push' -H 'X-Hub-Signature-256: sha256=0000' -H 'Content-Type: application/json' -d '{"commits":[]}'); ver CP-API-09 401 "$c" "GitHub con firma falsa"; echo "  $(cat "$R")"
ING=$(docker exec backend printenv INGEST_TOKEN)
mal() { pedir -X POST "$BASE/api/ingesta/esp32" -H "X-Ingest-Token: $ING" -H 'Content-Type: application/json' -d "$1"; }
c=$(mal '{"dispositivo":"esp32_prueba","humedad":50,"ruido_raw":40}'); ver CP-API-10 400 "$c" "Falta la temperatura"; echo "  $(cat "$R")"
c=$(mal '{"dispositivo":"esp32_prueba","temperatura":"veinte","humedad":50,"ruido_raw":40}'); ver CP-API-10 400 "$c" "Temperatura escrita como texto"; echo "  $(cat "$R")"
c=$(mal '{"temperatura":24.5,"humedad":50,"ruido_raw":40}'); ver CP-API-10 400 "$c" "Sin identificador del dispositivo"; echo "  $(cat "$R")"
c=$(mal 'esto no es JSON'); ver CP-API-10 400 "$c" "Cuerpo que no es JSON"
```

**Resultado obtenido y evidencia:** **4 de 4 OK** de este caso: las rutas del ESP32 (sin token y con token falso), de Jira (token falso) y de GitHub (firma falsa) responden 401. Ninguna petición guardó datos.

**Evidencia:**

![IMG-15: Ingesta protegida (401) y validada (400) (CP-API-09, CP-API-10).](imagenes/cp-api-09-10_ingesta-protegida.jpg)
*IMG-15. Ingesta protegida (401) y validada (400) (CP-API-09, CP-API-10).*

---

<a id="cp-api-10"></a>
### CP-API-10: Lectura mal formada

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.2, RF-02 | Ejecutada |

**Descripción de la prueba:** Verificar el rechazo de datos incompletos.

**Entrada:** Lectura sin el campo `dispositivo`, otra sin temperatura, otra con la temperatura como texto y un cuerpo que no es JSON.

**Resultado esperado:** Respuesta 400 con la lista de errores y ningún evento guardado.

**Cómo se ejecuta:**

Se ejecuta junto con CP-API-09 (ver el comando en [CP-API-09](#cp-api-09)).

**Resultado obtenido y evidencia:** **4 de 4 OK**: la ruta del ESP32 responde 400 cuando falta la temperatura, cuando la temperatura viene como texto, cuando falta el identificador del dispositivo y cuando el cuerpo no es JSON. (Entre CP-API-09 y CP-API-10 hay 8 de 8 OK.)

**Evidencia:**

![IMG-15: Ingesta protegida (401) y validada (400) (CP-API-09, CP-API-10).](imagenes/cp-api-09-10_ingesta-protegida.jpg)
*IMG-15. Ingesta protegida (401) y validada (400) (CP-API-09, CP-API-10).*

---

<a id="cp-api-11"></a>
### CP-API-11: Lectura fuera de rango físico (defecto probable)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.2, RF-02 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar que no se guarden valores imposibles.

**Entrada:** Lectura con temperatura de 150 °C y humedad de 120 %.

**Resultado esperado:** Respuesta 400 y ningún evento guardado. El validador actual solo exige que los valores sean numéricos.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). El comando cubre CP-API-11, CP-API-12, CP-API-15 y CP-API-21. Se envían por HTTP cuatro lecturas con el token de ingesta. La primera es una lectura válida del dispositivo de prueba, la segunda tiene una temperatura de 150 °C y una humedad de 120 %, la tercera viene de un dispositivo que no está registrado y la cuarta se envía con el tipo de contenido `text/plain`. La consulta del final muestra las lecturas que quedaron guardadas y comprueba que no existe una fuente para el dispositivo no registrado.

```bash
echo "=== Prueba 13: CP-API-15, CP-API-11, CP-API-12 y CP-API-21 ==="
c=$(lectura '{"dispositivo":"esp32_prueba_api","lectura_id":1,"temperatura":25,"humedad":50,"ruido_raw":85.0}'); ver CP-API-15 200 "$c" "Lectura valida de un dispositivo registrado"; echo "  $(cat "$R")"
c=$(lectura '{"dispositivo":"esp32_prueba_api","lectura_id":2,"temperatura":150,"humedad":120,"ruido_raw":40}'); ver CP-API-11 400 "$c" "Temperatura 150 y humedad 120 (defecto probable)"; echo "  $(cat "$R")"
c=$(lectura '{"dispositivo":"esp32_no_registrado","lectura_id":3,"temperatura":25,"humedad":50,"ruido_raw":40}'); ver CP-API-12 404 "$c" "Lectura de un dispositivo sin fuente registrada"; echo "  $(cat "$R")"
c=$(pedir -X POST "$BASE/api/ingesta/esp32" -H "X-Ingest-Token: $ING" -H 'Content-Type: text/plain' -d '{"dispositivo":"esp32_prueba_api","lectura_id":4,"temperatura":25,"humedad":50,"ruido_raw":40}'); ver CP-API-21 415 "$c" "Lectura enviada como text/plain"; echo "  $(cat "$R")"
sql <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS hora_utc, u.username AS persona,
ds.identifier AS dispositivo, e.event_type AS tipo, e.payload::text AS contenido
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.identifier = 'esp32_prueba_api' ORDER BY e.id;
SELECT count(*) AS fuentes_de_esp32_no_registrado FROM data_sources WHERE identifier = 'esp32_no_registrado';
SQL
```

**Resultado obtenido y evidencia:** **FALLA esperada (brecha confirmada).** Se esperaba 400 y el backend respondió 200. La lectura con 150 °C y 120 % quedó guardada como el evento 9094, y la consulta del final la muestra en la base de datos. La validación de la ruta del ESP32 solo comprueba que la temperatura, la humedad y el ruido sean números, y no comprueba que estén dentro de un rango físico posible. Queda pendiente de corregir. Las otras tres comprobaciones del mismo comando salen `OK` (ver [CP-API-12](#cp-api-12), [CP-API-15](#cp-api-15) y [CP-API-21](#cp-api-21)).

**Evidencia:**

![IMG-16: Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).](imagenes/cp-api-11-12-15-21_lecturas-esp32.jpg)
*IMG-16. Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).*

---

<a id="cp-api-12"></a>
### CP-API-12: Dispositivo no registrado

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar que no se guarden lecturas que no se pueden asignar a una persona.

**Entrada:** Lectura válida de un dispositivo que no tiene fuente registrada.

**Resultado esperado:** Respuesta 404 y ningún evento guardado.

**Cómo se ejecuta:**

Se ejecuta junto con CP-API-11 (ver el comando en [CP-API-11](#cp-api-11)). La lectura usa el dispositivo `esp32_no_registrado`.

**Resultado obtenido y evidencia:** **OK**. El backend responde 404 con el mensaje «Dispositivo 'esp32_no_registrado' sin fuente registrada». La consulta del final muestra que no existe ninguna fuente con el identificador `esp32_no_registrado`, así que ningún evento pudo quedar guardado a nombre de ese dispositivo.

**Evidencia:**

![IMG-16: Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).](imagenes/cp-api-11-12-15-21_lecturas-esp32.jpg)
*IMG-16. Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).*

---

<a id="cp-api-13"></a>
### CP-API-13: Microencuesta fuera de escala

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.7 | Ejecutada |

**Descripción de la prueba:** Verificar la escala de 1 a 5.

**Entrada:** `POST /api/encuesta-diaria` con un valor de 7 y otro de 2.5.

**Resultado esperado:** Respuesta 400 que indica el campo con error y ninguna respuesta guardada.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). `prueba-api` envía una encuesta con satisfacción 7 y otra con fatiga 2.5, y se cuentan las encuestas guardadas antes y después.

```bash
echo "=== Prueba 10: CP-API-13 ==="
WEB=$(echo "SELECT id FROM data_sources WHERE identifier = 'web_app_prueba-api';" | sql -t -A)
ANTES=$(echo "SELECT count(*) FROM events WHERE source_id = $WEB AND event_type = 'daily_survey';" | sql -t -A)
c=$(pedir -X POST "$BASE/api/encuesta-diaria" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d '{"satisfaction_level":7,"tools_perception":4,"fatigue_level":2,"concentration_perception":4}'); ver CP-API-13 400 "$c" "Satisfaccion con valor 7, fuera de la escala"; echo "  $(cat "$R")"
c=$(pedir -X POST "$BASE/api/encuesta-diaria" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d '{"satisfaction_level":4,"tools_perception":4,"fatigue_level":2.5,"concentration_perception":4}'); ver CP-API-13 400 "$c" "Fatiga con valor 2.5, no es un numero entero"; echo "  $(cat "$R")"
DESPUES=$(echo "SELECT count(*) FROM events WHERE source_id = $WEB AND event_type = 'daily_survey';" | sql -t -A)
ver CP-API-13 igual "$([ "$ANTES" = "$DESPUES" ] && echo igual || echo distinto)" "Encuestas guardadas antes ($ANTES) y despues ($DESPUES)"
```

**Resultado obtenido y evidencia:** **3 de 3 OK**. La encuesta con satisfacción 7 recibe 400 con el mensaje «El campo "satisfaction_level" debe ser un entero entre 1 y 5.», y la encuesta con fatiga 2.5 recibe 400 con el mensaje «El campo "fatigue_level" debe ser un entero entre 1 y 5.». Cada respuesta indica el campo con error, y `prueba-api` tiene 0 encuestas guardadas antes y 0 después de los dos intentos.

**Evidencia:**

![IMG-17: Las encuestas con valores fuera de la escala reciben 400 (CP-API-13).](imagenes/cp-api-13_microencuesta-fuera-de-escala.jpg)
*IMG-17. Las encuestas con valores fuera de la escala reciben 400 (CP-API-13).*

---

<a id="cp-api-14"></a>
### CP-API-14: Umbrales imposibles

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-13 | Ejecutada |

**Descripción de la prueba:** Verificar la validación de los umbrales del empleado.

**Entrada:** `PUT /api/umbrales` con un mínimo mayor que el máximo y con humedad máxima de 150 %.

**Resultado esperado:** Respuesta 400 y los umbrales anteriores sin cambios.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). `prueba-api` intenta guardar una temperatura mínima mayor que la máxima y una humedad máxima de 150 %, y se comparan los umbrales que devuelve `GET /api/umbrales` antes y después de los dos intentos.

```bash
echo "=== Prueba 11: CP-API-14 ==="
pedir "$BASE/api/umbrales" -H "Authorization: Bearer $PT" >/dev/null; U1=$(cat "$R"); echo "Umbrales antes:   $U1"
c=$(pedir -X PUT "$BASE/api/umbrales" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d '{"temperatura_c":{"min":26,"max":20},"humedad_pct":{"min":30,"max":60},"ruido_db":{"min":0,"max":55}}'); ver CP-API-14 400 "$c" "Temperatura con minimo mayor que el maximo"; echo "  $(cat "$R")"
c=$(pedir -X PUT "$BASE/api/umbrales" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d '{"temperatura_c":{"min":20,"max":26},"humedad_pct":{"min":30,"max":150},"ruido_db":{"min":0,"max":55}}'); ver CP-API-14 400 "$c" "Humedad maxima de 150 %"; echo "  $(cat "$R")"
pedir "$BASE/api/umbrales" -H "Authorization: Bearer $PT" >/dev/null; U2=$(cat "$R"); echo "Umbrales despues: $U2"
ver CP-API-14 igual "$([ "$U1" = "$U2" ] && echo igual || echo distinto)" "Umbrales antes y despues de los dos intentos"
```

**Resultado obtenido y evidencia:** **3 de 3 OK**. El intento con la temperatura mínima mayor que la máxima recibe 400 con el mensaje «En "temperatura_c" el minimo no puede superar al maximo.», y el intento con la humedad máxima de 150 % recibe 400 con el mensaje «"humedad_pct.max" debe ser un numero entre 0 y 100.». Los umbrales son iguales antes y después de los dos intentos, con la temperatura entre 20 y 26 °C, la humedad entre 30 y 60 % y el ruido entre 0 y 55 dB.

**Evidencia:**

![IMG-18: Los umbrales imposibles reciben 400 y los umbrales anteriores no cambian (CP-API-14).](imagenes/cp-api-14_umbrales-imposibles.jpg)
*IMG-18. Los umbrales imposibles reciben 400 y los umbrales anteriores no cambian (CP-API-14).*

---

<a id="cp-api-15"></a>
### CP-API-15: Lectura válida guardada

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.2, RF-02 | Ejecutada |

**Descripción de la prueba:** Verificar que una lectura correcta quede almacenada.

**Entrada:** Lectura con dispositivo registrado, temperatura, humedad y ruido.

**Resultado esperado:** Respuesta 200 y un evento ambiental asignado a la persona, con el ruido en dB y la hora en UTC.

**Cómo se ejecuta:**

Se ejecuta junto con CP-API-11 (ver el comando en [CP-API-11](#cp-api-11)). Es la primera lectura del bloque, del dispositivo `esp32_prueba_api`, con temperatura 25, humedad 50 y `ruido_raw` 85.0.

**Resultado obtenido y evidencia:** **OK**. El backend responde 200 y guarda el evento 9093, de tipo `ambiental_reading`, a nombre de `prueba-api`, con la hora `2026-12-02T23:56:21.697Z` en UTC y con la temperatura y la humedad que se enviaron. El ruido quedó guardado como 31.2 aunque se envió 85.0, y ese valor confirma la brecha [CP-INT-02](#cp-int-02), porque el backend convierte el ruido como si fuera un valor crudo de 0 a 4095 y no un valor que ya está en decibeles.

**Evidencia:**

![IMG-16: Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).](imagenes/cp-api-11-12-15-21_lecturas-esp32.jpg)
*IMG-16. Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).*

---

<a id="cp-api-16"></a>
### CP-API-16: Aviso de GitHub guardado y asignado a la persona correcta

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.3, RF-02 | Ejecutada |

**Descripción de la prueba:** Verificar que un PR (y los commits y revisiones asociados) quede asignado a la persona correcta.

**Entrada:** Aviso firmado de un PR integrado por una cuenta vinculada.

**Resultado esperado:** Evento de PR con acción integrado, asignado a la persona dueña de esa cuenta.

**Cómo se ejecuta:**

1. Trabajar en el repositorio con la cuenta de GitHub vinculada a `empleado1` (commit en una rama, apertura de PR, revisión e integración en `main`).
2. Consultar en la base de datos los últimos eventos de GitHub (**Consulta 3**):

```bash
docker exec -i database sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -X -q -P pager=off' <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora,
e.event_type AS tipo, u.username AS persona,
CASE e.event_type
WHEN 'commit' THEN format('commit %s, prefijo %s', e.payload->>'commit_hash', coalesce(e.payload->>'conventional_commit_prefix', '(sin prefijo)'))
WHEN 'pull_request' THEN format('PR #%s %s', e.payload->>'pr_number', e.payload->>'action')
|| CASE WHEN e.payload->>'lines_added' IS NOT NULL THEN format(', +%s -%s lineas, %s archivos', e.payload->>'lines_added', e.payload->>'lines_deleted', e.payload->>'files_changed') ELSE '' END
WHEN 'pull_request_review' THEN format('revision del PR #%s, %s min de respuesta, %s comentarios', e.payload->>'pr_number', e.payload->>'review_responsiveness_minutes', e.payload->>'pr_comment_density')
END AS detalle
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.source_type = 'github'
ORDER BY e.id DESC LIMIT 15;
SQL
```

La consulta se cruza con la pestaña *Recent Deliveries* (ver [CP-INT-08](#cp-int-08)). La Consulta 1 y la Consulta 2 (ver [Consultas a la base de datos](#consultas-bd)) muestran el mismo contenido junto con Jira.

**Resultado obtenido y evidencia:** Todas las entregas que el backend debe guardar tienen su fila a nombre de `empleado1`, con 2 a 4 s de diferencia respecto a la hora de entrega (en los commits la diferencia es mayor porque se guarda la hora del commit):

| Entrega (hora) | Fila en la base de datos |
| --- | --- |
| 17:22:26 push | 17:22:04 commit `3d92d93`, prefijo feat |
| 17:25:24 pull_request.opened | 17:25:21 PR #2 opened, +88 −0 líneas, 1 archivo |
| 17:25:40 pull_request.edited | Sin fila (el backend no guarda ediciones de un PR, a propósito) |
| 17:34:36 / 17:35:03 / 17:35:15 reviews | 3 revisiones del PR #2 (9.3, 9.7 y 9.9 min de respuesta) |
| 17:36:32 push + pull_request.closed | 17:36:29 commit `0d8e406`; 17:36:30 PR #2 merged, +88 −0 |
| 17:54:35 push | 17:54:23 commit `7a94e6e`, prefijo feat |
| 17:57:17 pull_request.opened | 17:57:13 PR #3 opened, +6 −0 líneas |
| 18:00:48 push + pull_request.closed | 18:00:46 commit `ee64e11`; 18:00:46 PR #3 merged, +6 −0 |

No se guarda el mensaje del commit, el título del PR ni el código: solo hash corto, prefijo convencional, número de PR, acción y líneas. Observación: `pr_comment_density` queda en `null` porque el aviso de revisión de GitHub no trae el número de comentarios.

**Evidencia:**

![IMG-19: Consulta 3: últimos 15 eventos de GitHub guardados.](imagenes/cp-api-16_bd-consulta3_solo-github.jpg)
*IMG-19. Consulta 3: últimos 15 eventos de GitHub guardados.*

![IMG-20: Consulta 1: últimos 10 eventos de GitHub y Jira mezclados, con el JSON guardado.](imagenes/cp-api-16-18_bd-consulta1_github-jira-mezclados.jpg)
*IMG-20. Consulta 1: últimos 10 eventos de GitHub y Jira mezclados, con el JSON guardado.*

![IMG-21: Consulta 2: últimos 10 eventos de GitHub y últimos 10 de Jira.](imagenes/cp-api-16-18_bd-consulta2_ultimos-10-por-fuente.jpg)
*IMG-21. Consulta 2: últimos 10 eventos de GitHub y últimos 10 de Jira.*

---

<a id="cp-api-17"></a>
### CP-API-17: Cuenta de GitHub sin vincular

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.3 | Ejecutada |

**Descripción de la prueba:** Verificar que no se asigne actividad a una persona equivocada.

**Entrada:** Aviso firmado de una cuenta de GitHub que no está vinculada a nadie.

**Resultado esperado:** Respuesta 200 con cero eventos guardados.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). Se envía al backend un aviso de un pull request integrado por la cuenta `cuenta-sin-vincular-cp17`, que no está registrada en `data_sources`. El aviso se firma con la misma clave que usa el webhook de GitHub, y la firma se calcula dentro del contenedor del backend, así que la clave del webhook no pasa por la terminal. Después se busca en el registro del backend la línea que indica que el aviso se ignoró.

```bash
echo "=== Prueba 14: CP-API-17 ==="
CUERPO='{"action":"closed","pull_request":{"number":901,"merged":true,"user":{"login":"cuenta-sin-vincular-cp17"},"additions":5,"deletions":1,"changed_files":1,"updated_at":"2026-12-02T15:00:00Z"},"sender":{"login":"cuenta-sin-vincular-cp17"}}'
FIRMA=$(docker exec -e CUERPO="$CUERPO" backend node -e 'process.stdout.write("sha256="+require("crypto").createHmac("sha256",process.env.GITHUB_WEBHOOK_SECRET).update(process.env.CUERPO).digest("hex"))')
c=$(pedir -X POST "$BASE/api/ingesta/github" -H 'X-GitHub-Event: pull_request' -H "X-Hub-Signature-256: $FIRMA" -H 'Content-Type: application/json' --data-binary "$CUERPO"); ver CP-API-17 200 "$c" "Aviso firmado de una cuenta de GitHub sin vincular"; echo "  $(cat "$R")"
ver CP-API-17 0 "$(sed -n 's/.*"guardados":\([0-9]*\).*/\1/p' "$R")" "Eventos guardados"
docker logs backend --since 2m 2>&1 | grep "cuenta-sin-vincular-cp17"
echo "SELECT count(*) AS fuentes_de_la_cuenta FROM data_sources WHERE identifier = 'cuenta-sin-vincular-cp17';" | sql
```

**Resultado obtenido y evidencia:** **2 de 2 OK**. El backend responde 200 con `{"ok":true,"guardados":0}`, así que acepta el aviso porque la firma es válida, pero no guarda ningún evento. El registro del backend muestra la línea «Aviso de github ignorado: 'cuenta-sin-vincular-cp17' sin data_source.», y la consulta muestra que no existe ninguna fuente con esa cuenta.

**Evidencia:**

![IMG-22: El aviso de una cuenta de GitHub sin vincular se ignora (CP-API-17).](imagenes/cp-api-17_github-sin-vincular.jpg)
*IMG-22. El aviso de una cuenta de GitHub sin vincular se ignora (CP-API-17).*

---

<a id="cp-api-18"></a>
### CP-API-18: Evento de Jira guardado (cambio de estado y puntos, sin texto de la tarea)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.4, RF-02 | Ejecutada |

**Descripción de la prueba:** Verificar el registro de cambios de estado de una tarea.

**Entrada:** Aviso de Jira de una tarea que pasa de un estado a otro.

**Resultado esperado:** Evento con el estado anterior, el estado nuevo y los puntos de historia, sin el texto de la tarea.

**Cómo se ejecuta:**

1. Con la cuenta de Jira vinculada a `empleado1`, cerrar SCRUM-1, crear SCRUM-9 y moverlo a «En revisión» (ver [CP-INT-09](#cp-int-09)).
2. Consultar en la base de datos los últimos eventos de Jira (**Consulta 4**):

```bash
docker exec -i database sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -X -q -P pager=off' <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora,
e.event_type AS tipo, u.username AS persona,
CASE e.event_type
WHEN 'issue_created' THEN format('%s creada (%s), %s puntos', e.payload->>'issue_key', e.payload->>'issue_type', coalesce(e.payload->>'story_points', 'sin'))
WHEN 'issue_updated' THEN format('%s: %s -> %s, %s puntos', e.payload->>'issue_key', e.payload->>'status_from', e.payload->>'status_to', coalesce(e.payload->>'story_points', 'sin'))
|| CASE WHEN e.payload->>'resolution_time_hours' IS NOT NULL THEN format(', resuelta en %s h', round((e.payload->>'resolution_time_hours')::numeric, 1)) ELSE '' END
END AS detalle
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.source_type = 'jira'
ORDER BY e.id DESC LIMIT 10;
SQL
```

**Resultado obtenido y evidencia:** Cada ejecución de las reglas dejó su fila, sin el texto de la tarea (solo clave, tipo, estados y puntos):

| Registro de auditoría | Fila en la base de datos |
| --- | --- |
| 17/11 23:52:22 `avisarCambioEstado` | 23:52:22 `issue_updated` SCRUM-1: En revisión → Finalizado, 10 puntos, resuelta en 674.7 h |
| 17/11 23:53:50 `storypoints` | 23:53:49 `issue_created` SCRUM-9 creada (Task), sin puntos |
| 17/11 23:55:06 `avisarCambioEstado` | 23:55:07 `issue_updated` SCRUM-9: Por hacer → En revisión, 15 puntos |

Limitación conocida: SCRUM-9 se creó sin puntos y los 15 puntos aparecen en el cambio de estado, porque los puntos solo se leen al crear la tarea y al cambiar de estado. Las filas U1-32 y U2-32 son datos del sembrado, no vienen de Jira.

**Evidencia:**

![IMG-23: Consulta 4: últimos 10 eventos de Jira guardados.](imagenes/cp-api-18_bd-consulta4_solo-jira.jpg)
*IMG-23. Consulta 4: últimos 10 eventos de Jira guardados.*

---

<a id="cp-api-19"></a>
### CP-API-19: Jornada y microencuesta guardadas

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-01.1, RF-01.7 | Ejecutada |

**Descripción de la prueba:** Verificar el registro de lo que reporta el empleado.

**Entrada:** Inicio de jornada, microencuesta válida y fin de jornada.

**Resultado esperado:** Respuestas 200 y registros guardados a nombre del empleado.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). `prueba-api` inicia la jornada, responde la encuesta del día con valores válidos y, 5 segundos después, finaliza la jornada. La consulta del final muestra los eventos que quedaron guardados en la base de datos.

```bash
echo "=== Prueba 12: CP-API-19 ==="
c=$(pedir -X POST "$BASE/api/jornada/iniciar" -H "Authorization: Bearer $PT"); ver CP-API-19 200 "$c" "Inicio de la jornada"; echo "  $(cat "$R")"
c=$(pedir -X POST "$BASE/api/encuesta-diaria" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d '{"satisfaction_level":4,"tools_perception":4,"fatigue_level":2,"concentration_perception":4}'); ver CP-API-19 200 "$c" "Microencuesta diaria con valores validos"
sleep 5
c=$(pedir -X POST "$BASE/api/jornada/finalizar" -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d "{\"end_time\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}"); ver CP-API-19 200 "$c" "Fin de la jornada"; echo "  $(cat "$R")"
sql <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora, u.username AS persona,
e.event_type AS tipo, e.payload::text AS contenido
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE u.username = 'prueba-api' ORDER BY e.id;
SQL
```

Las jornadas también se verifican en el frontend. Con la cuenta del Empleado, iniciar y cerrar la jornada y responder la microencuesta desde la vista «Mi entorno». Luego, con la cuenta del Líder, abrir la tarjeta «Últimos registros», elegir a la persona y el tipo de dato «Horas de inicio y finalización» y comprobar que cada jornada aparece con su inicio y su finalización.

**Resultado obtenido y evidencia:** **3 de 3 OK**. El inicio de la jornada responde 200 con el estado «En curso» y la hora de inicio `2026-12-02T23:54:59.467Z`, la microencuesta responde 200 y el fin de la jornada responde 200 con el estado «Finalizada» y la hora de fin `2026-12-02T23:55:04Z`. La consulta muestra dos filas a nombre de `prueba-api`, con la fecha 2026-12-02 18:54:59 en hora de Colombia. La primera es la jornada (`working_session`), con la hora de inicio y la hora de fin, y la segunda es la encuesta (`daily_survey`), con satisfacción 4, percepción de las herramientas 4, fatiga 2 y concentración 4.

En el frontend, las jornadas de Elena Castro quedaron guardadas a su nombre, cada una con su hora de inicio y de finalización; por ejemplo, la del 18/11/2026 empezó a las 10:20:55 y terminó a las 11:02:13. Esto evidencia el registro del inicio y del fin de la jornada.

Observación a revisar: una jornada iniciada el 27/10/2026 a las 21:47:22 aparece finalizada el 8/11/2026 a las 22:51:48, es decir, casi 12 días después. Si es un dato de prueba no hay problema; si no, indica que el sistema no limita la duración de una jornada ni la cierra sola.

**Evidencia:**

![IMG-24: Jornada y microencuesta guardadas a nombre de prueba-api (CP-API-19).](imagenes/cp-api-19_jornada-y-microencuesta.jpg)
*IMG-24. Jornada y microencuesta guardadas a nombre de `prueba-api` (CP-API-19).*

![IMG-25: Tarjeta «Últimos registros»: horas de inicio y finalización de la jornada de Elena Castro (CP-API-19).](imagenes/cp-api-19_front-jornada-inicio-fin.png)
*IMG-25. Tarjeta «Últimos registros»: horas de inicio y finalización de la jornada de Elena Castro (CP-API-19).*

---

<a id="cp-api-20"></a>
### CP-API-20: Datos conservados tras reiniciar backend y base de datos

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RF-02, RNF-04 | Ejecutada |

**Descripción de la prueba:** Verificar que la información sobreviva a un reinicio del servidor.

**Entrada:** Reinicio de los contenedores del backend y de la base de datos.

**Resultado esperado:** Los eventos, usuarios y fuentes siguen disponibles y el inicio de sesión funciona.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno).

```bash
MARCA=$(date -u +%Y-%m-%dT%H:%M:%SZ)
CONTEO="SELECT (SELECT count(*) FROM users)||' usuarios | '||(SELECT count(*) FROM data_sources)||' fuentes | '||(SELECT count(*) FROM events WHERE time <= '$MARCA')||' eventos hasta $MARCA';"
ANTES=$(echo "$CONTEO" | sql -t -A); echo "Antes:   $ANTES"
docker restart database backend
for i in $(seq 1 40); do [ "$(curl -s $CR -o /dev/null -w '%{http_code}' "$BASE/api/estado")" = 200 ] && break; sleep 3; done
docker ps --filter name=database --filter name=backend --format '{{.Names}}: {{.Status}}'
DESPUES=$(echo "$CONTEO" | sql -t -A); echo "Despues: $DESPUES"
ver CP-API-20 igual "$([ "$ANTES" = "$DESPUES" ] && echo igual || echo distinto)" "Usuarios, fuentes y eventos antes y despues"
c=$(iniciar "$GU" "$GC"); ver CP-API-20 200 "$c" "El gerente sigue entrando con su clave"
```

**Resultado obtenido y evidencia:** **2 de 2 OK**: antes y después del reinicio de los contenedores `database` y `backend` hay **6 usuarios, 13 fuentes y 7488 eventos** (hasta las 04:07:49 UTC). Las líneas «Up 3 seconds» confirman el reinicio y el gerente sigue iniciando sesión con su clave.

**Evidencia:**

![IMG-26: Conteos iguales antes y después del reinicio (CP-API-20).](imagenes/cp-api-20_persistencia-reinicio.jpg)
*IMG-26. Conteos iguales antes y después del reinicio (CP-API-20).*

---

<a id="cp-api-21"></a>
### CP-API-21: Tipo de contenido no permitido

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar que la ingesta solo acepte JSON.

**Entrada:** `POST /api/ingesta/esp32` con `Content-Type: text/plain`.

**Resultado esperado:** Respuesta 415 y ningún evento guardado.

**Cómo se ejecuta:**

Se ejecuta junto con CP-API-11 (ver el comando en [CP-API-11](#cp-api-11)). Es la cuarta lectura del bloque, que tiene un cuerpo JSON válido del dispositivo `esp32_prueba_api` pero se envía con `Content-Type: text/plain`.

**Resultado obtenido y evidencia:** **OK**. El backend responde 415 con el mensaje «Content-Type debe ser application/json». La consulta del final solo muestra las dos lecturas de CP-API-15 y CP-API-11, así que la lectura enviada como `text/plain` no quedó guardada.

**Evidencia:**

![IMG-16: Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).](imagenes/cp-api-11-12-15-21_lecturas-esp32.jpg)
*IMG-16. Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).*

---

<a id="cp-api-22"></a>
### CP-API-22: Límite de ingesta

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar la protección contra el envío masivo de lecturas.

**Entrada:** 61 lecturas válidas en menos de 1 minuto desde la misma IP.

**Resultado esperado:** Las 60 primeras responden 200 y la 61 responde 429.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con los datos de prueba preparados como se indica en [Preparación de los datos de prueba](#preparacion-datos-de-prueba). El bloque espera 65 segundos para que el conteo del límite de ingesta empiece en cero, porque los casos anteriores ya enviaron peticiones a la ingesta desde la misma IP, y el límite cuenta las peticiones de todas las rutas de la ingesta. Después envía 61 lecturas válidas seguidas del dispositivo `esp32_prueba_api` y cuenta los eventos nuevos en la base de datos.

```bash
echo "=== Prueba 15: CP-API-22 ==="
echo "Esperando 65 s para que el limite de lecturas empiece en cero..."; sleep 65
ANTES=$(echo "SELECT count(*) FROM events e JOIN data_sources ds ON ds.id = e.source_id WHERE ds.identifier = 'esp32_prueba_api';" | sql -t -A)
CODIGOS=""; for i in $(seq 1 61); do CODIGOS="$CODIGOS $(lectura "{\"dispositivo\":\"esp32_prueba_api\",\"lectura_id\":$((100+i)),\"temperatura\":24,\"humedad\":50,\"ruido_raw\":40}")"; done
echo "Codigos de las 61 lecturas:$CODIGOS"
DESPUES=$(echo "SELECT count(*) FROM events e JOIN data_sources ds ON ds.id = e.source_id WHERE ds.identifier = 'esp32_prueba_api';" | sql -t -A)
ver CP-API-22 60 "$(echo $CODIGOS | tr ' ' '\n' | head -60 | grep -c '^200$')" "Lecturas 1 a 60 aceptadas con 200"
ver CP-API-22 429 "$(echo $CODIGOS | awk '{print $NF}')" "Lectura 61"
echo "  $(cat "$R")"
ver CP-API-22 60 "$((DESPUES - ANTES))" "Eventos nuevos en la base de datos"
```

**Resultado obtenido y evidencia:** **3 de 3 OK**. Las lecturas 1 a 60 recibieron 200 y la lectura 61 recibió 429 con el mensaje «Demasiadas lecturas en poco tiempo. Reduzca la frecuencia de envio.». En la base de datos quedaron exactamente 60 eventos nuevos, así que la lectura rechazada no se guardó.

**Evidencia:**

![IMG-27: La lectura 61 recibe 429 y se guardan 60 eventos (CP-API-22).](imagenes/cp-api-22_limite-de-ingesta.jpg)
*IMG-27. La lectura 61 recibe 429 y se guardan 60 eventos (CP-API-22).*

---

<a id="cp-api-23"></a>
### CP-API-23: Campos no permitidos en un evento (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Backend y APIs | RNF-01 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar que no se guarde contenido personal (título y descripción de una tarea).

**Entrada:** `POST /api/ingesta` con un evento que incluye `title` y `description` de una tarea.

**Resultado esperado:** Rechazo de los campos fuera de la lista permitida (400). El validador actual acepta cualquier objeto y lo guarda completo.

**Cómo se ejecuta:**

Terminal SSH del VPS (`workdynamics.duckdns.org`), con el entorno preparado como se indica en [Preparación del entorno](#preparacion-entorno). El evento se guarda con el tipo `prueba_cp_api_23` para que la analítica no lo use, y la limpieza lo borra.

```bash
ID=$(echo "SELECT identifier FROM data_sources WHERE source_type='web_app' ORDER BY id LIMIT 1;" | sql -t -A)
c=$(pedir -X POST "$BASE/api/ingesta" -H "X-Ingest-Token: $ING" -H 'Content-Type: application/json' -d "{\"identifier\":\"$ID\",\"event_type\":\"prueba_cp_api_23\",\"payload\":{\"title\":\"Corregir el inicio de sesion del cliente\",\"description\":\"Texto completo de la tarea con datos privados\",\"status\":\"In Progress\"}}")
ver CP-API-23 400 "$c" "Evento con titulo y descripcion (brecha conocida)"
echo "SELECT time, event_type, payload FROM events WHERE event_type='prueba_cp_api_23';" | sql
```

**Resultado obtenido y evidencia:** **FALLA esperada (brecha conocida).** Se esperaba 400 y el backend respondió 200; la consulta posterior muestra el título y la descripción guardados en la base de datos. La ruta genérica `POST /api/ingesta` guarda cualquier objeto. Las rutas propias de Jira y GitHub **no** tienen el problema, porque traducen cada aviso a una lista cerrada de campos. Queda pendiente de corregir.

**Evidencia:**

![IMG-28: FALLA esperada, el evento con título y descripción quedó guardado (CP-API-23).](imagenes/cp-api-23_campos-no-permitidos.jpg)
*IMG-28. FALLA esperada, el evento con título y descripción quedó guardado (CP-API-23).*

---

### Limpieza al terminar las pruebas de backend
<a id="limpieza-backend"></a>

Después de CP-API-23 se borran la cuenta `prueba-cp05`, que crea CP-API-05, y el evento `prueba_cp_api_23`, que guarda CP-API-23. También se borran el archivo temporal y las variables con claves y tokens. Los dos conteos quedan en 0.

```bash
sql <<'SQL'
DELETE FROM events WHERE event_type = 'prueba_cp_api_23';
DELETE FROM users WHERE username = 'prueba-cp05';
SELECT count(*) AS eventos_de_prueba FROM events WHERE event_type = 'prueba_cp_api_23';
SELECT count(*) AS cuentas_de_prueba FROM users WHERE username = 'prueba-cp05';
SQL
rm -f "$R"; unset GC LC EC AC GT LT ET AT NT TMP ING VEN ALT
```

Evidencia:

![IMG-29: Limpieza: los dos conteos de datos de prueba quedan en 0.](imagenes/cp-api_limpieza-datos-de-prueba.jpg)
*IMG-29. Limpieza: los dos conteos de datos de prueba quedan en 0.*

---

## 4. Dashboards

<a id="cp-dsh-01"></a>
### CP-DSH-01: Visualización por rol

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Dashboards | RF-05 a RF-07 | Ejecutada |

**Descripción de la prueba:** Verificar las vistas de Empleado, Líder y Gerente.

**Entrada:** Inicio de sesión con cada rol.

**Resultado esperado:** Cada rol ve solo la información que le corresponde.

**Cómo se ejecuta:**

Iniciar sesión en el frontend con una cuenta de cada rol (Empleado: Esteban Ruiz; Líder de equipo: Luis Ibarra; Gerente: Gabriela Mejía) y capturar la pantalla de inicio de cada una. Con la cuenta del líder, además, abrir el detalle de un integrante.

**Resultado obtenido y evidencia:** Cada rol entra a una vista distinta, identificada con una insignia en la esquina superior derecha («Vista: Empleado», «Vista: Líder de equipo» y «Vista: Gerente»), y con su propio menú:

| Rol | Menú | Qué muestra |
| --- | --- | --- |
| Empleado | Mi entorno · Umbrales · Transparencia | Su jornada y la microencuesta de cierre del día, y las condiciones ambientales de su espacio (temperatura 20,8 °C, humedad 47,6 %, ruido 39,2 dB, estado «Normal», última lectura del 16/10/2026 14:00:00). No muestra métricas de productividad. |
| Líder | Equipo · Actividad · Conectividad | Resumen del equipo (2 integrantes, 2 con analítica, 3 dimensiones críticas, periodo del 16/11/2026 al 22/11/2026), el perfil SPACE del equipo (promedio por dimensión, de 0 a 10) y el detalle de cada integrante, con las relaciones entre métricas diarias. |
| Gerente | Organización · Operación | Resumen de la organización (1 equipo, 2 personas, 3 dimensiones críticas) y los equipos en cascada con su estado por dimensión (S 8,9 · P 4,5 · A 1,1 · C 8,8 · E 7,2 para el equipo de Luis Ibarra, con el aviso «3 para revisar»). |

Los datos son coherentes entre niveles: las 3 dimensiones críticas y las 2 personas son las mismas en la vista del líder y en la del gerente. Las capturas muestran lo que ve cada rol, pero no prueban por sí solas que el resto esté bloqueado: ese bloqueo se evidencia en [CP-API-07](#cp-api-07), donde el backend responde 403 a las rutas de otro rol.

**Evidencia:**

![IMG-30: Vista del Empleado (Esteban Ruiz): «Mi entorno laboral» con la jornada y las condiciones ambientales (CP-DSH-01).](imagenes/cp-dsh-01_vista-empleado.png)
*IMG-30. Vista del Empleado (Esteban Ruiz): «Mi entorno laboral» con la jornada y las condiciones ambientales (CP-DSH-01).*

![IMG-31: Vista del Líder (Luis Ibarra): «Mi equipo» con el resumen y el perfil SPACE del equipo (CP-DSH-01).](imagenes/cp-dsh-01_vista-lider.png)
*IMG-31. Vista del Líder (Luis Ibarra): «Mi equipo» con el resumen y el perfil SPACE del equipo (CP-DSH-01).*

![IMG-32: Vista del Líder: detalle de un integrante, «Qué dicen los datos» (CP-DSH-01).](imagenes/cp-dsh-01_vista-lider-que-dicen-los-datos.png)
*IMG-32. Vista del Líder: detalle de un integrante, «Qué dicen los datos» (CP-DSH-01).*

![IMG-33: Vista del Gerente (Gabriela Mejía): «Organización» con los equipos en cascada (CP-DSH-01).](imagenes/cp-dsh-01_vista-gerente.png)
*IMG-33. Vista del Gerente (Gabriela Mejía): «Organización» con los equipos en cascada (CP-DSH-01).*

---

<a id="cp-dsh-02"></a>
### CP-DSH-02: Actualización en tiempo real tras una nueva lectura

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Dashboards | RNF-06 | Ejecutada |

**Descripción de la prueba:** Verificar la actualización tras una nueva lectura. Para mostrar el desempeño se usó la encuesta del empleado: la microencuesta del cierre del día alimenta las métricas de fatiga y de ánimo (eNPS). Para que los datos queden bien registrados, el empleado debe iniciar y finalizar su jornada laboral, porque por privacidad no se toman en cuenta las lecturas del entorno ni de la red que ocurren fuera de ella.

**Entrada:** Nueva respuesta de la microencuesta diaria (fuente: encuesta).

**Resultado esperado:** Gráfico actualizado dentro del tiempo definido.

**Cómo se ejecuta:**

Publicar un dato nuevo y comprobar que el gráfico se actualiza. Refrescar es opcional: el administrador elige cada cuánto se recalculan las métricas, desde un máximo de 24 h hasta un mínimo de 1 min (tarjeta «Recálculo de la analítica»).

**Resultado obtenido y evidencia:** Las tarjetas de fatiga y de ánimo agregan el dato nuevo después del último refresco.

- **Fatiga:** pasa de 2,0/5 «Óptimo» (último dato del 17 de noviembre) a 4,0/5 «Crítico» con el dato del último día (IMG-56 e IMG-57).
- **Ánimo (eNPS):** se mantiene en 4,0/5 «Óptimo» y aparece el punto nuevo al final del gráfico (IMG-58 e IMG-59).

> **Nota:** las métricas se actualizan con datos que llegan de verdad desde la fuente de encuesta, es decir, con las respuestas que el empleado envía desde la app. No son datos simulados.

<table>
  <tr>
    <td align="center"><img src="imagenes/cp-dsh-02_fatiga-antes.png" width="380" alt="IMG-56: Fatiga antes del dato nuevo"><br><em>IMG-56. Fatiga antes del dato nuevo: 2,0/5 «Óptimo».</em></td>
    <td align="center"><img src="imagenes/cp-dsh-02_fatiga-despues.png" width="380" alt="IMG-57: Fatiga después del dato nuevo"><br><em>IMG-57. Fatiga después del dato nuevo: 4,0/5 «Crítico».</em></td>
  </tr>
  <tr>
    <td align="center"><img src="imagenes/cp-dsh-02_animo-antes.png" width="380" alt="IMG-58: Ánimo antes del dato nuevo"><br><em>IMG-58. Ánimo (eNPS) antes del dato nuevo: 4,0/5.</em></td>
    <td align="center"><img src="imagenes/cp-dsh-02_animo-despues.png" width="380" alt="IMG-59: Ánimo después del dato nuevo"><br><em>IMG-59. Ánimo (eNPS) después del dato nuevo: 4,0/5, con el punto del último día.</em></td>
  </tr>
</table>

---

<a id="cp-dsh-03"></a>
### CP-DSH-03: Interpretación de alertas

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Dashboards | RF-13 | Ejecutada |

**Descripción de la prueba:** Verificar el aviso por valores fuera de confort.

**Entrada:** Ruido o temperatura fuera de umbral de forma sostenida.

**Resultado esperado:** Alerta visible y comprensible.

**Cómo se ejecuta:**

Con la cuenta del Empleado, tener una lectura ambiental fuera del rango definido en «Mis umbrales» y abrir la pestaña *Mi entorno*, tarjeta «Condiciones ambientales».

**Resultado obtenido y evidencia:** La tarjeta muestra la última lectura (temperatura 24,8 °C, humedad 72,25 %, ruido 30,5 dB, del 18/11/2026 a las 11:27:16) y el estado pasa a «Alerta», con un indicador de color ámbar en lugar del verde que se ve cuando el estado es «Normal» ([IMG-30](#cp-dsh-01)). La alerta es visible. Observaciones:

- La tarjeta no indica qué variable salió del rango, así que la alerta es visible pero no del todo comprensible.
- El panel de umbrales (IMG-35) explica que el estado pasa a «Alerta» cuando la **última lectura** sale del rango, es decir, el sistema no exige que sea de forma sostenida, como dice la entrada del caso.
- La captura corresponde a una lectura con valores fuera de confort, no a ruido ni a temperatura (las variables que menciona la entrada del caso).

**Evidencia:**

![IMG-34: Tarjeta «Condiciones ambientales» del Empleado con el estado «Alerta» (CP-DSH-03).](imagenes/cp-dsh-03_alerta-ambiental.png)
*IMG-34. Tarjeta «Condiciones ambientales» del Empleado con el estado «Alerta» (CP-DSH-03).*

---

<a id="cp-dsh-04"></a>
### CP-DSH-04: Módulo de transparencia

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Dashboards | RNF-02 | Ejecutada |

**Descripción de la prueba:** Verificar que el Empleado vea qué datos se capturan.

**Entrada:** Inicio de sesión como Empleado y apertura del módulo de transparencia.

**Resultado esperado:** Lista de lo que se captura por fuente y de lo que nunca se captura, incluido el audio.

**Cómo se ejecuta:**

Iniciar sesión como Empleado (Elena Castro), abrir la pestaña *Transparencia* (el panel «Transparencia de datos» queda junto a «Mis umbrales») y capturar la pantalla.

**Resultado obtenido y evidencia:** El panel «Transparencia de datos» muestra dos listas y el estado de la captura:

- **Se recoge:** condiciones de su espacio (temperatura, humedad y nivel de ruido), inicio y fin de su jornada, sus respuestas a las encuestas diaria y semanal, y actividad verificable en las herramientas del equipo, sin su contenido.
- **No se recoge:** el contenido de sus comunicaciones, pulsaciones de teclado, **audio ni video**, y las páginas o dominios que visita.
- **Estado de la captura:** activa.

El panel también aclara que nunca muestra la productividad individual del empleado (esa lectura solo la ve su líder, con fines de acompañamiento) y ofrece el enlace «¿Qué información recopilamos?». Cumple: queda explícito que el audio no se captura. Observación: la lista agrupa lo que se recoge por tipo de dato y no nombra las fuentes (GitHub, Jira, ESP32); si el requerimiento exige el detalle por fuente, queda como mejora.

**Evidencia:**

![IMG-35: Pestañas «Mis umbrales» y «Transparencia de datos» del Empleado, con las listas «Se recoge» y «No se recoge» (CP-DSH-04).](imagenes/cp-dsh-04_transparencia-umbrales.png)
*IMG-35. Pestañas «Mis umbrales» y «Transparencia de datos» del Empleado, con las listas «Se recoge» y «No se recoge» (CP-DSH-04).*

---

<a id="cp-dsh-05"></a>
### CP-DSH-05: Eventos de Jira en la tarjeta «Últimos registros» del frontend (caso nuevo)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Dashboards | RF-01.4, RF-05, RF-06 | Ejecutada |

**Descripción de la prueba:** Verificar que los eventos de Jira guardados en la base de datos aparezcan en el frontend con la etiqueta «Nuevo», con la misma hora, la misma tarea y los mismos puntos.

**Entrada:** Selección de la persona (empleado1) en la tarjeta «Últimos registros», filtrando por tipo de dato (creación y actualización de issues de Jira).

**Resultado esperado:** Los tres eventos de Jira del 17 de noviembre aparecen con la etiqueta «Nuevo» y coinciden en hora, tarea, cambio de estado y puntos con la base de datos.

**Cómo se ejecuta:**

1. Ejecutar las acciones de Jira descritas en [CP-INT-09](#cp-int-09).
2. Iniciar sesión en el frontend, seleccionar a Elena Castro (`empleado1`) y abrir la tarjeta «Últimos registros», filtrando por creación y actualización de issues de Jira.

**Resultado obtenido y evidencia:** Los tres eventos aparecen con la etiqueta «Nuevo», con la misma hora, la misma tarea, el mismo cambio de estado y los mismos puntos que la base de datos: SCRUM-9 creada a las 23:53:49, SCRUM-1 a Finalizado a las 23:52:22 y SCRUM-9 a En revisión a las 23:55:07. Las filas U1-31 y U1-32 son datos del sembrado.

**Evidencia:**

![IMG-36: Frontend: creación de SCRUM-9 a las 23:53:49.](imagenes/cp-dsh-05_front-jira-creacion-issue.jpg)
*IMG-36. Frontend: creación de SCRUM-9 a las 23:53:49.*

![IMG-37: Frontend: SCRUM-1 a Finalizado a las 23:52:22.](imagenes/cp-dsh-05_front-jira-actualizacion-1.jpg)
*IMG-37. Frontend: SCRUM-1 a Finalizado a las 23:52:22.*

![IMG-38: Frontend: SCRUM-9 a En revisión a las 23:55:07.](imagenes/cp-dsh-05_front-jira-actualizacion-2.jpg)
*IMG-38. Frontend: SCRUM-9 a En revisión a las 23:55:07.*

---

## 5. Integración distribuida

<a id="cp-int-01"></a>
### CP-INT-01: Interoperabilidad con APIs externas

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01.3, RF-01.4 | No aplica |

**Descripción de la prueba:** Verificar la consulta a GitHub o Jira.

**Entrada:** Solicitud de datos a la API REST.

**Resultado esperado:** Datos recibidos y normalizados.

**Cómo se ejecuta:**

No se ejecuta, porque el sistema no hace solicitudes a esas API.

**Resultado obtenido y evidencia:** **No aplica.** El sistema no consulta las API de GitHub ni de Jira: estas plataformas envían cada evento al backend por webhooks, y esa integración se prueba en [CP-INT-08](#cp-int-08) y [CP-INT-09](#cp-int-09).

---

<a id="cp-int-02"></a>
### CP-INT-02: Contrato del ruido edge → nube (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01.2, RF-02 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar que el ruido llegue a la base con el mismo valor que mide el firmware.

**Entrada:** Mensaje con `ruido_raw` = 85,0 (dB SPL), temperatura 25 y humedad 50.

**Resultado esperado:** Evento con `noise_level` = 85 dB. El código actual aplica la conversión del potenciómetro y guardaría 31,2 dB.

**Cómo se ejecuta:**

Se ejecuta con la lectura válida de [CP-API-15](#cp-api-15) (ver el comando en [CP-API-11](#cp-api-11)). La lectura se envía por HTTP a `/api/ingesta/esp32`. Las lecturas que llegan por MQTT pasan por la misma función, `lecturaAEvento` de `server/backend/src/services/ingest.service.js`, así que el valor que se guarda es el mismo por las dos rutas.

**Resultado obtenido y evidencia:** **FALLA esperada (brecha confirmada).** Se envió `ruido_raw` = 85,0 con temperatura 25 y humedad 50, y el backend guardó el evento 9093 con `noise_level` = 31,2 en lugar de 85. El backend convierte el ruido como si fuera el valor crudo del potenciómetro, de 0 a 4095, a una escala de 30 a 90 dB (30 + 85 / 4095 × 60 = 31,2), y no como un valor que ya está en decibeles. Queda pendiente de corregir.

**Evidencia:**

![IMG-16: Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).](imagenes/cp-api-11-12-15-21_lecturas-esp32.jpg)
*IMG-16. Lecturas del ESP32 por HTTP, con la FALLA esperada en CP-API-11 (CP-API-11, CP-API-12, CP-API-15, CP-API-21).*

---

<a id="cp-int-03"></a>
### CP-INT-03: Autenticación y permisos del broker por tópico

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar que solo el publicador simulado pueda publicar mensajes en su tópico. 

**Entrada:** Publicador (MQTT Explorer) simulando un ESP-32 y publicando en un tópico distinto al permitido. 

**Resultado esperado:** Conexión rechazada (Mensaje "Denied Publish" en los logs del contenedor de mosquitto)

**Cómo se ejecuta:** Publicación en un tópico no autorizado mediante MQTT Explorer y verificación de logs en el contenedor de mosquitto. 

**Resultado obtenido y evidencia:** 

![IMG-39: MQTT Explorer: publicación en el tópico no autorizado `topico-incorrecto/` con el cuerpo JSON `{"test": true}` (CP-INT-03).](imagenes/cp-int-03_verificacion_broker1.png)
*IMG-39. MQTT Explorer: publicación en el tópico no autorizado `topico-incorrecto/` con el cuerpo JSON `{"test": true}` (CP-INT-03).*

![IMG-40: Registro del contenedor de mosquitto: «Denied PUBLISH» del cliente `mqtt-explorer-220d202a` en el tópico `topico-incorrecto/` (CP-INT-03).](imagenes/cp-int-03_verificacion_broker2.png)
*IMG-40. Registro del contenedor de mosquitto: «Denied PUBLISH» del cliente `mqtt-explorer-220d202a` en el tópico `topico-incorrecto/` (CP-INT-03).*

---

<a id="cp-int-04"></a>
### CP-INT-04: Caída del broker y reconexión del backend

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RNF-04 | Ejecutada |

**Descripción de la prueba:** Verificar que el suscriptor se recupere solo.

**Entrada:** `docker stop mosquitto`, esperar 10 s y `docker start mosquitto`, con el dispositivo publicando 1 lectura/s.

**Resultado esperado:** El backend reintenta cada 5 s, se reconecta sin reiniciarse y la ingesta se reanuda; se cuenta cuántas lecturas se perdieron (referencia de la Actividad 5: 3,9 s de recuperación y 15 lecturas perdidas).

**Cómo se ejecuta:** Detener el contenedor de mosquitto, verificar los logs de backend, iniciar nuevamente el contenedor de mosquitto y verificar los logs del backend esperando su reconexión automática. 

**Resultado obtenido y evidencia:** 

![IMG-41: Terminal del servidor: `docker stop mosquitto` detiene el broker (CP-INT-04).](imagenes/cp-int-04-test1.png)
*IMG-41. Terminal del servidor: `docker stop mosquitto` detiene el broker (CP-INT-04).*

![IMG-42: Registro del backend con el broker caído: «Reintentando conexion al broker MQTT» y «Error del cliente MQTT: getaddrinfo EAI_AGAIN mosquitto» (CP-INT-04).](imagenes/cp-int-04-test2.png)
*IMG-42. Registro del backend con el broker caído: «Reintentando conexion al broker MQTT» y «Error del cliente MQTT: getaddrinfo EAI_AGAIN mosquitto» (CP-INT-04).*

![IMG-43: Terminal del servidor: `docker start mosquitto` vuelve a iniciar el broker (CP-INT-04).](imagenes/cp-int-04-test3.png)
*IMG-43. Terminal del servidor: `docker start mosquitto` vuelve a iniciar el broker (CP-INT-04).*

![IMG-44: Registro del backend tras los reintentos: «Suscritor MQTT conectado a mqtt://mosquitto:1883» y suscripción al tópico `telemetry/#` (CP-INT-04).](imagenes/cp-int-04-test4.png)
*IMG-44. Registro del backend tras los reintentos: «Suscritor MQTT conectado a mqtt://mosquitto:1883» y suscripción al tópico `telemetry/#` (CP-INT-04).*

---

<a id="cp-int-05"></a>
### CP-INT-05: Mensaje repetido (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01.8, RNF-04 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar que un evento que llega dos veces se guarde una sola vez.

**Entrada:** Commits que llegan dos veces en los avisos de GitHub, primero en el push de su rama y después en el push que integra el pull request en `main`.

**Resultado esperado:** Un solo evento por commit. El backend no verifica si ya existe un commit con el mismo hash.

**Cómo se ejecuta:**

Se consultan los eventos de GitHub guardados con la **Consulta 3** (ver el comando en [CP-API-16](#cp-api-16)) y se buscan hashes repetidos. La prueba se hizo con los avisos de GitHub y no con una lectura publicada dos veces por MQTT.

**Resultado obtenido y evidencia:** **Brecha confirmada por la vía de GitHub:** cuando un PR se integra en `main`, el aviso del push incluye otra vez los commits de la rama y el backend los guarda dos veces (`3d92d93` en el PR #2 y `7a94e6e` en el PR #3). No existe deduplicación.

**Evidencia:**

![IMG-19: Consulta 3: últimos 15 eventos de GitHub guardados.](imagenes/cp-api-16_bd-consulta3_solo-github.jpg)
*IMG-19. Consulta 3: últimos 15 eventos de GitHub guardados.*

---

<a id="cp-int-06"></a>
### CP-INT-06: Marca de tiempo de origen en el mensaje del dispositivo

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-02, RF-14 | Ejecutada |

**Descripción de la prueba:** Verificar que cada mensaje del nodo ambiental incluya la hora en que se tomó la lectura y un número consecutivo, para que la lectura se pueda ubicar en el tiempo desde el origen.

**Entrada:** Tres mensajes consecutivos que publica el nodo ambiental v1.1.

**Resultado esperado:** Cada mensaje incluye el campo `ts` con la fecha y la hora en UTC (formato ISO 8601) y el campo `seq` con un número que aumenta de uno en uno. Entre un `ts` y el siguiente hay 5 s, que es el intervalo de envío.

**Cómo se ejecuta:**

Con el ESP32 conectado, se observa el monitor serie y se comparan los campos `ts` y `seq` de mensajes consecutivos. Es la misma captura de [CP-RUI-13](#cp-rui-13).

**Resultado obtenido y evidencia:** **OK**. Los tres mensajes tienen `ts` 2026-11-14T00:36:11Z, 2026-11-14T00:36:16Z y 2026-11-14T00:36:21Z, con 5 s de diferencia, y `seq` 0, 1 y 2. Esta prueba solo verifica el mensaje que publica el dispositivo, y no la hora con la que el backend guarda el evento.

**Evidencia:**

![IMG-45: Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).](imagenes/cp-rui-13_intervalo-envio-5000ms.png)
*IMG-45. Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).*

---

<a id="cp-int-07"></a>
### CP-INT-07: Flujo real al VPS con TLS (puerto 8883)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01 a RF-03, RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar el uso de cifrado en la conexión del publicador al broker. 

**Entrada:** Intento de conectar un nuevo cliente mediante MQTT Explorer sin usar cifrado TLS y en el puerto de MQTT sin cifrado (1883)

**Resultado esperado:** Rechazo de conexión por parte del servidor.

**Cómo se ejecuta:** Ingresar en MQTT Explorer todos los datos de conexión al broker excepto el puerto seguro (8883) y con el cifrado TLS desactivado. 

**Resultado obtenido y evidencia:** 

![IMG-46: MQTT Explorer: conexión «BrokerWD» a `mqtt.workdynamics.duckdns.org` por el puerto 1883, sin el puerto seguro 8883 (CP-INT-07).](imagenes/cp-int-07_test1.png)
*IMG-46. MQTT Explorer: conexión «BrokerWD» a `mqtt.workdynamics.duckdns.org` por el puerto 1883, sin el puerto seguro 8883 (CP-INT-07).*

![IMG-47: MQTT Explorer: error «connect ETIMEDOUT 157.137.204.34:1883» al intentar conectar por el puerto 1883 (CP-INT-07).](imagenes/cp-int-07_test2.png)
*IMG-47. MQTT Explorer: error «connect ETIMEDOUT 157.137.204.34:1883» al intentar conectar por el puerto 1883 (CP-INT-07).*

![IMG-48: MQTT Explorer: conexión por el puerto 8883 con el cifrado TLS desactivado (CP-INT-07).](imagenes/cp-int-07_test3.png)
*IMG-48. MQTT Explorer: conexión por el puerto 8883 con el cifrado TLS desactivado (CP-INT-07).*

![IMG-49: MQTT Explorer: error «read ECONNRESET» al conectar por el puerto 8883 sin cifrado (CP-INT-07).](imagenes/cp-int-07_test4.png)
*IMG-49. MQTT Explorer: error «read ECONNRESET» al conectar por el puerto 8883 sin cifrado (CP-INT-07).*

![IMG-50: MQTT Explorer: conexión por el puerto 8883 con el cifrado TLS activado (CP-INT-07).](imagenes/cp-int-07_test5.png)
*IMG-50. MQTT Explorer: conexión por el puerto 8883 con el cifrado TLS activado (CP-INT-07).*

![IMG-51: MQTT Explorer: conexión establecida, con «Connection health "online"» (CP-INT-07).](imagenes/cp-int-07_test6.png)
*IMG-51. MQTT Explorer: conexión establecida, con «Connection health "online"» (CP-INT-07).*

---

<a id="cp-int-08"></a>
### CP-INT-08: Entregas del webhook de GitHub al backend (caso nuevo)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01.3, RNF-03 | Ejecutada |

**Descripción de la prueba:** Verificar que GitHub avise al backend cada push, cada pull request abierto o cerrado y cada revisión enviada, y que todas las entregas lleguen con la marca verde de entrega correcta.

**Entrada:** Trabajo real en el repositorio con la cuenta vinculada a empleado1: commits, apertura, revisión e integración de los PR #2 y #3.

**Resultado esperado:** 12 entregas en la pestaña Recent Deliveries del webhook, todas con la marca verde.

**Cómo se ejecuta:**

En GitHub, abrir *Settings → Webhooks → Recent Deliveries* del repositorio y revisar las entregas del 17 de noviembre entre las 17:22 y las 18:00.

**Resultado obtenido y evidencia:** Aparecen las **12 entregas** del webhook (pushes, `pull_request.opened`, `pull_request.edited`, tres `pull_request_review.submitted` y dos `pull_request.closed`), **todas con la marca verde** de entrega correcta. Cada entrega se cruza con su fila en la base de datos en [CP-API-16](#cp-api-16).

**Evidencia:**

![IMG-02: GitHub: Recent Deliveries del webhook el 17 de noviembre (12 entregas con marca verde).](imagenes/cp-int-08_github-recent-deliveries.jpg)
*IMG-02. GitHub: Recent Deliveries del webhook el 17 de noviembre (12 entregas con marca verde).*

---

<a id="cp-int-09"></a>
### CP-INT-09: Ejecuciones de las reglas de automatización de Jira (caso nuevo)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01.4 | Ejecutada |

**Descripción de la prueba:** Verificar que la regla `avisarCambioEstado` se ejecute cada vez que una tarea cambia de estado, que la regla `storypoints` se ejecute cuando se crea una tarea y que las ejecuciones terminen con éxito.

**Entrada:** Con la cuenta de Jira vinculada a empleado1: cerrar SCRUM-1, crear SCRUM-9 y moverlo a «En revisión».

**Resultado esperado:** Tres ejecuciones en el registro de auditoría (dos de `avisarCambioEstado` y una de `storypoints`), todas «Finalizado con éxito».

**Cómo se ejecuta:**

En Jira, abrir el registro de auditoría de cada regla de automatización (`avisarCambioEstado` y `storypoints`) y revisar las ejecuciones del 17 de noviembre. Las acciones previas se hicieron con la cuenta de Jira vinculada a `empleado1`.

**Resultado obtenido y evidencia:** Tres ejecuciones, todas «Finalizado con éxito»: 17/11 23:52:22 `avisarCambioEstado` (SCRUM-1 pasó de En revisión a Finalizado), 23:53:50 `storypoints` (se creó SCRUM-9) y 23:55:06 `avisarCambioEstado` (SCRUM-9 pasó de Por hacer a En revisión). Las filas de la base de datos están en [CP-API-18](#cp-api-18).

**Evidencia:**

![IMG-52: Jira: registro de auditoría de `avisarCambioEstado`, cambios de estado del 17 de noviembre.](imagenes/cp-int-09_jira-auditlog-cambio-estado.jpg)
*IMG-52. Jira: registro de auditoría de `avisarCambioEstado`, cambios de estado del 17 de noviembre.*

![IMG-53: Jira: registro de auditoría de `storypoints`, creación de SCRUM-9.](imagenes/cp-int-09_jira-auditlog-storypoints.jpg)
*IMG-53. Jira: registro de auditoría de `storypoints`, creación de SCRUM-9.*

---

<a id="cp-int-10"></a>
### CP-INT-10: Ejecuciones anteriores de la regla de Jira en octubre (caso nuevo)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Integración distribuida | RF-01.4, RF-02 | Ejecutada |

**Descripción de la prueba:** Verificar que las ejecuciones con éxito del 27 y el 28 de octubre también tengan su evento en la base de datos, y que los cambios de configuración de la regla no envíen ningún aviso.

**Entrada:** Registro de auditoría de `avisarCambioEstado` del 27 y 28 de octubre cruzado con la consulta 4 de la base de datos.

**Resultado esperado:** Cada ejecución con éxito tiene su fila en la base un segundo después; los «Cambio de configuración» no dejan fila.

**Cómo se ejecuta:**

En Jira, abrir el registro de auditoría de `avisarCambioEstado` y revisar las ejecuciones del 27 y 28 de octubre; cruzarlas con la **Consulta 4** (ver comando en [CP-API-18](#cp-api-18)).

**Resultado obtenido y evidencia:** Cada ejecución con éxito tiene su fila un segundo después; los «Cambio de configuración» son ediciones de la regla, no envían aviso y no dejan fila:

| Registro de auditoría | Fila en la base de datos |
| --- | --- |
| 27/10 20:40:38, 21:36:28, 22:20:36 Cambio de configuración | Sin fila |
| 27/10 22:04:38 Finalizado con éxito | 22:04:39 SCRUM-1: Por hacer → En revisión, 10 puntos |
| 27/10 22:27:22 Finalizado con éxito | 22:27:23 SCRUM-2: En curso → En revisión, sin puntos |
| 27/10 22:27:29 Finalizado con éxito | 22:27:30 SCRUM-2: En revisión → En curso, 12 puntos |
| 28/10 09:55:03 Finalizado con éxito | 09:55:04 SCRUM-2: En curso → En revisión, 13 puntos |
| 28/10 10:00:43 Finalizado con éxito | 10:00:44 SCRUM-5: Por hacer → En curso, 12 puntos |

**Evidencia:**

![IMG-54: Jira: registro de auditoría de `avisarCambioEstado` del 27 y 28 de octubre.](imagenes/cp-int-10_jira-auditlog-octubre.jpg)
*IMG-54. Jira: registro de auditoría de `avisarCambioEstado` del 27 y 28 de octubre.*

![IMG-23: Consulta 4: últimos 10 eventos de Jira guardados.](imagenes/cp-api-18_bd-consulta4_solo-jira.jpg)
*IMG-23. Consulta 4: últimos 10 eventos de Jira guardados.*

---

<a id="consultas-bd"></a>
### Consultas a la base de datos de lo que el backend guardó de GitHub y Jira

Cuatro consultas de solo lectura (no muestran claves) que se usan como evidencia de CP-API-16, CP-API-18, CP-INT-05 y CP-INT-08 a CP-INT-10. Ordenan por orden de llegada (`e.id`), así que el evento más reciente sale arriba. La hora que se ve no siempre es la de llegada al backend: en un commit es la hora del commit, en un PR su última actualización, en una revisión la hora de envío, en una tarea creada la hora de creación en Jira y en un cambio de estado la hora en que el aviso llegó al backend.

**Consulta 1: últimos 10 eventos de GitHub y Jira, mezclados** (con el JSON recortado a 70 caracteres; muestra que de Jira solo se guardan clave, tipo, estados y puntos, y de GitHub hash, acción y líneas, sin mensaje del commit ni título de la tarea). Evidencia: IMG-20.

![IMG-20: Consulta 1: últimos 10 eventos de GitHub y Jira mezclados, con el JSON guardado.](imagenes/cp-api-16-18_bd-consulta1_github-jira-mezclados.jpg)
*IMG-20. Consulta 1: últimos 10 eventos de GitHub y Jira mezclados, con el JSON guardado.*


```bash
docker exec -i database sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -X -q -P pager=off' <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora, ds.source_type AS fuente,
e.event_type AS tipo, u.username AS persona, left(e.payload::text, 70) AS contenido
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.source_type IN ('github', 'jira')
ORDER BY e.id DESC LIMIT 10;
SQL
```

**Consulta 2: los 10 últimos de cada fuente, juntos** (la columna `detalle` traduce cada evento a una frase; es la mejor captura para ver las dos integraciones a la vez). Evidencia: IMG-21.

![IMG-21: Consulta 2: últimos 10 eventos de GitHub y últimos 10 de Jira.](imagenes/cp-api-16-18_bd-consulta2_ultimos-10-por-fuente.jpg)
*IMG-21. Consulta 2: últimos 10 eventos de GitHub y últimos 10 de Jira.*


```bash
docker exec -i database sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -X -q -P pager=off' <<'SQL'
SELECT fuente, fecha_hora, tipo, persona, detalle
FROM (
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora,
ds.source_type AS fuente, e.event_type AS tipo, u.username AS persona,
CASE e.event_type
WHEN 'commit' THEN format('commit %s, prefijo %s', e.payload->>'commit_hash', coalesce(e.payload->>'conventional_commit_prefix', '(sin prefijo)'))
WHEN 'pull_request' THEN format('PR #%s %s', e.payload->>'pr_number', e.payload->>'action')
|| CASE WHEN e.payload->>'lines_added' IS NOT NULL THEN format(', +%s -%s lineas, %s archivos', e.payload->>'lines_added', e.payload->>'lines_deleted', e.payload->>'files_changed') ELSE '' END
WHEN 'pull_request_review' THEN format('revision del PR #%s, %s min de respuesta, %s comentarios', e.payload->>'pr_number', e.payload->>'review_responsiveness_minutes', e.payload->>'pr_comment_density')
WHEN 'issue_created' THEN format('%s creada (%s), %s puntos', e.payload->>'issue_key', e.payload->>'issue_type', coalesce(e.payload->>'story_points', 'sin'))
WHEN 'issue_updated' THEN format('%s: %s -> %s, %s puntos', e.payload->>'issue_key', e.payload->>'status_from', e.payload->>'status_to', coalesce(e.payload->>'story_points', 'sin'))
|| CASE WHEN e.payload->>'resolution_time_hours' IS NOT NULL THEN format(', resuelta en %s h', round((e.payload->>'resolution_time_hours')::numeric, 1)) ELSE '' END
END AS detalle,
e.id, row_number() OVER (PARTITION BY ds.source_type ORDER BY e.id DESC) AS n
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.source_type IN ('github', 'jira')
) t
WHERE n <= 10
ORDER BY fuente, id DESC;
SQL
```

**Consulta 3: solo GitHub** (15 últimos eventos). Evidencia: IMG-19.

![IMG-19: Consulta 3: últimos 15 eventos de GitHub guardados.](imagenes/cp-api-16_bd-consulta3_solo-github.jpg)
*IMG-19. Consulta 3: últimos 15 eventos de GitHub guardados.*


```bash
docker exec -i database sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -X -q -P pager=off' <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora,
e.event_type AS tipo, u.username AS persona,
CASE e.event_type
WHEN 'commit' THEN format('commit %s, prefijo %s', e.payload->>'commit_hash', coalesce(e.payload->>'conventional_commit_prefix', '(sin prefijo)'))
WHEN 'pull_request' THEN format('PR #%s %s', e.payload->>'pr_number', e.payload->>'action')
|| CASE WHEN e.payload->>'lines_added' IS NOT NULL THEN format(', +%s -%s lineas, %s archivos', e.payload->>'lines_added', e.payload->>'lines_deleted', e.payload->>'files_changed') ELSE '' END
WHEN 'pull_request_review' THEN format('revision del PR #%s, %s min de respuesta, %s comentarios', e.payload->>'pr_number', e.payload->>'review_responsiveness_minutes', e.payload->>'pr_comment_density')
END AS detalle
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.source_type = 'github'
ORDER BY e.id DESC LIMIT 15;
SQL
```

**Consulta 4: solo Jira** (10 últimos eventos; las dos últimas filas, U1-32 y U2-32, son datos del sembrado). Evidencia: IMG-23.

![IMG-23: Consulta 4: últimos 10 eventos de Jira guardados.](imagenes/cp-api-18_bd-consulta4_solo-jira.jpg)
*IMG-23. Consulta 4: últimos 10 eventos de Jira guardados.*


```bash
docker exec -i database sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -X -q -P pager=off' <<'SQL'
SELECT to_char(e.time AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS') AS fecha_hora,
e.event_type AS tipo, u.username AS persona,
CASE e.event_type
WHEN 'issue_created' THEN format('%s creada (%s), %s puntos', e.payload->>'issue_key', e.payload->>'issue_type', coalesce(e.payload->>'story_points', 'sin'))
WHEN 'issue_updated' THEN format('%s: %s -> %s, %s puntos', e.payload->>'issue_key', e.payload->>'status_from', e.payload->>'status_to', coalesce(e.payload->>'story_points', 'sin'))
|| CASE WHEN e.payload->>'resolution_time_hours' IS NOT NULL THEN format(', resuelta en %s h', round((e.payload->>'resolution_time_hours')::numeric, 1)) ELSE '' END
END AS detalle
FROM events e JOIN data_sources ds ON ds.id = e.source_id JOIN users u ON u.id = ds.user_id
WHERE ds.source_type = 'jira'
ORDER BY e.id DESC LIMIT 10;
SQL
```

**Comando de apoyo.** No hizo falta usarlo porque todas las acciones aparecieron en la base de datos. Sirve para confirmar si un aviso se descartó porque la cuenta que hizo la acción no está registrada en el servidor:

```bash
docker logs backend --since 5m 2>&1 | grep "ignorado"
```

---

## 6. Sensor de ruido

<a id="cp-rui-01"></a>
### CP-RUI-01: Ambiente normal

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar que los valores normales se reporten como válidos.

**Entrada:** Habitación en silencio y luego con conversación cerca del micrófono.

**Resultado esperado:** Estado válido; el nivel en dB sube con la conversación.

**Cómo se ejecuta:**

Con el ESP32 conectado, observar el monitor serie en silencio y luego con conversación cerca del micrófono.

**Resultado obtenido y evidencia:** Las ventanas muestran `ruido_leq_estado` = `valido` con `ruido_leq` de 79,9, 82,3 y 81,1 dB SPL estimado, y `ruido_max` entre 87,6 y 91,0 dB. En silencio, el nivel baja al piso del micrófono (~33 dB) con el aviso de valor poco fiable (ver [CP-RUI-02](#cp-rui-02)).

![IMG-45: Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).](imagenes/cp-rui-13_intervalo-envio-5000ms.png)
*IMG-45. Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).*

---

<a id="cp-rui-02"></a>
### CP-RUI-02: Por debajo del piso de ruido

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2, RF-13 | Ejecutada |

**Descripción de la prueba:** Verificar el aviso en el extremo inferior.

**Entrada:** Medición en el lugar más silencioso posible.

**Resultado esperado:** Valores cercanos a 33 dB SPL con aviso de valor poco fiable en el monitor serie; sin alerta de ruido.

**Cómo se ejecuta:**

Con el ESP32 conectado, dejar el micrófono en el lugar más silencioso posible y observar el monitor serie.

**Resultado obtenido y evidencia:** El monitor serie muestra «AVISO: nivel por debajo del piso del microfono (~33 dB): valor poco fiable» en varias ventanas, y la lectura se sigue procesando.

![IMG-01: Monitor serie: lectura ambiental publicada por el ESP32 (CP-CAP-01).](imagenes/cp-cap-01_lectura-ambiental-publicada.png)
*IMG-01. Monitor serie: lectura ambiental publicada por el ESP32 (CP-CAP-01).*

![IMG-04: Monitor serie: DHT descartado por TIMEOUT, lectura descartada y estado «falla» (CP-CAP-03).](imagenes/cp-cap-03_dht-descartado.png)
*IMG-04. Monitor serie: DHT descartado por TIMEOUT, lectura descartada y estado «falla» (CP-CAP-03).*

---

<a id="cp-rui-03"></a>
### CP-RUI-03: Saturación

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar el aviso en el extremo superior.

**Entrada:** Aplauso o golpe muy cerca del micrófono.

**Resultado esperado:** Aviso de saturación en el monitor serie y la lectura se publica igual.

**Cómo se ejecuta:**

Con el ESP32 conectado, dar un aplauso o golpe muy cerca del micrófono y observar el monitor serie.

**Resultado obtenido y evidencia:** Si alguna muestra supera 8 300 000 (≈ 99 % del fondo de escala de 24 bits), la ventana avisa y la lectura se publica igual:

```text
Muestras DHT validas en la ventana: 2
AVISO: saturacion del microfono en la ventana
{"dispositivo":"esp32_empleado1","lectura_id":6905,"temperatura":25.60,"humedad":70.50,"ruido_raw":68.9}
Publicado
```

El nivel es alto pero, con esta calibración (offset 81 dB y fondo de escala = 0 dBFS), no puede pasar de ~81 dB. La ventana siguiente vuelve a la normalidad y no repite el aviso.

---

<a id="cp-rui-04"></a>
### CP-RUI-04: Pico aislado

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2, RF-13 | Ejecutada |

**Descripción de la prueba:** Verificar que un pico no dispare una alerta por sí solo.

**Entrada:** Un aplauso dentro de un intervalo en silencio.

**Resultado esperado:** No se genera alerta con una sola ventana fuera de umbral (la alerta exige un periodo sostenido, HU-23).

**Cómo se ejecuta:**

En una habitación en silencio, dar un solo aplauso dentro de un intervalo de 5 s y observar el monitor serie y el dashboard.

**Resultado obtenido y evidencia:** El firmware no genera alerta: la ventana del aplauso sube un poco su nivel (el cálculo promedia la potencia de toda la ventana) y se publica como cualquier otra. Si el aplauso fue muy cerca, también aparece el aviso de saturación:

```text
Muestras DHT validas en la ventana: 2
{"dispositivo":"esp32_empleado1","lectura_id":6910,"temperatura":25.60,"humedad":70.50,"ruido_raw":44.8}
Publicado
```

Las ventanas anteriores y posteriores vuelven al nivel de silencio. El dashboard no muestra alerta porque la alerta exige un periodo sostenido (HU-23).

---

<a id="cp-rui-05"></a>
### CP-RUI-05: Ruido sostenido

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar el registro de ruido continuo.

**Entrada:** Música o ruido constante durante un minuto.

**Resultado esperado:** Nivel alto y estable en ventanas consecutivas.

**Cómo se ejecuta:**

Con el ESP32 conectado, reproducir música o generar ruido constante cerca del micrófono durante un minuto y observar el monitor serie.

**Resultado obtenido y evidencia:** Las ventanas consecutivas muestran `ruido_leq` alto y estable (98,1 → 111,6 → 112,5 → 113,7 dB SPL estimado, con `ruido_max` entre 100,9 y 115,4) y el estado de `ruido_max` pasa a `sospechoso` por el nivel casi constante. *Observación: en esta captura el intervalo configurado es `interval_ms` = 3000, no 5000; el caso se cumple igual, pero conviene anotar la configuración usada.*

**Evidencia:**

![IMG-55: Monitor serie: ruido sostenido alto en ventanas consecutivas (CP-RUI-05).](imagenes/cp-rui-05_ruido-sostenido.png)
*IMG-55. Monitor serie: ruido sostenido alto en ventanas consecutivas (CP-RUI-05).*

---

<a id="cp-rui-06"></a>
### CP-RUI-06: Micrófono desconectado

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar que no se envíe 0 ni menos infinito.

**Entrada:** Cable de datos (SD) del INMP441 desconectado.

**Resultado esperado:** Estado de error en el monitor serie y la lectura no se publica; tras 6 ventanas malas el firmware pasa a «detenido».

**Cómo se ejecuta:**

Desconectar el cable de datos (SD) del INMP441 con el ESP32 encendido y observar el monitor serie durante ~35 s.

**Resultado obtenido y evidencia:** Sin señal, todos los bloques salen como «muertos» (valor constante o RMS < 375). El ruido queda en `error`, la lectura no se publica y a la sexta ventana mala el firmware pasa a «detenido»:

```text
Muestras DHT validas en la ventana: 2
Lectura descartada (sensor con falla)
ESTADO: falla | ruido: error | dht: ok
Muestras DHT validas en la ventana: 2
Lectura descartada (sensor con falla)
...                                          (ventanas 2 a 5, solo "Lectura descartada")
Muestras DHT validas en la ventana: 2
Lectura descartada (sensor con falla)
ESTADO: detenido | ruido: error | dht: ok
```

No aparece ningún JSON ni «Publicado», y nunca se envía 0 ni -infinito. Mientras siga detenido, el aviso «ESTADO: detenido» se repite cada 60 s. Al reconectar el cable, las dos primeras ventanas buenas no se publican y la tercera imprime `ESTADO: recuperado | ruido: ok | dht: ok` y publica.

Si la línea SD flotante genera ruido con RMS > 375, el caso puede salir distinto (ruido «válido» falso). Si pasa, es un hallazgo y se documenta.

---

<a id="cp-rui-07"></a>
### CP-RUI-07: Canal mal configurado

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar la detección de un canal vacío.

**Entrada:** Canal en el código contrario al pin L/R del micrófono.

**Resultado esperado:** Estado de error del sensor, sin publicar lectura.

**Cómo se ejecuta:**

Conectar el pin L/R del INMP441 a 3,3 V (el código lee solo el canal izquierdo, que corresponde a L/R en GND) y observar el monitor serie.

**Resultado obtenido y evidencia:** El canal izquierdo llega vacío (ceros), así que todos los bloques son «muertos» y el resultado es el mismo que en CP-RUI-06:

```text
Muestras DHT validas en la ventana: 2
Lectura descartada (sensor con falla)
ESTADO: falla | ruido: error | dht: ok
...
ESTADO: detenido | ruido: error | dht: ok       (a la sexta ventana, ~30 s)
```

No se publica ninguna lectura.

---

<a id="cp-rui-08"></a>
### CP-RUI-08: Lectura I²S sin datos

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar el manejo de una lectura sin muestras.

**Entrada:** Pin de reloj (SCK) o de selección (WS) desconectado.

**Resultado esperado:** Estado de error del sensor, sin publicar lectura.

**Cómo se ejecuta:**

Desconectar el pin SCK (GPIO18) o WS (GPIO19) del micrófono y observar el monitor serie.

**Resultado obtenido y evidencia:** El ESP32 es el maestro y genera esos relojes por su cuenta, así que `i2s_read` no falla: devuelve bloques sin señal (valor constante). La salida es igual a la de CP-RUI-06:

```text
Muestras DHT validas en la ventana: 2
Lectura descartada (sensor con falla)
ESTADO: falla | ruido: error | dht: ok
...
ESTADO: detenido | ruido: error | dht: ok
```

No se envía ninguna lectura. El mensaje `ERROR I2S: install=... set_pin=...` solo aparece al arrancar si el driver I²S no se pudo instalar, no por un cable suelto.

---

<a id="cp-rui-09"></a>
### CP-RUI-09: Valor congelado

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar la detección de un nivel que no varía.

**Entrada:** Nivel prácticamente constante (variación menor al 0,1 %) durante 12 ventanas (60 s).

**Resultado esperado:** Estado sospechoso con aviso en el monitor serie; la lectura se sigue publicando.

**Cómo se ejecuta:**

Reproducir un tono constante a volumen fijo y a la misma distancia del micrófono durante ~70 s (la variación entre ventanas debe ser menor al 0,1 %) y observar el monitor serie.

**Resultado obtenido y evidencia:** Las primeras ventanas salen normales. Con 12 ventanas consecutivas casi iguales, el estado pasa a «sospechoso», con aviso, y la lectura se sigue publicando:

```text
Muestras DHT validas en la ventana: 2
AVISO: ruido sospechoso (valor sin variacion)
{"dispositivo":"esp32_empleado1","lectura_id":6990,"temperatura":25.60,"humedad":70.50,"ruido_raw":71.4}
Publicado
```

El aviso aparece desde la ventana 13 (~65 s), no la 12: el caso dice 12 ventanas (60 s), pero el código cuenta 12 comparaciones, y la primera ventana no tiene con qué compararse. Se puede ajustar el texto del caso o el firmware.

---

<a id="cp-rui-10"></a>
### CP-RUI-10: Hueco por falta de conexión (brecha conocida)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.8, RNF-04 | Ejecutada (brecha confirmada) |

**Descripción de la prueba:** Verificar el búfer local del sensor.

**Entrada:** Wi-Fi apagado durante un minuto y luego restablecido.

**Resultado esperado:** Según RF-01.8, registros reenviados sin duplicados. El firmware actual descarta las lecturas sin conexión; si se confirma, se registra como incidencia.

**Cómo se ejecuta:**

Con el ESP32 publicando, apagar el WiFi o el punto de acceso durante 1 minuto y luego restablecerlo. Relacionado: IMG-05.

![IMG-05: Monitor serie: WiFi caído y «Sin MQTT: lectura descartada» (CP-COM-01).](imagenes/cp-com-01_wifi-caido-lectura-descartada.png)
*IMG-05. Monitor serie: WiFi caído y «Sin MQTT: lectura descartada» (CP-COM-01).*

**Resultado obtenido y evidencia:** Con la red caída, el monitor serie muestra el reintento de WiFi y el descarte de cada ventana (unas 12 en 1 minuto). La primera ventana tras el corte puede mostrar «ERROR al publicar», como en CP-COM-05:

```text
WiFi caido, reintentando...
Muestras DHT validas en la ventana: 2
Sin MQTT: lectura descartada
WiFi caido, reintentando...
...
MQTT conectado
Muestras DHT validas en la ventana: 2
{"dispositivo":"esp32_empleado1","lectura_id":6930,"temperatura":25.60,"humedad":70.50,"ruido_raw":52.1}
Publicado
```

Las lecturas del corte se pierden y no se reenvían, sin búfer local. Al volver, `lectura_id` continúa sin salto, así que el hueco solo se ve en las marcas de tiempo de la base de datos. **Brecha confirmada** (RF-01.8).

---

<a id="cp-rui-11"></a>
### CP-RUI-11: Frecuencia de audio

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar la captura a 16 kHz.

**Entrada:** Número de muestras de audio por intervalo de 5 s en la salida del monitor serie.

**Resultado esperado:** Frecuencia de 16 000 Hz, equivalente a unas 80 000 muestras por intervalo de 5 s.

**Cómo se ejecuta:**

Con el ESP32 conectado, leer el campo `muestras_audio` de cada mensaje del monitor serie.

**Resultado obtenido y evidencia:** `muestras_audio` vale 80 128, 79 872 y 80 128 por ventana de 5 s (≈ 16 000 muestras/s), coherente con 16 kHz.

![IMG-45: Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).](imagenes/cp-rui-13_intervalo-envio-5000ms.png)
*IMG-45. Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).*

---

<a id="cp-rui-12"></a>
### CP-RUI-12: Configuración coherente

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar que el cálculo use la frecuencia de captura.

**Entrada:** Frecuencia configurada en I²S frente a la usada en el cálculo del nivel.

**Resultado esperado:** Ambas en 16 kHz y bloques de 512 muestras (32 ms).

**Cómo se ejecuta:**

Revisar el código del firmware (`SAMPLE_RATE`, `iniciarMicrofono`, `actualizarRuido`).

**Resultado obtenido y evidencia:** La frecuencia de I²S es `cfg.sample_rate = SAMPLE_RATE` con `#define SAMPLE_RATE 16000`, es decir, 16 kHz. El cálculo del nivel no usa la frecuencia: calcula el RMS por bloque de 512 muestras (`bufferI2S[512]`, 2048 bytes por `i2s_read`), que a 16 kHz equivalen a 32 ms. El nivel se calcula así:

```text
muestra >> 8                      (de 32 bits a 24 bits)
rms = sqrt(sum((x - media)^2) / n)
dbSpl = 20 * log10(rms / 8388608) + 81     (CALIB_OFFSET = 81, 2^23 = 8388608)
```

Ambas configuraciones son coherentes: 16 kHz y bloques de 512 muestras (32 ms). Cumple.

---

<a id="cp-rui-13"></a>
### CP-RUI-13: Intervalo de envío constante

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar el intervalo fijo de 5000 ms.

**Entrada:** Marcas de tiempo de mensajes consecutivos.

**Resultado esperado:** Separación de 5000 ms ±200 ms, sin huecos si el Wi-Fi es estable.

**Cómo se ejecuta:**

Con el ESP32 conectado, observar el monitor serie y comparar las marcas de tiempo de los mensajes consecutivos.

**Resultado obtenido y evidencia:** Tres mensajes consecutivos con `interval_ms` = 5000: `ts` 00:36:11, 00:36:16 y 00:36:21 (5 s de separación) y `uptime_ms` 9174, 14173 y 19172 (≈ 4999 ms entre mensajes). Cumple ±200 ms en todas las muestras observadas.

![IMG-45: Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).](imagenes/cp-rui-13_intervalo-envio-5000ms.png)
*IMG-45. Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).*

---

<a id="cp-rui-14"></a>
### CP-RUI-14: Pérdida de audio por bloqueo

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2 | Ejecutada |

**Descripción de la prueba:** Verificar que el envío no interrumpa la captura.

**Entrada:** Envío lento por mala señal Wi-Fi.

**Resultado esperado:** Intervalos de 5 s sin retrasos acumulados y sin reinicios por watchdog.

**Cómo se ejecuta:**

Alejar el ESP32 del punto de acceso hasta tener señal débil (o limitar el ancho de banda) y observar el monitor serie con marca de tiempo durante unos minutos.

**Resultado obtenido y evidencia:** `ultimoEnvio` se actualiza al inicio de cada envío, así que el intervalo no acumula retraso mientras el envío tarde menos de 5 s. Se observan líneas «Publicado» espaciadas ~5 s y ningún mensaje de reinicio por watchdog (`Task watchdog got triggered`, `rst:0x...`):

```text
Muestras DHT validas en la ventana: 2
{"dispositivo":"esp32_empleado1","lectura_id":7012,"temperatura":25.60,"humedad":70.50,"ruido_raw":52.1}
Publicado
```

Si un envío bloquea el bucle, el micrófono pierde bloques (el búfer I²S guarda solo ~64 ms), pero el RMS de la ventana se sigue calculando con los bloques que sí llegaron. El watchdog (30 s) solo dispararía si un envío bloquea más de 30 s.

---

<a id="cp-rui-15"></a>
### CP-RUI-15: Alineación con el DHT

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Sensor de ruido | RF-01.2, RF-14 | Ejecutada |

**Descripción de la prueba:** Verificar que las series se puedan cruzar.

**Entrada:** Registros de ruido y temperatura de un mismo mensaje.

**Resultado esperado:** Ambos valores llegan en el mismo mensaje y con la misma hora de llegada.

**Cómo se ejecuta:**

Con el ESP32 conectado, observar en el monitor serie que cada mensaje trae temperatura, humedad y ruido.

**Resultado obtenido y evidencia:** Cada mensaje trae `temperatura`, `humedad` y `ruido_leq` juntos y con un único `ts` (por ejemplo 2026-11-14T00:36:11Z), por lo que las series se pueden cruzar.

![IMG-45: Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).](imagenes/cp-rui-13_intervalo-envio-5000ms.png)
*IMG-45. Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).*

---

## 7. Rendimiento y escalabilidad

<a id="cp-ren-01"></a>
### CP-REN-01: Uso de CPU (M-01)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir el uso de CPU del servidor (contenedores) en reposo y bajo carga.

**Entrada:** `docker stats` cada ≈2 s: 60 s en reposo y durante cada prueba de carga; se reportan mediana y máximo.

**Resultado esperado:** Sin meta numérica (línea base para comparar con futuras versiones del MVP).

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Herramienta: `docker stats`. El script [`stats.sh`](rendimiento/scripts/stats.sh) toma una muestra de `docker stats` cada ≈2 s, y [`resumen_stats.py`](rendimiento/scripts/resumen_stats.py) calcula la mediana y el máximo de cada contenedor. Los datos están en [`stats_reposo.csv`](rendimiento/resultados/stats_reposo.csv), [`stats_mqtt.csv`](rendimiento/resultados/stats_mqtt.csv) y [`stats_http.csv`](rendimiento/resultados/stats_http.csv), y la gráfica es la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** Reposo: 0,1 %; con 100 ESP32 (20 mensajes/s): 5,5 %; con 500 ESP32: 18,7 %; API con carga: 75 % (de 4 vCPU). La CPU crece casi en proporción a la tasa de mensajes y la base de datos consume más que el backend (a 500 mensajes/s: 41,7 % frente a 28,9 %). **Línea base.**

---

<a id="cp-ren-02"></a>
### CP-REN-02: Uso de memoria (M-02)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir el uso de memoria de los contenedores en reposo y bajo carga.

**Entrada:** `docker stats` cada ≈2 s: 60 s en reposo y durante cada prueba de carga.

**Resultado esperado:** Sin meta numérica (línea base).

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Herramienta: `docker stats`. El script [`stats.sh`](rendimiento/scripts/stats.sh) toma una muestra de `docker stats` cada ≈2 s, y [`resumen_stats.py`](rendimiento/scripts/resumen_stats.py) calcula la mediana y el máximo de cada contenedor. Los datos están en [`stats_reposo.csv`](rendimiento/resultados/stats_reposo.csv), [`stats_mqtt.csv`](rendimiento/resultados/stats_mqtt.csv) y [`stats_http.csv`](rendimiento/resultados/stats_http.csv), y la gráfica es la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** Reposo: 244 MiB; pico con carga: 422 MiB (11 % de 3,77 GiB). La memoria apenas cambia con la carga (de 344 a 390 MiB). **Línea base.**

---

<a id="cp-ren-03"></a>
### CP-REN-03: Consumo energético del ESP32 y efecto de la frecuencia de muestreo (M-03)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Estimar el consumo del ESP32 y verificar si la frecuencia de muestreo de audio lo afecta.

**Entrada:** Estimación con la hoja de datos de Espressif (no se dispone de medidor USB), entre 8 y 32 kHz.

**Resultado esperado:** Sin meta numérica (línea base).

**Cómo se ejecuta:**

Estimación a partir de la hoja de datos del ESP32 (no hay medidor USB). No hay script ni gráfica, porque el consumo se estimó con la hoja de datos y no se midió.

**Resultado obtenido y evidencia:** Estimado: ≈ 80 mA promedio (rango 60 a 120 mA), ≈ 1,3 J por mensaje y ≈ 6,3 Wh/día. Entre 8 y 32 kHz la corriente varía menos de 1 mA (< 1,5 %). **Línea base (estimación, sin medición real).**

---

<a id="cp-ren-04"></a>
### CP-REN-04: Tráfico de red generado por la ingesta (M-04)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Calcular el tráfico que genera cada dispositivo.

**Entrada:** Tamaño medido del mensaje multiplicado por 720 envíos/h.

**Resultado esperado:** Sin meta numérica (línea base).

**Cómo se ejecuta:**

Cálculo: tamaño medido del mensaje × 720 envíos/h. No hay script ni gráfica, porque el resultado es un cálculo.

**Resultado obtenido y evidencia:** 172 B por lectura; ≈ 3,2 MB/día por dispositivo. **Línea base.**

---

<a id="cp-ren-05"></a>
### CP-REN-05: Latencia extremo a extremo de la ingesta MQTT (M-05)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir el tiempo entre la publicación de una lectura y su registro en la base de datos.

**Entrada:** Dispositivo simulado (misma carga que el firmware) y ESP32 real; latencia = hora de la fila en `events` − `utc_ms` publicado.

**Resultado esperado:** RTT p95 ≤ 100 ms hacia el VPS (Actividad 2).

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Para el ESP32 real: latencia = hora de la fila en la BD − `utc_ms` impreso por el monitor serie (solo 10 muestras). El script es [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=latencia`, y el resultado está en el escenario «Base» del bloque `mqtt` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json). La gráfica es la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png). Para las 10 muestras del ESP32 real no se usó un script, porque la latencia se calculó con la hora que imprime el monitor serie y la hora de la fila en la base de datos. Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** Local (simulado): mediana 4,6 ms y p95 11,3 ms, sin WiFi ni TLS. Con el ESP32 real: mediana ≈ 175 ms (n = 10). **Limitación:** no se midió hacia el VPS desde Colombia frente a la meta de RTT p95 ≤ 100 ms.

---

<a id="cp-ren-06"></a>
### CP-REN-06: Pérdida de paquetes (M-06)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-04 | Ejecutada |

**Descripción de la prueba:** Medir cuántos mensajes enviados no quedan guardados.

**Entrada:** Se comparan las filas guardadas con los `lectura_id` enviados por el simulador.

**Resultado esperado:** ≤ 1 % desde Colombia y ≤ 0,1 % entre contenedores.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. El script [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) relaciona cada mensaje enviado con su fila en `events`. Los resultados están en los campos `enviados` y `recibidos` de los cinco escenarios del bloque `mqtt` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json), que suman 24 720 mensajes. Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** Local: 0 % de pérdida (0 de 24 720 mensajes). **Limitación:** no se midió hacia el VPS desde Colombia (meta ≤ 1 %).

---

<a id="cp-ren-07"></a>
### CP-REN-07: Estabilidad MQTT: desconexiones y reconexiones (M-07)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-05 | Ejecutada |

**Descripción de la prueba:** Verificar que la conexión MQTT se mantenga estable en el tiempo.

**Entrada:** Registros del broker y del backend durante el periodo de observación.

**Resultado esperado:** Disponibilidad mensual ≥ 99 %.

**Cómo se ejecuta:**

Revisión de los registros del broker y del backend. No hay script ni gráfica, porque el resultado se obtuvo cuando se revisaron los registros del broker y del backend.

**Resultado obtenido y evidencia:** 0 desconexiones en 35,5 h. **Limitación:** el periodo observado (35,5 h) no cubre los 30 días necesarios para validar la disponibilidad mensual ≥ 99 %.

---

<a id="cp-ren-08"></a>
### CP-REN-08: Reconexión tras la caída del broker (M-08)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-04 | Ejecutada |

**Descripción de la prueba:** Verificar que el sistema se recupere solo cuando el broker se cae.

**Entrada:** `docker stop` del broker durante 10 s y `docker start`; se mide cuánto tarda en guardarse la primera lectura.

**Resultado esperado:** Reconexión automática, sin reiniciar el backend.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. `docker stop` del broker durante 10 s y `docker start`. El script es [`reconexion.js`](rendimiento/scripts/reconexion.js), y los resultados están en [`reconexion.log`](rendimiento/resultados/reconexion.log), en [`reconexion_db.txt`](rendimiento/resultados/reconexion_db.txt) y en el bloque `reconexion` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** Con el simulador (reintento cada 3 s): 3,9 s hasta la primera lectura guardada, sin reiniciar el backend. En la prueba de corte de 10 s se perdieron las 15 lecturas enviadas en ese lapso (el ESP32 publica con QoS 0 y sin búfer). El firmware real usa espera creciente (tope 5 min). **Cumple.**

---

<a id="cp-ren-09"></a>
### CP-REN-09: Tiempo de respuesta de la API (M-09)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir mediana y p95 de la API de líder y gerente.

**Entrada:** Script Node.js 22 con usuarios virtuales sin pausa a través de `nginx`: 6 rutas, 30 repeticiones con 1 usuario y luego 1, 10, 25, 50, 100 y 200 usuarios durante 20 s por nivel.

**Resultado esperado:** p95 ≤ 3 s en consultas y ≤ 5 s en agregaciones.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Script Node.js 22 (`fetch`) con usuarios virtuales sin pausa, a través de `nginx`. El script es [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs), y los resultados están en los bloques `api` y `api_por_ruta_1_usuario` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json). La gráfica es el panel b de la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** p95 con 1 usuario: 97,8 ms; con 10 usuarios: 537 ms; con 25 usuarios: 1,2 s; con 50 usuarios: 1,8 s. Con 100 usuarios p95 = 3,9 s (supera los 3 s) y con 200 usuarios p95 = 5,7 s (supera los 5 s), siempre con 0 % de errores. El rendimiento se estabiliza en 36 a 38 peticiones/s desde 10 usuarios. **Cumple hasta 50 usuarios.**

---

<a id="cp-ren-10"></a>
### CP-REN-10: Concurrencia soportada por la API (M-10)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Verificar cuántos usuarios simultáneos soporta la API sin errores.

**Entrada:** Mismo script de carga HTTP; toda respuesta distinta de 200 cuenta como error.

**Resultado esperado:** 30 usuarios concurrentes.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Mismo script de carga HTTP que CP-REN-09. El script es [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs), y los errores están en el campo `errores_pct` del bloque `api` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json). La gráfica es el panel b de la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 50 usuarios con p95 de 1,8 s y 0 % de errores. **Cumple** (meta: 30 usuarios).

---

<a id="cp-ren-11"></a>
### CP-REN-11: Procesamiento de eventos por segundo (M-11)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir cuántos eventos por segundo guarda el backend.

**Entrada:** Dispositivo simulado a tasa creciente (20, 100, 200 y 500 mensajes/s).

**Resultado esperado:** Sin meta numérica (línea base).

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Dispositivo simulado a tasa creciente. El script es [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=tasa` y `TASA` de 20, 100, 200 y 500, y los resultados están en el campo `eventos_por_s` del bloque `mqtt` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json). La gráfica es el panel a de la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 200 eventos/s sin pérdida (equivalente a 1000 ESP32); máximo ≈ 251 eventos/s. **Línea base.**

---

<a id="cp-ren-12"></a>
### CP-REN-12: Velocidad de actualización de datos en el dashboard (M-12)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Determinar cuánto tarda un dato nuevo en ser visible en el dashboard.

**Entrada:** Refresco de 30 s de la vista de Operación (código) sumado a las latencias medidas.

**Resultado esperado:** Sin meta numérica (línea base).

**Cómo se ejecuta:**

Análisis del código de la vista de Operación sumado a las latencias medidas. No hay script ni gráfica, porque el intervalo de 30 s es el que define `REFRESCO_MS` en `server/frontend/src/views/OperacionView.tsx` y la latencia es la que se midió en [CP-REN-05](#cp-ren-05).

**Resultado obtenido y evidencia:** Actualización cada 30 s; un dato nuevo es visible en ≤ 30,1 s. **Línea base.**

---

<a id="cp-ren-13"></a>
### CP-REN-13: Tiempo de renderizado de gráficos (M-13)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06, RNF-07 | Ejecutada |

**Descripción de la prueba:** Medir el tiempo en que se pintan las gráficas del dashboard.

**Entrada:** Chrome sin interfaz controlado por CDP, caché desactivada: 15 repeticiones (carga del tablero del líder, clic en un integrante y clic en una dimensión hasta pintar sus 7 gráficas).

**Resultado esperado:** ≤ 3 s.

**Cómo se ejecuta:**

Chrome sin interfaz controlado por CDP, caché desactivada, 15 repeticiones. El script es [`render.mjs`](rendimiento/scripts/render.mjs) con `REP=15`, y los resultados están en el bloque `render_15_rep` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 7 gráficas: mediana 0,14 s y máximo 1,2 s; el tablero completo se dibuja en una mediana de 0,7 s. **Cumple** (meta ≤ 3 s).

---

<a id="cp-ren-14"></a>
### CP-REN-14: Estado puntual del contenedor Mosquitto en el VPS (M-14)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-05, RNF-06 | Ejecutada |

**Descripción de la prueba:** Registrar una muestra del consumo del broker en producción.

**Entrada:** `docker stats` sobre el contenedor Mosquitto del VPS (una sola muestra).

**Resultado esperado:** Sin meta numérica (línea base).

**Cómo se ejecuta:**

`docker stats` sobre el contenedor Mosquitto en el VPS (una sola muestra). Se ejecutó `docker stats --no-stream mosquitto` en la terminal SSH del VPS, y los valores del resultado son los de esa salida.

**Resultado obtenido y evidencia:** CPU: 0,02 %; memoria: 2,957 MiB de 11,65 GiB (0,02 %); NET I/O: 249 kB recibidos / 224 kB enviados; BLOCK I/O: 336 kB leídos / 0 B escritos; 1 proceso. Es una muestra puntual y no demuestra el comportamiento bajo carga sostenida. **Línea base.**

---

<a id="cp-ren-15"></a>
### CP-REN-15: Escenario de carga base: 2 eventos/s (≈ 10 ESP32)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir el sistema con carga mínima.

**Entrada:** Simulador MQTT a 2 mensajes/s durante 60 s; 1 usuario en la API (prueba aparte).

**Resultado esperado:** Entrega de todos los mensajes con latencias de milisegundos.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Se ejecutan [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=latencia`, que envía 120 mensajes a 2 mensajes/s, y [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs) con 1 usuario. Los resultados están en el escenario «Base» del bloque `mqtt` y en el nivel de 1 usuario del bloque `api` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json), y la CPU y la memoria del escenario están en [`recursos_por_escenario.json`](rendimiento/resultados/recursos_por_escenario.json). Las gráficas son la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png) y la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 120 de 120 mensajes recibidos. Latencia mediana 4,6 ms y p95 11,3 ms. CPU total 1 %. API con 1 usuario: p95 97,8 ms.

---

<a id="cp-ren-16"></a>
### CP-REN-16: Escenario de carga media: 20 eventos/s (≈ 100 ESP32)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir el sistema con carga media.

**Entrada:** Simulador MQTT a 20 mensajes/s durante 30 s; 10 usuarios en la API.

**Resultado esperado:** Entrega de todos los mensajes sin degradación.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Se ejecutan [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=tasa`, `TASA=20` y `SEG=30`, y [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs) con 10 usuarios. Los resultados están en el escenario «Carga media» del bloque `mqtt` y en el nivel de 10 usuarios del bloque `api` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json), y la CPU y la memoria del escenario están en [`recursos_por_escenario.json`](rendimiento/resultados/recursos_por_escenario.json). Las gráficas son la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png) y la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 600 de 600 recibidos. Latencia mediana 4,4 ms y p95 12,2 ms. CPU total 5,4 %. API con 10 usuarios: p95 537 ms.

---

<a id="cp-ren-17"></a>
### CP-REN-17: Escenario de carga alta: 100 eventos/s (≈ 500 ESP32)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Medir el sistema con carga alta.

**Entrada:** Simulador MQTT a 100 mensajes/s durante 30 s; 50 usuarios en la API.

**Resultado esperado:** Sin pérdida; API con p95 ≤ 3 s.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Se ejecutan [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=tasa`, `TASA=100` y `SEG=30`, y [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs) con 50 usuarios. Los resultados están en el escenario «Carga alta» del bloque `mqtt` y en el nivel de 50 usuarios del bloque `api` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json), y la CPU y la memoria del escenario están en [`recursos_por_escenario.json`](rendimiento/resultados/recursos_por_escenario.json). Las gráficas son la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png) y la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 3000 de 3000 recibidos. Latencia mediana 4,0 ms y p95 17,7 ms. CPU total 18,7 %. API con 50 usuarios: p95 1,8 s y 0 % de errores; cumple la meta de 3 s.

---

<a id="cp-ren-18"></a>
### CP-REN-18: Escenario de carga muy alta: 200 eventos/s (≈ 1000 ESP32)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Identificar dónde empieza la degradación.

**Entrada:** Simulador MQTT a 200 mensajes/s durante 30 s; 100 usuarios en la API.

**Resultado esperado:** Sin pérdida; API con p95 ≤ 3 s.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Se ejecutan [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=tasa`, `TASA=200` y `SEG=30`, y [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs) con 100 usuarios. Los resultados están en el escenario «Muy alta» del bloque `mqtt` y en el nivel de 100 usuarios del bloque `api` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json), y la CPU y la memoria del escenario están en [`recursos_por_escenario.json`](rendimiento/resultados/recursos_por_escenario.json). Las gráficas son la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png) y la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 6000 de 6000 recibidos. Latencia mediana 38 ms y p95 572 ms. CPU total 43,5 %. API con 100 usuarios: p95 3,9 s, **por encima de la meta de 3 s: aquí empieza la degradación.**

---

<a id="cp-ren-19"></a>
### CP-REN-19: Escenario de estrés: 500 eventos/s (≈ 2500 ESP32)

| Ámbito | Requerimientos | Estado |
| --- | --- | --- |
| Rendimiento y escalabilidad | RNF-06 | Ejecutada |

**Descripción de la prueba:** Identificar el cuello de botella y el comportamiento al límite.

**Entrada:** Simulador MQTT a 500 mensajes/s durante 30 s de envío; 200 usuarios en la API.

**Resultado esperado:** Sin pérdida de mensajes; API con p95 ≤ 5 s.

**Cómo se ejecuta:**

Medición local (portátil con Docker Desktop, 4 vCPU y 3,77 GiB para los contenedores), con el dispositivo simulado ejecutándose dentro del contenedor del backend, sin WiFi ni TLS. Se ejecutan [`mqtt_rendimiento.js`](rendimiento/scripts/mqtt_rendimiento.js) con `FASE=tasa`, `TASA=500` y `SEG=30`, y [`http_carga.mjs`](rendimiento/scripts/http_carga.mjs) con 200 usuarios. Los resultados están en el escenario «Estrés» del bloque `mqtt` y en el nivel de 200 usuarios del bloque `api` de [`resultados_2026-11-09.json`](rendimiento/resultados/resultados_2026-11-09.json), y la CPU y la memoria del escenario están en [`recursos_por_escenario.json`](rendimiento/resultados/recursos_por_escenario.json). Las gráficas son la [Figura 1](rendimiento/figuras/fig1_latencia_por_escenario.png) y la [Figura 2](rendimiento/figuras/fig2_recursos_bajo_carga.png). Los comandos están en [Cómo repetir las pruebas](rendimiento/README.md#cómo-repetir-las-pruebas).

**Resultado obtenido y evidencia:** 15 000 de 15 000 recibidos, sin pérdida, pero el backend solo guarda ≈ 251 eventos/s: latencia mediana 19,5 s y p95 29,7 s por acumulación en cola. CPU total 70,7 % (base de datos 41,7 %, backend 28,9 %). API con 200 usuarios: p95 5,7 s, por encima de los 5 s fijados, con 0 % de errores. **Cuello de botella: la base de datos y el límite de un solo hilo del backend (dos consultas por mensaje).**

---

## Observaciones y brechas detectadas

- **Entregas de GitHub y reglas de Jira:** todas las entregas que el backend debe guardar y todas las ejecuciones con éxito de las reglas de Jira tienen su fila en la base de datos, con una diferencia de 1 a 4 s. La única entrega sin fila es `pull_request.edited`, que el backend no guarda a propósito.
- **Brecha CP-INT-05 (duplicados):** al integrar un PR en `main`, el push trae otra vez los commits de la rama y el backend los guarda dos veces.
- **Brecha CP-API-23:** la ruta genérica `POST /api/ingesta` guarda título y descripción de una tarea. Las rutas de Jira y GitHub no.
- **Brechas CP-CAP-03 y CP-COM-01:** el firmware descarta la lectura completa si falla el DHT o si no hay conexión MQTT; no hay búfer local ni se envía el estado de error al backend.
- **Revisiones de GitHub:** `pr_comment_density` queda en `null` porque el aviso no trae el número de comentarios.
- **Puntos de Jira:** solo se leen al crear la tarea y al cambiar de estado.
- **Versiones de firmware:** IMG-01 muestra un mensaje con `lectura_id` y `ruido_raw`, mientras que IMG-45 e IMG-55 (nodo v1.1) muestran `ts`, `seq`, `ruido_leq`, `ruido_max` y estados por variable. Conviene confirmar cuál es el formato vigente.

![IMG-01: Monitor serie: lectura ambiental publicada por el ESP32 (CP-CAP-01).](imagenes/cp-cap-01_lectura-ambiental-publicada.png)
*IMG-01. Monitor serie: lectura ambiental publicada por el ESP32 (CP-CAP-01).*


![IMG-45: Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).](imagenes/cp-rui-13_intervalo-envio-5000ms.png)
*IMG-45. Monitor serie del nodo v1.1: tres mensajes con `interval_ms` = 5000 (CP-RUI-13).*


![IMG-55: Monitor serie: ruido sostenido alto en ventanas consecutivas (CP-RUI-05).](imagenes/cp-rui-05_ruido-sostenido.png)
*IMG-55. Monitor serie: ruido sostenido alto en ventanas consecutivas (CP-RUI-05).*

- **Rendimiento:** el sistema cumple las metas medidas en el uso esperado (≈ 1,4 lecturas/s). La degradación aparece entre 100 y 200 mensajes/s y se vuelve crítica a 500; el cuello de botella es la base de datos junto con el hilo único del backend. Quedan pendientes las mediciones hacia el VPS desde Colombia y el periodo de 30 días de disponibilidad (CP-REN-05 a CP-REN-07).

---

<a id="media"></a>
## Índice de imágenes de evidencia

Las imágenes están en [`imagenes/`](imagenes/) y se muestran dentro de cada caso. Se nombran con el ID del caso que evidencian: `cp-<ámbito>-<NN>_<descripción>` (si sirven a varios casos se encadenan los números, p. ej. `cp-api-01-02_...`). Esta tabla es un índice con miniaturas; la imagen completa está en cada caso.

| IMG | Vista | Archivo | Casos que la usan |
| --- | --- | --- | --- |
| IMG-01 | <img src="imagenes/cp-cap-01_lectura-ambiental-publicada.png" width="160" alt="IMG-01"> | `cp-cap-01_lectura-ambiental-publicada.png` | [CP-CAP-01](#cp-cap-01) |
| IMG-02 | <img src="imagenes/cp-int-08_github-recent-deliveries.jpg" width="160" alt="IMG-02"> | `cp-int-08_github-recent-deliveries.jpg` | [CP-INT-08](#cp-int-08), [CP-CAP-02](#cp-cap-02) |
| IMG-03 | <img src="imagenes/cp-cap-02_front-pull-requests-elena-castro.png" width="160" alt="IMG-03"> | `cp-cap-02_front-pull-requests-elena-castro.png` | [CP-CAP-02](#cp-cap-02) |
| IMG-04 | <img src="imagenes/cp-cap-03_dht-descartado.png" width="160" alt="IMG-04"> | `cp-cap-03_dht-descartado.png` | [CP-CAP-03](#cp-cap-03) |
| IMG-05 | <img src="imagenes/cp-com-01_wifi-caido-lectura-descartada.png" width="160" alt="IMG-05"> | `cp-com-01_wifi-caido-lectura-descartada.png` | [CP-COM-01](#cp-com-01) |
| IMG-06 | <img src="imagenes/cp-api_preparacion-terminal.jpg" width="160" alt="IMG-06"> | `cp-api_preparacion-terminal.jpg` | Preparación del entorno |
| IMG-07 | <img src="imagenes/cp-api-01-02_inicio-de-sesion.jpg" width="160" alt="IMG-07"> | `cp-api-01-02_inicio-de-sesion.jpg` | [CP-API-01](#cp-api-01), [CP-API-02](#cp-api-02) |
| IMG-08 | <img src="imagenes/cp-api_preparacion-datos-de-prueba.jpg" width="160" alt="IMG-08"> | `cp-api_preparacion-datos-de-prueba.jpg` | Preparación de los datos de prueba |
| IMG-09 | <img src="imagenes/cp-api_datos-de-prueba.jpg" width="160" alt="IMG-09"> | `cp-api_datos-de-prueba.jpg` | Preparación de los datos de prueba |
| IMG-10 | <img src="imagenes/cp-api-03_limite-de-inicio-de-sesion.jpg" width="160" alt="IMG-10"> | `cp-api-03_limite-de-inicio-de-sesion.jpg` | [CP-API-03](#cp-api-03) |
| IMG-11 | <img src="imagenes/cp-api-04_acceso-sin-sesion.jpg" width="160" alt="IMG-11"> | `cp-api-04_acceso-sin-sesion.jpg` | [CP-API-04](#cp-api-04) |
| IMG-12 | <img src="imagenes/cp-api-05-06_clave-temporal.jpg" width="160" alt="IMG-12"> | `cp-api-05-06_clave-temporal.jpg` | [CP-API-05](#cp-api-05), [CP-API-06](#cp-api-06) |
| IMG-13 | <img src="imagenes/cp-api-07_roles.jpg" width="160" alt="IMG-13"> | `cp-api-07_roles.jpg` | [CP-API-07](#cp-api-07) |
| IMG-14 | <img src="imagenes/cp-api-08_persona-de-otro-equipo.jpg" width="160" alt="IMG-14"> | `cp-api-08_persona-de-otro-equipo.jpg` | [CP-API-08](#cp-api-08) |
| IMG-15 | <img src="imagenes/cp-api-09-10_ingesta-protegida.jpg" width="160" alt="IMG-15"> | `cp-api-09-10_ingesta-protegida.jpg` | [CP-API-09](#cp-api-09), [CP-API-10](#cp-api-10) |
| IMG-16 | <img src="imagenes/cp-api-11-12-15-21_lecturas-esp32.jpg" width="160" alt="IMG-16"> | `cp-api-11-12-15-21_lecturas-esp32.jpg` | [CP-API-11](#cp-api-11), [CP-API-12](#cp-api-12), [CP-API-15](#cp-api-15), [CP-API-21](#cp-api-21), [CP-INT-02](#cp-int-02) |
| IMG-17 | <img src="imagenes/cp-api-13_microencuesta-fuera-de-escala.jpg" width="160" alt="IMG-17"> | `cp-api-13_microencuesta-fuera-de-escala.jpg` | [CP-API-13](#cp-api-13) |
| IMG-18 | <img src="imagenes/cp-api-14_umbrales-imposibles.jpg" width="160" alt="IMG-18"> | `cp-api-14_umbrales-imposibles.jpg` | [CP-API-14](#cp-api-14) |
| IMG-19 | <img src="imagenes/cp-api-16_bd-consulta3_solo-github.jpg" width="160" alt="IMG-19"> | `cp-api-16_bd-consulta3_solo-github.jpg` | [CP-API-16](#cp-api-16), [CP-INT-05](#cp-int-05) |
| IMG-20 | <img src="imagenes/cp-api-16-18_bd-consulta1_github-jira-mezclados.jpg" width="160" alt="IMG-20"> | `cp-api-16-18_bd-consulta1_github-jira-mezclados.jpg` | [CP-API-16](#cp-api-16) |
| IMG-21 | <img src="imagenes/cp-api-16-18_bd-consulta2_ultimos-10-por-fuente.jpg" width="160" alt="IMG-21"> | `cp-api-16-18_bd-consulta2_ultimos-10-por-fuente.jpg` | [CP-API-16](#cp-api-16) |
| IMG-22 | <img src="imagenes/cp-api-17_github-sin-vincular.jpg" width="160" alt="IMG-22"> | `cp-api-17_github-sin-vincular.jpg` | [CP-API-17](#cp-api-17) |
| IMG-23 | <img src="imagenes/cp-api-18_bd-consulta4_solo-jira.jpg" width="160" alt="IMG-23"> | `cp-api-18_bd-consulta4_solo-jira.jpg` | [CP-API-18](#cp-api-18), [CP-INT-10](#cp-int-10) |
| IMG-24 | <img src="imagenes/cp-api-19_jornada-y-microencuesta.jpg" width="160" alt="IMG-24"> | `cp-api-19_jornada-y-microencuesta.jpg` | [CP-API-19](#cp-api-19) |
| IMG-25 | <img src="imagenes/cp-api-19_front-jornada-inicio-fin.png" width="160" alt="IMG-25"> | `cp-api-19_front-jornada-inicio-fin.png` | [CP-API-19](#cp-api-19) |
| IMG-26 | <img src="imagenes/cp-api-20_persistencia-reinicio.jpg" width="160" alt="IMG-26"> | `cp-api-20_persistencia-reinicio.jpg` | [CP-API-20](#cp-api-20) |
| IMG-27 | <img src="imagenes/cp-api-22_limite-de-ingesta.jpg" width="160" alt="IMG-27"> | `cp-api-22_limite-de-ingesta.jpg` | [CP-API-22](#cp-api-22) |
| IMG-28 | <img src="imagenes/cp-api-23_campos-no-permitidos.jpg" width="160" alt="IMG-28"> | `cp-api-23_campos-no-permitidos.jpg` | [CP-API-23](#cp-api-23) |
| IMG-29 | <img src="imagenes/cp-api_limpieza-datos-de-prueba.jpg" width="160" alt="IMG-29"> | `cp-api_limpieza-datos-de-prueba.jpg` | Limpieza |
| IMG-30 | <img src="imagenes/cp-dsh-01_vista-empleado.png" width="160" alt="IMG-30"> | `cp-dsh-01_vista-empleado.png` | [CP-DSH-01](#cp-dsh-01) |
| IMG-31 | <img src="imagenes/cp-dsh-01_vista-lider.png" width="160" alt="IMG-31"> | `cp-dsh-01_vista-lider.png` | [CP-DSH-01](#cp-dsh-01) |
| IMG-32 | <img src="imagenes/cp-dsh-01_vista-lider-que-dicen-los-datos.png" width="160" alt="IMG-32"> | `cp-dsh-01_vista-lider-que-dicen-los-datos.png` | [CP-DSH-01](#cp-dsh-01) |
| IMG-33 | <img src="imagenes/cp-dsh-01_vista-gerente.png" width="160" alt="IMG-33"> | `cp-dsh-01_vista-gerente.png` | [CP-DSH-01](#cp-dsh-01) |
| IMG-34 | <img src="imagenes/cp-dsh-03_alerta-ambiental.png" width="160" alt="IMG-34"> | `cp-dsh-03_alerta-ambiental.png` | [CP-DSH-03](#cp-dsh-03) |
| IMG-35 | <img src="imagenes/cp-dsh-04_transparencia-umbrales.png" width="160" alt="IMG-35"> | `cp-dsh-04_transparencia-umbrales.png` | [CP-DSH-04](#cp-dsh-04) |
| IMG-36 | <img src="imagenes/cp-dsh-05_front-jira-creacion-issue.jpg" width="160" alt="IMG-36"> | `cp-dsh-05_front-jira-creacion-issue.jpg` | [CP-DSH-05](#cp-dsh-05) |
| IMG-37 | <img src="imagenes/cp-dsh-05_front-jira-actualizacion-1.jpg" width="160" alt="IMG-37"> | `cp-dsh-05_front-jira-actualizacion-1.jpg` | [CP-DSH-05](#cp-dsh-05) |
| IMG-38 | <img src="imagenes/cp-dsh-05_front-jira-actualizacion-2.jpg" width="160" alt="IMG-38"> | `cp-dsh-05_front-jira-actualizacion-2.jpg` | [CP-DSH-05](#cp-dsh-05) |
| IMG-39 | <img src="imagenes/cp-int-03_verificacion_broker1.png" width="160" alt="IMG-39"> | `cp-int-03_verificacion_broker1.png` | [CP-INT-03](#cp-int-03) |
| IMG-40 | <img src="imagenes/cp-int-03_verificacion_broker2.png" width="160" alt="IMG-40"> | `cp-int-03_verificacion_broker2.png` | [CP-INT-03](#cp-int-03) |
| IMG-41 | <img src="imagenes/cp-int-04-test1.png" width="160" alt="IMG-41"> | `cp-int-04-test1.png` | [CP-INT-04](#cp-int-04) |
| IMG-42 | <img src="imagenes/cp-int-04-test2.png" width="160" alt="IMG-42"> | `cp-int-04-test2.png` | [CP-INT-04](#cp-int-04) |
| IMG-43 | <img src="imagenes/cp-int-04-test3.png" width="160" alt="IMG-43"> | `cp-int-04-test3.png` | [CP-INT-04](#cp-int-04) |
| IMG-44 | <img src="imagenes/cp-int-04-test4.png" width="160" alt="IMG-44"> | `cp-int-04-test4.png` | [CP-INT-04](#cp-int-04) |
| IMG-45 | <img src="imagenes/cp-rui-13_intervalo-envio-5000ms.png" width="160" alt="IMG-45"> | `cp-rui-13_intervalo-envio-5000ms.png` | [CP-RUI-13](#cp-rui-13), [CP-INT-06](#cp-int-06) |
| IMG-46 | <img src="imagenes/cp-int-07_test1.png" width="160" alt="IMG-46"> | `cp-int-07_test1.png` | [CP-INT-07](#cp-int-07) |
| IMG-47 | <img src="imagenes/cp-int-07_test2.png" width="160" alt="IMG-47"> | `cp-int-07_test2.png` | [CP-INT-07](#cp-int-07) |
| IMG-48 | <img src="imagenes/cp-int-07_test3.png" width="160" alt="IMG-48"> | `cp-int-07_test3.png` | [CP-INT-07](#cp-int-07) |
| IMG-49 | <img src="imagenes/cp-int-07_test4.png" width="160" alt="IMG-49"> | `cp-int-07_test4.png` | [CP-INT-07](#cp-int-07) |
| IMG-50 | <img src="imagenes/cp-int-07_test5.png" width="160" alt="IMG-50"> | `cp-int-07_test5.png` | [CP-INT-07](#cp-int-07) |
| IMG-51 | <img src="imagenes/cp-int-07_test6.png" width="160" alt="IMG-51"> | `cp-int-07_test6.png` | [CP-INT-07](#cp-int-07) |
| IMG-52 | <img src="imagenes/cp-int-09_jira-auditlog-cambio-estado.jpg" width="160" alt="IMG-52"> | `cp-int-09_jira-auditlog-cambio-estado.jpg` | [CP-INT-09](#cp-int-09) |
| IMG-53 | <img src="imagenes/cp-int-09_jira-auditlog-storypoints.jpg" width="160" alt="IMG-53"> | `cp-int-09_jira-auditlog-storypoints.jpg` | [CP-INT-09](#cp-int-09) |
| IMG-54 | <img src="imagenes/cp-int-10_jira-auditlog-octubre.jpg" width="160" alt="IMG-54"> | `cp-int-10_jira-auditlog-octubre.jpg` | [CP-INT-10](#cp-int-10) |
| IMG-55 | <img src="imagenes/cp-rui-05_ruido-sostenido.png" width="160" alt="IMG-55"> | `cp-rui-05_ruido-sostenido.png` | [CP-RUI-05](#cp-rui-05) |
| IMG-56 | <img src="imagenes/cp-dsh-02_fatiga-antes.png" width="160" alt="IMG-56"> | `cp-dsh-02_fatiga-antes.png` | [CP-DSH-02](#cp-dsh-02) |
| IMG-57 | <img src="imagenes/cp-dsh-02_fatiga-despues.png" width="160" alt="IMG-57"> | `cp-dsh-02_fatiga-despues.png` | [CP-DSH-02](#cp-dsh-02) |
| IMG-58 | <img src="imagenes/cp-dsh-02_animo-antes.png" width="160" alt="IMG-58"> | `cp-dsh-02_animo-antes.png` | [CP-DSH-02](#cp-dsh-02) |
| IMG-59 | <img src="imagenes/cp-dsh-02_animo-despues.png" width="160" alt="IMG-59"> | `cp-dsh-02_animo-despues.png` | [CP-DSH-02](#cp-dsh-02) |
