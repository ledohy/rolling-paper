import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'

/**
 * 보안 규칙 검증
 * 등장인물: alice(주최자) / bob(참여자, 메시지 작성) / carol(다른 참여자) / 비로그인
 */

let env: RulesTestEnvironment

const HOUR = 60 * 60 * 1000
const future = () => Timestamp.fromMillis(Date.now() + 24 * HOUR)
const past = () => Timestamp.fromMillis(Date.now() - 24 * HOUR)

const SEALED = 'sealed-board' // 공개 전
const OPENED = 'opened-board' // 공개 후
const ARCHIVED = 'archived-board' // 보관됨(공개 전)

function boardData(revealAt: Timestamp, extra: Record<string, unknown> = {}) {
  return {
    ownerId: 'alice',
    title: '생일 축하해',
    recipientName: '동현',
    revealAt,
    messageCount: 1,
    status: 'active',
    createdAt: Timestamp.now(),
    ...extra,
  }
}

function messageData(authorId: string) {
  return {
    authorId,
    authorName: authorId,
    content: `${authorId}의 메시지`,
    color: '#fff6d6',
    createdAt: Timestamp.now(),
  }
}

const as = (uid: string): Firestore =>
  env.authenticatedContext(uid).firestore() as unknown as Firestore
const guest = (): Firestore => env.unauthenticatedContext().firestore() as unknown as Firestore

/** 앱과 같은 방식: 메시지 저장 + 메시지 수 +1을 한 번에 */
function writeMessageBatch(db: Firestore, boardId: string, uid: string, messageId = uid) {
  const batch = writeBatch(db)
  batch.set(doc(db, 'boards', boardId, 'messages', messageId), {
    authorId: uid,
    authorName: uid,
    content: '축하해!',
    color: '#fff6d6',
    createdAt: serverTimestamp(),
  })
  batch.update(doc(db, 'boards', boardId), { messageCount: increment(1) })
  return batch.commit()
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rolling-paper',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})

afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore
    await setDoc(doc(db, 'boards', SEALED), boardData(future()))
    await setDoc(doc(db, 'boards', SEALED, 'messages', 'bob'), messageData('bob'))
    await setDoc(doc(db, 'boards', OPENED), boardData(past()))
    await setDoc(doc(db, 'boards', OPENED, 'messages', 'bob'), messageData('bob'))
    await setDoc(
      doc(db, 'boards', ARCHIVED),
      boardData(future(), { status: 'archived', messageCount: 0 }),
    )
  })
})

describe('보드 만들기', () => {
  const newBoard = (ownerId: string, extra: Record<string, unknown> = {}) => ({
    ownerId,
    title: '졸업 축하',
    recipientName: '지우',
    revealAt: future(),
    messageCount: 0,
    status: 'active',
    createdAt: serverTimestamp(),
    ...extra,
  })

  it('비로그인은 만들 수 없다', async () => {
    await assertFails(setDoc(doc(guest(), 'boards', 'new'), newBoard('alice')))
  })

  it('본인을 주최자로 만들 수 있다', async () => {
    await assertSucceeds(setDoc(doc(as('alice'), 'boards', 'new'), newBoard('alice')))
  })

  it('남을 주최자로 적어 만들 수 없다', async () => {
    await assertFails(setDoc(doc(as('bob'), 'boards', 'new'), newBoard('alice')))
  })

  it('공개 시각이 과거이거나 제목이 40자를 넘으면 거절', async () => {
    await assertFails(
      setDoc(doc(as('alice'), 'boards', 'n1'), newBoard('alice', { revealAt: past() })),
    )
    await assertFails(
      setDoc(doc(as('alice'), 'boards', 'n2'), newBoard('alice', { title: 'a'.repeat(41) })),
    )
  })

  it('메시지 수를 부풀려 시작할 수 없다', async () => {
    await assertFails(
      setDoc(doc(as('alice'), 'boards', 'n3'), newBoard('alice', { messageCount: 99 })),
    )
  })
})

describe('보드 수정·삭제', () => {
  it('다른 사용자는 보드를 수정할 수 없다', async () => {
    await assertFails(updateDoc(doc(as('bob'), 'boards', SEALED), { title: '해킹' }))
  })

  it('주최자는 공개 전 제목을 바꿀 수 있다', async () => {
    await assertSucceeds(updateDoc(doc(as('alice'), 'boards', SEALED), { title: '새 제목' }))
  })

  it('주최자도 공개 후에는 내용을 못 바꾸고 보관·배치만 바꿀 수 있다', async () => {
    await assertFails(updateDoc(doc(as('alice'), 'boards', OPENED), { title: '새 제목' }))
    await assertSucceeds(updateDoc(doc(as('alice'), 'boards', OPENED), { layout: 'scatter' }))
    await assertSucceeds(updateDoc(doc(as('alice'), 'boards', OPENED), { status: 'archived' }))
  })

  it('허용되지 않은 배치 값은 거절', async () => {
    await assertFails(updateDoc(doc(as('alice'), 'boards', SEALED), { layout: 'circle' }))
  })

  it('주최자는 공개 시각을 서버 시각(지금)으로 당겨 바로 열 수 있고, 과거로는 못 당긴다', async () => {
    await assertFails(updateDoc(doc(as('alice'), 'boards', SEALED), { revealAt: past() }))
    await assertFails(updateDoc(doc(as('bob'), 'boards', SEALED), { revealAt: serverTimestamp() }))
    await assertSucceeds(
      updateDoc(doc(as('alice'), 'boards', SEALED), { revealAt: serverTimestamp() }),
    )
    await assertSucceeds(getDocs(collection(guest(), 'boards', SEALED, 'messages')))
  })

  it('보드는 주최자도 삭제할 수 없다', async () => {
    await assertFails(deleteDoc(doc(as('alice'), 'boards', SEALED)))
  })

  it('메시지 없이 메시지 수만 올릴 수 없다', async () => {
    await assertFails(updateDoc(doc(as('carol'), 'boards', SEALED), { messageCount: increment(1) }))
  })
})

