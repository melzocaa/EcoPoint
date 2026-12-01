
import "dotenv/config";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import { criarApi } from "./src/app.js";

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",").map(x => x.trim()) || true }));
app.use(express.json({ limit: "1mb" }));

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) {
  console.error("Configure SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY.");
}
const supabase = url && anonKey && serviceKey ? {
  auth: createClient(url, anonKey, { auth: { persistSession: false } }),
  admin: createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
} : null;

app.get("/", (_req, res) => res.json({ nome: "EcoPoint API", status: "online", versao: "1.0.0" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", supabase: !!supabase }));
app.use("/api", (req, res, next) => {
  if (!supabase) return res.status(500).json({ erro: "Backend sem configuração do Supabase." });
  next();
});
app.use("/api", criarApi({ supabase }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor." });
});

const port = process.env.PORT || 3000;
if (process.env.VERCEL !== "1") app.listen(port, () => console.log(`EcoPoint API em http://localhost:${port}`));
export default app;
