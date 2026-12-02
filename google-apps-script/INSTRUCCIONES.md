# Conectar el panel, mensaje y confirmaciones a Google Sheets (gratis)

Con esto tu invitación en **GitHub Pages** guarda y lee en tiempo real:
- **Invitados** (pestaña `Invitados`)
- **Mensaje de WhatsApp personalizado** (pestaña `Config`)
- **Confirmaciones de asistencia** (pestaña `Confirmaciones`)

## Pasos (3 minutos)

1. Crea una hoja nueva en [Google Sheets](https://sheets.new) (ej. `Invitación Owen Gael`).
2. En el menú superior ve a **Extensiones → Apps Script**.
3. Borra el contenido por defecto y pega todo el archivo `google-apps-script/Code.gs`.
   - Si deseas cambiar la clave del panel, edita `CLAVE_PANEL` en la línea 14 (por defecto `"owengael1"`).
4. Guarda (`Ctrl + S`).
5. Haz clic en **Implementar → Nueva implementación**:
   - Tipo: **Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
6. Haz clic en **Implementar**, autoriza los permisos y copia la **URL de la aplicación web** (`https://script.google.com/macros/s/.../exec`).
7. Pega esa URL en `src/config.ts` en el campo `apiUrl` (y `rsvpEndpoint` la toma automáticamente).
8. Publica en GitHub Pages (`git push`).

> **Nota:** Si luego editas `Code.gs`, recuerda usar **Implementar → Administrar implementaciones → editar (lápiz) → Versión: Nueva versión → Implementar** para que se aplique el cambio en la misma URL.
