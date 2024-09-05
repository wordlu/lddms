module.exports = {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-recommended-vue',
    'stylelint-config-prettier',
  ],
  rules: {
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: ['extends', 'tailwind', 'layer'],
      },
    ],
    'block-no-empty': null,
    'custom-property-empty-line-before': null,
    'selector-class-pattern': /^[a-z][a-z0-9]*[-|_|a-z0-9]*$/,
    'rule-empty-line-before': null,
    'color-function-notation': 'legacy',
  },
  ignoreFiles: ['src/assets/styles/*.scss', 'src/styles/element/*.scss'],
}
