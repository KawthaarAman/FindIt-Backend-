const router = require("express").Router()

const verifyToken = require("../middleware/verifyToken")
const claimController = require("../controllers/claim.controller")

// Get all claims
router.get("/", verifyToken, claimController.getAllClaims)

// Get one claim
router.get("/:id", verifyToken, claimController.getClaimById)

// Create a claim
router.post("/", verifyToken, claimController.createClaim)

// Accept or reject a claim
router.put("/:id", verifyToken, claimController.updateClaimStatus)

// Delete a claim
router.delete("/:id", verifyToken, claimController.deleteClaim)

module.exports = router
