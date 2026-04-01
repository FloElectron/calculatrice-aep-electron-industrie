/**
 * Application principale - Calculatrice de potentiel énergétique AEP
 * 
 * Application React autonome pour l'intégration dans un site Joomla.
 * Calcule le potentiel énergétique d'un réseau d'Alimentation en Eau Potable.
 */

import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import EnergyCalculator from "./components/EnergyCalculator";

function App() {
  return (
    <div className="App">
      {/* Notifications toast */}
      <Toaster 
        position="top-right" 
        richColors 
        closeButton
        toastOptions={{
          style: {
            fontFamily: 'IBM Plex Sans, sans-serif',
          },
        }}
      />
      
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<EnergyCalculator />} />
          <Route path="*" element={<EnergyCalculator />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
