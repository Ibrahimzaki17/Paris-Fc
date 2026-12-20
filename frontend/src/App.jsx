import './App.css'
import Header from './components/Header';
import { Routes, Route } from 'react-router';
import HomePage from './pages/Home/HomePage';
import AboutPage from './pages/AboutPage/AboutPage';
import PlayersPage from './pages/Players/PlayersPage';
import Footer from './components/Footer/Footer';
import Trophies from './pages/Trophies/Trophies';
import Contacts from './pages/Contacts/Contacts';
import Coach from './pages/Coach/Coach';
import Login from './pages/Login/Login';
import { useLocation } from 'react-router';
import PlayerDashboard from './pages/PlayerDashboardPage/PlayerDashboard';
import CoachDashboard from './pages/CoachDashboard/CoachDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import { AdminLayout } from './pages/Admin/AdminLayout';
import PlayerManagement from './pages/Admin/AdminPages/PlayerManagement'
import CoachManagement from './pages/Admin/AdminPages/CoachManagement';
import MatchManagement from './pages/Admin/AdminPages/MatchManagement';
import Dashboard from './pages/Admin/AdminPages/Dashboard';
import AnnouncementsManagement from './pages/Admin/AdminPages/AnnouncementsManagement';
import Messages from './pages/Admin/AdminPages/Messages';
import AdminProfile from './pages/Admin/AdminPages/AdminProfile';
import Midfielders from './pages/Players/Midfeilders';
import Forwards from './pages/Players/Forwards';
import Defenders from './pages/Players/Defenders';
import GoalKeepers from './pages/Players/GoalKeepers';
import ScrollToTop from "./components/ScrollToTop";
import CompletedMatches from './pages/Admin/AdminPages/CompletedMatches';
import PostponedMatches from './pages/Admin/AdminPages/PostponedMtahces';
// import UpComingMatches from './pages/Home/MatchesSection/UpcomingMatches';
import Matches from './pages/Home/MatchesSection/Matches';


function App() {

  const location = useLocation();
  const isDashboard =
  location.pathname.startsWith("/admin-dashboard") ||
  location.pathname.startsWith("/coach-dashboard") ||
  location.pathname.startsWith("/player-dashboard");

  return (
    <div className='app-container'>
    <ScrollToTop />
      {!isDashboard && location.pathname !== "/login" && <Header />}
      <main className='app-main'>
        <Routes>
        <Route index element={<HomePage />} />
        <Route path='/about' element={<AboutPage />} />
        <Route path='/players' element={<PlayersPage />} />
        <Route path='/trophies' element={<Trophies />} />
        <Route path='/contact' element={<Contacts />} />
        <Route path='/public-matches' element={<Matches />} />
        <Route path='/coach' element={<Coach />} />
        <Route path='/login' element={<Login />} />

        <Route path="/players/midfielders" element={<Midfielders />} />
        <Route path="/players/forwards" element={<Forwards />} />
        <Route path="/players/defenders" element={<Defenders />} />
        <Route path="/players/goalkeepers" element={<GoalKeepers />} />

        <Route path='/player-dashboard' element={
          <ProtectedRoute role="player">
            <PlayerDashboard />
          </ProtectedRoute>
        }
        />
        <Route path='/coach-dashboard' element={
          <ProtectedRoute role="coach">
            <CoachDashboard />
          </ProtectedRoute>
        }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/admin-dashboard"
            element={ <Dashboard /> }
          />
          <Route
            path="players"
            element={ <PlayerManagement /> }
          />
          <Route
            path="coaches"
            element={ <CoachManagement /> }
          />
          <Route
            path="matches"
            element={ <MatchManagement /> }
          />
          <Route
            path="announcements"
            element={ <AnnouncementsManagement /> }
          />
          <Route
            path="profile"
            element={ <AdminProfile /> }
          />
          <Route
            path="messages"
            element={ <Messages /> }
          />
          <Route path="completed-matches" element={<CompletedMatches />} />
          <Route path="postponed-matches" element={<PostponedMatches />} />
        </Route>
      </Routes>
      </main>
      
      {!isDashboard && location.pathname !== "/login" && <Footer />}

    </div>
  );
}

export default App