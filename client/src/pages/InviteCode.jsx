import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const InviteCode = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleContinue = (e) => {
    e.preventDefault();
    if (code.trim().toLowerCase() === 'approach2025') {
      navigate('/signup'); // or next screen
    } else {
      setError('Invalid invite code. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-6">Enter Your Invite Code</h1>
      <form onSubmit={handleContinue} className="w-full max-w-md bg-gray-900 p-6 rounded-lg flex flex-col gap-4">
        <input
          type="text"
          autoComplete="off"
          placeholder="Invite Code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="bg-black border border-gray-600 px-4 py-2 rounded"
        />

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          className="bg-white text-black py-2 rounded-full font-semibold"
        >
          Continue
        </button>
      </form>
    </div>
  );
};

export default InviteCode;
