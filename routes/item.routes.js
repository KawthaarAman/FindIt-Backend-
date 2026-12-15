const router = require("express").Router()

const verifyToken = require("../middleware/verifyToken")
const upload = require("../middleware/upload")
const itemController = require("../controllers/item.controller")

// Get all items
router.get("/", itemController.getAllItems)

// Get one item
router.get("/:id", itemController.getItemById)

// Create item
router.post("/", verifyToken, upload.single("image"), itemController.createItem)

// Update item
router.put("/:id", verifyToken, upload.single("image"), itemController.updateItem)

// Delete item
router.delete("/:id", verifyToken, itemController.deleteItem)

module.exports = router
