import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import SignUp from './components/SignUp'
import SignIn from './components/SignIn'

function Home() {
  return (
    <div>
      <h1>Dayflow HRMS</h1>
      <p>
        <Link to="/signup">Sign Up</Link> | <Link to="/signin">Sign In</Link>
      </p>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
      </Routes>
    </BrowserRouter>
  )
}