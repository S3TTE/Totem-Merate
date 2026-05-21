import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import {
  MeteoIcon, MolgoraIcon, LagoIcon,
  AriaEsternaIcon, AriaInternaIcon, RumoreIcon, AlertIcon,
} from './BlockIcons'

describe('BlockIcons', () => {
  const icons = [MeteoIcon, MolgoraIcon, LagoIcon, AriaEsternaIcon, AriaInternaIcon, RumoreIcon, AlertIcon]

  it.each(icons)('%s renders an svg element', (Icon) => {
    const { container } = render(<Icon />)
    expect(container.querySelector('svg')).not.toBeNull()
  })
})
