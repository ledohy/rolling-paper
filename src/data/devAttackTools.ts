import { collection, doc, getDoc, getDocs, updateDoc, type Firestore } from 'firebase/firestore'

/**
 * 개발 모드 전용: 브라우저 콘솔에서 '화면을 거치지 않은 직접 요청'을 보내
 * 보안 규칙이 거절하는지 확인한다. (화면에서 버튼을 숨겨도 이렇게 요청할 수 있다는 것을 보여주기 위함)
 *
 *   await rp.readAll('보드id')                 // 공개 전 다른 사람: permission-denied 기대
 *   await rp.read('보드id', '작성자uid')        // 공개 전 다른 사람: permission-denied 기대
 *   await rp.edit('보드id', '작성자uid', '해킹') // 작성자가 아니면 permission-denied 기대
 */
export function installDevAttackTools(db: Firestore) {
  const report = async (label: string, task: () => Promise<unknown>) => {
    try {
      const result = await task()
      console.info(`✅ ${label}: 허용됨`, result)
    } catch (e) {
      console.warn(`⛔ ${label}: 거절됨 (${(e as { code?: string }).code ?? e})`)
    }
  }

  const tools = {
    readAll: (boardId: string) =>
      report('메시지 전체 읽기', async () =>
        (await getDocs(collection(db, 'boards', boardId, 'messages'))).docs.map((d) => d.data()),
      ),
    read: (boardId: string, uid: string) =>
      report('메시지 하나 읽기', async () =>
        (await getDoc(doc(db, 'boards', boardId, 'messages', uid))).data(),
      ),
    edit: (boardId: string, uid: string, content: string) =>
      report('메시지 수정', () =>
        updateDoc(doc(db, 'boards', boardId, 'messages', uid), { content }),
      ),
  }

  Object.assign(window, { rp: tools })
  console.info('[dev] 권한 확인 도구: rp.readAll / rp.read / rp.edit')
}
