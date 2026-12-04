
require('dotenv').config()

const express = require('express')
const { MongoClient } = require('mongodb')

const app = express()
const PORT = process.env.PORT || 3000

// Read our MongoDB connection string
const uri = process.env.MONGODB_URI

// Allow JSON requests
app.use(express.json())

// Logger middleware
app.use((req, res, next) => {
  console.log(req.method, req.url)
  next()
})

// Test API route
app.get('/', (req, res) => {
  res.send('BrightPath Academy API is running!')
})

// Connect to MongoDB before starting the server
async function startServer() {
  if (!uri) {
    console.error('MONGODB_URI is missing from .env')
    return
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000
  })

  try {
    await client.connect()
    await client.db('admin').command({ ping: 1 })

    console.log('Connected successfully to MongoDB')

    // Select our database
    const db = client.db('brightpath')

    // We'll use this for our lesson API next
    app.locals.db = db

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })

  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    await client.close()
  }
}

startServer()
