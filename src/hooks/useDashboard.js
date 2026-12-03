import {useEffect,useState} from 'react';import {dashboardData} from '../services/dataService';
export function useDashboard(uid){const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let active=true;(async()=>{if(!uid)return;try{setLoading(true);const d=await dashboardData(uid);if(active)setData(d)}catch(e){if(active)setError(e.message)}finally{if(active)setLoading(false)}})();return()=>{active=false}},[uid]);return {data,loading,error};}
