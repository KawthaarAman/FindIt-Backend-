const Claim = require("../models/Claim")
const Item = require("../models/Item")

// Get claims related to the logged-in user
async function getAllClaims(req, res) {
  try {
    const userItems = await Item.find({
      user: req.user._id
    }).select("_id")

    const itemIds = userItems.map((item) => item._id)

    const claims = await Claim.find({
      $or: [
        { requester: req.user._id },
        { item: { $in: itemIds } }
      ]
    })
      .populate("item")
      .populate("requester", "username")
      .sort({ createdAt: -1 })

    return res.status(200).json(claims)
  } catch (err) {
    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Get one claim
async function getClaimById(req, res) {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate("item")
      .populate("requester", "username")

    if (!claim) {
      return res.status(404).json({
        message: "Claim not found."
      })
    }

    const isRequester =
      claim.requester._id.toString() === req.user._id.toString()

    const isItemOwner =
      claim.item &&
      claim.item.user.toString() === req.user._id.toString()

    if (!isRequester && !isItemOwner) {
      return res.status(403).json({
        message: "You are not allowed to view this claim."
      })
    }

    return res.status(200).json(claim)
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Invalid claim ID."
      })
    }

    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Create a claim
async function createClaim(req, res) {
  try {
    const { item, message } = req.body

    if (!item || !message || !message.trim()) {
      return res.status(400).json({
        message: "Item and message are required."
      })
    }

    const foundItem = await Item.findById(item)

    if (!foundItem) {
      return res.status(404).json({
        message: "Item not found."
      })
    }

    if (foundItem.type !== "Found") {
      return res.status(400).json({
        message: "You can only claim found items."
      })
    }

    if (foundItem.status !== "Open") {
      return res.status(400).json({
        message: "This item is no longer available for claims."
      })
    }

    if (foundItem.user.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot claim your own item."
      })
    }

    const existingClaim = await Claim.findOne({
      item,
      requester: req.user._id
    })

    if (existingClaim) {
      return res.status(409).json({
        message: "You have already submitted a claim for this item."
      })
    }

    const claim = await Claim.create({
      item,
      requester: req.user._id,
      message: message.trim()
    })

    return res.status(201).json(claim)
  } catch (err) {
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

// Accept or reject a claim
async function updateClaimStatus(req, res) {
  try {
    const { status } = req.body

    if (!["Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Accepted or Rejected."
      })
    }

    const claim = await Claim.findById(req.params.id)
      .populate("item")

    if (!claim) {
      return res.status(404).json({
        message: "Claim not found."
      })
    }

    if (!claim.item) {
      return res.status(404).json({
        message: "The claimed item no longer exists."
      })
    }

    if (claim.item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to review this claim."
      })
    }

    if (claim.status !== "Pending") {
      return res.status(400).json({
        message: "This claim has already been reviewed."
      })
    }

    if (claim.item.status !== "Open") {
      return res.status(400).json({
        message: "This item is no longer available."
      })
    }

    claim.status = status
    await claim.save()

    if (status === "Accepted") {
      claim.item.status = "Returned"
      await claim.item.save()

      await Claim.updateMany(
        {
          item: claim.item._id,
          _id: { $ne: claim._id },
          status: "Pending"
        },
        {
          status: "Rejected"
        }
      )
    }

    return res.status(200).json({
      message: `Claim ${status.toLowerCase()} successfully.`,
      claim
    })
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Invalid claim ID."
      })
    }

    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Delete a claim
async function deleteClaim(req, res) {
  try {
    const claim = await Claim.findById(req.params.id)

    if (!claim) {
      return res.status(404).json({
        message: "Claim not found."
      })
    }

    const isRequester =
      claim.requester.toString() === req.user._id.toString()

    const item = await Item.findById(claim.item)

    const isItemOwner =
      item &&
      item.user.toString() === req.user._id.toString()

    if (!isRequester && !isItemOwner) {
      return res.status(403).json({
        message: "You are not allowed to delete this claim."
      })
    }

    if (claim.status !== "Pending") {
      return res.status(400).json({
        message: "Only pending claims can be deleted."
      })
    }

    await Claim.findByIdAndDelete(req.params.id)

    return res.status(200).json({
      message: "Claim deleted successfully."
    })
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Invalid claim ID."
      })
    }

    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

module.exports = {
  getAllClaims,
  getClaimById,
  createClaim,
  updateClaimStatus,
  deleteClaim
}
