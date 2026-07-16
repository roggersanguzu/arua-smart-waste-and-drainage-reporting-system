import { z } from "zod";

const serverEnvSchema = z.object({
  MONGODB_URI: z.string().min(1),
  MONGODB_DB_NAME: z.string().default("arua_smart_waste"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  CLOUDINARY_UPLOAD_FOLDER: z.string().default("arua-smart-city/reports"),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("7d"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Server configuration is incomplete: ${missing}`);
  }
  return parsed.data;
}

export function hasDatabaseConfig() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return false;
  if (/[<>]/.test(uri) || !/^mongodb(?:\+srv)?:\/\/[^\s/]+/i.test(uri)) return false;

  const authority = uri.replace(/^mongodb(?:\+srv)?:\/\//i, "").split(/[/?#]/, 1)[0];
  const credentials = authority.includes("@") ? authority.slice(0, authority.lastIndexOf("@")) : "";
  const [username = "", password = ""] = credentials.split(":", 2).map((value) => {
    try { return decodeURIComponent(value).toLowerCase(); } catch { return value.toLowerCase(); }
  });

  return !["username", "user"].includes(username) && !["password", "pass"].includes(password);
}

export function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim(),
  );
}
