import TypingBackground from "./components/background"
import { Home } from "./screens/Home";
import { Header } from "./components/navbar";
import { Typing } from "./screens/Typing";
import "./App.css"
import { Route, Routes } from "react-router-dom";
import { Stories } from "./screens/stories";
import About from "./components/About";
import { About2 } from "./components/About/About";

function App() {
  return (
    <>
    <TypingBackground/>
    <Header/>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about-us" element={<About2/>} />
      <Route path="/typing" element={<Typing />} />
      <Route path="/stories" element={<Stories />} />
    </Routes>

    {/* <About/> */}

    {/* <Stories/> */}
    
    </>
  )
}

export default App