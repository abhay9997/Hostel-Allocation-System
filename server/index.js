import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const roomSchema = new mongoose.Schema({
    roomNo: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true },
    hasAC: { type: Boolean, required: true },
    hasAttachedWashroom: { type: Boolean, required: true }
});

const Room = mongoose.model('Room', roomSchema);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error(err));

// Get all rooms
app.get('/api/rooms', async (req, res) => {
    const rooms = await Room.find();
    res.json(rooms);
});

// Add a new room
app.post('/api/rooms', async (req, res) => {
    try {
        const room = new Room(req.body);
        await room.save();
        res.status(201).json(room);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// TODO: Add endpoints for allocation logic if needed

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
