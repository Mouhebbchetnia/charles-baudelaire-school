import { Routes, Route } from "react-router-dom";
import Layout from "../layouts/Layout";
import Home from "../pages/Home";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Login from "../pages/Login";
import ParentDashboard from "../pages/ParentDashboard";
import AdminDashboard from "../pages/AdminDashboard";
import PrivateRoute from "./PrivateRoute";
import News from '../pages/News';
import TeacherDashboard from "../pages/TeacherDashboard"; 

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/actualites" element={<News />} />

        <Route
          path="/parent"
          element={
            <PrivateRoute role="parent">
              <ParentDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <PrivateRoute role="admin">
              <AdminDashboard />
            </PrivateRoute>
          }
        />

        
        <Route
          path="/teacher"
          element={
            <PrivateRoute role="teacher">
              <TeacherDashboard />
            </PrivateRoute>
          }
        />
      </Route>
    </Routes>
  );
}
