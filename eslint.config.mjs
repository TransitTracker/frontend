import withNuxt from './.nuxt/eslint.config.mjs'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'

export default withNuxt(
  eslintPluginPrettierRecommended,
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/no-deprecated-slot-attribute': [
        'error',
        {
          ignore: ['bottom-sheet', 'bottom-sheet-dialog-manager', 'div'],
        },
      ],
    },
  },
  {
    files: ['pages/**/*.vue'],
    rules: {
      'import/first': 'off',
      'import/no-duplicates': 'off',
    },
  },
)
