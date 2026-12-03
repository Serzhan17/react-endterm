import { db } from '../firebase';
import { collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, limit, startAfter, getCountFromServer, serverTimestamp } from 'firebase/firestore';
const col=(uid,name)=>collection(db,'users',uid,name);
export async function listTransactions(uid,params={}){
  const {search='',type='',category='',account='',from='',to='',min='',max='',sort='date_desc',page=1,pageSize=10}=params;
  let q=query(col(uid,'transactions'),orderBy('date',sort==='amount_asc'||sort==='amount_desc'?'asc':sort==='date_asc'?'asc':'desc'),limit(500));
  if(type) q=query(q,where('type','==',type));
  if(category) q=query(q,where('category','==',category));
  if(account) q=query(q,where('accountId','==',account));
  if(from) q=query(q,where('date','>=',from));
  if(to) q=query(q,where('date','<=',to));
  if(min!=='') q=query(q,where('amount','>=',Number(min)));
  if(max!=='') q=query(q,where('amount','<=',Number(max)));
  const snap=await getDocs(q);
  let rows=snap.docs.map(d=>({id:d.id,...d.data()}));
  if(search) rows=rows.filter(x=>`${x.title} ${x.description||''}`.toLowerCase().includes(search.toLowerCase()));
  if(sort.startsWith('amount')) rows.sort((a,b)=>sort==='amount_asc'?a.amount-b.amount:b.amount-a.amount);
  const total=rows.length, start=(Number(page)-1)*Number(pageSize);
  return {items:rows.slice(start,start+Number(pageSize)),total,page:Number(page),pageSize:Number(pageSize),pages:Math.max(1,Math.ceil(total/Number(pageSize)))};
}
export async function getTransaction(uid,id){const s=await getDoc(doc(db,'users',uid,'transactions',id));if(!s.exists())throw Error('Transaction not found');return {id:s.id,...s.data()};}
export async function saveTransaction(uid,data,id){
  const payload={...data,amount:Number(data.amount),updatedAt:serverTimestamp()};
  if(id){await updateDoc(doc(db,'users',uid,'transactions',id),payload);return id;}
  const ref=await addDoc(col(uid,'transactions'),{...payload,createdAt:serverTimestamp()});return ref.id;
}
export async function removeTransaction(uid,id){await deleteDoc(doc(db,'users',uid,'transactions',id));}
export async function listBudgets(uid){const s=await getDocs(col(uid,'budgets'));return s.docs.map(d=>({id:d.id,...d.data()}));}
export async function saveBudget(uid,data,id){if(id){await updateDoc(doc(db,'users',uid,'budgets',id),data);return id;}return (await addDoc(col(uid,'budgets'),data)).id;}
export async function removeBudget(uid,id){await deleteDoc(doc(db,'users',uid,'budgets',id));}
export async function listCategories(uid){const s=await getDocs(col(uid,'categories'));return s.docs.map(d=>({id:d.id,...d.data()}));}
export async function createCategory(uid,data){return (await addDoc(col(uid,'categories'),data)).id;}
export async function deleteCategory(uid,id){await deleteDoc(doc(db,'users',uid,'categories',id));}
export async function dashboardData(uid){
  const [tx,budgets]=await Promise.all([getDocs(col(uid,'transactions')),listBudgets(uid)]);
  const rows=tx.docs.map(d=>d.data()), income=rows.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0), expenses=rows.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0);
  const byCategory=Object.values(rows.filter(x=>x.type==='expense').reduce((a,x)=>{a[x.category]=(a[x.category]||{name:x.category,value:0});a[x.category].value+=x.amount;return a;},{}));
  return {income,expenses,balance:income-expenses,count:rows.length,byCategory,budgets};
}


// Creates a realistic demo dataset once for a newly registered account.
// These are fictional records and never represent real bank transactions.
export async function initializeUserData(uid){
  const existing=await getDocs(col(uid,'transactions'));
  if(!existing.empty)return;
  const cats=['food','transport','shopping','home','health','education','salary','other'];
  const titles={food:['Groceries','Lunch','Coffee'],transport:['Taxi','Fuel','Bus pass'],shopping:['Clothes','Household items'],home:['Utilities','Internet'],health:['Pharmacy','Check-up'],education:['Books','Course'],salary:['Monthly salary','Freelance income'],other:['Gift','Miscellaneous']};
  const now=new Date();
  const jobs=[];
  for(let i=0;i<100;i++){
    const category=cats[i%cats.length],type=category==='salary'?'income':'expense';
    const d=new Date(now.getFullYear(),now.getMonth()-Math.floor(i/25),Math.max(1,((i*7)%27)+1));
    jobs.push(addDoc(col(uid,'transactions'),{
      title:titles[category][i%titles[category].length],
      amount:type==='income'?180000+(i%5)*15000:1200+(i*431)%24000,
      type,category,date:d.toISOString().slice(0,10),
      accountId:i%2?'kaspi':'cash',
      description:'Fictional sample transaction for project demonstration',
      createdAt:serverTimestamp()
    }));
  }
  await Promise.all(jobs);
  const categoryDocs=await getDocs(col(uid,'categories'));
  if(categoryDocs.empty)await Promise.all(cats.map(name=>addDoc(col(uid,'categories'),{name})));
}
