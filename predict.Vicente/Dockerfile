# Imagen base con Node 22 (lightweight)
FROM node:22-slim

# Directorio de trabajo dentro del contenedor
WORKDIR /usr/src/app

# Copiamos primero manifestos para cachear dependencias
COPY package*.json ./

# Instalamos dependencias de producción
RUN npm ci --omit=dev

# Copiamos el resto del código (incluye /model_tfjs_graph)
COPY . .

# El servicio escucha en 3002
EXPOSE 3002

# Comando de arranque
CMD ["node", "server.js"]