describe('공개 전 메시지 읽기', () => {
  it('비로그인·다른 참여자는 남의 메시지를 읽을 수 없다', async () => {
    await assertFails(getDoc(doc(guest(), 'boards', SEALED, 'messages', 'bob')))
    await assertFails(getDoc(doc(as('carol'), 'boards', SEALED, 'messages', 'bob')))
  })

  it('작성자 본인과 주최자는 읽을 수 있다', async () => {
    await assertSucceeds(getDoc(doc(as('bob'), 'boards', SEALED, 'messages', 'bob')))
    await assertSucceeds(getDoc(doc(as('alice'), 'boards', SEALED, 'messages', 'bob')))
  })

  it('다른 참여자가 전체 목록을 요청하면 거절, 내 메시지만 요청하면 허용', async () => {
    const db = as('carol')
    const messages = collection(db, 'boards', SEALED, 'messages')
    await assertFails(getDocs(messages))
    await assertSucceeds(getDocs(query(messages, where('authorId', '==', 'carol'))))
  })

  it('아직 메시지를 안 쓴 사람도 내 메시지 칸을 확인할 수 있다', async () => {
    await assertSucceeds(getDoc(doc(as('carol'), 'boards', SEALED, 'messages', 'carol')))
  })
})

describe('공개 전 메시지 쓰기', () => {
  it('메시지와 메시지 수 +1을 함께 쓰면 허용', async () => {
    await assertSucceeds(writeMessageBatch(as('carol'), SEALED, 'carol'))
  })

  it('메시지 id가 내 uid가 아니면 거절 (한 사람 한 메시지)', async () => {
    await assertFails(writeMessageBatch(as('carol'), SEALED, 'carol', 'another-id'))
  })

  it('메시지 수를 올리지 않고 메시지만 쓰면 거절', async () => {
    const db = as('carol')
    await assertFails(
      setDoc(doc(db, 'boards', SEALED, 'messages', 'carol'), {
        authorId: 'carol',
        authorName: 'carol',
        content: '몰래',
        color: '#fff6d6',
        createdAt: serverTimestamp(),
      }),
    )
  })

  it('남의 이름(authorId)으로 쓸 수 없다', async () => {
    const db = as('carol')
    const batch = writeBatch(db)
    batch.set(doc(db, 'boards', SEALED, 'messages', 'carol'), {
      ...messageData('bob'),
      createdAt: serverTimestamp(),
    })
    batch.update(doc(db, 'boards', SEALED), { messageCount: increment(1) })
    await assertFails(batch.commit())
  })

  it('501자 메시지는 거절', async () => {
    const db = as('carol')
    const batch = writeBatch(db)
    batch.set(doc(db, 'boards', SEALED, 'messages', 'carol'), {
      ...messageData('carol'),
      content: 'a'.repeat(501),
      createdAt: serverTimestamp(),
    })
    batch.update(doc(db, 'boards', SEALED), { messageCount: increment(1) })
    await assertFails(batch.commit())
  })

  it('다른 사람의 메시지는 수정·삭제할 수 없다', async () => {
    const db = as('carol')
    await assertFails(updateDoc(doc(db, 'boards', SEALED, 'messages', 'bob'), { content: '!' }))
    const batch = writeBatch(db)
    batch.delete(doc(db, 'boards', SEALED, 'messages', 'bob'))
    batch.update(doc(db, 'boards', SEALED), { messageCount: increment(-1) })
    await assertFails(batch.commit())
  })

  it('작성자는 내용을 수정하고, 메시지 수 -1과 함께 삭제할 수 있다', async () => {
    const db = as('bob')
    await assertSucceeds(
      updateDoc(doc(db, 'boards', SEALED, 'messages', 'bob'), {
        content: '수정했어',
        updatedAt: serverTimestamp(),
      }),
    )
    const batch = writeBatch(db)
    batch.delete(doc(db, 'boards', SEALED, 'messages', 'bob'))
    batch.update(doc(db, 'boards', SEALED), { messageCount: increment(-1) })
    await assertSucceeds(batch.commit())
  })

  it('작성자도 작성자·작성 시각은 바꿀 수 없다', async () => {
    await assertFails(
      updateDoc(doc(as('bob'), 'boards', SEALED, 'messages', 'bob'), { authorId: 'carol' }),
    )
  })

  it('메시지가 100개 찬 롤링페이퍼에는 쓸 수 없다', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore() as unknown as Firestore
      await setDoc(doc(db, 'boards', 'full-board'), boardData(future(), { messageCount: 100 }))
    })
    await assertFails(writeMessageBatch(as('carol'), 'full-board', 'carol'))
  })

  it('보관된 롤링페이퍼에는 쓸 수 없다', async () => {
    await assertFails(writeMessageBatch(as('carol'), ARCHIVED, 'carol'))
  })
})

describe('공개 후', () => {
  it('비로그인도 전체 메시지를 읽을 수 있다', async () => {
    await assertSucceeds(getDocs(collection(guest(), 'boards', OPENED, 'messages')))
  })

  it('새로 쓰거나 수정할 수 없다', async () => {
    await assertFails(writeMessageBatch(as('carol'), OPENED, 'carol'))
    await assertFails(
      updateDoc(doc(as('bob'), 'boards', OPENED, 'messages', 'bob'), { content: '늦은 수정' }),
    )
  })
})
