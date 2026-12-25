import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

// What the browser draws by itself looks different on every computer. Ours are in src/ui/controls; each line says which one to take.
const own = (selector, message) => ({ selector, message })
const TYPED = (types) => `JSXAttribute[name.name='type'][value.value=/^(${types})$/]`
const OURS = [
  own("JSXOpeningElement[name.name='select']", 'Take SelectField, Select or Pill.'),
  own("JSXOpeningElement[name.name='progress']", 'Take Progress.'),
  own(TYPED('date'), 'Take DateField.'),
  own(TYPED('datetime-local|time'), 'Take DateTimeField.'),
  own(TYPED('color'), 'Take ColourField.'),
  own(TYPED('range'), 'Take Slider, NumberField or Compare.'),
  own(TYPED('file'), 'Take FileButton or FileDrop.'),
  own(TYPED('checkbox'), 'Take Tick.'),
  own(TYPED('radio'), 'Take RadioField.'),
  own("JSXOpeningElement[name.name=/^(?!iframe$)[a-z]/] > JSXAttribute[name.name='title']", 'Take Tip: a finger and the keyboard never see title=.'),
  own("CallExpression[callee.object.name='window'][callee.property.name=/^(confirm|alert|prompt)$/]", 'Take Sure or Dialog.'),
  own('CallExpression[callee.name=/^(confirm|alert|prompt)$/]', 'Take Sure or Dialog.'),
]
/** Still to be changed over. This list only gets shorter. */
const STILL = ['src/ui/fields/FieldControl.tsx', 'src/ui/fields/Uploads.tsx', ...['Connect', 'Editor', 'Languages', 'People', 'Publishing', 'Review', 'Tasks', 'Tell', 'content/Import', 'content/Content', 'people/AddPeople', 'people/Decide', 'people/OnePerson', 'shape-forms'].map((x) => `src/ui/screens/${x}.tsx`)]

export default tseslint.config(
  { ignores: ['node_modules', '.next', 'next-env.d.ts', 'design', 'museums/*/gate.mjs', 'tests/fixtures', '.data'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2023, globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  { files: ['scripts/**/*.{js,mjs}'], extends: [js.configs.recommended], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ['src/ui/**/*.tsx', 'app/**/*.tsx'], ignores: ['src/ui/controls/**', ...STILL], rules: { 'no-restricted-syntax': ['error', ...OURS] } },
)
