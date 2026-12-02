const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { Socket } = require("dgram");

const app = express();
app.use(cors());
app.get("/", (req, res) => {
  res.send("Server is up and running!");
});
const server = http.createServer(app);
const io = new Server(server,
    {
        cors:{
            origin: "*",
            methods: ["GET","POST"],
        }
    }
);

io.on("connection", (socket) => {
    socket.on("joinRoom", (roomId) => {
        socket.join(roomId);
        console.log(`Socket ${socket.id} joined room ${roomId}`);
    });
    
    
    socket.on("resetRace", (roomId) => {
        io.to(roomId).emit("resetRace");
    });
    socket.on("startRace", (roomId) => {
    let counter = 3;
    const interval = setInterval(() => {
        io.to(roomId).emit("countdown", counter);
        counter--;
        if (counter < 0) {
            clearInterval(interval);
            io.to(roomId).emit("raceStart");
        }
    }, 1000);
});

    socket.on("finishRace", ({ roomId, wpm }) => {
    io.to(roomId).emit("playerFinished", { id: socket.id, wpm });
});

    socket.on("progress", ({roomId, typed}) => {
        socket.to(roomId).emit("oppProgress", typed);
    });

    socket.on("disconnect", () => {
        console.log(`User Disconnected: ${socket.id}`);
    });
});

server.listen(3001, () => {
    console.log("Socket.IO server running on http://localhost:3001");
});

