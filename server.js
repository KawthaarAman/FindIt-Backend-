const express = require("express")
const app = express()
const dotenv = require("dotenv").config()
const morgan = require("morgan")
const cors = require("cors")
const connectToDB = require("./config/db.js")

// Routes Import
const authRoutes = require("./routes/auth.routes")
const itemRoutes = require("./routes/item.routes")
const claimRoutes = require("./routes/claim.routes")

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
)

app.use(express.json())
app.use("/uploads", express.static("uploads"))
app.use(morgan("dev"))

// Routes
app.use("/auth", authRoutes)
app.use("/items", itemRoutes)
app.use("/claims", claimRoutes)

// Connect to database and listen on port 3000
async function startServer() {
  const PORT = process.env.PORT || 3000

  await connectToDB()

  app.listen(PORT, () => {
    console.log(`App is running on port ${PORT}`)
  })
}

startServer()
