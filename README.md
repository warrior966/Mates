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

### 3. Instalar herramientas y seleccionar el proyecto

Instala Node.js 20 o posterior y Firebase CLI. Después, desde la carpeta del repositorio:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
```

Selecciona el proyecto que acabas de crear y asígnale el alias `default`.

### 4. Guardar el código de acceso como secreto

El código que permitirá leer los comentarios se guarda en Firebase Secret Manager, no en GitHub ni en el HTML:

```bash
firebase functions:secrets:set COMMENTS_ACCESS_CODE
```

La terminal pedirá el valor. Introduce un código largo, difícil de adivinar y compártelo solo con las personas autorizadas. No lo escribas en archivos del repositorio ni lo envíes en un chat.

### 5. Desplegar backend y reglas

```bash
cd functions
npm install
cd ..
firebase deploy --only functions,firestore:rules
```

Al terminar, las funciones `submitComment` y `getComments` estarán disponibles en la región `europe-west1`. Los comentarios se guardan en la colección `comments`.

### 6. Publicar la web y probar

Publica `index.html` donde alojes la web (por ejemplo GitHub Pages) y prueba:
- En **Comentarios**, enviar un comentario sin código.
- Introducir el código correcto para consultar la lista.
- Introducir un código incorrecto: no debe mostrar comentarios.

## Cómo funciona el control de acceso

El navegador nunca descarga los comentarios directamente desde Firestore. La función `getComments` comprueba el código en el servidor usando el secreto `COMMENTS_ACCESS_CODE`. Las reglas de Firestore deniegan lecturas y escrituras directas desde el navegador. La función `submitComment` permite enviar comentarios y limita nombre y texto.

El código es compartido: cualquier persona que lo conozca puede ver todos los comentarios. Para un control individual de usuarios, haría falta añadir Firebase Authentication. También conviene activar App Check y establecer medidas antispam antes de abrir la web al público.
