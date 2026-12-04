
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


app.get('/lessons', async (req, res) => {
  try {
    const lessons = await app.locals.db
      .collection('lesson')
      .find({})
      .toArray()

    res.json(lessons)
  } catch (error) {
    console.error('Error loading lessons:', error.message)

    res.status(500).json({
      message: 'Failed to load lessons'
    })
  }
})


 // POST - Save a customer booking
app.post('/orders', async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      address,
      city,
      postcode,
      country,
      studentName,
      lessonIDs,
      numberOfSpaces
    } = req.body

    // Validate the required information
    if (
      typeof name !== 'string' ||
      !/^[A-Za-z ]+$/.test(name.trim()) ||
      typeof phone !== 'string' ||
      !/^[0-9]+$/.test(phone) ||
      !Array.isArray(lessonIDs) ||
      lessonIDs.length === 0 ||
      !lessonIDs.every(id => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id)) ||
      !Number.isInteger(numberOfSpaces) ||
      numberOfSpaces !== lessonIDs.length
    ) {
      return res.status(400).json({
        message: 'Invalid booking information'
      })
    }

    // Create the order document
    const order = {
      name: name.trim(),
      phone,
      email,
      address,
      city,
      postcode,
      country,
      studentName,
      lessonIDs,
      numberOfSpaces,
      createdAt: new Date()
    }

    // Save to MongoDB
    const result = await app.locals.db
      .collection('order')
      .insertOne(order)

    // Return confirmation
    res.status(201).json({
      message: 'Order saved successfully',
      insertedId: result.insertedId
    })

  } catch (error) {
    console.error('Error saving order:', error.message)

    res.status(500).json({
      message: 'Failed to save order'
    })
  }
})



 // Save a new customer order
app.post('/orders', async (req, res) => {
  try {
    const { name, phone, lessonIDs, numberOfSpaces } = req.body

    // Check that the required information is valid
    if (
      typeof name !== 'string' ||
      !/^[A-Za-z ]+$/.test(name.trim()) ||
      typeof phone !== 'string' ||
      !/^[0-9]+$/.test(phone) ||
      !Array.isArray(lessonIDs) ||
      lessonIDs.length === 0 ||
      !lessonIDs.every(id => typeof id === 'string') ||
      !Number.isInteger(numberOfSpaces) ||
      numberOfSpaces !== lessonIDs.length
    ) {
      return res.status(400).json({
        message: 'Invalid order details'
      })
    }

    // Create the order document
    const order = {
      ...req.body,
      name: name.trim(),
      phone,
      lessonIDs,
      numberOfSpaces,
      createdAt: new Date()
    }

    // Save the order to MongoDB
    const result = await app.locals.db
      .collection('order')
      .insertOne(order)

    res.status(201).json({
      message: 'Order saved successfully',
      insertedId: result.insertedId
    })

  } catch (error) {
    console.error('Error saving order:', error.message)

    res.status(500).json({
      message: 'Failed to save order'
    })
  }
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
    const db = client.db('Brightpath')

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
