import express from "express";
import { protectTeacher, protectAdminOrUser, restrictTo, subjectTeacherOnly } from "../middleware/authMiddleware.js";
import {
  uploadSubjectResult,
  getClassSubjectResults,
  getStudentSubjectResults,
  deleteSubjectResult,
} from "../controllers/subjectResultController.js";

const router = express.Router();

router.post("/",                          protectTeacher, restrictTo("subject_teacher", "teacher", "admin"), uploadSubjectResult);
router.get("/class",                      protectTeacher, subjectTeacherOnly, getClassSubjectResults);
router.get("/student/:studentId",         protectAdminOrUser, getStudentSubjectResults);
router.delete("/:id",                     protectTeacher, subjectTeacherOnly, deleteSubjectResult);

export default router;