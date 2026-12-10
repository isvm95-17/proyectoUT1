const [tokenInput, setTokenInput] = useState(""); 
const [token, setToken] = useState(() => localStorage.getItem("token_sesion") || ""); 
 
const obtenerCabeceras = (conJson = true) => { 
  const headers = {}; 
  if (conJson) headers["Content-Type"] = "application/json"; 
  if (token) headers["Authorization"] = `Bearer ${token}`; 
  return headers; 
}; 
 
const handleIniciarSesion = (e) => { 
  e.preventDefault(); 
  const limpio = tokenInput.trim(); 
  if (!limpio) return; 
  localStorage.setItem("token_sesion", limpio); 
  setToken(limpio); 
  setTokenInput(""); 
}; 
 
const handleCerrarSesion = () => { 
  localStorage.removeItem("token_sesion"); 
  setToken(""); 
}; 