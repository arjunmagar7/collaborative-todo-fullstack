
const mongoose = require("mongoose");
const Task = require("../models/Task");

function validateTaskInput(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Request body must be a JSON object.";
  const allowed = ["title", "description", "isCompleted", "dueDate"];
  const keys = Object.keys(body);
  if (keys.some((key) => !allowed.includes(key))) return "Unexpected task field supplied.";
  if (!partial && (typeof body.title !== "string" || !body.title.trim())) return "Task title is required.";
  if (body.title !== undefined && (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 100)) return "Title must contain 1–100 characters.";
  if (body.description !== undefined && (typeof body.description !== "string" || body.description.length > 1000)) return "Description must be 1000 characters or fewer.";
  if (body.isCompleted !== undefined && typeof body.isCompleted !== "boolean") return "isCompleted must be true or false.";
  if (body.dueDate !== undefined && body.dueDate !== null) {
    if (typeof body.dueDate !== "string" || body.dueDate.trim() === "" || Number.isNaN(Date.parse(body.dueDate))) return "Due date must be a valid date string or null.";
  }
  if (partial && keys.length === 0) return "Provide at least one field to update.";
  return null;
}
function validId(id) { return mongoose.Types.ObjectId.isValid(id); }

async function listTasks(req, res, next) {
  try { return res.json(await Task.find({ user: req.userId }).sort({ createdAt: -1 })); }
  catch (error) { return next(error); }
}
async function getTask(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found." });
    return res.json(task);
  } catch (error) { return next(error); }
}
async function createTask(req, res, next) {
  try {
    const issue = validateTaskInput(req.body);
    if (issue) return res.status(400).json({ message: issue });
    const task = await Task.create({
      user: req.userId,
      title: req.body.title.trim(),
      description: (req.body.description || "").trim(),
      isCompleted: req.body.isCompleted ?? false,
      dueDate: req.body.dueDate || null
    });
    return res.status(201).json(task);
  } catch (error) { return next(error); }
}
async function updateTask(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const issue = validateTaskInput(req.body, req.method === "PATCH");
    if (issue) return res.status(400).json({ message: issue });
    const updates = { ...req.body };
    if (updates.title !== undefined) updates.title = updates.title.trim();
    if (updates.description !== undefined) updates.description = updates.description.trim();
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId }, { $set: updates },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    return res.json(task);
  } catch (error) { return next(error); }
}
async function deleteTask(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found." });
    return res.status(200).json({ message: "Task deleted successfully.", id: task._id });
  } catch (error) { return next(error); }
}
module.exports = { listTasks, getTask, createTask, updateTask, deleteTask };
