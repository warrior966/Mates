# Mates

Aplicación estática de estudio y examen, con comentarios almacenados en Cloud Firestore.

## Configuración de Firebase

### 1. Crear el proyecto

1. Entra en https://console.firebase.google.com/ y crea un proyecto.
2. En **Añadir app** elige la app web (icono `</>`) y registra Mates.
3. Copia la configuración web que muestra Firebase.
4. En **Firestore Database**, crea la base de datos. Puedes empezar en modo producción: las reglas de este repositorio bloquean el acceso directo desde el navegador.
5. Activa el plan Blaze si Firebase te lo solicita para desplegar Cloud Functions (consulta antes sus precios y límites).

### 2. Poner la configuración web

En `index.html`, busca `const firebaseConfig` y sustituye los cuatro marcadores por los valores de la app web de Firebase: `apiKey`, `authDomain`, `projectId` y `appId`.

Esta configuración web identifica el proyecto; no es una contraseña ni un secreto. La seguridad de los comentarios está en las reglas de Firestore y en la función del servidor. No pongas claves de cuentas de servicio ni contraseñas en `index.html`.

### 3. Configurar secretos de GitHub Actions

En el repositorio de GitHub, abre **Settings → Secrets and variables → Actions → New repository secret** y crea estos tres secretos:

- `COMMENTS_ACCESS_CODE`: el código privado que las personas autorizadas introducirán en la pestaña Comentarios.
- `FIREBASE_PROJECT_ID`: el ID del proyecto Firebase (no el nombre visible).
- `FIREBASE_SERVICE_ACCOUNT`: el contenido JSON de una cuenta de servicio de Google Cloud con permisos para desplegar Cloud Functions, administrar secretos de Secret Manager y actualizar reglas de Firestore.

No publiques el JSON de la cuenta de servicio ni el código de acceso. No los añadas a archivos del repositorio ni los pegues en conversaciones. La cuenta de servicio debe tener solo los permisos necesarios; si no sabes cómo crearla o asignarle permisos, pide ayuda al administrador del proyecto.

### 4. Desplegar automáticamente

El workflow `.github/workflows/deploy-firebase.yml` se ejecuta al subir cambios a `main` en los archivos del backend/reglas o al iniciarlo manualmente desde la pestaña **Actions**.

El workflow:
1. Se autentica con `FIREBASE_SERVICE_ACCOUNT`.
2. Copia `COMMENTS_ACCESS_CODE` a Firebase Secret Manager como `COMMENTS_ACCESS_CODE`.
3. Despliega las funciones y las reglas de Firestore.

No hace falta guardar el código de acceso en el código fuente. Si cambias el valor de `COMMENTS_ACCESS_CODE` en GitHub, vuelve a ejecutar el workflow para actualizar también Firebase Secret Manager.

### 5. Publicar la web y probar

Publica `index.html` donde alojes la web (por ejemplo GitHub Pages) y prueba:
- En **Comentarios**, enviar un comentario sin código.
- Introducir el código correcto para consultar la lista.
- Introducir un código incorrecto: no debe mostrar comentarios.

## Cómo funciona el control de acceso

El navegador nunca descarga los comentarios directamente desde Firestore. La función `getComments` comprueba el código en el servidor usando el secreto `COMMENTS_ACCESS_CODE`. Las reglas de Firestore deniegan lecturas y escrituras directas desde el navegador. La función `submitComment` permite enviar comentarios y limita nombre y texto.

El código es compartido: cualquier persona que lo conozca puede ver todos los comentarios. Para un control individual de usuarios, haría falta añadir Firebase Authentication. También conviene activar App Check y establecer medidas antispam antes de abrir la web al público.
