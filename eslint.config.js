import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import configPrettier from 'eslint-config-prettier'

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', '.vite/**', 'coverage/**', '*.d.ts'],
  },

  // 基础 JS/TS 规则
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Vue SFC
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
    },
  },

  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      // 交由 TS 编译器做未定义/未使用检查，no-undef 会对类型名误报
      'no-undef': 'off',
      // 组件库大量使用 any 泛型默认值，暂不作为错误
      '@typescript-eslint/no-explicit-any': 'off',
      // 允许以 _ 前缀显式标记“有意不使用”的参数/变量
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'after-used',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      // 库组件名多为 Elx* 单词，关闭多词命名限制
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off',
      // props 以 TS 类型声明，可选 prop 无需强制默认值
      'vue/require-default-prop': 'off',
    },
  },

  // 关闭与 Prettier 冲突的格式化类规则（必须放最后）
  configPrettier,

  // playground 文档站：DemoBlock 内嵌示例代码需保留反斜杠转义
  // （如 <\/script>）以躲过 SFC 编译，此处的 no-useless-escape 为刻意为之
  {
    files: ['playground/**/*.{ts,vue}'],
    rules: {
      'no-useless-escape': 'off',
    },
  },
)
