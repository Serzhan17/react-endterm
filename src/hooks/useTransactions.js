import {useCallback,useEffect,useState} from 'react';
import {listTransactions} from '../services/dataService';
export function useTransactions(uid,params){const [data,setData]=useState({items:[],total:0,pages:1});const [loading,setLoading]=useState(false);const [error,setError]=useState('');
 const reload=useCallback(async()=>{if(!uid)return;setLoading(true);setError('');try{setData(await listTransactions(uid,params))}catch(e){setError(e.message)}finally{setLoading(false)}},[uid,JSON.stringify(params)]);
 useEffect(()=>{reload()},[reload]);return {...data,loading,error,reload};}
