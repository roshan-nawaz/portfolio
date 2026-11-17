import path from 'node:path'
import { RuleTester } from 'eslint'
import architecture from './architecture.js'

const filename = (area, name = 'Example.ts') => path.resolve('src', area, name)
const violation = [{ messageId: 'boundary' }]

new RuleTester().run('architecture/boundaries', architecture, {
  valid: [
    { filename: filename('components/molecules'), code: "import Button from '../atoms/Button'" },
    { filename: filename('components/templates'), code: "import Navbar from '../organisms/Navbar'" },
    { filename: filename('components/organisms'), code: "import { useState } from 'react'" },
    { filename: filename('pages'), code: "import useChat from '../hooks/useChat'" },
    { filename: filename('hooks'), code: "import chat from '../services/chat'" },
  ],
  invalid: [
    { filename: filename('components/atoms'), code: "import Navbar from '../organisms/Navbar'", errors: violation },
    { filename: filename('components/molecules'), code: "export { Hero } from '../organisms/Hero'", errors: violation },
    { filename: filename('components/organisms'), code: "import('../../services/chat')", errors: violation },
    { filename: filename('components/atoms'), code: "import client from 'axios'", errors: violation },
    { filename: filename('components/organisms'), code: "import useChat from '../../hooks/useChat'", errors: violation },
    { filename: filename('services'), code: "import Navbar from '../components/organisms/Navbar'", errors: violation },
    { filename: filename('utils'), code: "import chat from '../services/chat'", errors: violation },
    { filename: filename('components/atoms'), code: "import('../../types/' + name)", errors: violation },
  ],
})
