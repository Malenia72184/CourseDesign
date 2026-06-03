import { Routes, Route } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { PrivateRoute, AdminRoute } from './components/RouteGuards'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import TeacherDetail from './pages/TeacherDetail'
import Compare from './pages/Compare'
import Reports from './pages/Reports'
import Profile from './pages/Profile'
import Admin from './pages/admin/Admin'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <PrivateRoute>
            <AppLayout />
          </PrivateRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/teachers/:id" element={<TeacherDetail />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />
      </Route>
    </Routes>
  )
}
