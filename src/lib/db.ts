import mysql from "mysql2/promise";

// Reuse one pool across dev hot reloads instead of leaking a new pool per reload.
const globalForDb = globalThis as unknown as { dbPool?: mysql.Pool };

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}.`);
  }
  return value;
};

export const getDb = (): mysql.Pool => {
  if (!globalForDb.dbPool) {
    globalForDb.dbPool = mysql.createPool({
      host: requireEnv("DB_HOST"),
      port: Number(process.env.DB_PORT ?? 3306),
      user: requireEnv("DB_USER"),
      password: requireEnv("DB_PASSWORD"),
      database: requireEnv("DB_NAME"),
      charset: "utf8mb4",
      connectionLimit: 5,
      decimalNumbers: true,
    });
  }
  return globalForDb.dbPool;
};
