import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './router/AppRouter';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import ToastRenderer from './components/common/ToastRenderer';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <AppRouter />
          <ToastRenderer />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
