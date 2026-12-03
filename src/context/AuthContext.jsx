import {createContext,useContext,useEffect,useState} from 'react';
import {onAuthStateChanged} from 'firebase/auth';
import {auth} from '../firebase';
import {initializeUserData} from '../services/dataService';
import {signup as doSignup,login as doLogin,logout as doLogout} from '../services/authService';
const C=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>onAuthStateChanged(auth,async u=>{setUser(u);if(u){try{await initializeUserData(u.uid)}catch(e){console.error('Initial data setup failed',e)}}setLoading(false)}),[]);
 const value={user,loading,signup:doSignup,login:doLogin,logout:doLogout};
 return <C.Provider value={value}>{children}</C.Provider>}
export const useAuth=()=>useContext(C);
