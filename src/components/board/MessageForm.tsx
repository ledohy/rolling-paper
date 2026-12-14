import { useState } from 'react'
import { DEFAULT_MESSAGE_COLOR } from '@/domain/message'
import { ColorPicker } from './ColorPicker'

type Props = {
  /** 저장에 성공하면 true. 실패하면 입력 내용을 유지한다. */
  onSubmit: (input: { content: string; color: string }) => Promise<boolean>
}

export function MessageForm({ onSubmit }: Props) {
  const [content, setContent] = useState('')
  const [color, setColor] = useState<string>(DEFAULT_MESSAGE_COLOR)

  const submit = async () => {
    const ok = await onSubmit({ content, color })
    if (ok) setContent('')
  }

  return (
    <div className="write">
      <textarea
        placeholder="메시지를 남겨주세요"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <ColorPicker value={color} onChange={setColor} />
      <button onClick={submit}>남기기</button>
    </div>
  )
}
