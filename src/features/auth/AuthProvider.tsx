import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { AuthContext, type AuthContextValue } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setInitializing(false)
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      loginWithGoogle: async () => {
        await signInWithPopup(auth, new GoogleAuthProvider())
      },
      loginWithEmail: async (email, password) => {
        await signInWithEmailAndPassword(auth, email, password)
      },
      signUpWithEmail: async (email, password, nickname) => {
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(cred.user, {
          displayName: nickname || (email.split('@')[0] ?? ''),
        })
        // updateProfile은 onAuthStateChanged를 다시 발생시키지 않으므로 직접 반영
        setUser(Object.assign(Object.create(Object.getPrototypeOf(cred.user)), cred.user))
      },
      logout: () => signOut(auth),
    }),
    [user, initializing],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
