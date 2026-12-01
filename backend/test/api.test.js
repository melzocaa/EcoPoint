import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import { criarApi } from "../src/app.js";

const tables = {
  perfis: [{ id: "user-1", nome: "Leticia", email: "leticia@example.com" }],
  materiais: [{ id: "organico", nome: "Organico" }],
  pontos_coleta: [{
    id: "ponto-1", nome: "Ecoponto", endereco: "Rua A", bairro: "Centro",
    cidade: "Sao Paulo", latitude: -23, longitude: -46, dias_semana: [1],
    hora_abertura: 8, hora_fechamento: 18, ativo: true
  }],
  ponto_materiais: [{ ponto_id: "ponto-1", material_id: "organico" }],
  pontos_favoritos: [],
  historico_descartes: []
};

class Query {
  constructor(table) {
    this.table = table;
    this.rows = tables[table] || [];
    this.filters = [];
  }

  select() { return this; }
  order() { return this; }
  eq(key, value) { this.filters.push(row => row[key] === value); return this; }
  in(key, values) { this.filters.push(row => values.includes(row[key])); return this; }
  insert(value) { this.operation = "insert"; this.value = value; return this; }
  upsert(value) { this.operation = "upsert"; this.value = value; return this; }
  delete() { this.operation = "delete"; return this; }

  get matchingRows() {
    return this.rows.filter(row => this.filters.every(filter => filter(row)));
  }

  result() {
    if (this.operation === "delete") {
      const deleted = this.matchingRows;
      this.rows.splice(0, this.rows.length, ...this.rows.filter(row => !deleted.includes(row)));
      return { data: null, error: null };
    }
    if (this.operation === "insert" || this.operation === "upsert") {
      const row = { id: 1, criado_em: "today", ...this.value };
      if (this.operation === "insert" || !this.rows.some(existing =>
        existing.usuario_id === row.usuario_id && existing.ponto_id === row.ponto_id)) {
        this.rows.push(row);
      }
      return { data: row, error: null };
    }
    return { data: this.matchingRows, error: null };
  }

  async maybeSingle() {
    const { data, error } = this.result();
    return { data: Array.isArray(data) ? data[0] || null : data, error };
  }

  async single() {
    const { data, error } = this.result();
    return { data: Array.isArray(data) ? data[0] || null : data, error };
  }

  then(resolve, reject) {
    return Promise.resolve(this.result()).then(resolve, reject);
  }
}

const supabase = {
  auth: {
    auth: {
      getUser: async token => ({
        data: { user: { id: "user-1", created_at: "today" } },
        error: token === "valid" ? null : new Error("Invalid token")
      })
    }
  },
  admin: { from: table => new Query(table) }
};

const app = express();
app.use(express.json());
app.use("/api", criarApi({ supabase }));
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

test("serves database-backed resources and protects user data", async () => {
  const anonymousProfile = await fetch(`${baseUrl}/perfis`);
  assert.equal(anonymousProfile.status, 401);

  const headers = { authorization: "Bearer valid" };
  const profile = await fetch(`${baseUrl}/perfis`, { headers });
  assert.equal(profile.status, 200);
  assert.equal((await profile.json()).usuario.id, "user-1");

  const materials = await fetch(`${baseUrl}/materiais`);
  assert.equal((await materials.json()).materiais[0].id, "organico");

  const points = await fetch(`${baseUrl}/pontos?material=organico`);
  assert.equal((await points.json()).pontos[0].materiais[0], "organico");

  const favorite = await fetch(`${baseUrl}/favoritos/ponto-1`, { method: "POST", headers });
  assert.equal(favorite.status, 201);

  const history = await fetch(`${baseUrl}/historico`, { headers });
  assert.equal(history.status, 200);

  const discard = await fetch(`${baseUrl}/historico`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ pontoId: "ponto-1", materiais: ["organico"] })
  });
  assert.equal(discard.status, 201);
});
