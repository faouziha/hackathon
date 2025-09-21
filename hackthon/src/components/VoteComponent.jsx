import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const VoteComponent = ({ problemId, initialScore = 0, size = 'normal' }) => {
  const { isAuthenticated } = useAuth();
  const [userVote, setUserVote] = useState(null);
  const [voteScore, setVoteScore] = useState(initialScore);
  const [upvotes, setUpvotes] = useState(0);
  const [downvotes, setDownvotes] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      fetchUserVote();
    }
    fetchVoteCounts();
  }, [problemId]);

  const fetchUserVote = async () => {
    try {
      const response = await axios.get(`/api/votes/${problemId}/user`);
      setUserVote(response.data.vote_type);
    } catch (error) {
      console.error('Error fetching user vote:', error);
    }
  };

  const fetchVoteCounts = async () => {
    try {
      const response = await axios.get(`/api/votes/${problemId}/counts`);
      setVoteScore(response.data.score);
      setUpvotes(response.data.upvotes);
      setDownvotes(response.data.downvotes);
    } catch (error) {
      console.error('Error fetching vote counts:', error);
    }
  };

  const handleVote = async (voteType) => {
    if (!isAuthenticated()) {
      alert('Please log in to vote');
      return;
    }

    setLoading(true);
    try {
      if (userVote === voteType) {
        // Remove vote if clicking the same vote type
        await axios.delete(`/api/votes/${problemId}`);
        setUserVote(null);
      } else {
        // Add or update vote
        await axios.post(`/api/votes/${problemId}`, { vote_type: voteType });
        setUserVote(voteType);
      }
      
      // Refresh vote counts
      await fetchVoteCounts();
    } catch (error) {
      console.error('Error voting:', error);
      alert('Failed to vote. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getArrowClasses = (voteType) => {
    const baseClasses = size === 'small' 
      ? 'w-4 h-4 cursor-pointer transition-colors duration-200' 
      : 'w-6 h-6 cursor-pointer transition-colors duration-200';
    
    if (loading) return `${baseClasses} text-gray-300`;
    
    if (userVote === voteType) {
      return `${baseClasses} ${voteType === 'upvote' ? 'text-orange-500 hover:text-orange-600' : 'text-blue-500 hover:text-blue-600'}`;
    }
    
    return `${baseClasses} text-gray-400 hover:text-gray-600`;
  };

  const getScoreClasses = () => {
    const baseClasses = size === 'small' 
      ? 'text-sm font-semibold my-1' 
      : 'text-base font-semibold my-2';
    
    if (voteScore > 0) return `${baseClasses} text-orange-600`;
    if (voteScore < 0) return `${baseClasses} text-blue-600`;
    return `${baseClasses} text-gray-600`;
  };

  return (
    <div className="flex items-center justify-center space-x-6 py-3 bg-gray-50 border-t border-gray-200">
      {/* Upvote Section */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => handleVote('upvote')}
          disabled={loading}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 ${
            userVote === 'upvote' 
              ? 'bg-orange-100 text-orange-700 shadow-sm' 
              : 'hover:bg-gray-100 text-gray-600 hover:text-orange-600'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          title="Upvote - This problem is important"
        >
          <svg
            className={`${size === 'small' ? 'w-4 h-4' : 'w-5 h-5'} transition-colors duration-200`}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 4l8 8H4z" />
          </svg>
          <span className={`${size === 'small' ? 'text-sm' : 'text-base'} font-semibold`}>
            {upvotes}
          </span>
        </button>
      </div>

      {/* Net Score */}
      <div className="flex flex-col items-center">
        <span className="text-xs text-gray-500 uppercase tracking-wide">Score</span>
        <span className={`${size === 'small' ? 'text-lg' : 'text-xl'} font-bold ${
          voteScore > 0 ? 'text-green-600' : voteScore < 0 ? 'text-red-600' : 'text-gray-600'
        }`}>
          {voteScore > 0 ? '+' : ''}{voteScore}
        </span>
      </div>

      {/* Downvote Section */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => handleVote('downvote')}
          disabled={loading}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 ${
            userVote === 'downvote' 
              ? 'bg-blue-100 text-blue-700 shadow-sm' 
              : 'hover:bg-gray-100 text-gray-600 hover:text-blue-600'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          title="Downvote - This problem is not important"
        >
          <svg
            className={`${size === 'small' ? 'w-4 h-4' : 'w-5 h-5'} transition-colors duration-200`}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 20l-8-8h16z" />
          </svg>
          <span className={`${size === 'small' ? 'text-sm' : 'text-base'} font-semibold`}>
            {downvotes}
          </span>
        </button>
      </div>
    </div>
  );
};

export default VoteComponent;
