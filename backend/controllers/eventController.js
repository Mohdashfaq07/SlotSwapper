import Event from "../models/Event.js";
export const createEvent = async (req, res) => {
  const { title, startTime, endTime } = req.body;
  try {
    const event = await Event.create({ title, startTime, endTime, userId: req.user._id });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ userId: req.user._id }).sort({ startTime: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const updateEvent = async (req, res) => {
  const { id } = req.params;
  try {
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.userId.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not authorized" });
    Object.assign(event, req.body);
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const deleteEvent = async (req, res) => {
  const { id } = req.params;
  try {
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.userId.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not authorized" });
    await event.remove();
    res.json({ message: "Event removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
