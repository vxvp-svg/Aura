import React, { useEffect } from 'react';
import { Provider, useSelector } from 'react-redux';
import store from './redux/store';
import AppRouter from './AppRouter';
import './App.css';

const ThemeSync = ({ children }) => {
  const { mode } = useSelector((s) => s.theme);

  useEffect(() => {
    if (mode === 'dark') {
      document.body.classList.add('dark');
      document.documentElement.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
      document.documentElement.classList.remove('dark');
    }
  }, [mode]);

  return children;
};

function App() {
  return (
    <Provider store={store}>
      <ThemeSync>
        <AppRouter />
      </ThemeSync>
    </Provider>
  );
}

export default App;
