import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Marketplace() {
  const [slots, setSlots] = useState([]);
  const [mySlots, setMySlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const [swappable, my] = await Promise.all([
        axios.get("/api/swaps/swappable", {
          headers: { Authorization: "Bearer " + token },
        }),
        axios.get("/api/events", {
          headers: { Authorization: "Bearer " + token },
        }),
      ]);
      setSlots(swappable.data);
      setMySlots(my.data.filter((m) => m.status === "SWAPPABLE"));
      setLoading(false);
    } catch (e) {
      setLoading(false);
      console.error(e);
    }
  };

  const requestSwap = async (theirId, myId) => {
    if (!myId) return alert("Please select one of your swappable slots!");
    try {
      await axios.post(
        "/api/swaps/request",
        { theirSlotId: theirId, mySlotId: myId },
        { headers: { Authorization: "Bearer " + token } }
      );
      alert("Swap request sent!");
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-blue-600 mb-6">
          SlotSwapper Marketplace
        </h2>
        <p className="text-gray-600 mb-8">
          Browse available slots from other users and propose swaps using your
          own available time slots.
        </p>

        {loading ? (
          <p className="text-gray-500 text-center">Loading available slots...</p>
        ) : slots.length === 0 ? (
          <p className="text-gray-500 text-center">
            No swappable slots available right now.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((s) => (
              <div
                key={s._id}
                className="bg-white border border-gray-100 shadow-sm rounded-xl p-5 hover:shadow-md transition"
              >
                <h4 className="text-lg font-semibold text-gray-800">
                  {s.title}
                </h4>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(s.startTime).toLocaleString()} →{" "}
                  {new Date(s.endTime).toLocaleString()}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Posted by <span className="font-semibold">{s.userId.name}</span>
                </p>

                <div className="mt-4">
                  <label className="block text-sm text-gray-700 mb-1">
                    Offer one of your swappable slots:
                  </label>
                  <select
                    id={`sel-${s._id}`}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select your slot</option>
                    {mySlots.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.title} ({new Date(m.startTime).toLocaleString()})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      const sel = document.getElementById(`sel-${s._id}`);
                      if (sel) requestSwap(s._id, sel.value);
                    }}
                    className="mt-3 w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    Request Swap
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
