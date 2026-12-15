import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

const REQUIRED_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const

function readConfig() {
  const env = import.meta.env
  const missing = REQUIRED_KEYS.filter((key) => !env[key])
  if (missing.length > 0) {
    throw new Error(
      `Firebase 설정이 비어 있습니다: ${missing.join(', ')}\n.env.example을 .env.local로 복사해 값을 채워주세요.`,
    )
  }
  return {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  }
}

/**
 * Singleton: 앱 전체에서 Firebase 앱·Auth·Firestore 인스턴스를 하나만 만든다.
 * HMR로 모듈이 다시 실행돼도 이미 만들어진 앱을 재사용한다.
 */
let instance: { app: FirebaseApp; auth: Auth; db: Firestore } | null = null

export function getFirebase() {
  if (!instance) {
    const app = getApps()[0] ?? initializeApp(readConfig())
    instance = { app, auth: getAuth(app), db: getFirestore(app) }
  }
  return instance
}

export const auth = getFirebase().auth
export const db = getFirebase().db
