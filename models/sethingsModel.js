import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
  schoolName:  { type: String, default: "Royal Gem Schools" },
  tagline:     { type: String, default: "Nurturing to Flourish" },
  email:       { type: String },
  phone:       { type: String },
  address:     { type: String },
  address2:    { type: String },
  website:     { type: String },
  logo:        { type: String, default: "" },
  ikoroduLogo: { type: String, default: "" },
  stampSignature: { type: String, default: "" },
  session:     { type: String, default: "2024/2025" },
  currentTerm: { type: String, default: "1st Term" },
  admissionTerm1Opens: { type: String, default: "" },
  admissionTerm1Closes: { type: String, default: "" },
  admissionTerm2Opens: { type: String, default: "" },
  admissionTerm2Closes: { type: String, default: "" },
  admissionResumptionDate: { type: String, default: "" },
  notifications: {
    resultUploaded: { type: Boolean, default: true },
    newStudent:     { type: Boolean, default: true },
    newTeacher:     { type: Boolean, default: false },
    systemAlert:    { type: Boolean, default: true },
    emailNotif:     { type: Boolean, default: false },
  },
}, { timestamps: true });

export default mongoose.model("Settings", settingsSchema);