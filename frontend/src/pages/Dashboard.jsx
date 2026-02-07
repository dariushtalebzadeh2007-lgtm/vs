import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    } else if (hour < 18) {
      return 'Good afternoon';
    } else {
      return 'Good evening';
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h1>Study Planner</h1>
        <button onClick={handleLogout}>Logout</button>
      </nav>
      <main className="dashboard-content">
        <h2>{getGreeting()}, {user?.name}!</h2>
        <p>Dashboard is loading...</p>
      </main>
    </div>
  );
}
