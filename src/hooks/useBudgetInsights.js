import {useMemo} from 'react';
export function useBudgetInsights(budgets,transactions){return useMemo(()=>budgets.map(b=>{const spent=transactions.filter(t=>t.type==='expense'&&t.category===b.category&&t.date?.startsWith(b.month)).reduce((s,t)=>s+t.amount,0);return {...b,spent,remaining:b.limit-spent,exceeded:spent>b.limit}}),[budgets,transactions]);}
