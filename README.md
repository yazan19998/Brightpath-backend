# BrightPath Academy — Backend

## Project Overview

This is the backend for my BrightPath Academy after-school lesson booking website, developed for CST3144 Full Stack Development coursework.

The backend is built using Node.js and Express.js. It connects to MongoDB Atlas to store lesson information and customer bookings.

The frontend communicates with the backend through HTTP requests using the Fetch API.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- MongoDB Native Node.js Driver
- JavaScript
- dotenv
- Render
- Postman

## Main Features

- Retrieves lesson information from MongoDB.
- Saves customer bookings to the database.
- Automatically reduces available lesson spaces after a successful booking.
- Prevents bookings when lessons are fully booked.
- Uses MongoDB transactions to save bookings and update availability together.
- Allows lesson information to be updated using a PUT request.
- Validates booking details and lesson IDs.
- Logs incoming HTTP requests.
- Serves lesson images using Express static middleware.
- Allows the frontend to communicate with the backend using CORS.

## Project Links

**Backend GitHub Repository:**  
https://github.com/yazan19998/Brightpath-backend

**Frontend GitHub Repository:**  
https://github.com/yazan19998/Brightpath-frontend

**Live Website:**  
https://yazan19998.github.io/Brightpath-frontend/

**Live Backend API:**  
https://brightpath-api-m00944544.onrender.com

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Checks whether the API is running |
| GET | `/lessons` | Retrieves lessons from MongoDB |
| POST | `/orders` | Creates a booking and reduces lesson availability |
| PUT | `/lessons/:id` | Updates information for a selected lesson |
| GET | `/images/filename.svg` | Serves lesson images |

### GET /lessons

Retrieves the lessons stored in the `lesson` collection.

Each lesson contains information such as its topic, location, price, available spaces, and icon.

### POST /orders

Receives booking information from the frontend.

The request includes the customer's details, selected lesson IDs, and number of spaces being booked.

The backend checks the booking information and available spaces before saving the order.

MongoDB transactions are used so that the order and availability changes are saved together.

### PUT /lessons/:id

Updates a selected lesson using its MongoDB document ID.

The endpoint supports updating the lesson topic, location, price, available spaces, and icon.

## MongoDB Database

The MongoDB database is named `Brightpath`.

It contains two collections:

**lesson**

Stores information about the 10 after-school lessons, including:

- `topic`
- `location`
- `price`
- `space`
- `icon`

**order**

Stores customer booking information, including:

- Customer name and contact details
- Student information
- Selected lesson IDs
- Number of spaces booked
- Booking creation date

## Running the Backend Locally

Node.js and npm must be installed.

First, clone or download the backend repository and open it in VS Code.

Install the required dependencies:

```bash
npm install
```

Create a `.env` file in the backend project folder and add your own MongoDB Atlas connection string:

```env
MONGODB_URI=your_mongodb_connection_string
```

The MongoDB Atlas network access settings must allow the connection.

Start the server:

```bash
npm start
```

The server runs on port 3000 by default, unless a different port is provided through the environment.

You can test the API locally at:

`http://localhost:3000/lessons`

The `.env` file contains private connection details and must not be uploaded to GitHub or included in the coursework submission.

## Deployment

The backend is deployed as a Web Service on Render.

Render runs the Express application using the start command configured in `package.json`.

The `MONGODB_URI` connection string is configured as an environment variable in Render.

## Testing

The API endpoints were tested using Postman.

MongoDB Compass was used to check that orders were saved correctly and lesson availability changed after bookings.

The deployed API was also tested through the live website.

## Coursework

CST3144 — Full Stack Development

This backend was developed for a coursework demonstration using sample lessons and test booking data.