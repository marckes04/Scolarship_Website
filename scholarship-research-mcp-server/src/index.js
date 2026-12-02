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

// 2. Obtener becas guardadas junto con sus notas de investigación
app.get("/api/researcher/saved", async (req, res) => {
  try {
    const saved = await SavedScholarship.find({ researcherId: "default" })
      .populate("scholarship")
      .lean();

    const withNotes = await Promise.all(
      saved.map(async (item) => {
        const notes = await ResearchNote.find({
          researcherId: "default",
          scholarship: item.scholarship?._id,
        }).lean();
        return { ...item, notes };
      })
    );

    res.json(withNotes);
  } catch (error) {
    res.status(500).json({ error: error.message });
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