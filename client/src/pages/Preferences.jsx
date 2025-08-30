import { useState } from 'react';
import { updateDoc, doc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useNavigate } from 'react-router-dom';

const vibesList = [
  'Founder', 'Creative', 'Healer', 'Adventurer', 'Techie', 'Artist',
  'Foodie', 'Activist', 'Minimalist', 'Philosopher', 'Explorer',
  'Dreamer', 'Wellness', 'Music Lover'
];

const Preferences = () => {
  const [selectedVibes, setSelectedVibes] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const toggleVibe = (vibe) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe)
        ? prev.filter((v) => v !== vibe)
        : prev.length < 5
          ? [...prev, vibe]
          : prev
    );
  };

  const handleNext = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    if (selectedVibes.length < 3) {
      setError('Please select at least 3 vibes.');
      return;
    }

    try {
      await updateDoc(doc(db, 'profiles', uid), {
        vibes: selectedVibes,
        status: {
          accountCreated: true,
          inviteCodeVerified: true,
          profileCompleted: true,
          underReview: true,
          approved: false
        }
      });
      navigate('/profile-status');
    } catch (err) {
      console.error('Error updating preferences:', err);
      setError('Failed to save preferences.');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="bg-[#0e1320] p-6 rounded-xl w-full max-w-md text-center">
        <h2 className="text-sm text-gray-400 mb-1">Hello, There</h2>
        <h1 className="text-xl font-bold mb-6">Welcome Back!</h1>

        <div className="text-left mb-4">
          <p className="font-semibold">What’s your vibe?</p>
          <p className="text-sm text-gray-400 mb-4">Pick 3 – 5 tags that describe your energy</p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {vibesList.map((vibe) => (
            <button
              key={vibe}
              onClick={() => toggleVibe(vibe)}
              className={`px-4 py-2 rounded-full border text-sm ${selectedVibes.includes(vibe) ? 'bg-white text-black' : 'border-white text-white'}`}
            >
              {vibe}
            </button>
          ))}
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <button
          onClick={handleNext}
          className="w-full bg-white text-black font-semibold py-3 rounded-full hover:bg-gray-200"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Preferences;
