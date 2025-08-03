import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome to EduSync Dashboard, Engineer Maxwell</h1>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>

      <div className="cards-container">
        <div className="card">
          <h3>Total Students</h3>
          <p>1,200</p>
        </div>
        <div className="card">
          <h3>Fees Collected</h3>
          <p>Ksh 2.5M</p>
        </div>
        <div className="card">
          <h3>Teachers</h3>
          <p>34</p>
        </div>
        <div className="card">
          <h3>Pending Tasks</h3>
          <p>7</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
