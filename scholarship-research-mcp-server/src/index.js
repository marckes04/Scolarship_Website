import express from "express";
import cors from "cors";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { config } from "./config.js";
import { connectDatabase } from "./db.js";
import { createScholarshipMcpServer } from "./mcp/server.js";
import { Scholarship } from "./models/Scholarship.js";
import { SavedScholarship } from "./models/savedScolarship.js";
import { ResearchNote } from "./models/researchNote.js";

const app = express();

app.use(cors());
app.use(express.json());

// --- RUTAS REST PARA EL FRONTEND EN REACT ---

// 1. Obtener todo el catálogo de becas
app.get("/api/scholarships", async (req, res) => {
  try {
    const scholarships = await Scholarship.find({}).sort({ createdAt: -1 });
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Crear una nueva beca manualmente
app.post("/api/scholarships", async (req, res) => {
  try {
    const scholarship = await Scholarship.create(req.body);
    res.status(201).json(scholarship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 3. Obtener becas guardadas junto con sus notas de investigación
app.get("/api/researcher/saved", async (req, res) => {
  try {
    const saved = await SavedScholarship.find({ researcherId: "default" })
      .populate("scholarship")
      .sort({ updatedAt: -1 })
      .lean();

    const withNotes = await Promise.all(
      saved.map(async (item) => {
        const notes = await ResearchNote.find({
          researcherId: "default",
          scholarship: item.scholarship?._id,
        })
          .sort({ createdAt: -1 })
          .lean();
        return { ...item, notes };
      })
    );

    res.json(withNotes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Guardar una beca en seguimiento (o actualizar si ya existe)
app.post("/api/researcher/saved", async (req, res) => {
  try {
    const { scholarshipId, priority = "medium", status = "saved" } = req.body;
    const saved = await SavedScholarship.findOneAndUpdate(
      { researcherId: "default", scholarship: scholarshipId },
      { priority, status },
      { new: true, upsert: true }
    );
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 5. Actualizar prioridad o estado de una beca guardada
app.patch("/api/researcher/saved/:id", async (req, res) => {
  try {
    const { priority, status } = req.body;
    const updated = await SavedScholarship.findByIdAndUpdate(
      req.params.id,
      { ...(priority && { priority }), ...(status && { status }) },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 6. Eliminar una beca del seguimiento
app.delete("/api/researcher/saved/:id", async (req, res) => {
  try {
    await SavedScholarship.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 7. Agregar una nota de investigación manual
app.post("/api/researcher/notes", async (req, res) => {
  try {
    const { scholarshipId, body } = req.body;
    const note = await ResearchNote.create({
      researcherId: "default",
      scholarship: scholarshipId,
      body,
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 8. Eliminar una nota de investigación
app.delete("/api/researcher/notes/:id", async (req, res) => {
  try {
    await ResearchNote.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// --- RUTAS MCP (SSE) PARA CLINE / CLIENTES IA ---

const transports = new Map();

app.get("/sse", async (req, res) => {
  const transport = new SSEServerTransport("/messages", res);
  transports.set(transport.sessionId, transport);

  const mcpServer = createScholarshipMcpServer();

  res.on("close", () => {
    transports.delete(transport.sessionId);
  });

  await mcpServer.connect(transport);
});

app.post("/messages", async (req, res) => {
  const sessionId = req.query.sessionId;
  const transport = transports.get(sessionId);

  if (!transport) {
    return res.status(404).send("Session not found");
  }

  await transport.handlePostMessage(req, res, req.body);
});

// --- ARRANQUE DEL SERVIDOR ---

async function startServer() {
  try {
    await connectDatabase();
    app.listen(config.port, config.host, () => {
      console.log(`MCP server running at http://${config.host}:${config.port}`);
      console.log(`SSE endpoint: http://${config.host}:${config.port}/sse`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();