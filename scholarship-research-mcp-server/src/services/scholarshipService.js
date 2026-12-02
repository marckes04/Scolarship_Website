import { Scholarship } from "../models/Scholarship.js";
import { SavedScholarship } from "../models/savedScolarship.js";
import { ResearchNote } from "../models/researchNote.js";

export async function searchScholarships({
  query,
  educationLevel,
  fieldOfStudy,
  minAmount,
  urgentWithinDays,
  limit = 20,
} = {}) {
  const filter = {};

  if (query && query.trim()) {
    const regex = new RegExp(query.trim(), "i");
    filter.$or = [
      { title: regex },
      { provider: regex },
      { description: regex },
      { fieldsOfStudy: regex },
    ];
  }

  if (educationLevel) {
    filter.educationLevels = { $regex: new RegExp(educationLevel, "i") };
  }

  if (fieldOfStudy) {
    filter.fieldsOfStudy = { $regex: new RegExp(fieldOfStudy, "i") };
  }

  if (minAmount) {
    filter.amountMax = { $gte: Number(minAmount) };
  }

  if (urgentWithinDays) {
    const now = new Date();
    const cutoff = new Date(now.getTime() + Number(urgentWithinDays) * 24 * 60 * 60 * 1000);
    filter.deadline = { $gte: now, $lte: cutoff };
  }

  return Scholarship.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
}

export async function createScholarship(data) {
  return Scholarship.create(data);
}

export async function listSavedWithNotes(researcherId = "default") {
  const saved = await SavedScholarship.find({ researcherId })
    .populate("scholarship")
    .sort({ updatedAt: -1 })
    .lean();

  return Promise.all(
    saved.map(async (item) => {
      const notes = await ResearchNote.find({
        researcherId,
        scholarship: item.scholarship?._id,
      })
        .sort({ createdAt: -1 })
        .lean();
      return { ...item, notes };
    })
  );
}

export async function upsertSavedScholarship({
  scholarshipId,
  priority = "medium",
  status = "saved",
  researcherId = "default",
}) {
  return SavedScholarship.findOneAndUpdate(
    { researcherId, scholarship: scholarshipId },
    {
      $set: {
        researcherId,
        scholarship: scholarshipId,
        ...(priority && { priority }),
        ...(status && { status }),
      },
    },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
  );
}

export async function updateSavedById(id, { priority, status }) {
  return SavedScholarship.findByIdAndUpdate(
    id,
    {
      ...(priority && { priority }),
      ...(status && { status }),
    },
    { returnDocument: "after" }
  );
}

export async function deleteSavedById(id) {
  return SavedScholarship.findByIdAndDelete(id);
}

export async function addResearchNote({ scholarshipId, body, researcherId = "default" }) {
  return ResearchNote.create({
    researcherId,
    scholarship: scholarshipId,
    body,
  });
}

export async function listResearchNotes({ scholarshipId, researcherId }) {
  const filter = { scholarship: scholarshipId };
  if (researcherId) filter.researcherId = researcherId;
  return ResearchNote.find(filter).sort({ createdAt: -1 }).lean();
}

export async function deleteResearchNoteById(id) {
  return ResearchNote.findByIdAndDelete(id);
}