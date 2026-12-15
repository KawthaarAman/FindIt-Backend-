const Item = require("../models/Item")

// Get all items
async function getAllItems(req, res) {
  try {
    const items = await Item.find()
      .populate("user", "username")
      .sort({ createdAt: -1 })

    return res.status(200).json(items)
  } catch (err) {
    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Get one item
async function getItemById(req, res) {
  try {
    const item = await Item.findById(req.params.id)
      .populate("user", "username")

    if (!item) {
      return res.status(404).json({
        message: "Item not found."
      })
    }

    return res.status(200).json(item)
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Invalid item ID."
      })
    }

    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Create item
async function createItem(req, res) {
  try {
    const {
      title,
      description,
      category,
      location,
      date,
      type
    } = req.body

    const item = await Item.create({
      title,
      description,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : "",
      category,
      location,
      date,
      type,
      user: req.user._id,
      status: "Open"
    })

    return res.status(201).json(item)
  } catch (err) {
    console.error(err)

    if (req.file) {
      const fs = require("fs")
      const path = require("path")
      fs.unlink(path.join(__dirname, "../uploads", req.file.filename), () => {})
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message
      })
    }

    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Update item
async function updateItem(req, res) {
  try {
    const item = await Item.findById(req.params.id)

    if (!item) {
      if (req.file) {
        const fs = require("fs")
        const path = require("path")
        fs.unlink(path.join(__dirname, "../uploads", req.file.filename), () => {})
      }

      return res.status(404).json({
        message: "Item not found."
      })
    }

    if (item.user.toString() !== req.user._id.toString()) {
      if (req.file) {
        const fs = require("fs")
        const path = require("path")
        fs.unlink(path.join(__dirname, "../uploads", req.file.filename), () => {})
      }

      return res.status(403).json({
        message: "You are not allowed to update this item."
      })
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "location",
      "date",
      "type"
    ]

    const updates = {}

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    if (req.file) {
      updates.imageUrl = `/uploads/${req.file.filename}`
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )

    return res.status(200).json(updatedItem)
  } catch (err) {
    if (req.file) {
      const fs = require("fs")
      const path = require("path")
      fs.unlink(path.join(__dirname, "../uploads", req.file.filename), () => {})
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Invalid item ID."
      })
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message
      })
    }

    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Delete item
async function deleteItem(req, res) {
  try {
    const item = await Item.findById(req.params.id)

    if (!item) {
      return res.status(404).json({
        message: "Item not found."
      })
    }

    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to delete this item."
      })
    }

    await Item.findByIdAndDelete(req.params.id)

    return res.status(200).json({
      message: "Item deleted successfully."
    })
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Invalid item ID."
      })
    }

    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
}
