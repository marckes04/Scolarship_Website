import { z } from "zod";
import {
  searchScholarships,
  createScholarship,
  upsertSavedScholarship,
  addResearchNote,
  listSavedWithNotes,
  listResearchNotes,
} from "../services/scholarshipService.js";

export function registerTools(server) {
  // 1. Search scholarships with flexible keyword, level, amount, and deadline filters
  server.tool(
    "search_scholarships",
    "Search available scholarships by keyword, education level, field of study, minimum amount, or upcoming deadline.",
    {
      query: z.string().optional().describe("Keywords to search in title, provider, or description"),
      educationLevel: z.string().optional().describe("e.g. undergraduate, master, phd"),
      fieldOfStudy: z.string().optional().describe("e.g. computer science, engineering, AI"),
      minAmount: z.number().optional().describe("Minimum award amount in USD"),
      urgentWithinDays: z
        .number()
        .optional()
        .describe("Only return scholarships with deadlines within N days"),
    },
    async (params) => {
      const results = await searchScholarships({ ...params, limit: 15 });
      return {
        content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      };
    }
  );

  // 2. Register a newly discovered scholarship into MongoDB
  server.tool(
    "create_scholarship",
    "Add a new scholarship opportunity to the MongoDB catalog so it appears in the research dashboard.",
    {
      title: z.string().describe("Official scholarship title"),
      provider: z.string().describe("Sponsoring organization or university"),
      description: z.string().describe("Summary of eligibility and benefits"),
      amountMin: z.number().optional().describe("Minimum award value"),
      amountMax: z.number().optional().describe("Maximum award value"),
      currency: z.string().optional().describe("Currency code, defaults to USD"),
      deadline: z.string().optional().describe("ISO 8601 deadline date string, if applicable"),
      rolling: z.boolean().optional().describe("True if accepted on a rolling basis"),
      educationLevels: z
        .array(z.string())
        .optional()
        .describe("e.g. ['undergraduate', 'master', 'phd']"),
      fieldsOfStudy: z.array(z.string()).optional().describe("e.g. ['computer science', 'AI']"),
      gpaMinimum: z.number().optional().describe("Minimum GPA on a 4.0 scale"),
      applicationUrl: z.string().url().describe("Direct URL to the scholarship application"),
    },
    async (data) => {
      const created = await createScholarship({
        ...data,
        currency: data.currency ?? "USD",
        deadline: data.deadline ? new Date(data.deadline) : null,
      });
      return {
        content: [{ type: "text", text: JSON.stringify(created, null, 2) }],
      };
    }
  );

  // 3. Save or update priority/status of a scholarship
  server.tool(
    "save_scholarship",
    "Save a scholarship to the researcher's tracking list or update its priority and application status.",
    {
      scholarshipId: z.string().describe("The MongoDB _id of the scholarship"),
      priority: z
        .enum(["low", "medium", "high"])
        .optional()
        .describe("Priority level (low, medium, high). Defaults to medium."),
      status: z
        .enum(["saved", "applying", "submitted", "won", "rejected"])
        .optional()
        .describe("Application status. Defaults to saved."),
      researcherId: z.string().optional().describe("Researcher id. Defaults to 'default'."),
    },
    async ({ scholarshipId, priority, status, researcherId }) => {
      const saved = await upsertSavedScholarship({
        scholarshipId,
        priority: priority ?? "medium",
        status: status ?? "saved",
        researcherId: researcherId ?? "default",
      });
      return {
        content: [{ type: "text", text: JSON.stringify(saved, null, 2) }],
      };
    }
  );

  // 4. Add a research note
  server.tool(
    "add_research_note",
    "Attach an investigation or eligibility note to a scholarship.",
    {
      scholarshipId: z.string().describe("The MongoDB _id of the scholarship"),
      body: z.string().describe("The note content"),
      researcherId: z.string().optional().describe("Researcher id. Defaults to 'default'."),
    },
    async ({ scholarshipId, body, researcherId }) => {
      const note = await addResearchNote({
        scholarshipId,
        body,
        researcherId: researcherId ?? "default",
      });
      return {
        content: [{ type: "text", text: JSON.stringify(note, null, 2) }],
      };
    }
  );

  // 5. List saved scholarships with full details & notes
  server.tool(
    "list_saved_scholarships",
    "List all saved scholarships along with their full details, status, priority, and attached notes.",
    {
      researcherId: z.string().optional().describe("Researcher id. Defaults to 'default'."),
    },
    async ({ researcherId }) => {
      const saved = await listSavedWithNotes(researcherId ?? "default");
      return {
        content: [{ type: "text", text: JSON.stringify(saved, null, 2) }],
      };
    }
  );

  // 6. List research notes for a specific scholarship
  server.tool(
    "list_research_notes",
    "List all research notes associated with a specific scholarship.",
    {
      scholarshipId: z.string().describe("The MongoDB _id of the scholarship"),
      researcherId: z.string().optional().describe("Researcher id. Defaults to 'default'."),
    },
    async ({ scholarshipId, researcherId }) => {
      const notes = await listResearchNotes({ scholarshipId, researcherId });
      return {
        content: [{ type: "text", text: JSON.stringify(notes, null, 2) }],
      };
    }
  );
}