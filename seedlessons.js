
require('dotenv').config()

const { MongoClient } = require('mongodb')

// Our 10 UAE lessons
const lessons = [
  {
    topic: 'Mathematics',
    location: 'Dubai Marina, Dubai',
    price: 180,
    space: 5,
    icon: '📐'
  },
  {
    topic: 'Science',
    location: 'Al Barsha, Dubai',
    price: 200,
    space: 5,
    icon: '🔬'
  },
  {
    topic: 'English',
    location: 'Al Majaz, Sharjah',
    price: 160,
    space: 5,
    icon: '📚'
  },
  {
    topic: 'Coding',
    location: 'Dubai Silicon Oasis, Dubai',
    price: 250,
    space: 5,
    icon: '💻'
  },
  {
    topic: 'Art & Design',
    location: 'Jumeirah, Dubai',
    price: 170,
    space: 5,
    icon: '🎨'
  },
  {
    topic: 'Music',
    location: 'Downtown Dubai',
    price: 220,
    space: 5,
    icon: '🎵'
  },
  {
    topic: 'Football',
    location: 'Mirdif, Dubai',
    price: 140,
    space: 5,
    icon: '⚽'
  },
  {
    topic: 'Robotics',
    location: 'Khalifa City, Abu Dhabi',
    price: 280,
    space: 5,
    icon: '🤖'
  },
  {
    topic: 'Drama',
    location: 'Al Nuaimiya, Ajman',
    price: 150,
    space: 5,
    icon: '🎭'
  },
  {
    topic: 'Creative Writing',
    location: 'Business Bay, Dubai',
    price: 160,
    space: 5,
    icon: '✍️'
  }
]

async function seedLessons() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is missing')
    return
  }

  const client = new MongoClient(process.env.MONGODB_URI)

  try {
    await client.connect()

    // Match the database name in Atlas
    const db = client.db('Brightpath')
    const collection = db.collection('lesson')

    for (const lesson of lessons) {
      await collection.updateOne(
        { topic: lesson.topic },
        {
          $set: {
            location: lesson.location,
            price: lesson.price,
            icon: lesson.icon
          },
          $setOnInsert: {
            topic: lesson.topic,
            space: lesson.space
          }
        },
        { upsert: true }
      )
    }

    console.log('UAE lessons saved successfully!')

    const count = await collection.countDocuments()
    console.log(`Total lesson documents: ${count}`)

  } catch (error) {
    console.error('Database error:', error.message)
  } finally {
    await client.close()
  }
}

seedLessons()
