# S15 - Chat en Tiempo Real con Socket.IO y Next.js

Proyecto simple y funcional de **chat en tiempo real** desarrollado con **Node.js**, **Express**, **Socket.IO** y **Next.js**.

---

## Características

- Comunicación en tiempo real entre usuarios.
- Múltiples salas de chat (creación y entrada dinámica).
- Indicador de usuarios conectados.
- Notificaciones del sistema ("usuario se unió/salió").
- Indicador de quién está escribiendo.
- Interfaz moderna y responsiva con diseño degradado.
- Arquitectura separada (Backend / Frontend).

---

## Tecnologías utilizadas

### Backend:
- Node.js
- Express
- Socket.IO
- CORS

### Frontend:
- Next.js (React)
- Socket.IO Client

---

##  Instalación y ejecución

###  Clonar el repositorio
```bash
git clone https://github.com/usuario/chat-realtime.git
cd chat-realtime
```
### Instalar dependencias del servidor 
```bash
cd server 
npm install
```
### Iniciar el servidor
```bash 
node server.js o npm run dev
El servidor escuchará en: http://localhost:4000
```

### Instalar dependecias del cliente
```bash 
cd ../client
npm install
```
### Inciar el Frontend
```bash 
npm run dev
```
Abrir en el navegador: http://localhost:3000