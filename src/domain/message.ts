export const MESSAGE_COLORS = ['#fff6d6', '#ffe1e1', '#dff3e4', '#dfeeff', '#efe4ff'] as const

export const DEFAULT_MESSAGE_COLOR = MESSAGE_COLORS[0]

export const FONT_KINDS = ['default', 'handwriting', 'round'] as const
export type FontKind = (typeof FONT_KINDS)[number]

export const STICKERS = ['🎉', '🎂', '💐', '⭐', '❤️', '🍀'] as const

/** 메시지 꾸미기 (색 외) */
export type MessageStyle = {
  font: FontKind
  sticker: string | null
}

export const DEFAULT_MESSAGE_STYLE: MessageStyle = { font: 'default', sticker: null }

export type Message = {
  id: string
  boardId: string
  authorId: string
  authorName: string
  content: string
  color: string
  style: MessageStyle
  createdAt: Date | null
}
