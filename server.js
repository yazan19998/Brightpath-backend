
const express = require('express')

const app = express()
const PORT = process.env.PORT || 3000

// Allow our server to read JSON data
app.use(express.json())

// Logger middleware
app.use((req, res, next) => {
  console.log(req.method, req.url)
  next()
})

// Home route
app.get('/', (req, res) => {
  res.send('BrightPath Academy API is running!')
})

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
