import React, { useContext } from 'react';
import { AuthContext } from './Context/AuthContext';
import Login from './Pages/Login';
import Signup from './Pages/Signup';
import Dashboard from './Pages/Dashboard';
import './App.css';

function App() {
  const { currentScreen } = useContext(AuthContext);

  return (
    <>
      {currentScreen === 'login' && <Login />}
      {currentScreen === 'signup' && <Signup />}
      {currentScreen === 'dashboard' && <Dashboard />}
    </>
  );
}

export default App;