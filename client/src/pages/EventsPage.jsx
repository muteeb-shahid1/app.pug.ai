import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useNavigate } from 'react-router-dom';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      const snapshot = await getDocs(collection(db, 'events'));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(data);
    };

    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white px-6 py-8">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-400 mb-4 underline"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-6">Upcoming Events</h1>

      {events.length === 0 ? (
        <p className="text-gray-400">No events found.</p>
      ) : (
        <div className="space-y-6">
          {events.map((event) => (
            <div key={event.id} className="bg-[#1e1f2a] p-4 rounded-lg">
              <h2 className="text-lg font-semibold">{event.name}</h2>
              <p className="text-sm text-gray-400 mb-1">{event.date}</p>
              <p className="text-sm">{event.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventsPage;
