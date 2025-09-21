import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import VoteComponent from '../components/VoteComponent';

const ProblemList = () => {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cityFilter, setCityFilter] = useState('my-city');

  useEffect(() => {
    fetchProblems();
  }, [cityFilter, user]);

  const fetchProblems = async () => {
    try {
      let url = '/api/problems';
      
      // Apply city filtering based on user selection
      if (cityFilter === 'my-city' && user?.city) {
        url += `?city_filter=${encodeURIComponent(user.city)}`;
      } else if (cityFilter !== 'all') {
        url += `?city_filter=${encodeURIComponent(cityFilter)}`;
      }
      
      const response = await axios.get(url);
      setProblems(response.data);
    } catch (error) {
      setError('Failed to fetch problems');
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': {
        color: 'bg-yellow-100 text-yellow-800',
        text: 'Pending'
      },
      'in_progress': {
        color: 'bg-blue-100 text-blue-800',
        text: 'In Progress'
      },
      'resolved': {
        color: 'bg-green-100 text-green-800',
        text: 'Resolved'
      },
      'rejected': {
        color: 'bg-red-100 text-red-800',
        text: 'Rejected'
      }
    };
    
    const config = statusConfig[status] || statusConfig['pending'];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Community Problems</h1>
            <p className="mt-2 text-sm text-gray-700">
              Report and track community issues in your area
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <a
              href="/problems/new"
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Report Problem
            </a>
          </div>
        </div>

        {/* City Filter */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <label htmlFor="city-filter" className="text-sm font-medium text-gray-700">
              Filter by location:
            </label>
            <select
              id="city-filter"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="block w-48 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="my-city">My City ({user?.city || 'Not set'})</option>
              <option value="all">All Cities</option>
            </select>
            <span className="text-sm text-gray-500">
              Showing {problems.length} problem{problems.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {problems.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No problems reported</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by reporting a community problem.</p>
            <div className="mt-6">
              <a
                href="/problems/new"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Report Problem
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {problems.map((problem) => (
              <div key={problem.problem_id} className="bg-white overflow-hidden shadow rounded-lg">
                {problem.img && (
                  <div className="h-48 w-full">
                    <img
                      className="h-full w-full object-cover"
                      src={problem.img}
                      alt="Problem"
                    />
                  </div>
                )}
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {problem.city}
                      </span>
                      {getStatusBadge(problem.status)}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDate(problem.created_at)}
                    </span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {problem.location}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {problem.description}
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xs text-gray-500">
                      ID: #{problem.problem_id}
                    </span>
                    <a
                      href={`/problems/${problem.problem_id}`}
                      className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                    >
                      View Details →
                    </a>
                  </div>
                </div>
                
                {/* Vote Component at Bottom */}
                <VoteComponent 
                  problemId={problem.problem_id} 
                  initialScore={problem.vote_score || 0}
                  size="small"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemList;
