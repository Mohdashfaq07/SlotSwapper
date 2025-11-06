import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Requests() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/swaps/my-requests", {
        headers: { Authorization: "Bearer " + token },
      });
      setIncoming(res.data.incoming);
      setOutgoing(res.data.outgoing);
      setLoading(false);
    } catch (e) {
      setLoading(false);
      console.error(e);
    }
  };

  const respond = async (id, accept) => {
    try {
      await axios.post(
        "/api/swaps/respond/" + id,
        { accept },
        { headers: { Authorization: "Bearer " + token } }
      );
      alert(`Request ${accept ? "accepted" : "rejected"} successfully.`);
      await fetchRequests();
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-blue-600 mb-6">
          Swap Requests
        </h2>

        {loading ? (
          <p className="text-gray-500 text-center">Loading requests...</p>
        ) : (
          <>
            {/* Incoming Requests */}
            <section className="mb-10">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">
                Incoming Requests
              </h3>
              {incoming.length === 0 ? (
                <p className="text-gray-500">No incoming requests yet.</p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {incoming.map((s) => (
                    <div
                      key={s._id}
                      className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition"
                    >
                      <h4 className="font-semibold text-lg text-gray-800 mb-2">
                        {s.requester.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-1">
                        Offered slot:{" "}
                        <span className="font-medium">
                          {s.mySlot.title}
                        </span>
                      </p>
                      <p className="text-sm text-gray-600 mb-1">
                        Requested your:{" "}
                        <span className="font-medium">
                          {s.theirSlot.title}
                        </span>
                      </p>
                      <p
                        className={`mt-2 text-xs inline-block font-semibold px-2 py-1 rounded-full ${
                          s.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-700"
                            : s.status === "ACCEPTED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        Status: {s.status}
                      </p>

                      {s.status === "PENDING" && (
                        <div className="flex justify-between mt-4 gap-2">
                          <button
                            onClick={() => respond(s._id, true)}
                            className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => respond(s._id, false)}
                            className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Outgoing Requests */}
            <section>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">
                Outgoing Requests
              </h3>
              {outgoing.length === 0 ? (
                <p className="text-gray-500">No outgoing requests yet.</p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {outgoing.map((s) => (
                    <div
                      key={s._id}
                      className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition"
                    >
                      <h4 className="font-semibold text-lg text-gray-800 mb-2">
                        To: {s.receiver.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-1">
                        Their slot:{" "}
                        <span className="font-medium">
                          {s.theirSlot.title}
                        </span>
                      </p>
                      <p className="text-sm text-gray-600 mb-1">
                        Your offer:{" "}
                        <span className="font-medium">{s.mySlot.title}</span>
                      </p>
                      <p
                        className={`mt-2 text-xs inline-block font-semibold px-2 py-1 rounded-full ${
                          s.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-700"
                            : s.status === "ACCEPTED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        Status: {s.status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
