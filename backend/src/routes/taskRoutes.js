const router = require("express").Router();
const requireAuth = require("../middleware/authMiddleware");
const controller = require("../controllers/taskController");

router.use(requireAuth);
router.get("/", controller.listTasks);
router.get("/:id", controller.getTask);
router.post("/", controller.createTask);
router.put("/:id", controller.updateTask);
router.patch("/:id", controller.updateTask);
router.delete("/:id", controller.deleteTask);
module.exports = router;
