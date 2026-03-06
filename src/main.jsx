import './index.css'; 
import { BrowserRouter, Routes, Route } from "react-router-dom";
import React, { useState,useEffect } from 'react';


import ReactDOM from "react-dom/client";
import { LandingPage } from './LandingPage.jsx';
import { AdminDashboard } from './DashboardPage.jsx';
import { RegisterPage } from './RegisterPage.jsx';
import { LoginPage } from './LoginPage.jsx';
import { ForgotPasswordPage } from './ResetPassword.jsx';
import { HumanHandoffPanel } from './HumanHandoffPanel.jsx';






function App() {
  return (
    <Routes>
      {/* Public routes */}

      <Route
        path="/login"
        element={<LoginPage/>}
      />
      <Route path="/register" element={<RegisterPage/>}  />
      <Route path="/resetPassword" element={<ForgotPasswordPage/>}  />

      {/* Protected routes */}

      <Route
        path="/"
        element={
          <LandingPage />
    }
       
      />
      <Route
        path="/wordpressConnection"
        
      />

<Route
        path="/Dashboard"
        element={
          <AdminDashboard/>
        }
        
      />
      <Route
        path="/BlogHistory"
        
      />
      <Route
        path="/settings"
        
      />

<Route
        path="/PlansPage"
       
      />
      <Route
        path="/human-handoff"
        element={<HumanHandoffPanel />}
      />


    </Routes>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
