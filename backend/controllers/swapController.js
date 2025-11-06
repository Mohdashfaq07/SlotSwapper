import Event from "../models/Event.js";
import SwapRequest from "../models/SwapRequest.js";
export const getSwappableSlots = async (req, res) => {
  try {
    const slots = await Event.find({ status: "SWAPPABLE", userId: { $ne: req.user._id } }).populate("userId", "name email");
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const createSwapRequest = async (req, res) => {
  const { mySlotId, theirSlotId } = req.body;
  try {
    const mySlot = await Event.findById(mySlotId);
    const theirSlot = await Event.findById(theirSlotId);
    if (!mySlot || !theirSlot) return res.status(404).json({ message: "Slot not found" });
    if (mySlot.userId.toString() !== req.user._id.toString()) return res.status(403).json({ message: "mySlot doesn't belong to you" });
    if (mySlot.status !== "SWAPPABLE" || theirSlot.status !== "SWAPPABLE") return res.status(400).json({ message: "Both slots must be SWAPPABLE" });
    if (theirSlot.userId.toString() === req.user._id.toString()) return res.status(400).json({ message: "Cannot request your own slot" });
    const swap = await SwapRequest.create({ requester: req.user._id, receiver: theirSlot.userId, mySlot: mySlot._id, theirSlot: theirSlot._id, status: "PENDING" });
    mySlot.status = "SWAP_PENDING";
    theirSlot.status = "SWAP_PENDING";
    await mySlot.save();
    await theirSlot.save();
    res.status(201).json(swap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const respondToSwap = async (req, res) => {
  const { id } = req.params;
  const { accept } = req.body;
  try {
    const swap = await SwapRequest.findById(id).populate("mySlot theirSlot requester receiver");
    if (!swap) return res.status(404).json({ message: "Swap request not found" });
    if (swap.receiver._id.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not authorized" });
    if (swap.status !== "PENDING") return res.status(400).json({ message: "Swap already handled" });
    const mySlot = await Event.findById(swap.mySlot._id);
    const theirSlot = await Event.findById(swap.theirSlot._id);
    if (accept) {
      const tmpOwner = mySlot.userId;
      mySlot.userId = theirSlot.userId;
      theirSlot.userId = tmpOwner;
      mySlot.status = "BUSY";
      theirSlot.status = "BUSY";
      swap.status = "ACCEPTED";
      await mySlot.save();
      await theirSlot.save();
      await swap.save();
      return res.json({ message: "Swap accepted", swap });
    } else {
      mySlot.status = "SWAPPABLE";
      theirSlot.status = "SWAPPABLE";
      swap.status = "REJECTED";
      await mySlot.save();
      await theirSlot.save();
      await swap.save();
      return res.json({ message: "Swap rejected", swap });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const getMySwapRequests = async (req, res) => {
  try {
    const incoming = await SwapRequest.find({ receiver: req.user._id }).populate("mySlot theirSlot requester receiver").sort({ createdAt: -1 });
    const outgoing = await SwapRequest.find({ requester: req.user._id }).populate("mySlot theirSlot requester receiver").sort({ createdAt: -1 });
    res.json({ incoming, outgoing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
