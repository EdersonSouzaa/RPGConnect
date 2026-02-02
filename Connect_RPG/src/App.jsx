import { Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Tela_usuario from "./components/Tela_usuario";

function App() {
  return (
    <Routes>
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<Login />} />
      <Route path="/inicio" element={<Tela_usuario />} />
    </Routes>
  );
}

export default App;
