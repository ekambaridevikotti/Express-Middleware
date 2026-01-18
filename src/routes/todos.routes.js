import express from "express";
import fs from "fs";
import rateLimiter from "../middleware/rateLimiter.middleware.js";
import validateTodo from "../middleware/validateTodo.middleware.js";

const router = express.Router();
const dbPath = "./src/db.json";

const readDB = () => JSON.parse(fs.readFileSync(dbPath, "utf-8"));
const writeDB = (data) =>
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

/* CREATE TODO */
router.post("/add", validateTodo, (req, res) => {
  const data = readDB();
  const newTodo = {
    id: Date.now(),
    title: req.body.title,
    completed: false,
  };

  data.todos.push(newTodo);
  writeDB(data);

  res.status(201).json({ message: "Todo added", todo: newTodo });
});

/* GET ALL TODOS (RATE LIMITED) */
router.get("/", rateLimiter, (req, res) => {
  const data = readDB();
  res.json(data.todos);
});

/* GET SINGLE TODO */
router.get("/:todoId", (req, res) => {
  const data = readDB();
  const todo = data.todos.find(
    (t) => t.id === Number(req.params.todoId)
  );

  if (!todo) {
    return res.status(404).json({ error: "Todo not found" });
  }

  res.json(todo);
});

/* UPDATE TODO */
router.put("/update/:todoId", (req, res) => {
  const data = readDB();
  const index = data.todos.findIndex(
    (t) => t.id === Number(req.params.todoId)
  );

  if (index === -1) {
    return res.status(404).json({ error: "Todo not found" });
  }

  data.todos[index] = { ...data.todos[index], ...req.body };
  writeDB(data);

  res.json({ message: "Todo updated", todo: data.todos[index] });
});

/* DELETE TODO */
router.delete("/delete/:todoId", (req, res) => {
  const data = readDB();
  const filtered = data.todos.filter(
    (t) => t.id !== Number(req.params.todoId)
  );

  if (filtered.length === data.todos.length) {
    return res.status(404).json({ error: "Todo not found" });
  }

  data.todos = filtered;
  writeDB(data);

  res.json({ message: "Todo deleted" });
});

export default router;
