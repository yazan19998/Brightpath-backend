
require('dotenv').config()

const express = require('express')
const path = require('path')
const { MongoClient, ObjectId } = require('mongodb')

const app = express()
const PORT = process.env.PORT || 3000

// --------------------------------------------------
// 1. CORS - Allow our Vue website to connect
// --------------------------------------------------



const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://localhost:4173',
  'https://yazan19998.github.io'
]



app.use((req, res, next) => {
  const origin = req.headers.origin

  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, OPTIONS'
    )
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type'
    )
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204)
  }

  next()
})

// Allow Express to read JSON request bodies
app.use(express.json())

app.use(
  '/images',
  express.static(path.join(__dirname, 'public', 'images'))
)


// Allow browsers to access lesson images
app.use(
  '/images',
  express.static(path.join(__dirname, 'public', 'images'))
)


// --------------------------------------------------
// 2. Logger middleware
// --------------------------------------------------

app.use((req, res, next) => {
  console.log(req.method, req.url)
  next()
})

// --------------------------------------------------
// 3. Home route - Test the API
// --------------------------------------------------

app.get('/', (req, res) => {
  res.send('BrightPath Academy API is running!')
})

// --------------------------------------------------
// 4. GET - Retrieve all lessons
// --------------------------------------------------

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

// --------------------------------------------------
// 5. POST - Save booking and update lesson spaces
// --------------------------------------------------

app.post('/orders', async (req, res) => {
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

  // Validate customer information
  if (
    typeof name !== 'string' ||
    !/^[A-Za-z ]+$/.test(name.trim()) ||
    typeof phone !== 'string' ||
    !/^[0-9]+$/.test(phone.trim())
  ) {
    return res.status(400).json({
      message: 'Invalid customer information'
    })
  }

  // Validate selected lessons
  if (
    !Array.isArray(lessonIDs) ||
    lessonIDs.length === 0 ||
    !lessonIDs.every(id =>
      typeof id === 'string' &&
      /^[a-f0-9]{24}$/i.test(id)
    ) ||
    !Number.isInteger(numberOfSpaces) ||
    numberOfSpaces !== lessonIDs.length
  ) {
    return res.status(400).json({
      message: 'Invalid lesson information'
    })
  }

  const db = app.locals.db
  const client = app.locals.client

  // Start a MongoDB session
  const session = client.startSession()

  try {
    // Transaction: update spaces and save the order together
    const insertedId = await session.withTransaction(
      async () => {

        // Reduce available spaces for each selected lesson
        for (const lessonId of lessonIDs) {
          const result = await db
            .collection('lesson')
            .updateOne(
              {
                _id: new ObjectId(lessonId),
                space: { $gt: 0 }
              },
              {
                $inc: { space: -1 }
              },
              { session }
            )

          // Stop the booking if a lesson is full
          if (result.modifiedCount !== 1) {
            throw new Error('LESSON_UNAVAILABLE')
          }
        }

        // Create the customer order document
        const order = {
          name: name.trim(),
          phone: phone.trim(),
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

        // Save the order to MongoDB
        const result = await db
          .collection('order')
          .insertOne(order, { session })

        return result.insertedId
      }
    )

    // Booking completed successfully
    res.status(201).json({
      message: 'Booking confirmed successfully',
      insertedId
    })

  } catch (error) {
    console.error('Error saving booking:', error.message)

    // Lesson has no available spaces
    if (error.message === 'LESSON_UNAVAILABLE') {
      return res.status(409).json({
        message: 'One or more lessons are fully booked'
      })
    }

    // Other database errors
    res.status(500).json({
      message: 'Failed to save booking'
    })

  } finally {
    await session.endSession()
  }
})

// --------------------------------------------------
// 6. PUT - Update lesson information
// --------------------------------------------------

app.put('/lessons/:id', async (req, res) => {
  try {
    const lessonId = req.params.id

    // Check the MongoDB document ID
    if (!/^[a-f0-9]{24}$/i.test(lessonId)) {
      return res.status(400).json({
        message: 'Invalid lesson ID'
      })
    }

    // Fields that are allowed to be updated
    const allowedFields = [
      'topic',
      'location',
      'price',
      'space',
      'icon'
    ]

    const updates = req.body

    // Check the update information
    if (
      !updates ||
      typeof updates !== 'object' ||
      Array.isArray(updates) ||
      Object.keys(updates).length === 0 ||
      Object.keys(updates).some(
        field => !allowedFields.includes(field)
      )
    ) {
      return res.status(400).json({
        message: 'Invalid lesson update'
      })
    }

    // Validate price and space
    if (
      ('space' in updates &&
        (!Number.isInteger(updates.space) ||
         updates.space < 0)) ||
      ('price' in updates &&
        (typeof updates.price !== 'number' ||
         !Number.isFinite(updates.price) ||
         updates.price < 0))
    ) {
      return res.status(400).json({
        message: 'Invalid price or space value'
      })
    }

    // Update the selected lesson in MongoDB
    const result = await app.locals.db
      .collection('lesson')
      .updateOne(
        {
          _id: new ObjectId(lessonId)
        },
        {
          $set: updates
        }
      )

    // Check whether the lesson exists
    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: 'Lesson not found'
      })
    }

    res.json({
      message: 'Lesson updated successfully',
      modifiedCount: result.modifiedCount
    })

  } catch (error) {
    console.error('Error updating lesson:', error.message)

    res.status(500).json({
      message: 'Failed to update lesson'
    })
  }
})

// --------------------------------------------------
// 7. Connect to MongoDB and start the server
// --------------------------------------------------

const uri = process.env.MONGODB_URI

async function startServer() {
  if (!uri) {
    console.error('MONGODB_URI is missing from .env')
    return
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000
  })

  try {
    // Connect to MongoDB Atlas
    await client.connect()

    // Test the connection
    await client.db('admin').command({ ping: 1 })

    console.log('Connected successfully to MongoDB')

    // Select the Brightpath database
    const db = client.db('Brightpath')

    // Make the database available to our routes
    app.locals.db = db

    // Make the MongoDB client available for transactions
    app.locals.client = client

    // Start Express
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })

  } catch (error) {
    console.error('MongoDB connection failed:', error.message)

    await client.close()
  }
}

// Start the application
startServer()
