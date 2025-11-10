import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";

export function usarSesion(app) {
  const mongoUri = process.env.MONGO_URI;
  const secret = process.env.SESSION_SECRET || "dev_secret";

  if (!mongoUri) {
    console.error("❌ Falta MONGO_URI en .env");
    // Evita crashear: usa MemoryStore temporalmente
    app.use(session({
      name: process.env.COOKIE_NAME || "sid",
      secret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 1000 * 60 * 60 * 8
      }
    }));
    return;
  }

  app.set("trust proxy", 1); // si usas proxy/https

  app.use(session({
    name: process.env.COOKIE_NAME || "sid",
    secret,
    resave: false,
    saveUninitialized: false,
    // 👇 usa la conexión de mongoose cuando esté lista
    store: MongoStore.create({
      clientPromise: mongoose.connection.asPromise().then(conn => conn.getClient()),
      // opcional: dbName: "disasters"  // si quieres forzar un nombre
      // stringify: false
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,           // en producción con HTTPS: true
      maxAge: 1000 * 60 * 60 * 8
    }
  }));
}
