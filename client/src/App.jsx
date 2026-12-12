import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import DueToday from './pages/DueToday';

// Layout shared by every page: header + navigation, then the current page.
export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Intern<span>Track</span>
        </h1>
        <nav>
          <NavLink to="/" end>
            All applications
          </NavLink>
          <NavLink to="/due">Due today</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/due" element={<DueToday />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}
