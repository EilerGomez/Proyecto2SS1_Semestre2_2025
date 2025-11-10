import mongoose from "mongoose";

/**
 * Conecta a MongoDB usando la URI del archivo .env
 * Muestra mensajes claros de conexión y maneja errores comunes.
 */
export async function conectarMongo(uri) {
    try {
        if (!uri) {
            console.error("❌ No se proporcionó la variable MONGO_URI en el archivo .env");
            process.exit(1);
        }

        mongoose.set("strictQuery", true); // evita advertencias de query estricta

        await mongoose.connect(uri, {
            maxPoolSize: 10,           // número de conexiones simultáneas
            serverSelectionTimeoutMS: 5000, // timeout al intentar conectar
        });

        const dbName = mongoose.connection.name || "(desconocida)";
        console.log(`✅ Conectado a MongoDB Atlas (Base de datos: ${dbName})`);

        // Escuchar eventos del estado de conexión
        mongoose.connection.on("disconnected", () => {
            console.warn("⚠️ Se perdió la conexión con MongoDB");
        });

        mongoose.connection.on("reconnected", () => {
            console.log("🔁 Reconexion exitosa con MongoDB");
        });
    } catch (err) {
        console.error("🚨 Error al conectar con MongoDB Atlas:");
        console.error(err.message);
        process.exit(1);
    }
}
