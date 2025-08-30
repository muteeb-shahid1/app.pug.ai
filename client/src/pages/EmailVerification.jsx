import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { applyActionCode } from 'firebase/auth';
import { auth } from '../firebase';

const EmailVerification = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    const oobCode = searchParams.get('oobCode');
    if (oobCode) {
      applyActionCode(auth, oobCode)
        .then(() => setStatus('success'))
        .catch(() => setStatus('error'));
    }
  }, [searchParams]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #fdf6f0 0%, #fae7d6 50%, #f7e3d6 100%)",
      }}
    >
      <h2 className="text-3xl font-extrabold mb-2 text-black">PUG.ai</h2>
      <h1 className="text-2xl font-bold mb-6 text-black">Verify Your Email</h1>
      <div
        className="p-6 rounded-xl shadow-lg w-full max-w-md"
        style={{
          background: "rgba(255, 255, 255, 0.7)",
          boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        {status === 'pending' && (
          <p className="text-gray-700 mb-4">Verifying your email...</p>
        )}
        {status === 'success' && (
          <>
            <p className="text-green-600 font-semibold mb-4">Your email has been verified!</p>
            <button
              className="w-full bg-gray-300 text-black font-semibold py-3 rounded-full text-center transition-colors duration-200 hover:bg-gray-700 hover:text-white"
              onClick={() => navigate('/login')}
            >
              Continue to Login
            </button>
          </>
        )}
        {status === 'error' && (
          <p className="text-red-500 font-semibold mb-4">Invalid or expired verification link.</p>
        )}
      </div>
    </div>
  );
};

export default EmailVerification;