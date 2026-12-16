# Mates

Aplicación estática de estudio y examen, con comentarios almacenados en Cloud Firestore.

## Configuración de Firebase

### 1. Crear el proyecto

1. Entra en https://console.firebase.google.com/ y crea un proyecto.
2. En **Añadir app** elige la app web (icono `</>`) y registra Mates.
3. En **Firestore Database**, crea la base de datos. Puedes empezar en modo producción: las reglas de este repositorio bloquean el acceso directo desde el navegador.
4. Activa el plan Blaze si Firebase te lo solicita para desplegar Cloud Functions (consulta antes sus precios y límites).

### 2. Poner la configuración web

En `index.html`, busca `const firebaseConfig` y sustituye los marcadores por `apiKey`, `authDomain`, `projectId` y `appId` de la app web de Firebase. Estos valores identifican el proyecto; no son contraseñas.

### 3. Añadir los secretos en GitHub

En GitHub abre **Mates → Settings → Secrets and variables → Actions → New repository secret** y añade:

- `COMMENTS_ACCESS_CODE`: el código privado que se usará para consultar los comentarios.
- `FIREBASE_PROJECT_ID`: el ID del proyecto Firebase.
- `FIREBASE_SERVICE_ACCOUNT`: el JSON de una cuenta de servicio de Google Cloud autorizada para desplegar Cloud Functions y reglas de Firestore.

No publiques estos valores ni los añadas al repositorio. La cuenta de servicio debe tener solo los permisos necesarios.

### 4. Despliegue automático

No tienes que instalar herramientas ni ejecutar comandos en tu ordenador. El workflow `.github/workflows/deploy-firebase.yml` se ejecuta al subir cambios del backend a `main`, o manualmente desde la pestaña **Actions**.

GitHub Actions toma `COMMENTS_ACCESS_CODE` del secreto de GitHub, crea un archivo temporal durante el despliegue (no se sube al repositorio) y despliega las funciones y las reglas de Firestore. El código de acceso no se guarda en Firebase Secret Manager.

Si cambias `COMMENTS_ACCESS_CODE`, vuelve a ejecutar el workflow desde **Actions** para que las funciones desplegadas utilicen el nuevo código.

### 5. Publicar la web y probar

Publica `index.html` donde alojes la web (por ejemplo GitHub Pages) y prueba el envío y la consulta de comentarios.

## Cómo funciona el control de acceso

El navegador nunca descarga los comentarios directamente desde Firestore. La función `getComments` comprueba el código en el servidor. Las reglas de Firestore deniegan lecturas y escrituras directas desde el navegador. El código es compartido: cualquier persona que lo conozca puede ver todos los comentarios. Para un control individual de usuarios, haría falta añadir Firebase Authentication. También conviene activar App Check y medidas antispam antes de abrir la web al público.
