import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get("/api/events", {
        headers: { Authorization: "Bearer " + token },
      });
      setEvents(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const create = async () => {
    if (!title || !startTime || !endTime) {
      alert("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      await axios.post(
        "/api/events",
        { title, startTime, endTime },
        { headers: { Authorization: "Bearer " + token } }
      );
      await fetchEvents();
      setTitle("");
      setStartTime("");
      setEndTime("");
      setLoading(false);
    } catch (e) {
      setLoading(false);
      alert(e.response?.data?.message || e.message);
    }
  };

  const makeSwappable = async (id) => {
    try {
      await axios.put(
        "/api/events/" + id,
        { status: "SWAPPABLE" },
        { headers: { Authorization: "Bearer " + token } }
      );
      await fetchEvents();
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-blue-700 mb-6 text-center">
          My Events Dashboard
        </h2>

        {/* Create Event Form */}
        <div className="bg-gray-50 rounded-xl p-6 shadow-inner mb-8 transition hover:shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Create New Event
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Event Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={create}
              disabled={loading}
              className={`bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition ${
                loading ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Creating..." : "Create"}
            </button>
          </div>
        </div>

        {/* Events List */}
        <div>
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Your Events
          </h3>
          {events.length === 0 ? (
            <p className="text-gray-500 text-center py-6">
              No events created yet.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((ev) => (
                <div
                  key={ev._id}
                  className="bg-white border border-gray-100 rounded-xl p-5 shadow-md hover:shadow-lg transition transform hover:-translate-y-1"
                >
                  <h4 className="font-semibold text-lg text-gray-800">
                    {ev.title}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(ev.startTime).toLocaleString()} →{" "}
                    {new Date(ev.endTime).toLocaleString()}
                  </p>
                  <p
                    className={`mt-3 text-xs inline-block font-semibold px-3 py-1 rounded-full ${
                      ev.status === "SWAPPABLE"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {ev.status}
                  </p>
                  {ev.status === "BUSY" && (
                    <button
                      onClick={() => makeSwappable(ev._id)}
                      className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
                    >
                      Make Swappable
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
