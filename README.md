# Mates

Aplicación estática de estudio y examen, con comentarios en Firebase Firestore compatible con el plan Spark.

## Configuración de Firebase (Spark)

1. En Firebase Console, crea o abre el proyecto y registra una aplicación web.
2. En **Firestore Database**, crea la base de datos.
3. En **Authentication → Sign-in method**, activa el proveedor **Email/Password**.
4. En **Authentication → Settings → Authorized domains**, comprueba que el dominio donde publicas Mates está autorizado.
5. En `index.html`, comprueba que `firebaseConfig` contiene los valores de tu aplicación web.

## Configurar quién administra los comentarios

1. En Firebase Console, abre **Authentication → Users** y pulsa **Add user** para crear tu cuenta administradora con tu correo y una contraseña segura.
2. En la web, abre **Comentarios** e inicia sesión con ese correo y contraseña.
3. En Firebase Console → **Authentication → Users**, copia el **UID** de esa cuenta.
3. En el repositorio, abre `firestore.rules` y sustituye `UID_DEL_ADMIN` por ese UID.
4. Copia el contenido actualizado de `firestore.rules` en **Firestore Database → Rules** en Firebase Console y pulsa **Publish**.

No compartas tu UID públicamente si no es necesario. Nunca pongas tu contraseña ni claves privadas en el repositorio ni las compartas.

## Cómo funcionan los comentarios

- Cualquier visitante puede enviar un comentario (máximo 1000 caracteres).
- Los comentarios nuevos quedan privados con `public: false`.
- Solo el administrador identificado por su UID puede ver todos los comentarios, aprobarlos, retirar su publicación o eliminarlos.
- Los visitantes solo pueden leer comentarios aprobados.
- El contenido se muestra usando `textContent`, no como HTML.

## Importante

Este sistema usa Firestore y Firebase Authentication, sin Cloud Functions, Cloud Build ni plan Blaze. El despliegue de reglas se hace desde Firebase Console; no hace falta usar CLI ni GitHub Actions.

Como los envíos son públicos, pueden recibir spam. Las reglas limitan tamaño y campos, pero no sustituyen un sistema antispam ni Firebase App Check.
