/** Firebase Authentication 오류 코드를 사용자 안내 문구로 바꾼다 */
const MESSAGES: Record<string, string> = {
  'auth/invalid-email': '이메일 형식이 올바르지 않아요.',
  'auth/missing-password': '비밀번호를 입력해주세요.',
  'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않아요.',
  'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않아요.',
  'auth/user-not-found': '이메일 또는 비밀번호가 맞지 않아요.',
  'auth/email-already-in-use': '이미 가입된 이메일이에요. 로그인해주세요.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 해요.',
  'auth/too-many-requests': '시도가 너무 많아요. 잠시 후 다시 시도해주세요.',
  'auth/network-request-failed': '네트워크 연결을 확인해주세요.',
  'auth/popup-closed-by-user': '로그인 창이 닫혔어요. 다시 시도해주세요.',
  'auth/cancelled-popup-request': '로그인 창이 닫혔어요. 다시 시도해주세요.',
  'auth/popup-blocked': '팝업이 차단됐어요. 팝업을 허용하거나 이메일로 로그인해주세요.',
  'auth/unauthorized-domain':
    '이 주소에서는 Google 로그인을 쓸 수 없어요. 이메일로 로그인해주세요.',
}

export function authErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : ''
  return MESSAGES[code] ?? '로그인하지 못했어요. 잠시 후 다시 시도해주세요.'
}
