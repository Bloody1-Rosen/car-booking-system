const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from current directory
app.use(express.static(path.join(__dirname)));

// Mock real-time data: car availability
let carAvailability = {
  "Compact": 5,
  "Economy Sedan": 3,
  "SUV": 2,
  "Luxury Sedan": 1,
  "Van": 4,
  "Sports Car": 0
};

// API endpoint to get car availability
app.get('/api/availability', (req, res) => {
  res.json(carAvailability);
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected');

  // Send initial availability
  socket.emit('availabilityUpdate', carAvailability);

  // Simulate real-time updates every 10 seconds
  const interval = setInterval(() => {
    // Randomly update availability
    const cars = Object.keys(carAvailability);
    const randomCar = cars[Math.floor(Math.random() * cars.length)];
    carAvailability[randomCar] = Math.max(0, carAvailability[randomCar] + (Math.random() > 0.5 ? 1 : -1));

    // Emit update to all clients
    io.emit('availabilityUpdate', carAvailability);
  }, 10000);

  socket.on('disconnect', () => {
    console.log('A user disconnected');
    clearInterval(interval);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
