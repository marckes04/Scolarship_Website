import express from "express";
import cors from "cors";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { config } from "./config.js";
import { connectDatabase } from "./db.js";
import { createScholarshipMcpServer } from "./mcp/server.js";
import {
  searchScholarships,
  createScholarship,
  listSavedWithNotes,
  upsertSavedScholarship,
  updateSavedById,
  deleteSavedById,
  addResearchNote,
  deleteResearchNoteById,
} from "./services/scholarshipService.js";

const app = express();

app.use(cors());
app.use(express.json());

// --- REST API ROUTES FOR REACT FRONTEND ---

app.get("/api/scholarships", async (req, res) => {
  try {
    const scholarships = await searchScholarships({ ...req.query, limit: 100 });
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/scholarships", async (req, res) => {
  try {
    const scholarship = await createScholarship(req.body);
    res.status(201).json(scholarship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/researcher/saved", async (req, res) => {
  try {
    const withNotes = await listSavedWithNotes("default");
    res.json(withNotes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/researcher/saved", async (req, res) => {
  try {
    const { scholarshipId, priority = "medium", status = "saved" } = req.body;
    const saved = await upsertSavedScholarship({
      scholarshipId,
      priority,
      status,
      researcherId: "default",
    });
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.patch("/api/researcher/saved/:id", async (req, res) => {
  try {
    const updated = await updateSavedById(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/researcher/saved/:id", async (req, res) => {
  try {
    await deleteSavedById(req.params.id);
    res.json({ deleted: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/researcher/notes", async (req, res) => {
  try {
    const { scholarshipId, body } = req.body;
    const note = await addResearchNote({
      scholarshipId,
      body,
      researcherId: "default",
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/researcher/notes/:id", async (req, res) => {
  try {
    await deleteResearchNoteById(req.params.id);
    res.json({ deleted: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// --- MCP ROUTES (SSE) FOR CLINE / AI CLIENTS ---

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

// --- SERVER STARTUP ---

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