import {
  Timestamp,
  type DocumentData,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
  type SnapshotOptions,
} from 'firebase/firestore'
import { LAYOUT_KINDS, type Board, type LayoutKind } from '@/domain/board'
import {
  DEFAULT_MESSAGE_COLOR,
  FONT_KINDS,
  type FontKind,
  type Message,
  type MessageStyle,
} from '@/domain/message'

/**
 * Adapter: Firestore에 저장된 값(Timestamp, 예전 문자열 날짜 등)을
 * 화면과 규칙 코드가 쓰는 도메인 모델(Date, 기본값이 채워진 객체)로 바꾼다.
 */

/** Timestamp · Date · 날짜 문자열 · 숫자를 Date로. 해석할 수 없으면 null */
export function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  return null
}

function toText(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function toCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
}

export function boardFromData(id: string, data: DocumentData): Board {
  return {
    id,
    ownerId: toText(data.ownerId),
    title: toText(data.title, '제목 없음'),
    recipientName: toText(data.recipientName),
    revealAt: toDate(data.revealAt),
    messageCount: toCount(data.messageCount),
    status: data.status === 'archived' ? 'archived' : 'active',
    layout: (LAYOUT_KINDS as readonly string[]).includes(data.layout)
      ? (data.layout as LayoutKind)
      : 'grid',
    createdAt: toDate(data.createdAt),
  }
}

function toStyle(value: unknown): MessageStyle {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const font = (FONT_KINDS as readonly string[]).includes(String(raw.font))
    ? (raw.font as FontKind)
    : 'default'
  const sticker = typeof raw.sticker === 'string' && raw.sticker.length <= 8 ? raw.sticker : null
  return { font, sticker }
}

export function messageFromData(id: string, boardId: string, data: DocumentData): Message {
  return {
    id,
    boardId,
    authorId: toText(data.authorId),
    authorName: toText(data.authorName, '익명'),
    content: toText(data.content),
    color: toText(data.color, DEFAULT_MESSAGE_COLOR),
    style: toStyle(data.style),
    createdAt: toDate(data.createdAt),
  }
}

export const boardConverter: FirestoreDataConverter<Board> = {
  toFirestore(board) {
    return {
      ownerId: board.ownerId,
      title: board.title,
      recipientName: board.recipientName,
      revealAt: board.revealAt instanceof Date ? Timestamp.fromDate(board.revealAt) : null,
      messageCount: board.messageCount,
      status: board.status,
      layout: board.layout,
    }
  },
  fromFirestore(snapshot: QueryDocumentSnapshot, options?: SnapshotOptions) {
    return boardFromData(snapshot.id, snapshot.data(options))
  },
}

/** 메시지는 boardId가 문서 경로에 있으므로 부모 문서 id에서 꺼낸다 */
export const messageConverter: FirestoreDataConverter<Message> = {
  toFirestore(message) {
    return {
      authorId: message.authorId,
      authorName: message.authorName,
      content: message.content,
      color: message.color,
      style: message.style,
    }
  },
  fromFirestore(snapshot: QueryDocumentSnapshot, options?: SnapshotOptions) {
    const boardId = snapshot.ref.parent.parent?.id ?? ''
    return messageFromData(snapshot.id, boardId, snapshot.data(options))
  },
}
