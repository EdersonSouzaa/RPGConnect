import { Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Mapa from "./components/Mapa";
// importe os outros...

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/mapa" element={<Mapa />} />
      {/* Outras rotas aqui */}
    </Routes>
  );
}
export default App;