import path from 'node:path'

const layers = ['atoms', 'molecules', 'organisms', 'templates']
const shared = ['types', 'utils', 'styles', 'assets']
const support = {
  hooks: ['services', 'context', ...shared],
  services: ['types', 'utils'],
  context: ['services', ...shared],
  utils: ['types', 'utils'],
  types: ['types'],
}

function area(filename) {
  const relative = filename.replaceAll('\\', '/').split('/src/')[1] ?? ''
  return relative.startsWith('components/') ? relative.split('/')[1] : relative.split('/')[0]
}

export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: { boundary: 'Architecture boundary: {{from}} cannot import {{target}}.' },
  },
  create(context) {
    const from = area(context.filename)
    const rank = layers.indexOf(from)
    function check(node, source) {
      if (!source || typeof source.value !== 'string') {
        context.report({ node, messageId: 'boundary', data: { from, target: 'a nonliteral dynamic import' } })
        return
      }
      const specifier = source.value
      let allowed = true
      if (specifier.startsWith('.')) {
        const target = area(path.resolve(path.dirname(context.filename), specifier))
        if (rank >= 0) allowed = shared.includes(target) || (layers.indexOf(target) >= 0 && layers.indexOf(target) < rank)
        else if (support[from]) allowed = support[from].includes(target)
        else if (from === 'pages') allowed = [...layers, 'hooks', 'context', ...shared].includes(target)
      } else if (rank >= 0) {
        // Presentation may use React and visual libraries, never a network SDK.
        allowed = ['react', 'react/jsx-runtime', 'lucide-react'].includes(specifier)
      } else if (['types', 'utils', 'services', 'context', 'hooks'].includes(from)) {
        allowed = !specifier.startsWith('@/') && !specifier.startsWith('src/')
      }
      if (!allowed) context.report({ node, messageId: 'boundary', data: { from, target: specifier } })
    }
    return {
      ImportDeclaration: node => check(node, node.source),
      ExportNamedDeclaration: node => { if (node.source) check(node, node.source) },
      ExportAllDeclaration: node => check(node, node.source),
      ImportExpression: node => check(node, node.source),
    }
  },
}
