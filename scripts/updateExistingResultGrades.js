import mongoose from "mongoose";
import dotenv from "dotenv";
import Result from "../models/resultModel.js";
import SubjectResult from "../models/subjectResultModel.js";

dotenv.config();

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error("MONGO_URI is not set in environment variables.");
  process.exit(1);
}

const computeGrade = (total) => {
  const pct = Number.isFinite(Number(total)) ? (Number(total) / 100) * 100 : 0;
  if (pct >= 85) return { grade: "A", remark: "EXCELLENT" };
  if (pct >= 70) return { grade: "B", remark: "VERY GOOD" };
  if (pct >= 60) return { grade: "C", remark: "GOOD" };
  if (pct >= 50) return { grade: "D", remark: "AVERAGE" };
  if (pct >= 40) return { grade: "E", remark: "FAIR" };
  return { grade: "F", remark: "POOR" };
};

const getSubjectTotal = (subject) => {
  const storedTotal = Number(subject.total);
  if (Number.isFinite(storedTotal) && storedTotal > 0) return storedTotal;

  return ["hwk", "cf", "ca1", "ca2", "exam"]
    .reduce((sum, field) => sum + (Number(subject[field]) || 0), 0);
};

const run = async () => {
  try {
    await mongoose.connect(uri, { autoIndex: false });
    console.log("Connected to MongoDB");

    let standaloneUpdated = 0;
    const subjectResults = await SubjectResult.find({}).lean();

    for (const subjectResult of subjectResults) {
      const total = getSubjectTotal(subjectResult);
      const grading = computeGrade(total);

      await SubjectResult.updateOne(
        { _id: subjectResult._id },
        { $set: { total, grade: grading.grade, remark: grading.remark } }
      );
      standaloneUpdated += 1;
    }

    let resultDocumentsUpdated = 0;
    const results = await Result.find({}).lean();

    for (const result of results) {
      const subjects = (result.subjects || []).map((subject) => {
        const total = getSubjectTotal(subject);
        const grading = computeGrade(total);
        return { ...subject, total, grade: grading.grade, remark: grading.remark };
      });

      const totalScore = subjects.reduce((sum, subject) => sum + Number(subject.total || 0), 0);
      const average = subjects.length ? totalScore / subjects.length : 0;

      await Result.updateOne(
        { _id: result._id },
        {
          $set: {
            subjects,
            totalScore,
            average: Number(average.toFixed(2)),
            resultStatus: average >= 40 ? "Pass" : "Fail",
          },
        }
      );
      resultDocumentsUpdated += 1;
    }

    console.log(`Updated ${standaloneUpdated} subject result records.`);
    console.log(`Updated ${resultDocumentsUpdated} uploaded result documents.`);
    console.log("Existing result grading update complete.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Existing result grading update failed:", error);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

run();
