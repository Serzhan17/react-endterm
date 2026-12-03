import { auth } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
export async function signup(name,email,password){
  const credential=await createUserWithEmailAndPassword(auth,email.trim().toLowerCase(),password);
  await updateProfile(credential.user,{displayName:name.trim()});
  return credential.user;
}
export async function login(email,password){return (await signInWithEmailAndPassword(auth,email.trim().toLowerCase(),password)).user;}
export async function logout(){return signOut(auth);}
