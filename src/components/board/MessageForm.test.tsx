// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MessageForm } from './MessageForm'

afterEach(cleanup)

describe('MessageForm (편집기 화면)', () => {
  it('처음엔 되돌리기가 꺼져 있고, 꾸미면 켜지며 되돌리면 원래대로', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageForm onSubmit={vi.fn()} />)
    const undo = screen.getByRole('button', { name: /되돌리기/ })
    expect(undo).toHaveProperty('disabled', true)

    await user.click(screen.getByRole('radio', { name: '손글씨' }))
    expect(container.querySelector('.preview')?.className).toContain('font-handwriting')
    expect(undo).toHaveProperty('disabled', false)

    await user.click(undo)
    expect(container.querySelector('.preview')?.className).toContain('font-default')
  })

  it('저장에 실패하면 입력한 글을 지우지 않는다', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(false)
    render(<MessageForm onSubmit={onSubmit} />)
    const textarea = screen.getByPlaceholderText('메시지를 남겨주세요')
    await user.type(textarea, '축하해!')
    await user.click(screen.getByRole('button', { name: '남기기' }))
    expect(onSubmit).toHaveBeenCalledWith({
      content: '축하해!',
      color: '#fff6d6',
      style: { font: 'default', sticker: null },
    })
    expect(textarea).toHaveProperty('value', '축하해!')
  })

  it('저장에 성공하면 입력과 꾸미기를 초기화한다', async () => {
    const user = userEvent.setup()
    render(<MessageForm onSubmit={vi.fn().mockResolvedValue(true)} />)
    const textarea = screen.getByPlaceholderText('메시지를 남겨주세요')
    await user.type(textarea, '안녕')
    await user.click(screen.getByRole('button', { name: '🎉' }))
    await user.click(screen.getByRole('button', { name: '남기기' }))
    expect(textarea).toHaveProperty('value', '')
    expect(screen.getByRole('button', { name: /되돌리기/ })).toHaveProperty('disabled', true)
  })
  it('꾸미기 버튼에서 ⌘/Ctrl+Shift+Z로 되돌린다 (입력창에서는 글자 되돌리기를 방해하지 않음)', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageForm onSubmit={vi.fn()} />)
    const round = screen.getByRole('radio', { name: '둥근' })
    await user.click(round)
    expect(container.querySelector('.preview')?.className).toContain('font-round')
    await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}')
    expect(container.querySelector('.preview')?.className).toContain('font-default')
  })
})
